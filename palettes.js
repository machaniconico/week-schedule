// 配色プリセット（全10種）＋ カスタムカラー生成 ＋ ワンクリックデザインテーマ
window.PALETTES = {
  pop: {
    label: 'ポップ',
    swatch: ['#FF6B9D', '#FFE66D', '#4ECDC4'],
    bg: ['#FF6B9D', '#FEC163', '#FFE66D', '#4ECDC4', '#A8E6CF', '#FF6B9D', '#C7CEEA', '#FFE66D'],
    accents: ['255,107,157', '78,205,196', '255,230,109', '199,206,234', '254,193,99'],
    overlays: ['255,107,157', '78,205,196', '255,230,109'],
    ui: {
      isDark: false,
      headerBg: 'rgba(255, 255, 255, 0.93)',
      headerAccent: '#FF5C93',
      titleColor: '#2D2438',
      subtitleColor: '#6B5B7B',
      cardBg: 'rgba(255, 255, 255, 0.91)',
      cardBorder: '#FF6B9D',
      cardShadow: 'rgba(220, 70, 125, 0.28)',
      textColor: '#2A2334',
      subTextColor: '#665C73',
      timeBg: '#FF6B9D',
      timeText: '#FFFFFF',
      tagBg: '#FFF0F5',
      tagText: '#D93B72',
      offBg: 'rgba(255, 255, 255, 0.62)',
      offText: '#8E8499',
      specialBg: 'rgba(255, 250, 224, 0.96)',
      specialBorder: '#FFB703',
      satColor: '#2589BD',
      sunColor: '#E84A7F',
      weekdayColor: '#4A3F5C',
      footerBg: 'rgba(255, 255, 255, 0.86)',
    },
  },
  pastel: {
    label: 'パステル',
    swatch: ['#FFD6E8', '#FFEAA7', '#C7CEEA'],
    bg: ['#FFD6E8', '#FFEAA7', '#DFE6E9', '#C7CEEA', '#D5F4E6', '#FAD0C4'],
    accents: ['255,180,210', '170,190,240', '255,220,150', '160,220,200', '250,190,170'],
    overlays: ['255,214,232', '199,206,234', '250,208,196'],
    ui: {
      isDark: false,
      headerBg: 'rgba(255, 255, 255, 0.93)',
      headerAccent: '#E07AA8',
      titleColor: '#4A3B52',
      subtitleColor: '#7D6B85',
      cardBg: 'rgba(255, 255, 255, 0.91)',
      cardBorder: '#E9A8C9',
      cardShadow: 'rgba(155, 120, 165, 0.22)',
      textColor: '#3E3345',
      subTextColor: '#7A6C82',
      timeBg: '#9B8CE0',
      timeText: '#FFFFFF',
      tagBg: '#F6EEFF',
      tagText: '#7D63B8',
      offBg: 'rgba(255, 255, 255, 0.60)',
      offText: '#9C90A3',
      specialBg: 'rgba(255, 249, 230, 0.96)',
      specialBorder: '#F4A261',
      satColor: '#5B8FD9',
      sunColor: '#E56B91',
      weekdayColor: '#665470',
      footerBg: 'rgba(255, 255, 255, 0.85)',
    },
  },
  sunset: {
    label: 'サンセット',
    swatch: ['#FF6B6B', '#FFB347', '#C06C84'],
    bg: ['#FF6B6B', '#FF8E53', '#FFA07A', '#FFB347', '#C06C84', '#6C5B7B'],
    accents: ['255,150,120', '255,179,122', '192,108,132', '150,120,160', '255,200,150'],
    overlays: ['255,107,107', '192,108,132', '255,179,71'],
    ui: {
      isDark: false,
      headerBg: 'rgba(255, 250, 245, 0.93)',
      headerAccent: '#E85D4A',
      titleColor: '#3D222D',
      subtitleColor: '#7A4B59',
      cardBg: 'rgba(255, 251, 247, 0.91)',
      cardBorder: '#F07167',
      cardShadow: 'rgba(120, 40, 60, 0.26)',
      textColor: '#351F28',
      subTextColor: '#754F5B',
      timeBg: '#E85D4A',
      timeText: '#FFFFFF',
      tagBg: '#FFF0EB',
      tagText: '#C84B31',
      offBg: 'rgba(255, 248, 242, 0.60)',
      offText: '#9C7B84',
      specialBg: 'rgba(255, 245, 214, 0.96)',
      specialBorder: '#F59E0B',
      satColor: '#3B7EA1',
      sunColor: '#D93B58',
      weekdayColor: '#5E3845',
      footerBg: 'rgba(255, 250, 245, 0.86)',
    },
  },
  fresh: {
    label: 'フレッシュ',
    swatch: ['#A8E6CF', '#7FCDCD', '#FFE66D'],
    bg: ['#A8E6CF', '#DCEDC1', '#FFE66D', '#A8E6CF', '#7FCDCD', '#C1E1C1'],
    accents: ['90,190,150', '127,205,205', '240,210,80', '150,200,120', '100,180,200'],
    overlays: ['168,230,207', '127,205,205', '255,230,109'],
    ui: {
      isDark: false,
      headerBg: 'rgba(255, 255, 255, 0.93)',
      headerAccent: '#2AA889',
      titleColor: '#1E3D36',
      subtitleColor: '#4B7368',
      cardBg: 'rgba(255, 255, 255, 0.91)',
      cardBorder: '#4CC3A5',
      cardShadow: 'rgba(30, 120, 95, 0.20)',
      textColor: '#1F3A34',
      subTextColor: '#4E6E66',
      timeBg: '#2AA889',
      timeText: '#FFFFFF',
      tagBg: '#E8FBF4',
      tagText: '#1F8068',
      offBg: 'rgba(255, 255, 255, 0.62)',
      offText: '#7D9991',
      specialBg: 'rgba(255, 252, 224, 0.96)',
      specialBorder: '#EAB308',
      satColor: '#2482B5',
      sunColor: '#E05A6D',
      weekdayColor: '#2E594E',
      footerBg: 'rgba(255, 255, 255, 0.86)',
    },
  },
  yumekawa: {
    label: 'ゆめかわ',
    swatch: ['#F7B2E6', '#B8C6FF', '#9EF0F0'],
    bg: ['#FFC2E2', '#E5C3FF', '#B8D4FF', '#B2F5EA', '#FFD1EC', '#D6BCFA'],
    accents: ['244,143,210', '167,139,250', '125,211,252', '253,186,116', '249,168,212'],
    overlays: ['244,143,210', '167,139,250', '125,211,252'],
    ui: {
      isDark: false,
      headerBg: 'rgba(255, 252, 255, 0.93)',
      headerAccent: '#B572F2',
      titleColor: '#4A2C6B',
      subtitleColor: '#7C5A9E',
      cardBg: 'rgba(255, 252, 255, 0.91)',
      cardBorder: '#D49BFF',
      cardShadow: 'rgba(155, 95, 215, 0.22)',
      textColor: '#3E2759',
      subTextColor: '#765B94',
      timeBg: '#B572F2',
      timeText: '#FFFFFF',
      tagBg: '#F7ECFF',
      tagText: '#8E44D6',
      offBg: 'rgba(255, 252, 255, 0.60)',
      offText: '#9D88B3',
      specialBg: 'rgba(255, 245, 252, 0.96)',
      specialBorder: '#F472B6',
      satColor: '#4F8BE8',
      sunColor: '#EC5B9A',
      weekdayColor: '#5B3E7D',
      footerBg: 'rgba(255, 252, 255, 0.86)',
    },
  },
  sakura: {
    label: 'さくら和風',
    swatch: ['#FFB7C5', '#FFF0F3', '#F48FB1'],
    bg: ['#FFE5EC', '#FFC2D1', '#FFB3C6', '#FFE5EC', '#FDE2E4', '#FAD2E1'],
    accents: ['244,114,152', '255,183,197', '232,141,164', '246,193,119', '219,112,147'],
    overlays: ['255,179,198', '244,114,152', '255,229,236'],
    ui: {
      isDark: false,
      headerBg: 'rgba(255, 252, 253, 0.94)',
      headerAccent: '#D9537A',
      titleColor: '#4A1F2E',
      subtitleColor: '#854C60',
      cardBg: 'rgba(255, 252, 253, 0.92)',
      cardBorder: '#F28DA8',
      cardShadow: 'rgba(185, 75, 110, 0.20)',
      textColor: '#421D2A',
      subTextColor: '#7E4E5E',
      timeBg: '#D9537A',
      timeText: '#FFFFFF',
      tagBg: '#FFF0F4',
      tagText: '#BD3960',
      offBg: 'rgba(255, 250, 252, 0.64)',
      offText: '#A37B88',
      specialBg: 'rgba(255, 248, 232, 0.96)',
      specialBorder: '#E69F45',
      satColor: '#477BB5',
      sunColor: '#D63E68',
      weekdayColor: '#693446',
      footerBg: 'rgba(255, 252, 253, 0.88)',
    },
  },
  mintchoco: {
    label: 'ミントチョコ',
    swatch: ['#8CE0CC', '#5C3D2E', '#E6FAF5'],
    bg: ['#B4F1E0', '#8CE0CC', '#D5F7EE', '#9AE4D4', '#C6F5E8', '#7AD4C1'],
    accents: ['92,61,46', '64,185,155', '255,255,255', '130,90,68', '45,150,130'],
    overlays: ['140,224,204', '230,250,245', '92,61,46'],
    ui: {
      isDark: false,
      headerBg: 'rgba(255, 253, 250, 0.94)',
      headerAccent: '#5C3D2E',
      titleColor: '#3E2723',
      subtitleColor: '#795548',
      cardBg: 'rgba(255, 254, 252, 0.93)',
      cardBorder: '#5C3D2E',
      cardShadow: 'rgba(72, 45, 32, 0.22)',
      textColor: '#3E2723',
      subTextColor: '#785A4D',
      timeBg: '#5C3D2E',
      timeText: '#FFFFFF',
      tagBg: '#E6FAF5',
      tagText: '#1F7A65',
      offBg: 'rgba(255, 253, 250, 0.62)',
      offText: '#9B8277',
      specialBg: 'rgba(255, 249, 232, 0.96)',
      specialBorder: '#D9822B',
      satColor: '#2B7A9E',
      sunColor: '#C94F6D',
      weekdayColor: '#4E342E',
      footerBg: 'rgba(255, 253, 250, 0.88)',
    },
  },
  latte: {
    label: 'カフェラテ',
    swatch: ['#EEDCC9', '#C89F7B', '#6F4E37'],
    bg: ['#F8EFE6', '#EEDCC9', '#E6CCB2', '#F3E5D8', '#DEC0A3', '#F5EAE0'],
    accents: ['176,125,86', '212,163,115', '111,78,55', '230,190,150', '160,110,80'],
    overlays: ['238,220,201', '212,163,115', '255,248,240'],
    ui: {
      isDark: false,
      headerBg: 'rgba(255, 252, 247, 0.94)',
      headerAccent: '#9C6644',
      titleColor: '#3B281E',
      subtitleColor: '#7F5D48',
      cardBg: 'rgba(255, 252, 248, 0.92)',
      cardBorder: '#C89F7B',
      cardShadow: 'rgba(110, 72, 46, 0.18)',
      textColor: '#3B281E',
      subTextColor: '#7C604E',
      timeBg: '#9C6644',
      timeText: '#FFFFFF',
      tagBg: '#F6EBE1',
      tagText: '#855132',
      offBg: 'rgba(255, 251, 246, 0.62)',
      offText: '#A48C7C',
      specialBg: 'rgba(255, 246, 224, 0.96)',
      specialBorder: '#D97706',
      satColor: '#46749E',
      sunColor: '#C4535E',
      weekdayColor: '#5C3D2E',
      footerBg: 'rgba(255, 252, 247, 0.88)',
    },
  },
  neon: {
    label: 'ネオンサイバー',
    swatch: ['#0F172A', '#00F5D4', '#FF2E93'],
    bg: ['#0B0F1E', '#161B33', '#231942', '#12263A', '#0D1321', '#1D1135'],
    accents: ['0,245,212', '255,46,147', '131,56,236', '58,134,255', '255,190,11'],
    overlays: ['255,46,147', '0,245,212', '131,56,236'],
    ui: {
      isDark: true,
      headerBg: 'rgba(15, 20, 42, 0.88)',
      headerAccent: '#00F5D4',
      titleColor: '#FFFFFF',
      subtitleColor: '#9AE6DC',
      cardBg: 'rgba(18, 24, 48, 0.86)',
      cardBorder: '#00F5D4',
      cardShadow: 'rgba(0, 245, 212, 0.26)',
      textColor: '#F3F6FF',
      subTextColor: '#A6B2D6',
      timeBg: '#FF2E93',
      timeText: '#FFFFFF',
      tagBg: 'rgba(0, 245, 212, 0.16)',
      tagText: '#5CFCE5',
      offBg: 'rgba(18, 24, 48, 0.54)',
      offText: '#7784A8',
      specialBg: 'rgba(42, 24, 68, 0.92)',
      specialBorder: '#FFBE0B',
      satColor: '#56CCF2',
      sunColor: '#FF5C93',
      weekdayColor: '#D4DEFF',
      footerBg: 'rgba(15, 20, 42, 0.84)',
    },
  },
  starry: {
    label: '星空ナイト',
    swatch: ['#1A2347', '#F6D365', '#6C8CEB'],
    bg: ['#101935', '#1C2C54', '#2A3B71', '#1E2D5A', '#142042', '#26346B'],
    accents: ['246,211,101', '142,178,255', '186,158,255', '126,220,255', '255,232,163'],
    overlays: ['108,140,235', '186,158,255', '246,211,101'],
    ui: {
      isDark: true,
      headerBg: 'rgba(20, 30, 62, 0.88)',
      headerAccent: '#F6D365',
      titleColor: '#FFFDF5',
      subtitleColor: '#BFD0F7',
      cardBg: 'rgba(24, 36, 74, 0.86)',
      cardBorder: '#8EB2FF',
      cardShadow: 'rgba(8, 14, 36, 0.45)',
      textColor: '#F5F8FF',
      subTextColor: '#B0C0E6',
      timeBg: '#F6D365',
      timeText: '#1A2347',
      tagBg: 'rgba(142, 178, 255, 0.18)',
      tagText: '#C9DBFF',
      offBg: 'rgba(20, 30, 62, 0.52)',
      offText: '#7F91BD',
      specialBg: 'rgba(54, 46, 84, 0.92)',
      specialBorder: '#F6D365',
      satColor: '#7CC6FE',
      sunColor: '#FF8FA3',
      weekdayColor: '#DCE6FF',
      footerBg: 'rgba(20, 30, 62, 0.84)',
    },
  },
  rpg: {
    label: 'RPGクエスト',
    swatch: ['#142868', '#F2C94C', '#FFFFFF'],
    bg: ['#0C173D', '#162A6B', '#1F3B8C', '#14245E', '#0A1333', '#1C327A'],
    accents: ['242,201,76', '110,180,255', '255,255,255', '235,87,87', '111,207,151'],
    overlays: ['64,120,255', '242,201,76', '111,207,151'],
    ui: {
      isDark: true,
      headerBg: 'rgba(14, 26, 74, 0.94)',
      headerAccent: '#F2C94C',
      titleColor: '#FFFDF2',
      subtitleColor: '#C9D9FF',
      cardBg: 'rgba(16, 30, 86, 0.92)',
      cardBorder: '#F2C94C',
      cardShadow: 'rgba(4, 8, 28, 0.55)',
      textColor: '#FFFFFF',
      subTextColor: '#B8CAFA',
      timeBg: '#F2C94C',
      timeText: '#141E46',
      tagBg: 'rgba(242, 201, 76, 0.20)',
      tagText: '#FCE38A',
      offBg: 'rgba(14, 24, 62, 0.58)',
      offText: '#8093C4',
      specialBg: 'rgba(58, 32, 74, 0.94)',
      specialBorder: '#FFD95A',
      satColor: '#69C0FF',
      sunColor: '#FF7875',
      weekdayColor: '#FFF1B8',
      footerBg: 'rgba(12, 22, 62, 0.90)',
    },
  },
  retro: {
    label: 'レトロ8bit',
    swatch: ['#141026', '#38F2AF', '#FF4D8D'],
    bg: ['#120E24', '#1E163B', '#151A38', '#241438', '#0E0B1C', '#1A1333'],
    accents: ['56,242,175', '255,77,141', '255,217,61', '84,193,255', '199,125,255'],
    overlays: ['255,77,141', '56,242,175', '84,193,255'],
    ui: {
      isDark: true,
      headerBg: 'rgba(18, 14, 38, 0.94)',
      headerAccent: '#38F2AF',
      titleColor: '#FFFFFF',
      subtitleColor: '#A8F9DC',
      cardBg: 'rgba(22, 18, 46, 0.92)',
      cardBorder: '#54C1FF',
      cardShadow: 'rgba(0, 0, 0, 0.60)',
      textColor: '#FFFFFF',
      subTextColor: '#B7B3D6',
      timeBg: '#FF4D8D',
      timeText: '#FFFFFF',
      tagBg: 'rgba(56, 242, 175, 0.18)',
      tagText: '#38F2AF',
      offBg: 'rgba(22, 18, 46, 0.56)',
      offText: '#7A759E',
      specialBg: 'rgba(52, 22, 62, 0.94)',
      specialBorder: '#FFD93D',
      satColor: '#54C1FF',
      sunColor: '#FF4D8D',
      weekdayColor: '#FFD93D',
      footerBg: 'rgba(16, 12, 34, 0.92)',
    },
  },
};

// HEX -> "r,g,b" 変換
function hexToRgbStr(hex) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || '#ff6b9d');
  if (!m) return '255,107,157';
  return `${parseInt(m[1], 16)},${parseInt(m[2], 16)},${parseInt(m[3], 16)}`;
}

// 輝度判定（文字色の自動コントラスト用）
function isLightHex(hex) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || '#ffffff');
  if (!m) return true;
  const r = parseInt(m[1], 16);
  const g = parseInt(m[2], 16);
  const b = parseInt(m[3], 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 160;
}

// ユーザー指定の3色から完全なパレットを動的生成
window.buildCustomPalette = function buildCustomPalette(c1, c2, accent, isDark) {
  const r1 = hexToRgbStr(c1);
  const r2 = hexToRgbStr(c2);
  const ra = hexToRgbStr(accent);
  const accentText = isLightHex(accent) ? '#1B1D2A' : '#FFFFFF';

  return {
    label: 'カスタム',
    swatch: [c1, c2, accent],
    bg: [c1, c2, c1, c2],
    accents: [ra, r1, r2, '255,255,255', ra],
    overlays: [ra, r2, r1],
    ui: isDark
      ? {
          isDark: true,
          headerBg: 'rgba(16, 20, 38, 0.88)',
          headerAccent: accent,
          titleColor: '#FFFFFF',
          subtitleColor: 'rgba(255, 255, 255, 0.78)',
          cardBg: 'rgba(20, 25, 46, 0.86)',
          cardBorder: accent,
          cardShadow: `rgba(${ra}, 0.28)`,
          textColor: '#F5F7FF',
          subTextColor: '#B5C0DC',
          timeBg: accent,
          timeText: accentText,
          tagBg: `rgba(${ra}, 0.18)`,
          tagText: '#FFFFFF',
          offBg: 'rgba(20, 25, 46, 0.52)',
          offText: '#8793B4',
          specialBg: 'rgba(48, 36, 66, 0.92)',
          specialBorder: '#FFBE0B',
          satColor: '#67C6FF',
          sunColor: '#FF7AA2',
          weekdayColor: '#E2E9FF',
          footerBg: 'rgba(16, 20, 38, 0.84)',
        }
      : {
          isDark: false,
          headerBg: 'rgba(255, 255, 255, 0.93)',
          headerAccent: accent,
          titleColor: '#272334',
          subtitleColor: '#665E78',
          cardBg: 'rgba(255, 255, 255, 0.91)',
          cardBorder: accent,
          cardShadow: `rgba(${ra}, 0.22)`,
          textColor: '#252130',
          subTextColor: '#635B73',
          timeBg: accent,
          timeText: accentText,
          tagBg: `rgba(${ra}, 0.12)`,
          tagText: accent,
          offBg: 'rgba(255, 255, 255, 0.62)',
          offText: '#8C849A',
          specialBg: 'rgba(255, 250, 224, 0.96)',
          specialBorder: '#F59E0B',
          satColor: '#2589BD',
          sunColor: '#E84A7F',
          weekdayColor: '#433B54',
          footerBg: 'rgba(255, 255, 255, 0.86)',
        },
  };
};

// 立ち絵PNGから代表的なイメージカラー3色（背景1・背景2・アクセント）を自動抽出
window.extractColorsFromImage = function extractColorsFromImage(img) {
  const c = document.createElement('canvas');
  const size = 48;
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0, size, size);
  const data = ctx.getImageData(0, 0, size, size).data;

  const buckets = new Map();
  let totalLum = 0;
  let lumCount = 0;

  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a < 180) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const sat = max === 0 ? 0 : (max - min) / max;
    const lum = (r * 299 + g * 587 + b * 114) / 1000;
    totalLum += lum;
    lumCount++;

    // 極端な白黒はスキップして色味のあるピクセルを集計
    if (lum < 25 || lum > 242 || sat < 0.15) continue;
    const key = `${Math.round(r / 32) * 32},${Math.round(g / 32) * 32},${Math.round(b / 32) * 32}`;
    const entry = buckets.get(key) || { r: 0, g: 0, b: 0, count: 0, sat: 0 };
    entry.r += r;
    entry.g += g;
    entry.b += b;
    entry.sat += sat;
    entry.count++;
    buckets.set(key, entry);
  }

  const toHex = (r, g, b) =>
    '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const lighten = (r, g, b, f) => [r + (255 - r) * f, g + (255 - g) * f, b + (255 - b) * f];

  const sorted = Array.from(buckets.values())
    .map((e) => ({ r: e.r / e.count, g: e.g / e.count, b: e.b / e.count, score: e.count * (0.6 + (e.sat / e.count)) }))
    .sort((a, b) => b.score - a.score);

  if (sorted.length === 0) {
    return { c1: '#FFD6E8', c2: '#C7CEEA', accent: '#FF6B9D', isDark: false };
  }

  const primary = sorted[0];
  const secondary = sorted.find((s) => Math.hypot(s.r - primary.r, s.g - primary.g, s.b - primary.b) > 70) || {
    r: (primary.r + 60) % 255,
    g: (primary.g + 90) % 255,
    b: (primary.b + 120) % 255,
  };

  const avgLum = lumCount ? totalLum / lumCount : 160;
  const isDark = avgLum < 92;

  if (isDark) {
    return {
      c1: toHex(primary.r * 0.35, primary.g * 0.35, primary.b * 0.42),
      c2: toHex(secondary.r * 0.3, secondary.g * 0.3, secondary.b * 0.38),
      accent: toHex(...lighten(primary.r, primary.g, primary.b, 0.3)),
      isDark: true,
    };
  }
  return {
    c1: toHex(...lighten(primary.r, primary.g, primary.b, 0.45)),
    c2: toHex(...lighten(secondary.r, secondary.g, secondary.b, 0.52)),
    accent: toHex(primary.r * 0.9, primary.g * 0.85, primary.b * 0.9),
    isDark: false,
  };
};

// ワンクリックデザインテーマ（複数軸を一括コーディネート）
window.THEME_PRESETS = [
  {
    id: 'pop-live',
    name: 'ポップ配信',
    desc: '王道カラフル×グラス',
    colors: ['#FF6B9D', '#FFE66D', '#4ECDC4'],
    apply: {
      palette: 'pop',
      texture: 'dots',
      cardStyle: 'glass',
      headerStyle: 'ribbon',
      frameStyle: 'thin',
      fontStyle: 'pop',
      patterns: { ringGlow: true, cloud: true, bubble: true, sparkle: true, confetti: true, dots: true, heart: true, star: true, wave: true, triangle: true },
    },
  },
  {
    id: 'cyber-hud',
    name: 'ネオンHUD',
    desc: '角切りサイバー×走査線',
    colors: ['#0F172A', '#00F5D4', '#FF2E93'],
    apply: {
      palette: 'neon',
      texture: 'scanline',
      cardStyle: 'cyber',
      headerStyle: 'cyberbar',
      frameStyle: 'corner',
      fontStyle: 'cyber',
      patterns: { ringGlow: true, sparkle: true, hexagon: true, triangle: true, arrow: true, dots: true },
    },
  },
  {
    id: 'yume-clay',
    name: 'ゆめかわクレイ',
    desc: 'ぷっくり3D×パステル',
    colors: ['#FFC2E2', '#E5C3FF', '#B2F5EA'],
    apply: {
      palette: 'yumekawa',
      texture: 'stripes',
      cardStyle: 'clay',
      headerStyle: 'ribbon',
      frameStyle: 'stitch',
      fontStyle: 'hand',
      patterns: { cloud: true, sparkle: true, heart: true, star: true, ribbon: true, bubble: true },
    },
  },
  {
    id: 'memphis-brutal',
    name: 'メンフィスPOP',
    desc: '黒太線×ハード影',
    colors: ['#FFE66D', '#FF6B9D', '#1E2230'],
    apply: {
      palette: 'fresh',
      texture: 'grid',
      cardStyle: 'neubrutal',
      headerStyle: 'banner',
      frameStyle: 'double',
      fontStyle: 'cool',
      patterns: { arrow: true, spiral: true, wave: true, triangle: true, confetti: true, dots: true },
    },
  },
  {
    id: 'sakura-ticket',
    name: 'さくら手帳',
    desc: '和モダン×チケット風',
    colors: ['#FFE5EC', '#F28DA8', '#D9537A'],
    apply: {
      palette: 'sakura',
      texture: 'checker',
      cardStyle: 'ticket',
      headerStyle: 'minimal',
      frameStyle: 'double',
      fontStyle: 'elegant',
      patterns: { sakura: true, sparkle: true, ribbon: true, cloud: true },
    },
  },
  {
    id: 'starry-mag',
    name: '星空マガジン',
    desc: '洗練誌面×明朝体',
    colors: ['#101935', '#F6D365', '#8EB2FF'],
    apply: {
      palette: 'starry',
      texture: 'paper',
      cardStyle: 'editorial',
      headerStyle: 'minimal',
      frameStyle: 'corner',
      fontStyle: 'elegant',
      patterns: { ringGlow: true, sparkle: true, star: true, dots: true },
    },
  },
  {
    id: 'rpg-quest',
    name: 'RPGクエスト',
    desc: '王道ウィンドウ×金枠',
    colors: ['#142868', '#F2C94C', '#FFFFFF'],
    apply: {
      palette: 'rpg',
      texture: 'paper',
      cardStyle: 'rpg',
      headerStyle: 'rpgbar',
      frameStyle: 'rpg',
      fontStyle: 'pixel',
      patterns: { sparkle: true, star: true, pixelStar: true, ringGlow: true },
    },
  },
  {
    id: 'retro-8bit',
    name: 'レトロ8bit',
    desc: 'ドット絵×アーケード',
    colors: ['#141026', '#38F2AF', '#FF4D8D'],
    apply: {
      palette: 'retro',
      texture: 'pixelgrid',
      cardStyle: 'pixel',
      headerStyle: 'pixelbar',
      frameStyle: 'pixel',
      fontStyle: 'pixel',
      patterns: { pixelHeart: true, pixelStar: true, coin: true, sparkle: true },
    },
  },
  {
    id: 'cafe-latte',
    name: 'カフェ手帳',
    desc: 'ラテ色×手書きペン字',
    colors: ['#EEDCC9', '#C89F7B', '#6F4E37'],
    apply: {
      palette: 'latte',
      texture: 'paper',
      cardStyle: 'ticket',
      headerStyle: 'minimal',
      frameStyle: 'stitch',
      fontStyle: 'pencil',
      patterns: { heart: true, note: true, ribbon: true, sparkle: true },
    },
  },
  {
    id: 'mint-pop',
    name: 'ミントチョコPOP',
    desc: 'チョコミント×ゆる丸文字',
    colors: ['#8CE0CC', '#5C3D2E', '#E6FAF5'],
    apply: {
      palette: 'mintchoco',
      texture: 'stripes',
      cardStyle: 'clay',
      headerStyle: 'ribbon',
      frameStyle: 'double',
      fontStyle: 'kawaii',
      patterns: { sparkle: true, heart: true, paw: true, star: true, dots: true },
    },
  },
];
