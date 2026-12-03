// 模様の描画関数（全19種）＋ 背景地紋テクスチャ（全7種）
window.PATTERNS = {
  cloud(ctx, x, y, s, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, s, 0, Math.PI * 2);
    ctx.arc(x + s * 0.8, y, s * 0.8, 0, Math.PI * 2);
    ctx.arc(x + s * 1.6, y, s, 0, Math.PI * 2);
    ctx.arc(x + s * 0.8, y - s * 0.5, s * 0.9, 0, Math.PI * 2);
    ctx.fill();
  },

  bubble(ctx, x, y, s, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, s, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - s * 0.3, y + s * 0.7);
    ctx.lineTo(x - s * 0.8, y + s * 1.2);
    ctx.lineTo(x, y + s * 0.9);
    ctx.closePath();
    ctx.fill();
  },

  arrow(ctx, x, y, s, color, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.lineTo(s * 0.5, -s * 0.3);
    ctx.lineTo(s * 0.2, -s * 0.3);
    ctx.lineTo(s * 0.2, s);
    ctx.lineTo(-s * 0.2, s);
    ctx.lineTo(-s * 0.2, -s * 0.3);
    ctx.lineTo(-s * 0.5, -s * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },

  sun(ctx, x, y, s, color) {
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, s * 0.5, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * s * 0.62, y + Math.sin(a) * s * 0.62);
      ctx.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s);
      ctx.stroke();
    }
  },

  spiral(ctx, x, y, s, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    let a = 0;
    for (let i = 0; i < 30; i++) {
      const r = (i / 30) * s;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      a += 0.5;
    }
    ctx.stroke();
  },

  wave(ctx, x, y, length, color, amplitude = 12) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < length; i += 2) {
      const py = y + Math.sin(i * 0.08) * amplitude;
      i === 0 ? ctx.moveTo(x + i, py) : ctx.lineTo(x + i, py);
    }
    ctx.stroke();
  },

  hexagon(ctx, x, y, s, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const px = x + Math.cos(a) * s;
      const py = y + Math.sin(a) * s;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  },

  triangle(ctx, x, y, s, color, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.lineTo(s * 0.866, s * 0.5);
    ctx.lineTo(-s * 0.866, s * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },

  confetti(ctx, x, y, s, color, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.fillRect(-s / 2, -s, s, s * 2);
    ctx.restore();
  },

  sparkle(ctx, x, y, s, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    const d = s * 0.65;
    [[0, -s, 0, s], [-s, 0, s, 0], [-d, -d, d, d], [d, -d, -d, d]].forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath();
      ctx.moveTo(x + x1, y + y1);
      ctx.lineTo(x + x2, y + y2);
      ctx.stroke();
    });
    ctx.restore();
  },

  heart(ctx, x, y, s, color, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.35);
    ctx.bezierCurveTo(-s, -s * 0.35, -s * 0.85, -s * 1.15, 0, -s * 0.45);
    ctx.bezierCurveTo(s * 0.85, -s * 1.15, s, -s * 0.35, 0, s * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },

  star(ctx, x, y, s, color, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? s : s * 0.45;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },

  note(ctx, x, y, s, color, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(2.5, s * 0.16);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.ellipse(-s * 0.25, s * 0.4, s * 0.32, s * 0.23, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(s * 0.02, s * 0.32);
    ctx.lineTo(s * 0.02, -s * 0.7);
    ctx.quadraticCurveTo(s * 0.55, -s * 0.55, s * 0.45, -s * 0.1);
    ctx.stroke();
    ctx.restore();
  },

  // 新規：桜の花びら
  sakura(ctx, x, y, s, color, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, s);
    ctx.bezierCurveTo(-s * 0.85, s * 0.35, -s * 0.75, -s * 0.7, -s * 0.18, -s * 0.95);
    ctx.lineTo(0, -s * 0.55);
    ctx.lineTo(s * 0.18, -s * 0.95);
    ctx.bezierCurveTo(s * 0.75, -s * 0.7, s * 0.85, s * 0.35, 0, s);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },

  // 新規：リボン
  ribbon(ctx, x, y, s, color, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    // 左羽
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-s * 0.9, -s * 0.85, -s * 1.1, s * 0.75, 0, s * 0.15);
    ctx.closePath();
    ctx.fill();
    // 右羽
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(s * 0.9, -s * 0.85, s * 1.1, s * 0.75, 0, s * 0.15);
    ctx.closePath();
    ctx.fill();
    // 結び目
    ctx.beginPath();
    ctx.arc(0, s * 0.06, s * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },

  // 新規：肉球
  paw(ctx, x, y, s, color, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, s * 0.25, s * 0.52, s * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
    [[-0.52, -0.25], [-0.18, -0.52], [0.18, -0.52], [0.52, -0.25]].forEach(([dx, dy]) => {
      ctx.beginPath();
      ctx.ellipse(dx * s, dy * s, s * 0.18, s * 0.23, dx * 0.4, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  },

  // レトロ8bit：ドットハート
  pixelHeart(ctx, x, y, s, color) {
    const px = Math.max(3, Math.round(s / 3.5));
    const grid = [
      '0110110',
      '1111111',
      '1111111',
      '0111110',
      '0011100',
      '0001000',
    ];
    ctx.save();
    ctx.fillStyle = color;
    const ox = x - (grid[0].length * px) / 2;
    const oy = y - (grid.length * px) / 2;
    grid.forEach((row, r) => {
      for (let c = 0; c < row.length; c++) {
        if (row[c] === '1') ctx.fillRect(ox + c * px, oy + r * px, px, px);
      }
    });
    ctx.restore();
  },

  // レトロ8bit：ドット星
  pixelStar(ctx, x, y, s, color) {
    const px = Math.max(3, Math.round(s / 3.5));
    const grid = [
      '0001000',
      '0011100',
      '1111111',
      '0111110',
      '0011100',
      '0110110',
      '1100011',
    ];
    ctx.save();
    ctx.fillStyle = color;
    const ox = x - (grid[0].length * px) / 2;
    const oy = y - (grid.length * px) / 2;
    grid.forEach((row, r) => {
      for (let c = 0; c < row.length; c++) {
        if (row[c] === '1') ctx.fillRect(ox + c * px, oy + r * px, px, px);
      }
    });
    ctx.restore();
  },

  // レトロ8bit：ドットコイン
  coin(ctx, x, y, s, color) {
    const px = Math.max(3, Math.round(s / 3.5));
    const grid = [
      '011110',
      '110011',
      '110111',
      '110111',
      '110011',
      '011110',
    ];
    ctx.save();
    ctx.fillStyle = color;
    const ox = x - (grid[0].length * px) / 2;
    const oy = y - (grid.length * px) / 2;
    grid.forEach((row, r) => {
      for (let c = 0; c < row.length; c++) {
        if (row[c] === '1') ctx.fillRect(ox + c * px, oy + r * px, px, px);
      }
    });
    ctx.restore();
  },

  ringGlow(ctx, x, y, r, rgb) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2);
    g.addColorStop(0, `rgba(${rgb},0.45)`);
    g.addColorStop(0.5, `rgba(${rgb},0.16)`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(${rgb},0.45)`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
  },

  // reference/koinobori.png 準拠のリッチ版こいのぼり
  koinobori(ctx, x, y, length, height, bodyColor = '#F46A6A', lightColor = '#FBB0B5') {
    const line = '#6D3E1C';
    const yellow = '#FDE172';
    const lw = Math.max(3, height * 0.055);
    const halfH = height / 2;

    ctx.save();
    ctx.translate(x, y);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = line;
    ctx.lineWidth = lw;

    // 背びれ
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.moveTo(length * 0.32, -halfH * 0.94);
    ctx.quadraticCurveTo(length * 0.50, -halfH * 1.42, length * 0.70, -halfH * 0.92);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = lightColor;
    ctx.lineWidth = lw * 1.1;
    ctx.beginPath();
    ctx.moveTo(length * 0.36, -halfH * 1.04);
    ctx.quadraticCurveTo(length * 0.50, -halfH * 1.30, length * 0.66, -halfH * 1.02);
    ctx.stroke();
    ctx.strokeStyle = line;
    ctx.lineWidth = lw * 0.7;
    [0.42, 0.50, 0.58].forEach((t) => {
      ctx.beginPath();
      ctx.moveTo(length * t, -halfH * 0.95);
      ctx.lineTo(length * (t + 0.03), -halfH * 1.18);
      ctx.stroke();
    });
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(length * 0.32, -halfH * 0.94);
    ctx.quadraticCurveTo(length * 0.50, -halfH * 1.42, length * 0.70, -halfH * 0.92);
    ctx.closePath();
    ctx.stroke();

    // 腹びれ
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.moveTo(length * 0.60, halfH * 0.90);
    ctx.quadraticCurveTo(length * 0.68, halfH * 1.32, length * 0.76, halfH * 0.90);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const drawBodyPath = () => {
      ctx.beginPath();
      ctx.moveTo(0, -halfH * 0.88);
      ctx.quadraticCurveTo(length * 0.45, -halfH * 1.02, length, -halfH * 0.94);
      ctx.lineTo(length * 0.92, -halfH * 0.45);
      ctx.lineTo(length * 0.96, -halfH * 0.22);
      ctx.lineTo(length * 0.85, 0);
      ctx.lineTo(length * 0.96, halfH * 0.22);
      ctx.lineTo(length * 0.92, halfH * 0.45);
      ctx.lineTo(length, halfH * 0.94);
      ctx.quadraticCurveTo(length * 0.45, halfH * 1.02, 0, halfH * 0.88);
      ctx.closePath();
    };

    ctx.save();
    drawBodyPath();
    ctx.fillStyle = bodyColor;
    ctx.fill();
    ctx.clip();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(-length * 0.05, -halfH);
    ctx.lineTo(length * 0.12, -halfH);
    ctx.quadraticCurveTo(length * 0.09, halfH * 0.15, length * 0.22, halfH * 0.40);
    ctx.quadraticCurveTo(length * 0.25, halfH * 0.72, length * 0.28, halfH);
    ctx.lineTo(-length * 0.05, halfH);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = line;
    ctx.lineWidth = lw * 0.9;
    ctx.stroke();

    ctx.strokeStyle = bodyColor;
    ctx.lineWidth = lw * 0.85;
    ctx.beginPath();
    ctx.moveTo(length * 0.12, halfH * 0.36);
    ctx.quadraticCurveTo(length * 0.17, halfH * 0.42, length * 0.16, halfH * 0.56);
    ctx.quadraticCurveTo(length * 0.17, halfH * 0.68, length * 0.21, halfH * 0.66);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(length * 0.95, -halfH);
    ctx.lineTo(length * 1.05, -halfH);
    ctx.lineTo(length * 1.05, halfH);
    ctx.lineTo(length * 0.95, halfH);
    ctx.lineTo(length * 0.86, halfH * 0.45);
    ctx.lineTo(length * 0.90, halfH * 0.22);
    ctx.lineTo(length * 0.80, 0);
    ctx.lineTo(length * 0.90, -halfH * 0.22);
    ctx.lineTo(length * 0.86, -halfH * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = lightColor;
    ctx.lineWidth = lw * 1.6;
    ctx.stroke();
    ctx.strokeStyle = line;
    ctx.lineWidth = lw * 0.8;
    ctx.stroke();

    ctx.strokeStyle = yellow;
    ctx.lineWidth = lw * 0.95;
    [-0.55, 0, 0.55].forEach((ry) => {
      ctx.beginPath();
      ctx.moveTo(length * 0.72, halfH * ry);
      ctx.lineTo(length * 0.82, halfH * ry);
      ctx.stroke();
    });

    const cols = 5;
    const rows = 4;
    const r = height * 0.17;
    for (let col = cols - 1; col >= 0; col--) {
      for (let row = 0; row < rows; row++) {
        const sx = length * 0.30 + col * (r * 1.25);
        const sy = -halfH * 0.66 + row * (r * 1.48) + (col % 2) * (r * 0.65);
        if (sx > length * 0.74) continue;

        ctx.fillStyle = bodyColor;
        ctx.beginPath();
        ctx.arc(sx, sy, r, -Math.PI * 0.55, Math.PI * 0.55);
        ctx.fill();

        ctx.strokeStyle = lightColor;
        ctx.lineWidth = lw * 1.2;
        ctx.beginPath();
        ctx.arc(sx, sy, r * 0.84, -Math.PI * 0.48, Math.PI * 0.48);
        ctx.stroke();

        ctx.strokeStyle = yellow;
        ctx.lineWidth = lw * 0.75;
        ctx.beginPath();
        ctx.moveTo(sx + r * 0.12, sy);
        ctx.lineTo(sx + r * 0.55, sy);
        ctx.stroke();

        ctx.strokeStyle = line;
        ctx.lineWidth = lw * 0.85;
        ctx.beginPath();
        ctx.arc(sx, sy, r, -Math.PI * 0.55, Math.PI * 0.55);
        ctx.stroke();
      }
    }
    ctx.restore();

    drawBodyPath();
    ctx.strokeStyle = line;
    ctx.lineWidth = lw;
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(0, 0, length * 0.032, halfH * 0.88, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.moveTo(length * 0.28, halfH * 0.62);
    ctx.quadraticCurveTo(length * 0.38, halfH * 0.70, length * 0.39, halfH * 1.15);
    ctx.quadraticCurveTo(length * 0.29, halfH * 1.05, length * 0.28, halfH * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const ex = length * 0.21;
    const ey = -halfH * 0.24;
    const er = height * 0.22;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(ex, ey, er, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = line;
    ctx.beginPath();
    ctx.arc(ex, ey, er * 0.58, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(ex + er * 0.18, ey - er * 0.18, er * 0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  },
};

// 背景地紋テクスチャ（全7種：genom「素材の重なりを見せる」に基づくレイヤー表現）
window.TEXTURES = {
  none() {},

  dots(ctx, w, h, isDark) {
    ctx.save();
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.34)';
    const step = 36;
    for (let y = 18; y < h; y += step) {
      const offset = (Math.floor(y / step) % 2) * (step / 2);
      for (let x = offset; x < w; x += step) {
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  },

  grid(ctx, w, h, isDark) {
    ctx.save();
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.32)';
    ctx.lineWidth = 1.5;
    const step = 48;
    ctx.beginPath();
    for (let x = 0; x <= w; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = 0; y <= h; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();
    ctx.restore();
  },

  stripes(ctx, w, h, isDark) {
    ctx.save();
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.045)' : 'rgba(255,255,255,0.18)';
    ctx.translate(w / 2, h / 2);
    ctx.rotate(-Math.PI / 4);
    const span = Math.max(w, h) * 1.6;
    for (let x = -span; x < span; x += 64) {
      ctx.fillRect(x, -span, 24, span * 2);
    }
    ctx.restore();
  },

  checker(ctx, w, h, isDark) {
    ctx.save();
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.045)' : 'rgba(255,255,255,0.16)';
    const size = 60;
    for (let y = 0; y < h; y += size) {
      for (let x = 0; x < w; x += size) {
        if ((Math.floor(x / size) + Math.floor(y / size)) % 2 === 0) {
          ctx.fillRect(x, y, size, size);
        }
      }
    }
    ctx.restore();
  },

  paper(ctx, w, h, isDark) {
    // 決定論的な微細紙粒テクスチャ
    ctx.save();
    let s = 42;
    const rnd = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(90,65,45,0.05)';
    for (let i = 0; i < 1600; i++) {
      ctx.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 2, 2 + rnd() * 2);
    }
    ctx.restore();
  },

  scanline(ctx, w, h, isDark) {
    ctx.save();
    ctx.fillStyle = isDark ? 'rgba(0, 245, 212, 0.055)' : 'rgba(20, 30, 60, 0.05)';
    for (let y = 0; y < h; y += 8) {
      ctx.fillRect(0, y, w, 2);
    }
    ctx.strokeStyle = isDark ? 'rgba(0, 245, 212, 0.06)' : 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 96) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = 0; y <= h; y += 96) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();
    ctx.restore();
  },

  // 8bitピクセルドット網＋走査線
  pixelgrid(ctx, w, h, isDark) {
    ctx.save();
    ctx.fillStyle = isDark ? 'rgba(84, 193, 255, 0.07)' : 'rgba(255, 255, 255, 0.28)';
    const step = 24;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        ctx.fillRect(x, y, 4, 4);
      }
    }
    ctx.fillStyle = isDark ? 'rgba(0, 0, 0, 0.16)' : 'rgba(0, 0, 0, 0.035)';
    for (let y = 0; y < h; y += 6) {
      ctx.fillRect(0, y, w, 2);
    }
    ctx.restore();
  },
};

// 内蔵配信スタンプ（10種：Canvas上にドラッグ＆ドロップで自由配置可能）
window.BUILTIN_STAMPS = [
  { id: 'live', label: 'ON AIR', previewBg: '#EF4444', previewFg: '#FFFFFF' },
  { id: 'new', label: 'NEW!', previewBg: '#F59E0B', previewFg: '#1E2230' },
  { id: 'oshi', label: '推し枠', previewBg: '#EC4899', previewFg: '#FFFFFF' },
  { id: 'gg', label: 'GG!', previewBg: '#38F2AF', previewFg: '#120E24' },
  { id: 'kamikai', label: '神回予感', previewBg: '#F2C94C', previewFg: '#141E46' },
  { id: 'collab', label: 'コラボ!', previewBg: '#FB7185', previewFg: '#FFFFFF' },
  { id: 'sleep', label: 'おやすみ', previewBg: '#6366F1', previewFg: '#FFFFFF' },
  { id: 'special', label: '★記念★', previewBg: '#A855F7', previewFg: '#FFFFFF' },
  { id: 'hpmax', label: 'HP MAX', previewBg: '#142868', previewFg: '#F2C94C' },
  { id: 'oneup', label: '1UP', previewBg: '#10B981', previewFg: '#FFFFFF' },
];

window.drawBuiltinStamp = function drawBuiltinStamp(ctx, id, size) {
  const s = size;
  const rRect = (x, y, w, h, r) => {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  };

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.28)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 5;

  if (id === 'live') {
    const w = s * 1.55;
    const h = s * 0.66;
    ctx.fillStyle = '#FFFFFF';
    rRect(-w / 2 - 5, -h / 2 - 5, w + 10, h + 10, h / 2 + 5);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#EF4444';
    rRect(-w / 2, -h / 2, w, h, h / 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-w * 0.30, 0, h * 0.17, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = `900 ${Math.round(h * 0.50)}px "Fredoka", "Noto Sans JP", sans-serif`;
    ctx.fillText('ON AIR', w * 0.10, 2);
  } else if (id === 'new') {
    // ギザギザステッカー
    const spikes = 14;
    const outer = s * 0.68;
    const inner = s * 0.52;
    const drawBurst = (scale) => {
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const rad = (i % 2 === 0 ? outer : inner) * scale;
        const a = (i * Math.PI) / spikes;
        i === 0 ? ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad) : ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
    };
    ctx.fillStyle = '#FFFFFF';
    drawBurst(1.08);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#FACC15';
    drawBurst(1.0);
    ctx.fill();
    ctx.strokeStyle = '#1E2230';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#1E2230';
    ctx.font = `900 ${Math.round(s * 0.34)}px "Fredoka", sans-serif`;
    ctx.fillText('NEW!', 0, 2);
  } else if (id === 'oshi') {
    const r = s * 0.56;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, 0, r + 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#EC4899';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FCE7F3';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, r - 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(s * 0.30)}px "M PLUS Rounded 1c", sans-serif`;
    ctx.fillText('推し枠', 0, -4);
    ctx.font = `800 ${Math.round(s * 0.16)}px "Fredoka", sans-serif`;
    ctx.fillText('MUST WATCH', 0, s * 0.24);
  } else if (id === 'gg') {
    const w = s * 1.2;
    const h = s * 0.72;
    ctx.fillStyle = '#120E24';
    ctx.fillRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8);
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#38F2AF';
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.strokeRect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10);
    ctx.fillStyle = '#120E24';
    ctx.font = `900 ${Math.round(h * 0.54)}px "Press Start 2P", "DotGothic16", monospace`;
    ctx.fillText('GG!', 0, 4);
  } else if (id === 'kamikai') {
    const w = s * 1.56;
    const h = s * 0.68;
    ctx.fillStyle = '#FFFFFF';
    rRect(-w / 2 - 5, -h / 2 - 5, w + 10, h + 10, 18);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
    g.addColorStop(0, '#FDE047');
    g.addColorStop(1, '#F59E0B');
    ctx.fillStyle = g;
    rRect(-w / 2, -h / 2, w, h, 14);
    ctx.fill();
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.fillStyle = '#451A03';
    ctx.font = `900 ${Math.round(h * 0.44)}px "M PLUS Rounded 1c", sans-serif`;
    ctx.fillText('★ 神回予感 ★', 0, 2);
  } else if (id === 'collab') {
    const w = s * 1.45;
    const h = s * 0.68;
    ctx.fillStyle = '#FFFFFF';
    rRect(-w / 2 - 5, -h / 2 - 5, w + 10, h + 10, h / 2 + 5);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#FF5C8D';
    rRect(-w / 2, -h / 2, w, h, h / 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(h * 0.46)}px "M PLUS Rounded 1c", sans-serif`;
    ctx.fillText('コラボ配信!', 0, 2);
  } else if (id === 'sleep') {
    const r = s * 0.56;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, 0, r + 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#4F46E5';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FDE68A';
    ctx.font = `900 ${Math.round(s * 0.25)}px "Fredoka", sans-serif`;
    ctx.fillText('Zzz...', 0, -s * 0.16);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${Math.round(s * 0.22)}px "M PLUS Rounded 1c", sans-serif`;
    ctx.fillText('おやすみ', 0, s * 0.18);
  } else if (id === 'special') {
    const w = s * 1.62;
    const h = s * 0.66;
    ctx.fillStyle = '#FFFFFF';
    rRect(-w / 2 - 5, -h / 2 - 5, w + 10, h + 10, 14);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#7C3AED';
    rRect(-w / 2, -h / 2, w, h, 10);
    ctx.fill();
    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.fillStyle = '#FEF08A';
    ctx.font = `900 ${Math.round(h * 0.46)}px "M PLUS Rounded 1c", sans-serif`;
    ctx.fillText('★ 記念配信 ★', 0, 2);
  } else if (id === 'hpmax') {
    const w = s * 1.68;
    const h = s * 0.72;
    ctx.fillStyle = '#0C173D';
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#F2C94C';
    ctx.lineWidth = 4;
    ctx.strokeRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${Math.round(h * 0.30)}px "DotGothic16", monospace`;
    ctx.fillText('HP 999/999', 0, -h * 0.15);
    ctx.fillStyle = '#1E3A8A';
    ctx.fillRect(-w * 0.38, h * 0.10, w * 0.76, h * 0.22);
    ctx.fillStyle = '#4ADE80';
    ctx.fillRect(-w * 0.38, h * 0.10, w * 0.76, h * 0.22);
  } else if (id === 'oneup') {
    const w = s * 1.28;
    const h = s * 0.68;
    ctx.fillStyle = '#141026';
    ctx.fillRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8);
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#10B981';
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.strokeRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(h * 0.48)}px "Press Start 2P", "DotGothic16", monospace`;
    ctx.fillText('1UP!', 0, 4);
  }

  ctx.restore();
};

// 自由テキストスタンプ描画（4種：sticker / burst / rpg / neon）
window.drawTextStamp = function drawTextStamp(ctx, text, style, size, accentColor = '#FF5C93') {
  const label = (text || '注目!').slice(0, 14);
  const s = size;
  const rRect = (x, y, w, h, r) => {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  };

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const fontSize = Math.round(s * 0.30);
  const fontFam = style === 'rpg' ? '"DotGothic16", monospace' : '"M PLUS Rounded 1c", "Fredoka", sans-serif';
  ctx.font = `900 ${fontSize}px ${fontFam}`;
  const tw = ctx.measureText(label).width;
  const w = Math.max(s * 1.25, tw + s * 0.56);
  const h = s * 0.64;

  ctx.shadowColor = 'rgba(0,0,0,0.28)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 5;

  if (style === 'burst') {
    const spikes = 16;
    const rx = w * 0.62;
    const ry = h * 0.85;
    const drawBurst = (sc) => {
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const k = i % 2 === 0 ? 1.0 : 0.78;
        const a = (i * Math.PI) / spikes;
        const px = Math.cos(a) * rx * k * sc;
        const py = Math.sin(a) * ry * k * sc;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    ctx.fillStyle = '#FFFFFF';
    drawBurst(1.07);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#FACC15';
    drawBurst(1.0);
    ctx.fill();
    ctx.strokeStyle = '#1E2230';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.fillStyle = '#1E2230';
    ctx.fillText(label, 0, 2);
  } else if (style === 'rpg') {
    ctx.fillStyle = '#0C173D';
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.strokeStyle = '#F2C94C';
    ctx.lineWidth = 2;
    ctx.strokeRect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10);
    ctx.fillStyle = '#FFFDF2';
    ctx.fillText(`▶ ${label}`, 0, 2);
  } else if (style === 'neon') {
    ctx.shadowColor = '#00F5D4';
    ctx.shadowBlur = 16;
    ctx.fillStyle = 'rgba(12, 16, 36, 0.92)';
    rRect(-w / 2, -h / 2, w, h, 10);
    ctx.fill();
    ctx.strokeStyle = '#00F5D4';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(label, 0, 2);
  } else {
    // sticker（白フチ付きポップステッカー）
    ctx.fillStyle = '#FFFFFF';
    rRect(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12, h / 2 + 6);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = accentColor;
    rRect(-w / 2, -h / 2, w, h, h / 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(label, 0, 2);
  }
  ctx.restore();
};

// 配信プラットフォーム／属性ベクターアイコン描画
window.drawPlatformIcon = function drawPlatformIcon(ctx, type, x, y, size) {
  if (!type || type === 'none') return;
  const s = size;
  ctx.save();
  ctx.translate(x, y);

  if (type === 'youtube') {
    // 赤い丸角再生アイコン
    ctx.fillStyle = '#FF0033';
    const w = s * 1.25;
    const h = s * 0.88;
    const r = h * 0.28;
    ctx.beginPath();
    ctx.moveTo(-w / 2 + r, -h / 2);
    ctx.arcTo(w / 2, -h / 2, w / 2, h / 2, r);
    ctx.arcTo(w / 2, h / 2, -w / 2, h / 2, r);
    ctx.arcTo(-w / 2, h / 2, -w / 2, -h / 2, r);
    ctx.arcTo(-w / 2, -h / 2, w / 2, -h / 2, r);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(-s * 0.16, -s * 0.24);
    ctx.lineTo(s * 0.26, 0);
    ctx.lineTo(-s * 0.16, s * 0.24);
    ctx.closePath();
    ctx.fill();
  } else if (type === 'twitch') {
    // 紫の吹き出し風アイコン
    ctx.fillStyle = '#9146FF';
    const d = s * 0.5;
    ctx.beginPath();
    ctx.moveTo(-d, -d * 0.9);
    ctx.lineTo(d, -d * 0.9);
    ctx.lineTo(d, d * 0.45);
    ctx.lineTo(d * 0.45, d * 0.95);
    ctx.lineTo(-d * 0.1, d * 0.95);
    ctx.lineTo(-d * 0.45, d * 1.15);
    ctx.lineTo(-d * 0.45, d * 0.95);
    ctx.lineTo(-d, d * 0.95);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-d * 0.35, -d * 0.42, d * 0.22, d * 0.58);
    ctx.fillRect(d * 0.16, -d * 0.42, d * 0.22, d * 0.58);
  } else if (type === 'member') {
    // メンバー限定：緑の星バッジ
    ctx.fillStyle = '#10B981';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.54, 0, Math.PI * 2);
    ctx.fill();
    window.PATTERNS.star(ctx, 0, 0, s * 0.36, '#FFFFFF', 0);
  } else if (type === 'premiere') {
    // プレミア公開：ゴールドのクラッパー／星マーク
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.54, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(-s * 0.16, -s * 0.24);
    ctx.lineTo(s * 0.24, 0);
    ctx.lineTo(-s * 0.16, s * 0.24);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
};

