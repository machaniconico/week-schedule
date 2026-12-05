// Vtuber向け週間スケジュール画像 Canvas 描画エンジン v2
// 6種カード × 4種ヘッダー × 5種フレーム × 5種和欧フォント × 7種地紋 × 19種模様 × 4種構図
(function () {
  const BASE_W = 1920;
  const BASE_H = 1080;

  function getLogicalSize(state) {
    const outW = Number(state.layout.width) || 1920;
    const outH = Number(state.layout.height) || 1080;
    const ratio = outW / outH;
    if (ratio < 0.9) return { W: 1080, H: 1350, aspect: '4:5' };
    if (ratio < 1.2) return { W: 1080, H: 1080, aspect: '1:1' };
    return { W: 1920, H: 1080, aspect: '16:9' };
  }
  window.getLogicalSize = getLogicalSize;

  // タイトル文字スタイル描画ヘルパー（normal / outline 袋文字 / gradient グラデ塗り）
  function drawStyledTitle(ctx, text, x, y, maxW, font, pal, titleStyle) {
    const fitted = fitSingleLine(ctx, text, maxW);
    ctx.save();
    ctx.font = font;
    if (titleStyle === 'outline') {
      ctx.lineJoin = 'round';
      ctx.lineWidth = 10;
      ctx.strokeStyle = pal.ui.isDark ? '#0B0F1E' : '#FFFFFF';
      ctx.shadowColor = 'rgba(0,0,0,0.22)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 4;
      ctx.strokeText(fitted, x, y);
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = pal.ui.headerAccent;
      ctx.fillText(fitted, x, y);
    } else if (titleStyle === 'gradient') {
      const m = ctx.measureText(fitted);
      const g = ctx.createLinearGradient(x, y - 24, x + Math.max(200, m.width), y + 24);
      g.addColorStop(0, pal.ui.headerAccent);
      g.addColorStop(0.55, pal.bg[1] || pal.ui.cardBorder);
      g.addColorStop(1, pal.ui.titleColor);
      ctx.lineJoin = 'round';
      ctx.lineWidth = 7;
      ctx.strokeStyle = pal.ui.isDark ? 'rgba(10,14,30,0.85)' : 'rgba(255,255,255,0.95)';
      ctx.strokeText(fitted, x, y);
      ctx.fillStyle = g;
      ctx.fillText(fitted, x, y);
    } else {
      ctx.fillStyle = pal.ui.titleColor;
      ctx.fillText(fitted, x, y);
    }
    ctx.restore();
  }

  // 和文×欧文フォントペアリング（genom / ui-ux-pro-max 知見適用）
  const FONT_PAIRS = {
    pop: {
      display: '"Fredoka", "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", sans-serif',
      body: '"M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Yu Gothic UI", sans-serif',
    },
    cool: {
      display: '"Space Grotesk", "Noto Sans JP", "Hiragino Kaku Gothic ProN", sans-serif',
      body: '"Noto Sans JP", "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif',
    },
    cyber: {
      display: '"Orbitron", "Space Grotesk", "Noto Sans JP", sans-serif',
      body: '"Noto Sans JP", "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif',
    },
    elegant: {
      display: '"Playfair Display", "Shippori Mincho", "Hiragino Mincho ProN", serif',
      body: '"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif',
    },
    hand: {
      display: '"Baloo 2", "Zen Maru Gothic", "M PLUS Rounded 1c", sans-serif',
      body: '"Zen Maru Gothic", "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", sans-serif',
    },
    pixel: {
      display: '"DotGothic16", "Press Start 2P", monospace',
      body: '"DotGothic16", "M PLUS Rounded 1c", monospace',
    },
    kawaii: {
      display: '"Cherry Bomb One", "Kiwi Maru", "M PLUS Rounded 1c", cursive',
      body: '"Kiwi Maru", "M PLUS Rounded 1c", sans-serif',
    },
    impact: {
      display: '"Bungee", "Dela Gothic One", "Noto Sans JP", sans-serif',
      body: '"Dela Gothic One", "Noto Sans JP", sans-serif',
    },
    brush: {
      display: '"Kaisei Decol", "Yuji Syuku", "Shippori Mincho", serif',
      body: '"Yuji Syuku", "Shippori Mincho", serif',
    },
    pencil: {
      display: '"Patrick Hand", "Yomogi", "Zen Maru Gothic", cursive',
      body: '"Yomogi", "Zen Maru Gothic", sans-serif',
    },
    retrojp: {
      display: '"Righteous", "Reggae One", "Noto Sans JP", sans-serif',
      body: '"Reggae One", "Noto Sans JP", sans-serif',
    },
    stylish: {
      display: '"Cinzel", "Zen Kurenaido", "Shippori Mincho", serif',
      body: '"Zen Kurenaido", "Shippori Mincho", sans-serif',
    },
  };
  window.FONT_PAIRS = FONT_PAIRS;

  function getFonts(style) {
    return FONT_PAIRS[style] || FONT_PAIRS.pop;
  }

  function makeRandom(seed) {
    let s = (Number(seed) || 1) >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  // サイバーHUD用の角切りポリゴンパス
  function chamferRectPath(ctx, x, y, w, h, cut = 18) {
    const c = Math.min(cut, w / 3, h / 3);
    ctx.beginPath();
    ctx.moveTo(x + c, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + h - c);
    ctx.lineTo(x + w - c, y + h);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x, y + c);
    ctx.closePath();
  }

  // チケット風（上下に半円ノッチ入り）パス
  function ticketRectPath(ctx, x, y, w, h, r, notchX) {
    const rad = Math.min(r, w / 2, h / 2);
    const nr = 10;
    const nx = Math.max(x + rad + nr + 8, Math.min(x + w - rad - nr - 8, notchX));
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(nx - nr, y);
    ctx.arc(nx, y, nr, Math.PI, 0, true);
    ctx.lineTo(x + w - rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.lineTo(nx + nr, y + h);
    ctx.arc(nx, y + h, nr, 0, Math.PI, true);
    ctx.lineTo(x + rad, y + h);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  // レトロ8bit：階段状ドット角パス
  function pixelRectPath(ctx, x, y, w, h, step = 8) {
    const s = step;
    ctx.beginPath();
    ctx.moveTo(x + s * 2, y);
    ctx.lineTo(x + w - s * 2, y);
    ctx.lineTo(x + w - s * 2, y + s);
    ctx.lineTo(x + w - s, y + s);
    ctx.lineTo(x + w - s, y + s * 2);
    ctx.lineTo(x + w, y + s * 2);
    ctx.lineTo(x + w, y + h - s * 2);
    ctx.lineTo(x + w - s, y + h - s * 2);
    ctx.lineTo(x + w - s, y + h - s);
    ctx.lineTo(x + w - s * 2, y + h - s);
    ctx.lineTo(x + w - s * 2, y + h);
    ctx.lineTo(x + s * 2, y + h);
    ctx.lineTo(x + s * 2, y + h - s);
    ctx.lineTo(x + s, y + h - s);
    ctx.lineTo(x + s, y + h - s * 2);
    ctx.lineTo(x, y + h - s * 2);
    ctx.lineTo(x, y + s * 2);
    ctx.lineTo(x + s, y + s * 2);
    ctx.lineTo(x + s, y + s);
    ctx.lineTo(x + s * 2, y + s);
    ctx.closePath();
  }

  function wrapText(ctx, text, maxWidth, maxLines) {
    if (!text) return [];
    const lines = [];
    const paragraphs = String(text).split('\n');
    for (const para of paragraphs) {
      let line = '';
      for (const ch of para) {
        const test = line + ch;
        if (ctx.measureText(test).width > maxWidth && line.length > 0) {
          lines.push(line);
          line = ch;
          if (lines.length >= maxLines) break;
        } else {
          line = test;
        }
      }
      if (lines.length < maxLines && line) lines.push(line);
      if (lines.length >= maxLines) break;
    }
    if (lines.length === maxLines) {
      let last = lines[maxLines - 1];
      while (ctx.measureText(last).width > maxWidth && last.length > 1) {
        last = last.slice(0, -1);
      }
      if (last !== lines[maxLines - 1]) {
        lines[maxLines - 1] = last.slice(0, -1) + '…';
      }
    }
    return lines;
  }

  function fitSingleLine(ctx, text, maxWidth) {
    if (!text) return '';
    if (ctx.measureText(text).width <= maxWidth) return text;
    let t = text;
    while (t.length > 1 && ctx.measureText(t + '…').width > maxWidth) {
      t = t.slice(0, -1);
    }
    return t + '…';
  }

  function resolvePalette(state) {
    if (state.bg.useCustomColors && typeof window.buildCustomPalette === 'function') {
      const cc = state.bg.customColors;
      return window.buildCustomPalette(cc.c1, cc.c2, cc.accent, cc.isDark);
    }
    return window.PALETTES[state.bg.palette] || window.PALETTES.pop;
  }

  function isLightColor(hex) {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || '#ffffff');
    if (!m) return false;
    return (parseInt(m[1], 16) * 299 + parseInt(m[2], 16) * 587 + parseInt(m[3], 16) * 114) / 1000 > 165;
  }

  // 固定配置の模様（1920×1080座標系）
  const LAYOUT = {
    cloud:    [[240, 160, 24], [1620, 260, 20], [640, 940, 26], [1320, 170, 22], [180, 620, 18]],
    bubble:   [[1720, 820, 30], [740, 310, 22], [1160, 740, 22], [420, 960, 26]],
    arrow:    [[880, 150, 26, 2, 0.5], [1780, 210, 22, 0, -0.3], [540, 520, 26, 1, 0.8], [1640, 690, 22, 3, -0.6]],
    sun:      [[1440, 880, 24, 2], [190, 340, 22, 4], [1260, 930, 22, 2]],
    spiral:   [[820, 240, 18, 0], [380, 780, 20, 1], [1220, 620, 18, 3]],
    wave:     [[120, 690, 250, 0], [1460, 360, 260, 1], [720, 960, 220, 4]],
    hexagon:  [[390, 700, 16, 2], [1590, 140, 18, 0], [1040, 900, 16, 1], [610, 270, 14, 3]],
    triangle: [[280, 420, 22, 4, 0.5], [1510, 670, 24, 2, -0.3], [960, 810, 20, 0, 0.8], [550, 280, 20, 1, -0.6], [1360, 480, 24, 3, 0.2]],
    sparkle:  [[240, 210, 18], [760, 410, 15], [1210, 260, 20], [1690, 580, 17], [480, 780, 18], [1440, 860, 16], [980, 190, 18], [1810, 150, 16]],
    heart:    [[180, 920, 22, 0, -0.2], [1740, 340, 24, 0, 0.25], [1120, 130, 18, 4, 0.15], [1520, 960, 20, 1, -0.25]],
    star:     [[120, 130, 22, 2, 0.2], [1820, 740, 24, 2, -0.3], [920, 980, 20, 4, 0.4], [1420, 120, 18, 1, 0.1]],
    note:     [[1760, 140, 26, 0, 0.15], [160, 500, 24, 1, -0.2], [1620, 930, 26, 3, 0.12]],
    sakura:   [[210, 240, 20, 0, 0.4], [1760, 180, 22, 0, -0.5], [1480, 380, 18, 1, 0.9], [320, 860, 20, 0, -0.3], [1680, 820, 24, 0, 0.6], [980, 140, 16, 1, 1.1], [1240, 950, 20, 0, -0.7]],
    ribbon:   [[180, 160, 26, 0, -0.25], [1750, 460, 28, 0, 0.2], [1340, 960, 24, 1, -0.15], [640, 120, 22, 4, 0.18]],
    paw:      [[160, 760, 24, 0, -0.3], [1780, 620, 26, 1, 0.25], [1380, 160, 22, 4, -0.2], [860, 960, 22, 0, 0.3]],
    pixelHeart: [[170, 170, 20, 1], [1760, 240, 22, 1], [1420, 940, 20, 1], [480, 960, 18, 0]],
    pixelStar:  [[1680, 140, 20, 2], [220, 880, 22, 2], [1280, 180, 18, 0], [1810, 780, 20, 3]],
    coin:       [[1720, 520, 20, 2], [140, 520, 18, 2], [1500, 120, 18, 2], [940, 980, 20, 2]],
  };

  // 1. 背景＋構図(gradient/split/sunburst/vignette)＋地紋＋模様＋透かし＋フレーム
  function drawBackground(ctx, state, pal, assets, W, H) {
    const P = window.PATTERNS;
    const rnd = makeRandom(state.bg.seed);
    const acc = (i, a) => `rgba(${pal.accents[i % pal.accents.length]},${a})`;
    const flash = state.bg.flashiness !== undefined ? Math.max(0, Math.min(100, Number(state.bg.flashiness))) : 50;
    const fNorm = flash / 100;
    const sx = W / BASE_W;
    const sy = H / BASE_H;
    const bgStyle = state.bg.bgStyle || 'gradient';

    if (assets && assets.bgImage) {
      const img = assets.bgImage;
      const scale = Math.max(W / img.width, H / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
    } else {
      const bg = ctx.createLinearGradient(0, 0, W, H);
      pal.bg.forEach((c, i) => bg.addColorStop(i / Math.max(1, pal.bg.length - 1), c));
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // 斜めスプリット背景（立ち絵側と予定側で斜めに色面切り替え）
      if (bgStyle === 'split') {
        ctx.save();
        const isLeftChar = state.character.position === 'left';
        ctx.fillStyle = pal.ui.isDark ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.30)';
        ctx.beginPath();
        if (isLeftChar) {
          ctx.moveTo(0, 0);
          ctx.lineTo(W * 0.42, 0);
          ctx.lineTo(W * 0.30, H);
          ctx.lineTo(0, H);
        } else {
          ctx.moveTo(W * 0.66, 0);
          ctx.lineTo(W, 0);
          ctx.lineTo(W, H);
          ctx.lineTo(W * 0.56, H);
        }
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = pal.ui.isDark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.75)';
        ctx.lineWidth = 6;
        ctx.beginPath();
        if (isLeftChar) {
          ctx.moveTo(W * 0.42, 0);
          ctx.lineTo(W * 0.30, H);
        } else {
          ctx.moveTo(W * 0.66, 0);
          ctx.lineTo(W * 0.56, H);
        }
        ctx.stroke();
        ctx.restore();
      }

      // サンバースト集中線（立ち絵背後を中心に放射光線）
      if (bgStyle === 'sunburst') {
        ctx.save();
        const cx = state.character.position === 'left' ? W * 0.22 : state.character.position === 'right' ? W * 0.78 : W * 0.5;
        const cy = H * 0.52;
        const maxR = Math.hypot(W, H);
        const rays = 18;
        ctx.fillStyle = pal.ui.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.22)';
        for (let i = 0; i < rays; i++) {
          const a1 = (i * 2 * Math.PI) / rays;
          const a2 = a1 + Math.PI / rays;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.arc(cx, cy, maxR, a1, a2);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // 奥行き放射グラデ（派手さに連動）
      if (fNorm > 0.05) {
        const ovScale = 0.4 + fNorm * 1.1;
        [[450 * sx, 300 * sy, 900 * Math.min(sx, sy), 0.30], [1500 * sx, 820 * sy, 960 * Math.min(sx, sy), 0.30], [W * 0.5, H * 0.5, 750 * Math.min(sx, sy), 0.24]].forEach(([x, y, r, a], i) => {
          const ov = pal.overlays[i % pal.overlays.length];
          const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(100, r));
          g.addColorStop(0, `rgba(${ov},${Math.min(0.65, a * ovScale)})`);
          g.addColorStop(1, `rgba(${ov},0)`);
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, W, H);
        });
      }

      // 光るライン（派手さ 20% 以上で表示）
      if (fNorm >= 0.2) {
        const lines = [[0, H * 0.33, W * 0.4, H * 0.33, 0], [W * 0.62, H * 0.70, W, H * 0.70, 1]];
        if (fNorm >= 0.72) {
          lines.push([0, H * 0.14, W * 0.32, H * 0.14, 2], [W * 0.68, H * 0.86, W, H * 0.86, 3]);
        }
        lines.forEach(([x1, y1, x2, y2, c]) => {
          const g = ctx.createLinearGradient(x1, y1, x2, y2);
          g.addColorStop(0, acc(c, 0));
          g.addColorStop(0.5, acc(c, Math.min(0.85, 0.35 + fNorm * 0.5)));
          g.addColorStop(1, acc(c, 0));
          ctx.strokeStyle = g;
          ctx.lineWidth = 4 + fNorm * 6;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        });
      }

      // シネマティック・ビネット
      if (bgStyle === 'vignette') {
        const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.28, W / 2, H / 2, Math.hypot(W, H) * 0.62);
        vg.addColorStop(0, 'rgba(0,0,0,0)');
        vg.addColorStop(1, pal.ui.isDark ? 'rgba(0,0,0,0.52)' : 'rgba(40,25,60,0.22)');
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, W, H);
      }
    }

    // 地紋テクスチャレイヤー
    const texFn = window.TEXTURES && window.TEXTURES[state.bg.texture];
    if (texFn && fNorm > 0.02) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, 0.28 + fNorm * 0.95);
      texFn(ctx, W, H, pal.ui.isDark);
      ctx.restore();
    }

    // 背面欧文タイポ透かし（オプション＋派手さ連動）
    if (state.bg.watermark && fNorm > 0.05) {
      const fonts = getFonts(state.meta.fontStyle);
      ctx.save();
      ctx.translate(W * 0.5, H * 0.52);
      ctx.rotate(-0.14);
      ctx.fillStyle = pal.ui.isDark ? `rgba(255,255,255,${0.04 + fNorm * 0.05})` : `rgba(255,255,255,${0.12 + fNorm * 0.14})`;
      ctx.font = `900 ${Math.round(Math.min(W, H) * 0.17)}px ${fonts.display}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const wmText = (state.meta.title || 'WEEKLY SCHEDULE').toUpperCase();
      ctx.fillText(wmText, 0, -Math.min(W, H) * 0.14);
      ctx.fillText(wmText, 0, Math.min(W, H) * 0.14);
      ctx.restore();
    }

    // 模様レイヤー
    const enabled = state.bg.patterns;
    const baseOpacity = Math.max(0, Math.min(1, state.bg.patternOpacity));
    const patAlpha = fNorm <= 0.02 ? 0 : Math.min(1, baseOpacity * (0.35 + fNorm * 0.95));
    const sizeMul = (0.78 + fNorm * 0.52) * Math.min(1, Math.min(sx, sy) * 1.15);
    const keepRatio = Math.min(1, 0.35 + fNorm * 0.95);
    const sliceLayout = (arr) => arr.slice(0, Math.max(1, Math.round(arr.length * keepRatio)));

    if (patAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = patAlpha;

      if (enabled.ringGlow) {
        const rings = [[210, 210, 120, 0], [1680, 280, 145, 1], [280, 900, 90, 2], [1600, 840, 105, 3]];
        if (fNorm >= 0.78) rings.push([960, 160, 110, 4], [960, 940, 115, 0]);
        sliceLayout(rings).forEach(([x, y, r, c]) =>
          P.ringGlow(ctx, x * sx, y * sy, r * sizeMul, pal.accents[c % pal.accents.length])
        );
      }
      if (enabled.cloud) {
        sliceLayout(LAYOUT.cloud).forEach(([x, y, s]) => P.cloud(ctx, x * sx, y * sy, s * sizeMul, pal.ui.isDark ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.52)'));
      }
      if (enabled.bubble) {
        sliceLayout(LAYOUT.bubble).forEach(([x, y, s]) => P.bubble(ctx, x * sx, y * sy, s * sizeMul, pal.ui.isDark ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.58)'));
      }
      if (enabled.arrow) {
        sliceLayout(LAYOUT.arrow).forEach(([x, y, s, c, r]) => P.arrow(ctx, x * sx, y * sy, s * sizeMul, acc(c, 0.65), r));
      }
      if (enabled.sun) {
        sliceLayout(LAYOUT.sun).forEach(([x, y, s, c]) => P.sun(ctx, x * sx, y * sy, s * sizeMul, acc(c, 0.7)));
      }
      if (enabled.spiral) {
        sliceLayout(LAYOUT.spiral).forEach(([x, y, s, c]) => P.spiral(ctx, x * sx, y * sy, s * sizeMul, acc(c, 0.6)));
      }
      if (enabled.wave) {
        sliceLayout(LAYOUT.wave).forEach(([x, y, len, c]) => P.wave(ctx, x * sx, y * sy, len * sizeMul, acc(c, 0.5)));
      }
      if (enabled.hexagon) {
        sliceLayout(LAYOUT.hexagon).forEach(([x, y, s, c]) => P.hexagon(ctx, x * sx, y * sy, s * sizeMul, acc(c, 0.6)));
      }
      if (enabled.triangle) {
        sliceLayout(LAYOUT.triangle).forEach(([x, y, s, c, r]) => P.triangle(ctx, x * sx, y * sy, s * sizeMul, acc(c, 0.6), r));
      }
      if (enabled.heart) {
        sliceLayout(LAYOUT.heart).forEach(([x, y, s, c, r]) => P.heart(ctx, x * sx, y * sy, s * sizeMul, acc(c, 0.62), r));
      }
      if (enabled.star) {
        sliceLayout(LAYOUT.star).forEach(([x, y, s, c, r]) => P.star(ctx, x * sx, y * sy, s * sizeMul, acc(c, 0.72), r));
      }
      if (enabled.note) {
        sliceLayout(LAYOUT.note).forEach(([x, y, s, c, r]) => P.note(ctx, x * sx, y * sy, s * sizeMul, acc(c, 0.68), r));
      }
      if (enabled.sakura) {
        sliceLayout(LAYOUT.sakura).forEach(([x, y, s, c, r]) => P.sakura(ctx, x * sx, y * sy, s * sizeMul, acc(c, 0.65), r));
      }
      if (enabled.ribbon) {
        sliceLayout(LAYOUT.ribbon).forEach(([x, y, s, c, r]) => P.ribbon(ctx, x * sx, y * sy, s * sizeMul, acc(c, 0.65), r));
      }
      if (enabled.paw) {
        sliceLayout(LAYOUT.paw).forEach(([x, y, s, c, r]) => P.paw(ctx, x * sx, y * sy, s * sizeMul, acc(c, 0.58), r));
      }
      if (enabled.pixelHeart) {
        sliceLayout(LAYOUT.pixelHeart).forEach(([x, y, s, c]) => P.pixelHeart(ctx, x * sx, y * sy, s * sizeMul, acc(c, 0.85)));
      }
      if (enabled.pixelStar) {
        sliceLayout(LAYOUT.pixelStar).forEach(([x, y, s, c]) => P.pixelStar(ctx, x * sx, y * sy, s * sizeMul, acc(c, 0.85)));
      }
      if (enabled.coin) {
        sliceLayout(LAYOUT.coin).forEach(([x, y, s, c]) => P.coin(ctx, x * sx, y * sy, s * sizeMul, acc(c, 0.85)));
      }
      if (enabled.confetti) {
        const confettiCount = Math.round(10 + fNorm * 62);
        for (let i = 0; i < confettiCount; i++) {
          P.confetti(ctx, rnd() * W, rnd() * H, (5 + rnd() * 9) * sizeMul, acc(Math.floor(rnd() * 5), 0.75), rnd() * Math.PI);
        }
      }
      if (enabled.dots) {
        const clusterCount = Math.round(3 + fNorm * 13);
        for (let c = 0; c < clusterCount; c++) {
          const cx = rnd() * W;
          const cy = rnd() * H;
          const n = 4 + Math.floor(rnd() * (5 + fNorm * 6));
          for (let i = 0; i < n; i++) {
            ctx.fillStyle = acc(Math.floor(rnd() * 5), 0.55);
            ctx.beginPath();
            ctx.arc(cx + (rnd() - 0.5) * 95, cy + (rnd() - 0.5) * 95, (3 + rnd() * 6) * sizeMul, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      if (enabled.sparkle) {
        sliceLayout(LAYOUT.sparkle).forEach(([x, y, s]) => P.sparkle(ctx, x * sx, y * sy, s * sizeMul, 'rgba(255,255,255,0.88)'));
        if (fNorm >= 0.65) {
          const extra = Math.round((fNorm - 0.6) * 32);
          for (let i = 0; i < extra; i++) {
            P.sparkle(ctx, rnd() * W, rnd() * H, (10 + rnd() * 14) * sizeMul, 'rgba(255,255,255,0.82)');
          }
        }
      }
      if (enabled.koinobori) {
        P.koinobori(ctx, 1360 * sx, 120 * sy, 260 * sizeMul, 102 * sizeMul, '#F46A6A', '#FBB0B5');
        P.koinobori(ctx, 1540 * sx, 230 * sy, 220 * sizeMul, 86 * sizeMul, '#5D9CEC', '#A8CCF8');
        P.koinobori(ctx, 1180 * sx, 960 * sy, 210 * sizeMul, 82 * sizeMul, '#F7A94B', '#FCD5A0');
      }

      if (fNorm >= 0.82) {
        const bokehCount = Math.round((fNorm - 0.8) * 70);
        for (let i = 0; i < bokehCount; i++) {
          const bx = rnd() * W;
          const by = rnd() * H;
          const br = 14 + rnd() * 34;
          const g = ctx.createRadialGradient(bx, by, 0, bx, by, br);
          g.addColorStop(0, 'rgba(255,255,255,0.45)');
          g.addColorStop(0.5, acc(Math.floor(rnd() * 5), 0.25));
          g.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(bx, by, br, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    }

    drawFrame(ctx, state.layout.frameStyle || 'thin', pal, W, H);
  }

  // 画面外周フレーム（7種）
  function drawFrame(ctx, frameStyle, pal, W, H) {
    if (frameStyle === 'none') return;
    ctx.save();
    const strokeCol = pal.ui.isDark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.65)';
    const accentCol = pal.ui.headerAccent;

    if (frameStyle === 'thin') {
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 3;
      roundRectPath(ctx, 22, 22, W - 44, H - 44, 26);
      ctx.stroke();
    } else if (frameStyle === 'double') {
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 3.5;
      roundRectPath(ctx, 20, 20, W - 40, H - 40, 24);
      ctx.stroke();
      ctx.strokeStyle = pal.ui.isDark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1.5;
      roundRectPath(ctx, 32, 32, W - 64, H - 64, 18);
      ctx.stroke();
    } else if (frameStyle === 'stitch') {
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 3.5;
      ctx.setLineDash([14, 10]);
      roundRectPath(ctx, 24, 24, W - 48, H - 48, 28);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (frameStyle === 'corner') {
      ctx.strokeStyle = accentCol;
      ctx.lineWidth = 5;
      ctx.lineCap = 'square';
      const pad = 26;
      const len = 56;
      const corners = [
        [pad, pad, 1, 1],
        [W - pad, pad, -1, 1],
        [pad, H - pad, 1, -1],
        [W - pad, H - pad, -1, -1],
      ];
      corners.forEach(([cx, cy, dx, dy]) => {
        ctx.beginPath();
        ctx.moveTo(cx + dx * len, cy);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx, cy + dy * len);
        ctx.stroke();
      });
    } else if (frameStyle === 'rpg') {
      ctx.strokeStyle = accentCol;
      ctx.lineWidth = 4;
      roundRectPath(ctx, 20, 20, W - 40, H - 40, 10);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 2;
      roundRectPath(ctx, 30, 30, W - 60, H - 60, 6);
      ctx.stroke();
      [[26, 26], [W - 26, 26], [26, H - 26], [W - 26, H - 26]].forEach(([dx, dy]) => {
        ctx.fillStyle = accentCol;
        ctx.beginPath();
        ctx.moveTo(dx, dy - 12);
        ctx.lineTo(dx + 12, dy);
        ctx.lineTo(dx, dy + 12);
        ctx.lineTo(dx - 12, dy);
        ctx.closePath();
        ctx.fill();
      });
    } else if (frameStyle === 'pixel') {
      ctx.strokeStyle = accentCol;
      ctx.lineWidth = 6;
      pixelRectPath(ctx, 20, 20, W - 40, H - 40, 10);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 2;
      pixelRectPath(ctx, 32, 32, W - 64, H - 64, 8);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 2. 立ち絵＋背後オーラ＋足元フェード＋ネームプレート
  let stickerCanvas = null;
  let fadeCanvas = null;
  function drawCharacter(ctx, state, pal, assets, W, H, aspect, pixelScale = 1) {
    const ch = state.character;
    if (ch.position === 'none') return;

    let areaX = W - 680;
    let areaW = 640;
    let refH = 960;
    if (aspect === '4:5') {
      areaX = ch.position === 'left' ? 30 : W - 430;
      areaW = 400;
      refH = 720;
    } else if (aspect === '1:1') {
      areaX = ch.position === 'left' ? 24 : W - 410;
      areaW = 386;
      refH = 760;
    } else if (ch.position === 'left') {
      areaX = 40;
      areaW = 640;
    } else if (ch.position === 'center') {
      areaX = 690;
      areaW = 540;
      refH = 880;
    }

    const centerX = areaX + areaW / 2 + ch.offsetX;
    const baseY = (aspect === '4:5' ? H - 70 : H) + ch.offsetY;

    // 立ち絵背後のオーラ・ステージ円
    const flash = state.bg.flashiness !== undefined ? Math.max(0, Math.min(100, Number(state.bg.flashiness))) : 50;
    if (ch.aura && flash > 5) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, 0.3 + (flash / 100) * 0.9);
      const auraY = aspect === '4:5' ? H * 0.56 : ch.position === 'center' ? 560 : H * 0.50;
      const auraR = Math.min(areaW * 0.44, ch.position === 'center' ? 240 : 280);
      const g = ctx.createRadialGradient(centerX, auraY, 20, centerX, auraY, auraR * 1.35);
      g.addColorStop(0, pal.ui.isDark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.52)');
      g.addColorStop(0.65, `rgba(${pal.accents[0]}, 0.16)`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(centerX, auraY, auraR * 1.35, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = pal.ui.isDark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(centerX, auraY, auraR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.setLineDash([10, 10]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(centerX, auraY, auraR + 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    if (!assets || !assets.charImage) {
      if (ch.showPlaceholder) {
        const fonts = getFonts(state.meta.fontStyle);
        ctx.save();
        const pad = Math.min(60, areaW * 0.1);
        const px = areaX + pad;
        const py = aspect === '16:9' ? (ch.position === 'center' ? 210 : 180) : 200;
        const pw = areaW - pad * 2;
        const ph = H - py - 120;
        ctx.setLineDash([14, 10]);
        ctx.strokeStyle = pal.ui.isDark ? 'rgba(255,255,255,0.34)' : 'rgba(255,255,255,0.85)';
        ctx.fillStyle = pal.ui.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.26)';
        ctx.lineWidth = 4;
        roundRectPath(ctx, px, py, pw, ph, 36);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = pal.ui.isDark ? 'rgba(255,255,255,0.78)' : 'rgba(70,60,85,0.68)';
        ctx.font = `800 ${aspect === '16:9' ? 30 : 24}px ${fonts.body}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('立ち絵エリア', px + pw / 2, py + ph / 2 - 20);
        ctx.font = `500 ${aspect === '16:9' ? 20 : 16}px ${fonts.body}`;
        ctx.fillText('「立ち絵」タブからPNG追加', px + pw / 2, py + ph / 2 + 22);
        ctx.restore();
      }
      if (ch.nameplate && state.meta.vtuberName) {
        drawCharacterNameplate(ctx, state, pal, centerX, aspect === '4:5' ? H - 136 : H - 96, Math.min(380, areaW - 40));
      }
      return;
    }

    const img = assets.charImage;
    const baseScale = refH / img.height;
    const scale = baseScale * ch.scale;
    const dw = img.width * scale;
    const dh = img.height * scale;

    // 足元フェード処理用ソース生成（4K出力時は pixelScale で高解像度維持）
    let drawSrc = img;
    if (ch.bottomFade) {
      const ps = Math.max(1, Math.min(2, pixelScale));
      const fw = Math.max(1, Math.ceil(dw * ps));
      const fh = Math.max(1, Math.ceil(dh * ps));
      if (!fadeCanvas) fadeCanvas = document.createElement('canvas');
      if (fadeCanvas.width !== fw || fadeCanvas.height !== fh) {
        fadeCanvas.width = fw;
        fadeCanvas.height = fh;
      }
      const fctx = fadeCanvas.getContext('2d');
      fctx.clearRect(0, 0, fw, fh);
      fctx.globalCompositeOperation = 'source-over';
      fctx.drawImage(img, 0, 0, fw, fh);
      fctx.globalCompositeOperation = 'destination-out';
      const fg = fctx.createLinearGradient(0, fh * 0.78, 0, fh);
      fg.addColorStop(0, 'rgba(0,0,0,0)');
      fg.addColorStop(1, 'rgba(0,0,0,1)');
      fctx.fillStyle = fg;
      fctx.fillRect(0, fh * 0.78, fw, fh * 0.22);
      fctx.globalCompositeOperation = 'source-over';
      drawSrc = fadeCanvas;
    }

    ctx.save();
    ctx.translate(centerX, baseY - dh / 2);
    if (ch.flipX) ctx.scale(-1, 1);

    if (ch.outline) {
      const pad = 24;
      const sw = Math.ceil(dw + pad * 2);
      const sh = Math.ceil(dh + pad * 2);
      if (!stickerCanvas) stickerCanvas = document.createElement('canvas');
      if (stickerCanvas.width !== sw || stickerCanvas.height !== sh) {
        stickerCanvas.width = sw;
        stickerCanvas.height = sh;
      }
      const sctx = stickerCanvas.getContext('2d');
      sctx.clearRect(0, 0, sw, sh);

      const strokeR = 11;
      const steps = 12;
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        sctx.drawImage(drawSrc, pad + Math.cos(a) * strokeR, pad + Math.sin(a) * strokeR, dw, dh);
      }
      sctx.globalCompositeOperation = 'source-in';
      sctx.fillStyle = '#FFFFFF';
      sctx.fillRect(0, 0, sw, sh);
      sctx.globalCompositeOperation = 'source-over';

      if (ch.shadow) {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
        ctx.shadowBlur = 24;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 12;
      }
      ctx.drawImage(stickerCanvas, -dw / 2 - pad, -dh / 2 - pad);
      ctx.shadowColor = 'transparent';
    } else if (ch.shadow) {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.30)';
      ctx.shadowBlur = 26;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 12;
    }

    ctx.drawImage(drawSrc, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();

    if (ch.nameplate && state.meta.vtuberName) {
      drawCharacterNameplate(ctx, state, pal, centerX, aspect === '4:5' ? H - 136 : H - 96, Math.min(380, areaW - 40));
    }
  }

  // 立ち絵ネームプレート（斜めリボンタグ風）
  function drawCharacterNameplate(ctx, state, pal, cx, cy, maxW) {
    const fonts = getFonts(state.meta.fontStyle);
    const name = state.meta.vtuberName || '';
    if (!name) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.045);
    ctx.font = `900 28px ${fonts.display}`;
    const tw = ctx.measureText(name).width;
    const pw = Math.min(maxW, Math.max(200, tw + 64));
    const ph = 54;

    ctx.shadowColor = 'rgba(0,0,0,0.28)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = pal.ui.headerBg;
    roundRectPath(ctx, -pw / 2, -ph / 2, pw, ph, 27);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = pal.ui.headerAccent;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = pal.ui.titleColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(fitSingleLine(ctx, name, pw - 36), 0, 2);
    ctx.restore();
  }

  // 3. カードデザイン6種（glass / clay / neubrutal / cyber / ticket / editorial）
  function drawStyledBox(ctx, x, y, w, h, r, styleType, pal, opts = {}) {
    const bg = opts.bg || pal.ui.cardBg;
    const border = opts.border || pal.ui.cardBorder;
    const isOff = Boolean(opts.isOff);
    const notchX = opts.notchX || (x + 158);

    ctx.save();
    if (styleType === 'clay') {
      // Claymorphism（ぷっくり3D・二重影・ハイライト）
      const cr = Math.max(r, 24);
      ctx.shadowColor = pal.ui.cardShadow;
      ctx.shadowBlur = isOff ? 10 : 22;
      ctx.shadowOffsetX = 6;
      ctx.shadowOffsetY = 10;
      ctx.fillStyle = bg;
      roundRectPath(ctx, x, y, w, h, cr);
      ctx.fill();
      ctx.shadowColor = 'transparent';

      // 内側ハイライト（上辺のぷっくり光沢）
      ctx.save();
      roundRectPath(ctx, x, y, w, h, cr);
      ctx.clip();
      ctx.strokeStyle = pal.ui.isDark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.95)';
      ctx.lineWidth = 8;
      roundRectPath(ctx, x + 2, y + 3, w - 4, h - 4, cr - 2);
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = isOff ? 'rgba(150,150,170,0.3)' : border;
      ctx.lineWidth = 3.5;
      roundRectPath(ctx, x, y, w, h, cr);
      ctx.stroke();
    } else if (styleType === 'neubrutal') {
      // Neubrutalism（黒太線＋45度ハードシャドウ）
      const br = 10;
      const ink = pal.ui.isDark ? border : '#1B1E2B';
      if (!isOff) {
        ctx.fillStyle = ink;
        roundRectPath(ctx, x + 8, y + 8, w, h, br);
        ctx.fill();
      }
      ctx.fillStyle = bg;
      roundRectPath(ctx, x, y, w, h, br);
      ctx.fill();
      ctx.strokeStyle = isOff ? 'rgba(120,120,140,0.45)' : ink;
      ctx.lineWidth = isOff ? 2.5 : 4.5;
      ctx.stroke();
    } else if (styleType === 'cyber') {
      // Cyber HUD（角切りポリゴン＋ネオングロー＋装飾）
      if (!isOff) {
        ctx.shadowColor = pal.ui.cardShadow;
        ctx.shadowBlur = 18;
      }
      ctx.fillStyle = bg;
      chamferRectPath(ctx, x, y, w, h, 20);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = isOff ? 'rgba(140,150,180,0.32)' : border;
      ctx.lineWidth = isOff ? 2 : 3;
      ctx.stroke();

      // 右上アクセントミニバー
      if (!isOff) {
        ctx.fillStyle = border;
        ctx.fillRect(x + w - 42, y + 6, 30, 4);
      }
    } else if (styleType === 'ticket') {
      // チケット・手帳風（上下ノッチ＋ミシン目）
      ctx.shadowColor = pal.ui.cardShadow;
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 5;
      ctx.fillStyle = bg;
      ticketRectPath(ctx, x, y, w, h, 18, notchX);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = isOff ? 'rgba(150,150,170,0.35)' : border;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      if (opts.drawPerforation) {
        ctx.strokeStyle = pal.ui.isDark ? 'rgba(255,255,255,0.22)' : 'rgba(120,100,110,0.26)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(notchX, y + 14);
        ctx.lineTo(notchX, y + h - 14);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    } else if (styleType === 'editorial') {
      // エディトリアル（極細線＋上品な余白と下線）
      ctx.shadowColor = 'rgba(0,0,0,0.08)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = bg;
      roundRectPath(ctx, x, y, w, h, 8);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = pal.ui.isDark ? 'rgba(255,255,255,0.22)' : 'rgba(40,35,55,0.16)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      if (!isOff) {
        ctx.fillStyle = border;
        ctx.fillRect(x, y + h - 4, w, 4);
      }
    } else if (styleType === 'rpg') {
      // 王道RPGメッセージウィンドウ（二重枠＋四隅ひし形＋選択カーソル風）
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 6;
      ctx.fillStyle = bg;
      roundRectPath(ctx, x, y, w, h, 10);
      ctx.fill();
      ctx.shadowColor = 'transparent';

      // 外枠（白）＋内枠（ゴールド/アクセント）
      ctx.strokeStyle = isOff ? 'rgba(160,175,210,0.4)' : '#FFFFFF';
      ctx.lineWidth = 4;
      roundRectPath(ctx, x, y, w, h, 10);
      ctx.stroke();
      ctx.strokeStyle = isOff ? 'rgba(160,175,210,0.25)' : border;
      ctx.lineWidth = 2.5;
      roundRectPath(ctx, x + 6, y + 6, w - 12, h - 12, 6);
      ctx.stroke();

      // 四隅の小さなひし形
      if (!isOff) {
        ctx.fillStyle = border;
        [[x + 8, y + 8], [x + w - 8, y + 8], [x + 8, y + h - 8], [x + w - 8, y + h - 8]].forEach(([dx, dy]) => {
          ctx.beginPath();
          ctx.moveTo(dx, dy - 5);
          ctx.lineTo(dx + 5, dy);
          ctx.lineTo(dx, dy + 5);
          ctx.lineTo(dx - 5, dy);
          ctx.closePath();
          ctx.fill();
        });
      }
    } else if (styleType === 'pixel') {
      // レトロ8bitドット枠（階段角＋ハード影＋白内枠）
      if (!isOff) {
        ctx.fillStyle = 'rgba(0,0,0,0.65)';
        pixelRectPath(ctx, x + 7, y + 7, w, h, 6);
        ctx.fill();
      }
      ctx.fillStyle = bg;
      pixelRectPath(ctx, x, y, w, h, 6);
      ctx.fill();
      ctx.strokeStyle = isOff ? 'rgba(140,140,175,0.4)' : border;
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.strokeStyle = isOff ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 2;
      pixelRectPath(ctx, x + 6, y + 6, w - 12, h - 12, 4);
      ctx.stroke();
    } else {
      // glass（すりガラス風）
      ctx.shadowColor = pal.ui.cardShadow;
      ctx.shadowBlur = 20;
      ctx.shadowOffsetY = 6;
      ctx.fillStyle = bg;
      roundRectPath(ctx, x, y, w, h, r);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = isOff
        ? (pal.ui.isDark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.5)')
        : (pal.ui.isDark ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.92)');
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.restore();
  }

  let currentHitBoxes = [];
  window.SCHEDULE_HITBOXES = [];

  function addHitBox(box) {
    currentHitBoxes.push(box);
  }

  // 4. ヘッダー6種（banner / ribbon / minimal / cyberbar / rpgbar / pixelbar）
  function drawHeader(ctx, state, pal, x, y, w) {
    const fonts = getFonts(state.meta.fontStyle);
    const hStyle = state.layout.headerStyle || 'banner';
    const h = 112;
    addHitBox({ kind: 'meta-title', x: x + 20, y: y + 10, w: w * 0.58, h: 58, label: 'タイトル' });
    addHitBox({ kind: 'meta-dateRange', x: x + w * 0.60, y: y + 18, w: w * 0.38, h: 72, label: '期間' });
    const badgeTextColor = isLightColor(pal.ui.headerAccent) ? '#14192E' : '#FFFFFF';
    const subParts = [state.meta.vtuberName, state.meta.hashtag].filter(Boolean).join('   /   ');

    if (hStyle === 'minimal') {
      // マガジン風（枠なし・大見出し＋アンダーライン）
      ctx.save();
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      drawStyledTitle(ctx, state.meta.title || 'WEEKLY SCHEDULE', x + 8, y + 40, w * 0.60, `900 50px ${fonts.display}`, pal, state.meta.titleStyle);

      ctx.fillStyle = pal.ui.subtitleColor;
      ctx.font = `700 21px ${fonts.body}`;
      ctx.fillText(fitSingleLine(ctx, subParts, w * 0.60), x + 10, y + 84);

      if (state.meta.dateRange) {
        ctx.textAlign = 'right';
        ctx.fillStyle = pal.ui.headerAccent;
        ctx.font = `800 26px ${fonts.display}`;
        ctx.fillText(fitSingleLine(ctx, state.meta.dateRange, w * 0.44), x + w - 8, y + 48);
      }

      // 下線アクセント
      ctx.fillStyle = pal.ui.headerAccent;
      ctx.fillRect(x + 8, y + h - 8, w - 16, 4);
      ctx.restore();
      return;
    }

    if (hStyle === 'ribbon') {
      // リボン・ステッカー風（背後に斜めアクセントプレート＋立体カード）
      ctx.save();
      ctx.translate(x + w / 2, y + h / 2);
      ctx.rotate(-0.008);
      ctx.fillStyle = pal.ui.headerAccent;
      roundRectPath(ctx, -w / 2 + 8, -h / 2 + 10, w - 16, h - 8, 26);
      ctx.fill();
      ctx.rotate(0.008);
      ctx.translate(-(x + w / 2), -(y + h / 2));

      drawStyledBox(ctx, x, y, w, h - 4, 24, state.layout.cardStyle, pal, {
        bg: pal.ui.headerBg,
        border: pal.ui.headerAccent,
      });

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      drawStyledTitle(ctx, state.meta.title || 'WEEKLY SCHEDULE', x + 36, y + 42, w * 0.56, `900 44px ${fonts.display}`, pal, state.meta.titleStyle);

      ctx.fillStyle = pal.ui.subtitleColor;
      ctx.font = `700 21px ${fonts.body}`;
      ctx.fillText(fitSingleLine(ctx, subParts, w * 0.56), x + 38, y + 82);

      if (state.meta.dateRange) {
        ctx.font = `800 25px ${fonts.display}`;
        const tw = ctx.measureText(state.meta.dateRange).width;
        const bw = Math.min(w * 0.38, tw + 48);
        const bx = x + w - bw - 26;
        const by = y + 26;
        ctx.fillStyle = pal.ui.headerAccent;
        roundRectPath(ctx, bx, by, bw, 54, 27);
        ctx.fill();
        ctx.fillStyle = badgeTextColor;
        ctx.textAlign = 'center';
        ctx.fillText(fitSingleLine(ctx, state.meta.dateRange, bw - 28), bx + bw / 2, by + 28);
      }
      ctx.restore();
      return;
    }

    if (hStyle === 'cyberbar') {
      // サイバーHUDバー
      ctx.save();
      drawStyledBox(ctx, x, y, w, h, 0, 'cyber', pal, {
        bg: pal.ui.headerBg,
        border: pal.ui.headerAccent,
      });

      // 左デコレーションスラッシュ
      ctx.fillStyle = pal.ui.headerAccent;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(x + 24 + i * 14, y + 24);
        ctx.lineTo(x + 32 + i * 14, y + 24);
        ctx.lineTo(x + 22 + i * 14, y + h - 24);
        ctx.lineTo(x + 14 + i * 14, y + h - 24);
        ctx.closePath();
        ctx.fill();
      }

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      drawStyledTitle(ctx, state.meta.title || 'WEEKLY SCHEDULE', x + 76, y + 43, w * 0.55, `900 40px ${fonts.display}`, pal, state.meta.titleStyle);

      ctx.fillStyle = pal.ui.subtitleColor;
      ctx.font = `700 21px ${fonts.body}`;
      ctx.fillText(fitSingleLine(ctx, subParts, w * 0.55), x + 76, y + 83);

      if (state.meta.dateRange) {
        ctx.font = `800 24px ${fonts.display}`;
        const tw = ctx.measureText(state.meta.dateRange).width;
        const bw = Math.min(w * 0.37, tw + 46);
        const bx = x + w - bw - 26;
        const by = y + 29;
        ctx.fillStyle = pal.ui.headerAccent;
        chamferRectPath(ctx, bx, by, bw, 54, 12);
        ctx.fill();
        ctx.fillStyle = badgeTextColor;
        ctx.textAlign = 'center';
        ctx.fillText(fitSingleLine(ctx, state.meta.dateRange, bw - 24), bx + bw / 2, by + 28);
      }
      ctx.restore();
      return;
    }

    if (hStyle === 'rpgbar') {
      // RPGクエストヘッダー（二重金枠＋ステータス風装飾）
      ctx.save();
      drawStyledBox(ctx, x, y, w, h, 10, 'rpg', pal, {
        bg: pal.ui.headerBg,
        border: pal.ui.headerAccent,
      });

      // 左カーソル三角
      ctx.fillStyle = pal.ui.headerAccent;
      ctx.beginPath();
      ctx.moveTo(x + 28, y + 32);
      ctx.lineTo(x + 48, y + 44);
      ctx.lineTo(x + 28, y + 56);
      ctx.closePath();
      ctx.fill();

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      drawStyledTitle(ctx, state.meta.title || 'WEEKLY SCHEDULE', x + 62, y + 44, w * 0.54, `900 40px ${fonts.display}`, pal, state.meta.titleStyle);

      ctx.fillStyle = pal.ui.subtitleColor;
      ctx.font = `700 21px ${fonts.body}`;
      ctx.fillText(fitSingleLine(ctx, subParts, w * 0.54), x + 62, y + 83);

      if (state.meta.dateRange) {
        const bw = Math.min(w * 0.37, 430);
        const bx = x + w - bw - 26;
        const by = y + 24;
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.fillRect(bx, by, bw, 64);
        ctx.strokeStyle = pal.ui.headerAccent;
        ctx.lineWidth = 3;
        ctx.strokeRect(bx, by, bw, 64);

        ctx.fillStyle = pal.ui.headerAccent;
        ctx.font = `800 22px ${fonts.display}`;
        ctx.textAlign = 'center';
        ctx.fillText(fitSingleLine(ctx, state.meta.dateRange, bw - 24), bx + bw / 2, by + 25);

        // ミニHP風ゲージ装飾
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.fillRect(bx + 18, by + 44, bw - 36, 10);
        ctx.fillStyle = '#4ADE80';
        ctx.fillRect(bx + 18, by + 44, (bw - 36) * 0.85, 10);
      }
      ctx.restore();
      return;
    }

    if (hStyle === 'pixelbar') {
      // 8bitアーケードバー
      ctx.save();
      drawStyledBox(ctx, x, y, w, h, 0, 'pixel', pal, {
        bg: pal.ui.headerBg,
        border: pal.ui.headerAccent,
      });

      ctx.fillStyle = pal.ui.headerAccent;
      ctx.font = `700 16px ${fonts.display}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('▶ 1P SCHEDULE', x + 28, y + 24);

      drawStyledTitle(ctx, state.meta.title || 'WEEKLY SCHEDULE', x + 28, y + 58, w * 0.56, `900 36px ${fonts.display}`, pal, state.meta.titleStyle);

      ctx.fillStyle = pal.ui.subtitleColor;
      ctx.font = `700 19px ${fonts.body}`;
      ctx.fillText(fitSingleLine(ctx, subParts, w * 0.56), x + 28, y + 90);

      if (state.meta.dateRange) {
        ctx.font = `800 22px ${fonts.display}`;
        const tw = ctx.measureText(state.meta.dateRange).width;
        const bw = Math.min(w * 0.37, tw + 44);
        const bx = x + w - bw - 24;
        const by = y + 28;
        ctx.fillStyle = pal.ui.headerAccent;
        pixelRectPath(ctx, bx, by, bw, 56, 5);
        ctx.fill();
        ctx.fillStyle = badgeTextColor;
        ctx.textAlign = 'center';
        ctx.fillText(fitSingleLine(ctx, state.meta.dateRange, bw - 24), bx + bw / 2, by + 29);
      }
      ctx.restore();
      return;
    }

    // デフォルト：banner（モダン帯）
    drawStyledBox(ctx, x, y, w, h, 24, state.layout.cardStyle, pal, {
      bg: pal.ui.headerBg,
      border: pal.ui.headerAccent,
    });

    ctx.save();
    ctx.fillStyle = pal.ui.headerAccent;
    roundRectPath(ctx, x + 22, y + 22, 12, h - 44, 6);
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const titleMaxW = w * 0.56;
    drawStyledTitle(ctx, state.meta.title || 'WEEKLY SCHEDULE', x + 52, y + 44, titleMaxW, `900 42px ${fonts.display}`, pal, state.meta.titleStyle);

    ctx.fillStyle = pal.ui.subtitleColor;
    ctx.font = `700 22px ${fonts.body}`;
    ctx.fillText(fitSingleLine(ctx, subParts, titleMaxW), x + 52, y + 84);

    if (state.meta.dateRange) {
      ctx.font = `800 25px ${fonts.display}`;
      const textW = ctx.measureText(state.meta.dateRange).width;
      const badgeW = Math.min(w * 0.38, textW + 48);
      const badgeH = 54;
      const bx = x + w - badgeW - 26;
      const by = y + (h - badgeH) / 2;

      ctx.fillStyle = pal.ui.headerAccent;
      roundRectPath(ctx, bx, by, badgeW, badgeH, 27);
      ctx.fill();

      ctx.fillStyle = badgeTextColor;
      ctx.textAlign = 'center';
      ctx.fillText(fitSingleLine(ctx, state.meta.dateRange, badgeW - 28), bx + badgeW / 2, by + badgeH / 2 + 1);
    }
    ctx.restore();
  }

  // 5. 1日分の横長カード（立ち絵左右レイアウト用）
  function drawDayRowCard(ctx, day, idx, state, pal, x, y, w, h) {
    const fonts = getFonts(state.meta.fontStyle);
    const isOff = day.status === 'off';
    const isSpecial = day.status === 'special';
    const isCollab = day.status === 'collab';
    const isTbd = day.status === 'tbd';

    const cardBg = isOff ? pal.ui.offBg : isSpecial ? pal.ui.specialBg : pal.ui.cardBg;
    const cardBorder = isSpecial ? pal.ui.specialBorder : pal.ui.cardBorder;

    drawStyledBox(ctx, x, y, w, h, 20, state.layout.cardStyle, pal, {
      bg: cardBg,
      border: cardBorder,
      isOff,
      notchX: x + 158,
      drawPerforation: true,
    });

    ctx.save();
    const dayColor = idx === 5 ? pal.ui.satColor : idx === 6 ? pal.ui.sunColor : pal.ui.weekdayColor;

    // 左端カラーストリップ
    ctx.fillStyle = isOff ? 'rgba(150,150,170,0.4)' : isSpecial ? pal.ui.specialBorder : dayColor;
    roundRectPath(ctx, x + 14, y + 15, 10, h - 30, 5);
    ctx.fill();

    // 日付＋曜日
    const dateCenterX = x + 94;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = isOff ? pal.ui.offText : dayColor;
    ctx.font = `900 30px ${fonts.body}`;
    ctx.fillText(day.weekday, dateCenterX, y + h * 0.36);

    ctx.fillStyle = isOff ? pal.ui.offText : pal.ui.subTextColor;
    ctx.font = `700 21px ${fonts.display}`;
    ctx.fillText(day.date || '', dateCenterX, y + h * 0.72);

    if (state.layout.cardStyle !== 'ticket') {
      ctx.strokeStyle = pal.ui.isDark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.09)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 158, y + 18);
      ctx.lineTo(x + 158, y + h - 18);
      ctx.stroke();
    }

    if (isOff) {
      ctx.textAlign = 'left';
      ctx.fillStyle = pal.ui.offText;
      ctx.font = `800 28px ${fonts.body}`;
      ctx.fillText(day.title || 'おやすみ / OFF', x + 186, y + h / 2 + 1);
      addHitBox({ kind: 'day-title', dayIdx: idx, x: x + 174, y: y + 14, w: w - 196, h: h - 28, label: `${day.weekday}曜のタイトル` });
      if (day.note) {
        ctx.font = `600 20px ${fonts.body}`;
        ctx.textAlign = 'right';
        ctx.fillText(fitSingleLine(ctx, day.note, 340), x + w - 28, y + h / 2 + 1);
        addHitBox({ kind: 'day-note', dayIdx: idx, x: x + w - 360, y: y + 14, w: 340, h: h - 28, label: `${day.weekday}曜の補足` });
      }
      ctx.restore();
      return;
    }

    // 時間＋タグ列
    const infoX = x + 180;
    const timeText = isTbd ? (day.time || '時間未定') : (day.time || '');
    const timeBg = isSpecial ? pal.ui.specialBorder : isCollab ? '#FF7B54' : pal.ui.timeBg;
    const timeFg = isLightColor(timeBg) ? '#14192E' : '#FFFFFF';

    if (timeText) {
      ctx.fillStyle = timeBg;
      if (state.layout.cardStyle === 'cyber') {
        chamferRectPath(ctx, infoX, y + 16, 150, 38, 9);
      } else {
        roundRectPath(ctx, infoX, y + 16, 150, 38, 19);
      }
      ctx.fill();

      ctx.fillStyle = timeFg;
      ctx.font = `800 22px ${fonts.display}`;
      ctx.textAlign = 'center';
      ctx.fillText(fitSingleLine(ctx, timeText, 134), infoX + 75, y + 36);
    }
    addHitBox({ kind: 'day-time', dayIdx: idx, x: infoX, y: y + 12, w: 150, h: 44, label: `${day.weekday}曜の時間` });

    const tagLabel = day.tag || (isCollab ? 'コラボ' : isSpecial ? '特別配信' : isTbd ? 'ゲリラ' : '');
    if (tagLabel) {
      ctx.fillStyle = pal.ui.tagBg;
      roundRectPath(ctx, infoX, y + 60, 150, 30, 15);
      ctx.fill();
      ctx.fillStyle = pal.ui.tagText;
      ctx.font = `700 18px ${fonts.body}`;
      ctx.fillText(fitSingleLine(ctx, tagLabel, 134), infoX + 75, y + 76);
    }
    addHitBox({ kind: 'day-tag', dayIdx: idx, x: infoX, y: y + 58, w: 150, h: 34, label: `${day.weekday}曜のタグ` });

    // タイトル＋補足（1日2枠対応＋プラットフォームアイコン対応）
    const contentX = infoX + 174;
    const hasPf = day.platform && day.platform !== 'none';
    const contentW = w - (contentX - x) - (isSpecial ? 68 : 28) - (hasPf ? 34 : 0);
    const textStartX = hasPf ? contentX + 34 : contentX;
    ctx.textAlign = 'left';

    if (hasPf && typeof window.drawPlatformIcon === 'function') {
      window.drawPlatformIcon(ctx, day.platform, contentX + 12, y + (day.secondSlot && day.secondSlot.enabled ? h * 0.30 : h * 0.5), 24);
    }

    if (day.secondSlot && day.secondSlot.enabled) {
      // 上下2枠表示
      ctx.fillStyle = pal.ui.textColor;
      ctx.font = `800 24px ${fonts.body}`;
      if (day.title) {
        ctx.fillText(fitSingleLine(ctx, day.title, contentW), textStartX, y + h * 0.30);
      }
      addHitBox({ kind: 'day-title', dayIdx: idx, x: contentX, y: y + 8, w: w - (contentX - x) - 20, h: h * 0.44, label: `${day.weekday}曜 1枠目タイトル` });

      const s2Time = day.secondSlot.time || '';
      let s2tw = 0;
      if (s2Time) {
        ctx.fillStyle = pal.ui.headerAccent;
        ctx.font = `800 18px ${fonts.display}`;
        s2tw = ctx.measureText(s2Time).width + 18;
        roundRectPath(ctx, contentX, y + h * 0.58, s2tw, 28, 14);
        ctx.fill();
        ctx.fillStyle = isLightColor(pal.ui.headerAccent) ? '#14192E' : '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.fillText(s2Time, contentX + s2tw / 2, y + h * 0.58 + 15);
      }
      addHitBox({ kind: 'day-second-time', dayIdx: idx, x: contentX, y: y + h * 0.54, w: Math.max(s2tw + 4, 88), h: h * 0.40, label: `${day.weekday}曜 2枠目時間` });

      const s2TitleX = s2tw ? contentX + s2tw + 12 : contentX;
      ctx.textAlign = 'left';
      ctx.fillStyle = pal.ui.textColor;
      ctx.font = `700 22px ${fonts.body}`;
      if (day.secondSlot.title) {
        ctx.fillText(fitSingleLine(ctx, day.secondSlot.title, w - (s2TitleX - x) - 28), s2TitleX, y + h * 0.58 + 15);
      }
      addHitBox({ kind: 'day-second-title', dayIdx: idx, x: s2tw ? contentX + s2tw + 8 : contentX + 92, y: y + h * 0.54, w: w - ((s2tw ? contentX + s2tw + 8 : contentX + 92) - x) - 20, h: h * 0.40, label: `${day.weekday}曜 2枠目タイトル` });
    } else if (day.note) {
      ctx.fillStyle = pal.ui.textColor;
      ctx.font = `800 29px ${fonts.body}`;
      if (day.title) {
        ctx.fillText(fitSingleLine(ctx, day.title, contentW), textStartX, y + h * 0.37);
      }
      addHitBox({ kind: 'day-title', dayIdx: idx, x: contentX, y: y + 10, w: w - (contentX - x) - 24, h: h * 0.48, label: `${day.weekday}曜のタイトル` });
      ctx.fillStyle = pal.ui.subTextColor;
      ctx.font = `600 20px ${fonts.body}`;
      ctx.fillText(fitSingleLine(ctx, day.note, contentW), textStartX, y + h * 0.74);
      addHitBox({ kind: 'day-note', dayIdx: idx, x: contentX, y: y + h * 0.58, w: w - (contentX - x) - 24, h: h * 0.36, label: `${day.weekday}曜の補足` });
    } else {
      if (day.title) {
        ctx.fillStyle = pal.ui.textColor;
        ctx.font = `800 30px ${fonts.body}`;
        const lines = wrapText(ctx, day.title, contentW, 2);
        if (lines.length === 1) {
          ctx.fillText(lines[0], textStartX, y + h / 2 + 1);
        } else {
          ctx.font = `800 24px ${fonts.body}`;
          const lines2 = wrapText(ctx, day.title, contentW, 2);
          ctx.fillText(lines2[0], textStartX, y + h * 0.34);
          ctx.fillText(lines2[1] || '', textStartX, y + h * 0.69);
        }
      }
      addHitBox({ kind: 'day-title', dayIdx: idx, x: contentX, y: y + 10, w: w - (contentX - x) - 24, h: h - 20, label: `${day.weekday}曜のタイトル` });
    }

    if (isSpecial) {
      window.PATTERNS.star(ctx, x + w - 38, y + h / 2, 18, pal.ui.specialBorder, 0);
    }
    ctx.restore();
  }

  // 6. グリッドカード（立ち絵なし2列 & 中央立ち絵レイアウト用）
  function drawDayGridCard(ctx, day, idx, state, pal, x, y, w, h, compact = false) {
    const fonts = getFonts(state.meta.fontStyle);
    const isOff = day.status === 'off';
    const isSpecial = day.status === 'special';
    const isCollab = day.status === 'collab';
    const isTbd = day.status === 'tbd';

    const cardBg = isOff ? pal.ui.offBg : isSpecial ? pal.ui.specialBg : pal.ui.cardBg;
    const cardBorder = isSpecial ? pal.ui.specialBorder : pal.ui.cardBorder;

    drawStyledBox(ctx, x, y, w, h, 22, state.layout.cardStyle, pal, {
      bg: cardBg,
      border: cardBorder,
      isOff,
      notchX: x + w * 0.45,
      drawPerforation: false,
    });

    ctx.save();
    const dayColor = idx === 5 ? pal.ui.satColor : idx === 6 ? pal.ui.sunColor : pal.ui.weekdayColor;

    const isTight = h <= 148;
    const topH = isTight ? 44 : 52;
    ctx.fillStyle = isOff ? 'rgba(150,150,170,0.4)' : isSpecial ? pal.ui.specialBorder : dayColor;
    roundRectPath(ctx, x + 16, y + (isTight ? 12 : 16), 10, isTight ? 30 : 34, 5);
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isOff ? pal.ui.offText : dayColor;
    ctx.font = `900 ${compact ? 25 : 29}px ${fonts.display}`;
    ctx.fillText(day.date ? `${day.date} (${day.weekday})` : `${day.weekday}曜`, x + 36, y + (isTight ? 28 : 34));

    if (!isOff) {
      const timeText = isTbd ? (day.time || '時間未定') : (day.time || '');
      const timeBg = isSpecial ? pal.ui.specialBorder : isCollab ? '#FF7B54' : pal.ui.timeBg;
      const timeFg = isLightColor(timeBg) ? '#14192E' : '#FFFFFF';
      ctx.font = `800 ${compact ? 20 : 22}px ${fonts.display}`;
      const tw = timeText ? Math.max(compact ? 104 : 124, ctx.measureText(timeText).width + 28) : (compact ? 104 : 124);
      const tx = x + w - tw - 18;
      if (timeText) {
        ctx.fillStyle = timeBg;
        if (state.layout.cardStyle === 'cyber') {
          chamferRectPath(ctx, tx, y + 16, tw, 36, 8);
        } else {
          roundRectPath(ctx, tx, y + 16, tw, 36, 18);
        }
        ctx.fill();
        ctx.fillStyle = timeFg;
        ctx.textAlign = 'center';
        ctx.fillText(timeText, tx + tw / 2, y + 35);
      }
      addHitBox({ kind: 'day-time', dayIdx: idx, x: tx, y: y + 12, w: tw, h: 42, label: `${day.weekday}曜の時間` });

      const tagLabel = day.tag || (isCollab ? 'コラボ' : isSpecial ? '特別配信' : isTbd ? 'ゲリラ' : '');
      if (tagLabel) {
        ctx.font = `700 ${compact ? 16 : 18}px ${fonts.body}`;
        const tagW = Math.max(76, ctx.measureText(tagLabel).width + 22);
        const tagX = tx - tagW - 8;
        if (tagX > x + 190) {
          ctx.fillStyle = pal.ui.tagBg;
          roundRectPath(ctx, tagX, y + 19, tagW, 30, 15);
          ctx.fill();
          ctx.fillStyle = pal.ui.tagText;
          ctx.fillText(tagLabel, tagX + tagW / 2, y + 35);
          addHitBox({ kind: 'day-tag', dayIdx: idx, x: tagX, y: y + 14, w: tagW, h: 38, label: `${day.weekday}曜のタグ` });
        }
      }
    }

    ctx.strokeStyle = pal.ui.isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 18, y + topH + 10);
    ctx.lineTo(x + w - 18, y + topH + 10);
    ctx.stroke();

    ctx.textAlign = 'left';
    if (isOff) {
      ctx.fillStyle = pal.ui.offText;
      ctx.font = `800 ${compact ? 26 : 30}px ${fonts.body}`;
      ctx.fillText(day.title || 'おやすみ / OFF', x + 24, y + topH + 52);
      addHitBox({ kind: 'day-title', dayIdx: idx, x: x + 16, y: y + topH + 14, w: w - 32, h: h - topH - 24, label: `${day.weekday}曜のタイトル` });
      if (day.note) {
        ctx.font = `600 19px ${fonts.body}`;
        ctx.fillText(fitSingleLine(ctx, day.note, w - 48), x + 24, y + topH + 90);
      }
    } else {
      const hasPf = day.platform && day.platform !== 'none';
      const pfOff = hasPf ? 30 : 0;
      if (hasPf && typeof window.drawPlatformIcon === 'function') {
        window.drawPlatformIcon(ctx, day.platform, x + 36, y + topH + 40, 22);
      }

      if (day.secondSlot && day.secondSlot.enabled) {
        ctx.fillStyle = pal.ui.textColor;
        ctx.font = `800 ${compact ? 22 : 25}px ${fonts.body}`;
        if (day.title) {
          ctx.fillText(fitSingleLine(ctx, day.title, w - 48 - pfOff), x + 24 + pfOff, y + topH + 38);
        }
        addHitBox({ kind: 'day-title', dayIdx: idx, x: x + 18, y: y + topH + 14, w: w - 36, h: 46, label: `${day.weekday}曜 1枠目タイトル` });

        const s2Time = day.secondSlot.time || '';
        let s2tw = 0;
        if (s2Time) {
          ctx.fillStyle = pal.ui.headerAccent;
          ctx.font = `800 17px ${fonts.display}`;
          s2tw = ctx.measureText(s2Time).width + 16;
          roundRectPath(ctx, x + 24, y + topH + 66, s2tw, 26, 13);
          ctx.fill();
          ctx.fillStyle = isLightColor(pal.ui.headerAccent) ? '#14192E' : '#FFFFFF';
          ctx.textAlign = 'center';
          ctx.fillText(s2Time, x + 24 + s2tw / 2, y + topH + 80);
        }
        addHitBox({ kind: 'day-second-time', dayIdx: idx, x: x + 20, y: y + topH + 62, w: Math.max(s2tw + 8, 84), h: 36, label: `${day.weekday}曜 2枠目時間` });

        const s2TitleX = s2tw ? x + 34 + s2tw : x + 24;
        ctx.textAlign = 'left';
        ctx.fillStyle = pal.ui.textColor;
        ctx.font = `700 ${compact ? 20 : 22}px ${fonts.body}`;
        if (day.secondSlot.title) {
          ctx.fillText(fitSingleLine(ctx, day.secondSlot.title, w - (s2TitleX - x) - 24), s2TitleX, y + topH + 80);
        }
        addHitBox({ kind: 'day-second-title', dayIdx: idx, x: s2tw ? x + 30 + s2tw : x + 104, y: y + topH + 62, w: w - ((s2tw ? x + 30 + s2tw : x + 104) - x) - 18, h: 36, label: `${day.weekday}曜 2枠目タイトル` });
      } else {
        if (day.title) {
          ctx.fillStyle = pal.ui.textColor;
          ctx.font = `800 ${isTight ? 23 : compact ? 25 : 29}px ${fonts.body}`;
          const lines = wrapText(ctx, day.title, w - 48 - pfOff, isTight && day.note ? 1 : 2);
          const line1Y = y + topH + (isTight ? 32 : lines.length > 1 ? 40 : 48);
          ctx.fillText(lines[0] || '', x + 24 + pfOff, line1Y);
          if (lines[1]) {
            ctx.fillText(lines[1], x + 24 + pfOff, line1Y + 32);
          }
        }
        addHitBox({ kind: 'day-title', dayIdx: idx, x: x + 16, y: y + topH + 12, w: w - 32, h: day.note ? (h - topH - 46) : (h - topH - 20), label: `${day.weekday}曜のタイトル` });
        if (day.note) {
          ctx.fillStyle = pal.ui.subTextColor;
          ctx.font = `600 ${isTight ? 17 : 19}px ${fonts.body}`;
          ctx.fillText(fitSingleLine(ctx, day.note, w - 48), x + 24, y + h - (isTight ? 16 : 22));
          addHitBox({ kind: 'day-note', dayIdx: idx, x: x + 16, y: y + h - 36, w: w - 32, h: 30, label: `${day.weekday}曜の補足` });
        }
      }
    }
    ctx.restore();
  }

  function drawInfoBox(ctx, state, pal, x, y, w, h) {
    const fonts = getFonts(state.meta.fontStyle);
    drawStyledBox(ctx, x, y, w, h, 22, state.layout.cardStyle, pal, {
      bg: pal.ui.headerBg,
      border: pal.ui.headerAccent,
    });
    ctx.save();
    ctx.fillStyle = pal.ui.headerAccent;
    ctx.font = `900 22px ${fonts.display}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('★ INFORMATION / MEMO', x + 24, y + 34);

    ctx.fillStyle = pal.ui.textColor;
    ctx.font = `600 20px ${fonts.body}`;
    const memoLines = wrapText(ctx, state.meta.footerNote || '予定は変更になる場合があります。最新情報はXでお知らせします！', w - 48, 3);
    memoLines.forEach((line, i) => {
      ctx.fillText(line, x + 24, y + 74 + i * 30);
    });
    ctx.restore();
  }

  function drawFooter(ctx, state, pal, x, y, w) {
    const fonts = getFonts(state.meta.fontStyle);
    const h = 48;
    ctx.save();
    ctx.fillStyle = pal.ui.footerBg;
    if (state.layout.cardStyle === 'cyber') {
      chamferRectPath(ctx, x, y, w, h, 12);
    } else {
      roundRectPath(ctx, x, y, w, h, 24);
    }
    ctx.fill();

    ctx.fillStyle = pal.ui.subTextColor;
    ctx.font = `600 20px ${fonts.body}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const leftText = state.meta.footerNote || '※配信予定は変更になる場合があります';
    ctx.fillText(fitSingleLine(ctx, leftText, w * 0.68), x + 26, y + h / 2 + 1);

    if (state.meta.snsId) {
      ctx.fillStyle = pal.ui.headerAccent;
      ctx.font = `800 21px ${fonts.display}`;
      ctx.textAlign = 'right';
      ctx.fillText(fitSingleLine(ctx, state.meta.snsId, w * 0.28), x + w - 26, y + h / 2 + 1);
    }
    ctx.restore();
  }

  // 7. 配信スタンプ描画レイヤー（内蔵スタンプ＋カスタムPNG画像＋自由テキストスタンプ）
  function drawStamps(ctx, state, pal, assets, options) {
    const stamps = state.stamps || [];
    const selectedId = options && options.hideSelection ? null : (options && options.selectedStampId);

    stamps.forEach((st) => {
      ctx.save();
      ctx.translate(st.x, st.y);
      ctx.rotate(((st.rotation || 0) * Math.PI) / 180);

      if (st.type === 'image' && assets && assets.stampImages && assets.stampImages[st.imageId]) {
        const img = assets.stampImages[st.imageId];
        const ratio = img.width / img.height;
        const h = st.size;
        const w = h * ratio;
        ctx.shadowColor = 'rgba(0,0,0,0.28)';
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 5;
        ctx.drawImage(img, -w / 2, -h / 2, w, h);
      } else if (st.type === 'text' && typeof window.drawTextStamp === 'function') {
        window.drawTextStamp(ctx, st.text, st.textStyle || 'sticker', st.size, pal.ui.headerAccent);
      } else if (st.type === 'builtin' && typeof window.drawBuiltinStamp === 'function') {
        window.drawBuiltinStamp(ctx, st.stampId, st.size);
      }

      if (selectedId && st.id === selectedId) {
        ctx.shadowColor = 'transparent';
        const bw = st.size * 1.75;
        const bh = st.size * 1.1;
        ctx.strokeStyle = '#FF2E93';
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
        ctx.setLineDash([]);
      }
      ctx.restore();
    });
  }

  // メイン描画（16:9 / 4:5 縦長 / 1:1 正方形マルチアスペクト対応）
  window.renderSchedule = function renderSchedule(canvas, state, assets, options = {}) {
    const ctx = canvas.getContext('2d');
    const pal = resolvePalette(state);
    const outW = Number(state.layout.width) || 1920;
    const outH = Number(state.layout.height) || 1080;
    const { W, H, aspect } = getLogicalSize(state);

    if (canvas.width !== outW || canvas.height !== outH) {
      canvas.width = outW;
      canvas.height = outH;
    }

    currentHitBoxes = [];
    ctx.save();
    ctx.clearRect(0, 0, outW, outH);
    ctx.scale(outW / W, outH / H);

    // 1. 背景＋構図＋地紋＋透かし＋模様＋フレーム
    drawBackground(ctx, state, pal, assets, W, H);

    // 2. 立ち絵
    drawCharacter(ctx, state, pal, assets, W, H, aspect, outW / W);

    // 3. アスペクト比＆構図別レイアウト
    const pos = state.character.position;
    if (aspect === '4:5') {
      // 縦長 1080×1350（スマホX向け）
      const padX = 48;
      const fullW = W - padX * 2;
      drawHeader(ctx, state, pal, padX, 46, fullW);

      if (pos === 'none') {
        const startY = 186;
        const rowH = 140;
        const gapY = 14;
        state.days.forEach((day, i) => {
          drawDayRowCard(ctx, day, i, state, pal, padX, startY + i * (rowH + gapY), fullW, rowH);
        });
      } else {
        const schedW = 630;
        const schedX = pos === 'left' ? W - padX - schedW : padX;
        const startY = 186;
        const rowH = 140;
        const gapY = 14;
        state.days.forEach((day, i) => {
          drawDayGridCard(ctx, day, i, state, pal, schedX, startY + i * (rowH + gapY), schedW, rowH, true);
        });
      }
      drawFooter(ctx, state, pal, padX, H - 82, fullW);
    } else if (aspect === '1:1') {
      // 正方形 1080×1080
      const padX = 44;
      const fullW = W - padX * 2;
      drawHeader(ctx, state, pal, padX, 42, fullW);

      if (pos === 'none') {
        const gapX = 18;
        const gapY = 16;
        const colW = (fullW - gapX) / 2;
        const rowH = 184;
        const startY = 178;
        state.days.forEach((day, i) => {
          const col = i < 4 ? 0 : 1;
          const row = i < 4 ? i : i - 4;
          drawDayGridCard(ctx, day, i, state, pal, padX + col * (colW + gapX), startY + row * (rowH + gapY), colW, rowH, true);
        });
        drawInfoBox(ctx, state, pal, padX + colW + gapX, startY + 3 * (rowH + gapY), colW, rowH);
      } else {
        const schedW = 610;
        const schedX = pos === 'left' ? W - padX - schedW : padX;
        const startY = 176;
        const rowH = 104;
        const gapY = 11;
        state.days.forEach((day, i) => {
          drawDayRowCard(ctx, day, i, state, pal, schedX, startY + i * (rowH + gapY), schedW, rowH);
        });
      }
      drawFooter(ctx, state, pal, padX, H - 78, fullW);
    } else if (pos === 'none') {
      const padX = 72;
      const fullW = W - padX * 2;
      drawHeader(ctx, state, pal, padX, 54, fullW);

      const gapX = 28;
      const gapY = 20;
      const colW = (fullW - gapX) / 2;
      const rowH = 178;
      const startY = 192;
      const swap = Boolean(state.layout.swapSides);

      state.days.forEach((day, i) => {
        const baseCol = i < 4 ? 0 : 1;
        const col = swap ? 1 - baseCol : baseCol;
        const row = i < 4 ? i : i - 4;
        drawDayGridCard(ctx, day, i, state, pal, padX + col * (colW + gapX), startY + row * (rowH + gapY), colW, rowH, false);
      });
      const infoCol = swap ? 0 : 1;
      drawInfoBox(ctx, state, pal, padX + infoCol * (colW + gapX), startY + 3 * (rowH + gapY), colW, rowH);
      drawFooter(ctx, state, pal, padX, 984, fullW);
    } else if (pos === 'center') {
      const padX = 56;
      const fullW = W - padX * 2;
      drawHeader(ctx, state, pal, padX, 48, fullW);

      const colW = 606;
      const leftX = padX;
      const rightX = W - padX - colW;
      const rowH = 176;
      const gapY = 18;
      const startY = 188;
      const swap = Boolean(state.layout.swapSides);

      state.days.forEach((day, i) => {
        const isLeft = swap ? i >= 4 : i < 4;
        const row = i < 4 ? i : i - 4;
        const cx = isLeft ? leftX : rightX;
        drawDayGridCard(ctx, day, i, state, pal, cx, startY + row * (rowH + gapY), colW, rowH, true);
      });
      drawInfoBox(ctx, state, pal, swap ? leftX : rightX, startY + 3 * (rowH + gapY), colW, rowH);
      drawFooter(ctx, state, pal, padX, 984, fullW);
    } else {
      const schedW = 1140;
      const schedX = pos === 'right' ? 68 : W - 68 - schedW;

      drawHeader(ctx, state, pal, schedX, 52, schedW);

      const startY = 186;
      const rowH = 100;
      const gapY = 12;
      state.days.forEach((day, i) => {
        drawDayRowCard(ctx, day, i, state, pal, schedX, startY + i * (rowH + gapY), schedW, rowH);
      });
      drawFooter(ctx, state, pal, schedX, 982, schedW);
    }

    // 4. 配信スタンプ（最前面レイヤー）
    drawStamps(ctx, state, pal, assets, options);

    window.SCHEDULE_HITBOXES = currentHitBoxes;
    ctx.restore();
  };
})();
