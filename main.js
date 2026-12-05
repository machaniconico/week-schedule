// Vtuber 週間スケジュール画像メーカー メインコントローラー v2
(function () {
  const STORAGE_KEY = 'vtuber_week_schedule_v2';
  const TEMPLATES_KEY = 'vtuber_week_schedule_templates_v1';
  const WEEKDAYS_JP = ['月', '火', '水', '木', '金', '土', '日'];
  const WEEKDAYS_EN = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

  const PATTERN_META = [
    { key: 'ringGlow', label: '光るリング' },
    { key: 'cloud', label: '雲' },
    { key: 'bubble', label: '吹き出し' },
    { key: 'sparkle', label: 'キラキラ' },
    { key: 'confetti', label: '紙吹雪' },
    { key: 'dots', label: 'ドット' },
    { key: 'heart', label: 'ハート' },
    { key: 'star', label: '星' },
    { key: 'note', label: '音符' },
    { key: 'sakura', label: '桜' },
    { key: 'ribbon', label: 'リボン' },
    { key: 'paw', label: '肉球' },
    { key: 'arrow', label: '矢印' },
    { key: 'sun', label: '太陽' },
    { key: 'spiral', label: '渦巻き' },
    { key: 'wave', label: '波線' },
    { key: 'hexagon', label: '六角形' },
    { key: 'triangle', label: '三角形' },
    { key: 'pixelHeart', label: 'ドットハート' },
    { key: 'pixelStar', label: 'ドット星' },
    { key: 'coin', label: 'ドットコイン' },
    { key: 'koinobori', label: 'こいのぼり' },
  ];

  const STATUS_OPTIONS = [
    { value: 'stream', label: '配信あり' },
    { value: 'off', label: 'おやすみ' },
    { value: 'collab', label: 'コラボ' },
    { value: 'special', label: '記念・特別' },
    { value: 'tbd', label: '未定・ゲリラ' },
  ];

  const PLATFORM_OPTIONS = [
    { value: 'none', label: 'PFなし' },
    { value: 'youtube', label: 'YouTube' },
    { value: 'twitch', label: 'Twitch' },
    { value: 'member', label: 'メン限' },
    { value: 'premiere', label: 'プレミア' },
  ];

  const TAG_SUGGESTIONS = ['雑談', 'ゲーム', '歌枠', '作業', 'コラボ', 'ASMR', '企画', '参加型', '記念'];

  function createEmptyPatterns() {
    const obj = {};
    PATTERN_META.forEach(({ key }) => {
      obj[key] = false;
    });
    return obj;
  }

  function createDefaultState() {
    return {
      activeThemeId: 'pop-live',
      meta: {
        title: 'WEEKLY SCHEDULE',
        dateRange: '',
        vtuberName: '星野みらい Ch.',
        hashtag: '#みらいらいぶ',
        snsId: '@hoshino_mirai',
        footerNote: '※予定は変更になる場合があります。最新情報はXでお知らせします！',
        xPostText: '',
        fontStyle: 'pop',
        titleStyle: 'normal',
      },
      layout: {
        width: 1920,
        height: 1080,
        cardStyle: 'glass',
        headerStyle: 'ribbon',
        frameStyle: 'thin',
        swapSides: false,
      },
      character: {
        position: 'right',
        scale: 1.0,
        offsetX: 0,
        offsetY: 0,
        outline: true,
        shadow: true,
        aura: true,
        bottomFade: true,
        nameplate: true,
        flipX: false,
        showPlaceholder: true,
      },
      bg: {
        palette: 'pop',
        bgStyle: 'gradient',
        watermark: true,
        useCustomColors: false,
        customColors: {
          c1: '#ff85b3',
          c2: '#7ee8fa',
          accent: '#ff4785',
          isDark: false,
        },
        texture: 'dots',
        seed: 1,
        flashiness: 50,
        patternOpacity: 0.85,
        patterns: Object.assign(createEmptyPatterns(), {
          ringGlow: true,
          cloud: true,
          bubble: true,
          sparkle: true,
          confetti: true,
          dots: true,
          heart: true,
          star: true,
          wave: true,
          triangle: true,
        }),
      },
      days: WEEKDAYS_JP.map((weekday) => ({
        weekday,
        date: '',
        status: 'stream',
        time: '',
        tag: '',
        title: '',
        note: '',
        platform: 'none',
        secondSlot: { enabled: false, time: '', title: '' },
      })),
      stamps: [],
    };
  }

  function mergeState(saved) {
    const def = createDefaultState();
    if (!saved || typeof saved !== 'object') return def;
    return {
      activeThemeId: saved.activeThemeId !== undefined ? saved.activeThemeId : def.activeThemeId,
      meta: Object.assign({}, def.meta, saved.meta || {}),
      layout: Object.assign({}, def.layout, saved.layout || {}),
      character: Object.assign({}, def.character, saved.character || {}),
      bg: {
        ...def.bg,
        ...(saved.bg || {}),
        customColors: Object.assign({}, def.bg.customColors, (saved.bg && saved.bg.customColors) || {}),
        patterns: Object.assign(createEmptyPatterns(), def.bg.patterns, (saved.bg && saved.bg.patterns) || {}),
      },
      days: Array.isArray(saved.days) && saved.days.length === 7
        ? saved.days.map((d, i) => ({
            ...def.days[i],
            ...d,
            weekday: WEEKDAYS_JP[i],
            secondSlot: Object.assign({}, def.days[i].secondSlot, (d && d.secondSlot) || {}),
          }))
        : def.days,
      stamps: Array.isArray(saved.stamps)
        ? saved.stamps.filter((st) => st && (st.type === 'builtin' || st.type === 'text'))
        : [],
    };
  }

  // URLハッシュ共有用 UTF-8 Base64URL エンコード/デコード
  function encodeStateToHash(obj) {
    const clean = {
      ...obj,
      stamps: (obj.stamps || []).filter((s) => s.type !== 'image'),
    };
    const json = JSON.stringify(clean);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodeStateFromHash(hashStr) {
    if (!hashStr || !hashStr.startsWith('#cfg=')) return null;
    try {
      const b64 = hashStr.slice(5).replace(/-/g, '+').replace(/_/g, '/');
      const pad = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
      const bin = atob(pad);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const json = new TextDecoder().decode(bytes);
      return mergeState(JSON.parse(json));
    } catch (_) {
      return null;
    }
  }

  // デモ用の透過サンプル立ち絵（SVG -> Image）
  function createSampleCharacterImage(onLoad) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 720">
      <defs>
        <linearGradient id="hair" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FF85B3"/><stop offset="100%" stop-color="#7C3AED"/>
        </linearGradient>
        <linearGradient id="coat" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#38BDF8"/><stop offset="100%" stop-color="#6366F1"/>
        </linearGradient>
      </defs>
      <!-- 後ろ髪 -->
      <path d="M95 190 C70 310 68 470 98 610 C150 645 270 645 322 610 C352 470 350 310 325 190 Z" fill="url(#hair)"/>
      <!-- 体・ジャケット -->
      <path d="M128 360 C105 425 90 550 85 710 L335 710 C330 550 315 425 292 360 Z" fill="url(#coat)"/>
      <!-- インナー＆リボン -->
      <path d="M168 355 L210 510 L252 355 Z" fill="#FFFFFF"/>
      <path d="M178 370 L210 398 L242 370 L232 415 L210 400 L188 415 Z" fill="#FF5C93"/>
      <circle cx="210" cy="396" r="11" fill="#FACC15"/>
      <!-- 首＆顔 -->
      <rect x="188" y="305" width="44" height="58" rx="18" fill="#FFE6D8"/>
      <ellipse cx="210" cy="222" rx="88" ry="96" fill="#FFEDE2"/>
      <!-- ほっぺ -->
      <ellipse cx="162" cy="252" rx="16" ry="9" fill="#FF94B8" fill-opacity="0.45"/>
      <ellipse cx="258" cy="252" rx="16" ry="9" fill="#FF94B8" fill-opacity="0.45"/>
      <!-- 目 -->
      <ellipse cx="174" cy="226" rx="16" ry="20" fill="#2D1B4E"/>
      <ellipse cx="246" cy="226" rx="16" ry="20" fill="#2D1B4E"/>
      <circle cx="178" cy="218" r="6" fill="#FFFFFF"/>
      <circle cx="250" cy="218" r="6" fill="#FFFFFF"/>
      <circle cx="168" cy="233" r="3.5" fill="#38BDF8"/>
      <circle cx="240" cy="233" r="3.5" fill="#38BDF8"/>
      <!-- 笑顔 -->
      <path d="M196 266 Q210 280 224 266" fill="none" stroke="#D96B8A" stroke-width="5" stroke-linecap="round"/>
      <!-- 前髪 -->
      <path d="M112 205 C115 112 165 86 210 86 C255 86 305 112 308 205 C284 166 262 152 246 184 C232 150 212 146 196 186 C178 152 154 156 112 205 Z" fill="url(#hair)"/>
      <!-- 星ヘアピン -->
      <path d="M268 154l5 11 12 2-9 8 2 12-10-6-10 6 2-12-9-8 12-2z" fill="#FACC15" stroke="#FFFFFF" stroke-width="2.5"/>
    </svg>`;
    const img = new Image();
    img.onload = () => onLoad(img);
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  // マイテンプレート管理
  function loadMyTemplates() {
    try {
      const raw = localStorage.getItem(TEMPLATES_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function saveMyTemplates(list) {
    try {
      localStorage.setItem(TEMPLATES_KEY, JSON.stringify(list));
    } catch (_) {}
  }

  function renderMyTemplatesList() {
    const box = document.getElementById('myTemplatesList');
    if (!box) return;
    const list = loadMyTemplates();
    box.innerHTML = '';
    if (!list.length) {
      box.innerHTML = '<p class="placed-empty">保存済みテンプレートはありません</p>';
      return;
    }
    list.forEach((tpl) => {
      const row = document.createElement('div');
      row.className = 'placed-stamp-item';
      const nameSpan = document.createElement('span');
      nameSpan.textContent = tpl.name;
      const actions = document.createElement('div');
      actions.className = 'template-item-actions';

      const loadBtn = document.createElement('button');
      loadBtn.type = 'button';
      loadBtn.className = 'link-btn';
      loadBtn.textContent = '読込';
      loadBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        state = mergeState(tpl.data);
        syncFormFromState();
        render({ immediateHistory: true });
        showToast(`テンプレート「${tpl.name}」を読み込みました`);
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'link-btn link-danger';
      delBtn.textContent = '削除';
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const next = loadMyTemplates().filter((t) => t.id !== tpl.id);
        saveMyTemplates(next);
        renderMyTemplatesList();
        showToast(`テンプレート「${tpl.name}」を削除しました`);
      });

      actions.appendChild(loadBtn);
      actions.appendChild(delBtn);
      row.appendChild(nameSpan);
      row.appendChild(actions);
      box.appendChild(row);
    });
  }

  let loadedFromUrl = false;
  function loadSavedState() {
    const fromHash = decodeStateFromHash(window.location.hash);
    if (fromHash) {
      loadedFromUrl = true;
      return fromHash;
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      return mergeState(JSON.parse(raw));
    } catch (_) {
      return createDefaultState();
    }
  }

  let state = loadSavedState();
  const assets = {
    charImage: null,
    bgImage: null,
    stampImages: {},
  };
  let selectedStampId = null;

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('statusToast');
    if (!el) return;
    el.textContent = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.textContent = '';
    }, 2600);
  }

  // Undo / Redo 履歴スタック（最大30件）
  const HISTORY_LIMIT = 30;
  let historyStack = [];
  let historyIndex = -1;
  let historyDebounce = null;

  function snapshotState() {
    return JSON.stringify({
      ...state,
      stamps: (state.stamps || []).filter((s) => s.type !== 'image'),
    });
  }

  function updateHistoryButtons() {
    const u = document.getElementById('undoBtn');
    const r = document.getElementById('redoBtn');
    if (u) u.disabled = historyIndex <= 0;
    if (r) r.disabled = historyIndex >= historyStack.length - 1;
  }

  function pushHistory(immediate = false) {
    const commit = () => {
      const snap = snapshotState();
      if (historyStack[historyIndex] === snap) return;
      historyStack = historyStack.slice(0, historyIndex + 1);
      historyStack.push(snap);
      if (historyStack.length > HISTORY_LIMIT) historyStack.shift();
      historyIndex = historyStack.length - 1;
      updateHistoryButtons();
    };
    clearTimeout(historyDebounce);
    if (immediate) commit();
    else historyDebounce = setTimeout(commit, 320);
  }

  function undo() {
    if (historyIndex <= 0) return;
    historyIndex--;
    state = mergeState(JSON.parse(historyStack[historyIndex]));
    syncFormFromState();
    render({ skipSave: false, skipHistory: true });
    updateHistoryButtons();
    showToast('元に戻しました');
  }

  function redo() {
    if (historyIndex >= historyStack.length - 1) return;
    historyIndex++;
    state = mergeState(JSON.parse(historyStack[historyIndex]));
    syncFormFromState();
    render({ skipSave: false, skipHistory: true });
    updateHistoryButtons();
    showToast('やり直しました');
  }

  function saveState() {
    try {
      const serializable = {
        ...state,
        stamps: (state.stamps || []).filter((s) => s.type === 'builtin' || s.type === 'text'),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
    } catch (_) {}
  }

  function render(opts = {}) {
    const canvas = document.getElementById('scheduleCanvas');
    if (!canvas || typeof window.renderSchedule !== 'function') return;
    window.renderSchedule(canvas, state, assets, {
      selectedStampId,
      hideSelection: Boolean(opts.hideSelection),
    });
    if (!opts.skipSave) saveState();
    if (!opts.skipSave && !opts.skipHistory) pushHistory(Boolean(opts.immediateHistory));
  }

  function loadImageFile(file, onLoad) {
    if (!file || !file.type.startsWith('image/')) {
      showToast('画像ファイルを選択してください');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => onLoad(img, file.name);
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  // ワンクリック・テーマカードを構築
  function buildThemeGrid() {
    const grid = document.getElementById('themeGrid');
    grid.innerHTML = '';
    (window.THEME_PRESETS || []).forEach((theme) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `theme-card${state.activeThemeId === theme.id ? ' is-active' : ''}`;
      btn.dataset.theme = theme.id;
      btn.innerHTML = `
        <div class="theme-card-top">
          <span class="theme-name">${theme.name}</span>
          <span class="palette-dots">
            <i style="background:${theme.colors[0]}"></i>
            <i style="background:${theme.colors[1]}"></i>
            <i style="background:${theme.colors[2]}"></i>
          </span>
        </div>
        <span class="theme-desc">${theme.desc}</span>
      `;
      btn.addEventListener('click', () => applyThemePreset(theme));
      grid.appendChild(btn);
    });
  }

  function applyThemePreset(theme) {
    const a = theme.apply;
    state.activeThemeId = theme.id;
    state.bg.useCustomColors = false;
    state.bg.palette = a.palette;
    state.bg.texture = a.texture;
    state.layout.cardStyle = a.cardStyle;
    state.layout.headerStyle = a.headerStyle;
    state.layout.frameStyle = a.frameStyle;
    state.meta.fontStyle = a.fontStyle;
    state.bg.patterns = Object.assign(createEmptyPatterns(), a.patterns);
    syncFormFromState();
    render();
    showToast(`テーマ「${theme.name}」を適用しました`);
  }

  // おまかせミックス（6軸を調和を保ちつつランダムに組み合わせ）
  function shuffleDesignMix() {
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const paletteKeys = Object.keys(window.PALETTES);
    const textures = ['none', 'dots', 'grid', 'stripes', 'checker', 'paper', 'scanline', 'pixelgrid'];
    const cards = ['glass', 'clay', 'neubrutal', 'cyber', 'ticket', 'editorial', 'rpg', 'pixel'];
    const headers = ['banner', 'ribbon', 'minimal', 'cyberbar', 'rpgbar', 'pixelbar'];
    const frames = ['thin', 'double', 'corner', 'stitch', 'rpg', 'pixel', 'none'];
    const fonts = ['pop', 'cool', 'cyber', 'elegant', 'hand', 'pixel', 'kawaii', 'impact', 'brush', 'pencil', 'retrojp', 'stylish'];

    state.activeThemeId = '';
    state.bg.useCustomColors = false;
    state.bg.palette = pick(paletteKeys);
    state.bg.texture = pick(textures);
    state.layout.cardStyle = pick(cards);
    state.layout.headerStyle = pick(headers);
    state.layout.frameStyle = pick(frames);
    state.meta.fontStyle = pick(fonts);
    state.bg.seed = Math.floor(Math.random() * 100000);

    // 模様もバランスよく4〜7個ランダム選出（こいのぼりは除く）
    const nextPats = createEmptyPatterns();
    const pool = PATTERN_META.map((p) => p.key).filter((k) => k !== 'koinobori');
    const count = 4 + Math.floor(Math.random() * 4);
    for (let i = 0; i < count; i++) {
      nextPats[pick(pool)] = true;
    }
    state.bg.patterns = nextPats;

    syncFormFromState();
    render();
    showToast('おまかせミックスで新しい組み合わせを生成しました');
  }

  function clearActiveThemeMark() {
    state.activeThemeId = '';
    document.querySelectorAll('.theme-card').forEach((el) => el.classList.remove('is-active'));
  }

  // 7日分の日付エディタ
  function buildDaysEditor() {
    const container = document.getElementById('daysEditor');
    container.innerHTML = '';

    let datalist = document.getElementById('tagSuggestionsList');
    if (!datalist) {
      datalist = document.createElement('datalist');
      datalist.id = 'tagSuggestionsList';
      TAG_SUGGESTIONS.forEach((t) => {
        const opt = document.createElement('option');
        opt.value = t;
        datalist.appendChild(opt);
      });
      document.body.appendChild(datalist);
    }

    state.days.forEach((day, idx) => {
      const card = document.createElement('div');
      card.className = `day-card${day.status === 'off' ? ' is-off' : ''}${day.status === 'special' ? ' is-special' : ''}`;

      const badgeClass = idx === 5 ? ' is-sat' : idx === 6 ? ' is-sun' : '';
      const statusOptionsHtml = STATUS_OPTIONS.map(
        (o) => `<option value="${o.value}"${day.status === o.value ? ' selected' : ''}>${o.label}</option>`
      ).join('');
      const pfOptionsHtml = PLATFORM_OPTIONS.map(
        (o) => `<option value="${o.value}"${(day.platform || 'none') === o.value ? ' selected' : ''}>${o.label}</option>`
      ).join('');
      const hasSecond = Boolean(day.secondSlot && day.secondSlot.enabled);

      card.innerHTML = `
        <div class="day-card-head">
          <span class="day-badge${badgeClass}">${day.weekday}</span>
          <input type="text" data-field="date" placeholder="12/7" aria-label="${day.weekday}曜の日付">
          <select data-field="status" aria-label="${day.weekday}曜のステータス">${statusOptionsHtml}</select>
          <input type="text" data-field="time" placeholder="21:00~" aria-label="${day.weekday}曜の時間">
        </div>
        <div class="day-card-body">
          <input type="text" data-field="tag" list="tagSuggestionsList" placeholder="タグ" aria-label="${day.weekday}曜のタグ">
          <input type="text" data-field="title" placeholder="配信タイトル" aria-label="${day.weekday}曜のタイトル">
        </div>
        <div class="day-card-note">
          <input type="text" data-field="note" placeholder="補足メモ（任意：w/ 〇〇、メンバー限定 など）" aria-label="${day.weekday}曜の補足">
        </div>
        <div class="day-card-extra">
          <select data-field="platform" aria-label="${day.weekday}曜のプラットフォーム">${pfOptionsHtml}</select>
          <label class="check-chip" style="padding:3px 8px;font-size:11px"><input type="checkbox" data-field="secondEnabled"${hasSecond ? ' checked' : ''}> ＋2枠目を追加</label>
        </div>
        <div class="day-second-slot"${hasSecond ? '' : ' hidden'}>
          <input type="text" data-field="secondTime" placeholder="23:00~" aria-label="${day.weekday}曜の2枠目時間">
          <input type="text" data-field="secondTitle" placeholder="2枠目のタイトル" aria-label="${day.weekday}曜の2枠目タイトル">
        </div>
      `;

      card.querySelector('[data-field="date"]').value = day.date || '';
      card.querySelector('[data-field="time"]').value = day.time || '';
      card.querySelector('[data-field="tag"]').value = day.tag || '';
      card.querySelector('[data-field="title"]').value = day.title || '';
      card.querySelector('[data-field="note"]').value = day.note || '';
      card.querySelector('[data-field="secondTime"]').value = (day.secondSlot && day.secondSlot.time) || '';
      card.querySelector('[data-field="secondTitle"]').value = (day.secondSlot && day.secondSlot.title) || '';

      card.addEventListener('input', (e) => {
        const field = e.target.dataset.field;
        if (!field) return;
        if (field === 'secondTime') {
          state.days[idx].secondSlot.time = e.target.value;
        } else if (field === 'secondTitle') {
          state.days[idx].secondSlot.title = e.target.value;
        } else {
          state.days[idx][field] = e.target.value;
        }
        render();
      });

      card.addEventListener('change', (e) => {
        const field = e.target.dataset.field;
        if (field === 'platform') {
          state.days[idx].platform = e.target.value;
          render();
          return;
        }
        if (field === 'secondEnabled') {
          const checked = e.target.checked;
          state.days[idx].secondSlot.enabled = checked;
          card.querySelector('.day-second-slot').hidden = !checked;
          render();
          return;
        }
        if (field !== 'status') return;
        const val = e.target.value;
        state.days[idx].status = val;
        if (val === 'off' && (!state.days[idx].title || state.days[idx].title === '配信予定')) {
          state.days[idx].title = 'おやすみ / OFF';
          card.querySelector('[data-field="title"]').value = state.days[idx].title;
        } else if (val !== 'off' && state.days[idx].title === 'おやすみ / OFF') {
          state.days[idx].title = '';
          card.querySelector('[data-field="title"]').value = '';
        }
        card.classList.toggle('is-off', val === 'off');
        card.classList.toggle('is-special', val === 'special');
        render();
      });

      container.appendChild(card);
    });
  }

  // 配色UI（10種）
  function buildPaletteControls() {
    const quick = document.getElementById('quickPalettes');
    const grid = document.getElementById('paletteGrid');
    quick.innerHTML = '';
    grid.innerHTML = '';

    Object.entries(window.PALETTES).forEach(([key, pal]) => {
      const active = !state.bg.useCustomColors && state.bg.palette === key;

      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = `quick-swatch${active ? ' is-active' : ''}`;
      sw.title = pal.label;
      sw.dataset.palette = key;
      sw.style.background = `linear-gradient(135deg, ${pal.swatch[0]}, ${pal.swatch[1]}, ${pal.swatch[2]})`;
      sw.addEventListener('click', () => selectPalette(key));
      quick.appendChild(sw);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `palette-card${active ? ' is-active' : ''}`;
      btn.dataset.palette = key;
      btn.innerHTML = `
        <span class="palette-dots">
          <i style="background:${pal.swatch[0]}"></i>
          <i style="background:${pal.swatch[1]}"></i>
          <i style="background:${pal.swatch[2]}"></i>
        </span>
        <span>${pal.label}</span>
      `;
      btn.addEventListener('click', () => selectPalette(key));
      grid.appendChild(btn);
    });
  }

  function selectPalette(key) {
    if (!window.PALETTES[key]) return;
    state.bg.palette = key;
    state.bg.useCustomColors = false;
    document.getElementById('useCustomColors').checked = false;
    clearActiveThemeMark();
    document.querySelectorAll('[data-palette]').forEach((el) => {
      el.classList.toggle('is-active', el.dataset.palette === key);
    });
    render();
  }

  // 模様19種トグル
  function buildPatternToggles() {
    const box = document.getElementById('patternToggles');
    box.innerHTML = '';
    PATTERN_META.forEach(({ key, label }) => {
      const lbl = document.createElement('label');
      lbl.className = 'check-chip';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(state.bg.patterns[key]);
      cb.dataset.pattern = key;
      cb.addEventListener('change', () => {
        state.bg.patterns[key] = cb.checked;
        clearActiveThemeMark();
        render();
      });
      lbl.appendChild(cb);
      lbl.appendChild(document.createTextNode(label));
      box.appendChild(lbl);
    });
  }

  function syncChoiceGroup(selector, dataKey, currentVal) {
    document.querySelectorAll(`${selector} .choice-btn`).forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset[dataKey] === currentVal);
    });
  }

  // 内蔵スタンプ追加パレット＆配置済みスタンプUI
  function buildStampPalette() {
    const grid = document.getElementById('builtinStampGrid');
    if (!grid) return;
    grid.innerHTML = '';
    (window.BUILTIN_STAMPS || []).forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'stamp-pick-btn';
      btn.innerHTML = `
        <span>${item.label}</span>
        <span class="stamp-pill" style="background:${item.previewBg};color:${item.previewFg}">+ 追加</span>
      `;
      btn.addEventListener('click', () => {
        const offset = ((state.stamps.length * 36) % 240) - 100;
        const st = {
          id: `st_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          type: 'builtin',
          stampId: item.id,
          label: item.label,
          x: 1320 + offset,
          y: 260 + ((state.stamps.length * 52) % 420),
          size: 120,
          rotation: -6 + ((state.stamps.length * 7) % 13),
        };
        state.stamps.push(st);
        selectedStampId = st.id;
        syncStampControls();
        render();
        showToast(`スタンプ「${item.label}」を配置しました`);
      });
      grid.appendChild(btn);
    });
  }

  function syncStampControls() {
    const list = document.getElementById('placedStampsList');
    const ctrl = document.getElementById('selectedStampControls');
    if (!list || !ctrl) return;

    list.innerHTML = '';
    if (!state.stamps.length) {
      list.innerHTML = '<p class="placed-empty">まだスタンプは配置されていません</p>';
      ctrl.hidden = true;
      return;
    }

    state.stamps.forEach((st, i) => {
      const item = document.createElement('div');
      item.className = `placed-stamp-item${st.id === selectedStampId ? ' is-active' : ''}`;
      const labelSpan = document.createElement('span');
      labelSpan.textContent = `#${i + 1} ${st.label || 'スタンプ'}`;
      const sizeSpan = document.createElement('span');
      sizeSpan.textContent = `${Number(st.size) || 0}px`;
      item.appendChild(labelSpan);
      item.appendChild(sizeSpan);
      item.addEventListener('click', () => {
        selectedStampId = st.id;
        syncStampControls();
        render({ skipSave: true });
      });
      list.appendChild(item);
    });

    const sel = state.stamps.find((s) => s.id === selectedStampId);
    if (!sel) {
      ctrl.hidden = true;
      return;
    }
    ctrl.hidden = false;
    document.getElementById('selectedStampLabel').textContent = `選択中: ${sel.label || 'スタンプ'}`;
    document.getElementById('stampSize').value = sel.size;
    document.getElementById('stampSizeVal').textContent = `${sel.size}px`;
    document.getElementById('stampRot').value = sel.rotation || 0;
    document.getElementById('stampRotVal').textContent = `${sel.rotation || 0}°`;
  }

  // Canvas 上のスタンプ＆立ち絵直接ドラッグ移動・ホイール拡縮
  function bindCanvasStampDrag() {
    const canvas = document.getElementById('scheduleCanvas');
    if (!canvas) return;
    let dragging = null;

    const toLogical = (e) => {
      const rect = canvas.getBoundingClientRect();
      const { W, H } = window.getLogicalSize ? window.getLogicalSize(state) : { W: 1920, H: 1080 };
      return {
        x: ((e.clientX - rect.left) / rect.width) * W,
        y: ((e.clientY - rect.top) / rect.height) * H,
        W,
        H,
      };
    };

    const hitStamp = (px, py) => {
      for (let i = state.stamps.length - 1; i >= 0; i--) {
        const st = state.stamps[i];
        const rx = st.size * 0.9;
        const ry = st.size * 0.65;
        if (Math.abs(px - st.x) <= rx && Math.abs(py - st.y) <= ry) return st;
      }
      return null;
    };

    const isInCharZone = (px, W) => {
      if (!assets.charImage || state.character.position === 'none') return false;
      if (state.character.position === 'right') return px > W * 0.60;
      if (state.character.position === 'left') return px < W * 0.40;
      if (state.character.position === 'center') return px > W * 0.32 && px < W * 0.68;
      return false;
    };

    const hitTextBox = (px, py) => {
      const boxes = window.SCHEDULE_HITBOXES || [];
      for (let i = boxes.length - 1; i >= 0; i--) {
        const b = boxes[i];
        if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) return b;
      }
      return null;
    };

    // プレビュー上インライン直接編集
    const overlay = document.getElementById('inlineEditorOverlay');
    const overlayInput = document.getElementById('inlineEditorInput');
    const overlayBadge = document.getElementById('inlineEditorBadge');
    const overlayDone = document.getElementById('inlineEditorDone');
    let activeEditBox = null;
    let origEditValue = '';

    const readBoxValue = (box) => {
      if (box.kind === 'meta-title') return state.meta.title || '';
      if (box.kind === 'meta-dateRange') return state.meta.dateRange || '';
      const d = state.days[box.dayIdx];
      if (!d) return '';
      if (box.kind === 'day-title') return d.title || '';
      if (box.kind === 'day-time') return d.time || '';
      if (box.kind === 'day-tag') return d.tag || '';
      if (box.kind === 'day-note') return d.note || '';
      if (box.kind === 'day-second-time') return (d.secondSlot && d.secondSlot.time) || '';
      if (box.kind === 'day-second-title') return (d.secondSlot && d.secondSlot.title) || '';
      return '';
    };

    const writeBoxValue = (box, val) => {
      if (box.kind === 'meta-title') {
        state.meta.title = val;
        const el = document.getElementById('metaTitle');
        if (el) el.value = val;
      } else if (box.kind === 'meta-dateRange') {
        state.meta.dateRange = val;
        const el = document.getElementById('metaDateRange');
        if (el) el.value = val;
      } else {
        const d = state.days[box.dayIdx];
        if (!d) return;
        const card = document.querySelectorAll('#daysEditor .day-card')[box.dayIdx];
        if (box.kind === 'day-title') {
          d.title = val;
          if (card) card.querySelector('[data-field="title"]').value = val;
        } else if (box.kind === 'day-time') {
          d.time = val;
          if (card) card.querySelector('[data-field="time"]').value = val;
        } else if (box.kind === 'day-tag') {
          d.tag = val;
          if (card) card.querySelector('[data-field="tag"]').value = val;
        } else if (box.kind === 'day-note') {
          d.note = val;
          if (card) card.querySelector('[data-field="note"]').value = val;
        } else if (box.kind === 'day-second-time') {
          d.secondSlot.time = val;
          if (card) card.querySelector('[data-field="secondTime"]').value = val;
        } else if (box.kind === 'day-second-title') {
          d.secondSlot.title = val;
          if (card) card.querySelector('[data-field="secondTitle"]').value = val;
        }
      }
    };

    const closeInlineEditor = (commit = true) => {
      if (!activeEditBox) return;
      if (!commit) {
        writeBoxValue(activeEditBox, origEditValue);
        render({ skipSave: true, skipHistory: true });
      } else {
        saveState();
        pushHistory(true);
      }
      activeEditBox = null;
      overlay.hidden = true;
    };

    const openInlineEditor = (box) => {
      if (!overlay || !overlayInput) return;
      if (activeEditBox) closeInlineEditor(true);
      activeEditBox = box;
      origEditValue = readBoxValue(box);

      const frameRect = canvas.parentElement.getBoundingClientRect();
      const cRect = canvas.getBoundingClientRect();
      const { W, H } = window.getLogicalSize ? window.getLogicalSize(state) : { W: 1920, H: 1080 };
      const scaleX = cRect.width / W;
      const scaleY = cRect.height / H;

      const left = (cRect.left - frameRect.left) + box.x * scaleX;
      const top = (cRect.top - frameRect.top) + box.y * scaleY;
      const width = Math.max(150, Math.min(cRect.width - 16, box.w * scaleX));
      const height = Math.max(36, box.h * scaleY);

      overlay.style.left = `${Math.max(8, Math.min(frameRect.width - width - 8, left))}px`;
      overlay.style.top = `${Math.max(24, Math.min(frameRect.height - height - 8, top))}px`;
      overlay.style.width = `${width}px`;
      overlay.style.minHeight = `${height}px`;
      overlayBadge.textContent = `${box.label || '直接編集'} (Enter確定 / Esc取消)`;
      overlayInput.value = origEditValue;
      overlay.hidden = false;
      overlayInput.focus();
      overlayInput.select();
    };

    if (overlayInput) {
      overlayInput.addEventListener('input', () => {
        if (!activeEditBox) return;
        writeBoxValue(activeEditBox, overlayInput.value);
        render({ skipSave: true, skipHistory: true });
      });
      overlayInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.isComposing) {
          e.preventDefault();
          closeInlineEditor(true);
        } else if (e.key === 'Escape') {
          e.preventDefault();
          closeInlineEditor(false);
        }
      });
      overlayInput.addEventListener('blur', () => {
        setTimeout(() => {
          if (activeEditBox && document.activeElement !== overlayDone) {
            closeInlineEditor(true);
          }
        }, 120);
      });
    }
    if (overlayDone) {
      overlayDone.addEventListener('click', () => closeInlineEditor(true));
    }

    canvas.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      const pt = toLogical(e);
      const hit = hitStamp(pt.x, pt.y);
      if (hit) {
        if (activeEditBox) closeInlineEditor(true);
        selectedStampId = hit.id;
        dragging = { kind: 'stamp', stamp: hit, dx: pt.x - hit.x, dy: pt.y - hit.y };
        canvas.setPointerCapture(e.pointerId);
        canvas.classList.add('is-dragging');
        syncStampControls();
        render({ skipSave: true });
      } else if (isInCharZone(pt.x, pt.W)) {
        if (activeEditBox) closeInlineEditor(true);
        selectedStampId = null;
        dragging = { kind: 'char', startX: pt.x, startY: pt.y, origX: state.character.offsetX, origY: state.character.offsetY };
        canvas.setPointerCapture(e.pointerId);
        canvas.classList.add('is-dragging');
        syncStampControls();
        render({ skipSave: true });
      } else {
        const box = hitTextBox(pt.x, pt.y);
        if (box) {
          e.preventDefault();
          if (selectedStampId) {
            selectedStampId = null;
            syncStampControls();
            render({ skipSave: true });
          }
          openInlineEditor(box);
          return;
        }
        if (activeEditBox) closeInlineEditor(true);
        if (selectedStampId) {
          selectedStampId = null;
          syncStampControls();
          render({ skipSave: true });
        }
      }
    });

    canvas.addEventListener('pointermove', (e) => {
      const pt = toLogical(e);
      if (dragging && dragging.kind === 'stamp') {
        dragging.stamp.x = Math.max(40, Math.min(pt.W - 40, Math.round(pt.x - dragging.dx)));
        dragging.stamp.y = Math.max(40, Math.min(pt.H - 40, Math.round(pt.y - dragging.dy)));
        render({ skipSave: true });
      } else if (dragging && dragging.kind === 'char') {
        state.character.offsetX = Math.max(-360, Math.min(360, Math.round(dragging.origX + (pt.x - dragging.startX))));
        state.character.offsetY = Math.max(-300, Math.min(360, Math.round(dragging.origY + (pt.y - dragging.startY))));
        document.getElementById('charOffsetX').value = state.character.offsetX;
        document.getElementById('charOffsetXVal').textContent = `${state.character.offsetX}px`;
        document.getElementById('charOffsetY').value = state.character.offsetY;
        document.getElementById('charOffsetYVal').textContent = `${state.character.offsetY}px`;
        render({ skipSave: true });
      } else {
        const isDrag = Boolean(hitStamp(pt.x, pt.y) || isInCharZone(pt.x, pt.W));
        const hoverBox = isDrag ? null : hitTextBox(pt.x, pt.y);
        canvas.classList.toggle('is-draggable', isDrag);
        canvas.classList.toggle('is-editable', Boolean(hoverBox));
        canvas.title = hoverBox ? `左クリックで直接編集: ${hoverBox.label}` : '';
      }
    });

    canvas.addEventListener('wheel', (e) => {
      const pt = toLogical(e);
      if (!isInCharZone(pt.x, pt.W)) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.04 : -0.04;
      state.character.scale = Math.max(0.4, Math.min(2.0, Number((state.character.scale + delta).toFixed(2))));
      document.getElementById('charScale').value = state.character.scale;
      document.getElementById('charScaleVal').textContent = `${Math.round(state.character.scale * 100)}%`;
      render();
    }, { passive: false });

    const endDrag = () => {
      if (!dragging) return;
      dragging = null;
      canvas.classList.remove('is-dragging');
      saveState();
      pushHistory(true);
    };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
  }

  function getFlashinessMeta(val) {
    const v = Math.max(0, Math.min(100, Number(val) || 0));
    if (v <= 5) return { lv: 0, short: 'ミニマル', snap: 0 };
    if (v <= 32) return { lv: 1, short: 'ひかえめ', snap: 25 };
    if (v <= 65) return { lv: 2, short: '標準', snap: 50 };
    if (v <= 85) return { lv: 3, short: 'にぎやか', snap: 75 };
    return { lv: 4, short: 'ド派手', snap: 100 };
  }

  function syncFlashinessUI() {
    const v = state.bg.flashiness !== undefined ? state.bg.flashiness : 50;
    const meta = getFlashinessMeta(v);
    const s1 = document.getElementById('flashinessSlider');
    const s2 = document.getElementById('quickFlashiness');
    const l1 = document.getElementById('flashinessLabel');
    const l2 = document.getElementById('quickFlashinessBadge');
    if (s1) s1.value = v;
    if (s2) s2.value = v;
    if (l1) l1.textContent = `Lv.${meta.lv} ${meta.short} (${v}%)`;
    if (l2) l2.textContent = meta.short;
    document.querySelectorAll('#flashTicks button').forEach((b) => {
      b.classList.toggle('is-active', Number(b.dataset.flash) === meta.snap);
    });
  }

  function syncFormFromState() {
    document.getElementById('resolution').value = `${state.layout.width}x${state.layout.height}`;
    document.getElementById('metaTitle').value = state.meta.title;
    document.getElementById('metaDateRange').value = state.meta.dateRange;
    document.getElementById('metaVtuberName').value = state.meta.vtuberName;
    document.getElementById('metaHashtag').value = state.meta.hashtag;
    document.getElementById('metaSnsId').value = state.meta.snsId;
    document.getElementById('metaFooterNote').value = state.meta.footerNote;

    syncChoiceGroup('#charPositionGroup', 'pos', state.character.position);
    syncChoiceGroup('#cardStyleGroup', 'style', state.layout.cardStyle);
    syncChoiceGroup('#headerStyleGroup', 'header', state.layout.headerStyle);
    syncChoiceGroup('#frameStyleGroup', 'frame', state.layout.frameStyle);
    syncChoiceGroup('#fontStyleGroup', 'font', state.meta.fontStyle);
    syncChoiceGroup('#textureStyleGroup', 'texture', state.bg.texture);
    syncChoiceGroup('#bgStyleGroup', 'bgstyle', state.bg.bgStyle || 'gradient');
    syncChoiceGroup('#titleStyleGroup', 'titlestyle', state.meta.titleStyle || 'normal');
    document.getElementById('bgWatermark').checked = state.bg.watermark !== false;

    document.getElementById('charScale').value = state.character.scale;
    document.getElementById('charScaleVal').textContent = `${Math.round(state.character.scale * 100)}%`;
    document.getElementById('charOffsetX').value = state.character.offsetX;
    document.getElementById('charOffsetXVal').textContent = `${state.character.offsetX}px`;
    document.getElementById('charOffsetY').value = state.character.offsetY;
    document.getElementById('charOffsetYVal').textContent = `${state.character.offsetY}px`;
    document.getElementById('charOutline').checked = state.character.outline;
    document.getElementById('charShadow').checked = state.character.shadow;
    document.getElementById('charAura').checked = state.character.aura;
    document.getElementById('charBottomFade').checked = state.character.bottomFade !== false;
    document.getElementById('charNameplate').checked = state.character.nameplate !== false;
    document.getElementById('charFlipX').checked = state.character.flipX;
    document.getElementById('charPlaceholder').checked = state.character.showPlaceholder;

    document.getElementById('useCustomColors').checked = state.bg.useCustomColors;
    document.getElementById('customC1').value = state.bg.customColors.c1;
    document.getElementById('customC2').value = state.bg.customColors.c2;
    document.getElementById('customAccent').value = state.bg.customColors.accent;
    document.getElementById('customIsDark').checked = state.bg.customColors.isDark;

    document.getElementById('bgSeed').value = state.bg.seed;
    document.getElementById('patternOpacity').value = state.bg.patternOpacity;
    document.getElementById('patternOpacityVal').textContent = `${Math.round(state.bg.patternOpacity * 100)}%`;
    syncFlashinessUI();

    buildThemeGrid();
    buildDaysEditor();
    buildPaletteControls();
    buildPatternToggles();
    buildStampPalette();
    syncStampControls();
    renderMyTemplatesList();
  }

  function applyWeekDates() {
    const val = document.getElementById('weekStartDate').value;
    if (!val) {
      showToast('開始日を選択してください');
      return;
    }
    const parts = val.split('-').map(Number);
    const start = new Date(parts[0], parts[1] - 1, parts[2]);
    if (Number.isNaN(start.getTime())) return;

    const end = new Date(start);
    end.setDate(start.getDate() + 6);

    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      state.days[i].date = `${d.getMonth() + 1}/${d.getDate()}`;
      const dow = (d.getDay() + 6) % 7;
      state.days[i].weekday = WEEKDAYS_JP[dow];
    }

    const startDow = (start.getDay() + 6) % 7;
    const endDow = (end.getDay() + 6) % 7;
    state.meta.dateRange = `${start.getMonth() + 1}/${start.getDate()} (${WEEKDAYS_EN[startDow]}) - ${end.getMonth() + 1}/${end.getDate()} (${WEEKDAYS_EN[endDow]})`;

    document.getElementById('metaDateRange').value = state.meta.dateRange;
    buildDaysEditor();
    render();
    showToast('7日分の日付を反映しました');
  }

  function bindChoiceGroup(selector, dataKey, onSelect) {
    document.querySelectorAll(`${selector} .choice-btn`).forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset[dataKey];
        onSelect(val);
        syncChoiceGroup(selector, dataKey, val);
        clearActiveThemeMark();
        render();
      });
    });
  }

  function bindEvents() {
    // タブ切替
    document.querySelectorAll('.tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.tab;
        document.querySelectorAll('.tab').forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });
        document.querySelectorAll('.tab-panel').forEach((p) => {
          const match = p.id === `panel-${target}`;
          p.hidden = !match;
          p.classList.toggle('is-active', match);
        });
      });
    });

    // 装飾の派手さスライダー（プレビュー下＆デザインタブ連動＋段階目盛りクリック）
    const setFlashiness = (val) => {
      state.bg.flashiness = Math.max(0, Math.min(100, Number(val)));
      syncFlashinessUI();
      render();
    };
    document.getElementById('flashinessSlider').addEventListener('input', (e) => setFlashiness(e.target.value));
    document.getElementById('quickFlashiness').addEventListener('input', (e) => setFlashiness(e.target.value));
    document.querySelectorAll('#flashTicks button').forEach((btn) => {
      btn.addEventListener('click', () => setFlashiness(btn.dataset.flash));
    });

    // イラストとスケジュールの配置を左右入れ替え
    const swapLayout = () => {
      if (state.character.position === 'right') {
        state.character.position = 'left';
        state.character.offsetX = -state.character.offsetX;
        showToast('イラスト（左）とスケジュール（右）を入れ替えました');
      } else if (state.character.position === 'left') {
        state.character.position = 'right';
        state.character.offsetX = -state.character.offsetX;
        showToast('スケジュール（左）とイラスト（右）を入れ替えました');
      } else {
        state.layout.swapSides = !state.layout.swapSides;
        showToast('左右のスケジュール列を入れ替えました');
      }
      syncFormFromState();
      render({ immediateHistory: true });
    };
    document.getElementById('swapLayoutBtn').addEventListener('click', swapLayout);
    document.getElementById('swapLayoutBtn2').addEventListener('click', swapLayout);

    // おまかせミックス
    document.getElementById('shuffleMixBtn').addEventListener('click', shuffleDesignMix);
    document.getElementById('shuffleMixBtn2').addEventListener('click', shuffleDesignMix);

    // 6軸の独立ボタン群
    bindChoiceGroup('#charPositionGroup', 'pos', (v) => { state.character.position = v; });
    bindChoiceGroup('#cardStyleGroup', 'style', (v) => { state.layout.cardStyle = v; });
    bindChoiceGroup('#headerStyleGroup', 'header', (v) => { state.layout.headerStyle = v; });
    bindChoiceGroup('#frameStyleGroup', 'frame', (v) => { state.layout.frameStyle = v; });
    bindChoiceGroup('#fontStyleGroup', 'font', (v) => {
      state.meta.fontStyle = v;
      if (document.fonts && document.fonts.load && window.FONT_PAIRS && window.FONT_PAIRS[v]) {
        const pair = window.FONT_PAIRS[v];
        Promise.all([
          document.fonts.load(`700 36px ${pair.display}`),
          document.fonts.load(`700 28px ${pair.body}`),
        ]).then(() => render({ skipSave: true, skipHistory: true })).catch(() => {});
      }
    });
    bindChoiceGroup('#textureStyleGroup', 'texture', (v) => { state.bg.texture = v; });
    bindChoiceGroup('#bgStyleGroup', 'bgstyle', (v) => { state.bg.bgStyle = v; });
    bindChoiceGroup('#titleStyleGroup', 'titlestyle', (v) => { state.meta.titleStyle = v; });

    document.getElementById('bgWatermark').addEventListener('change', (e) => {
      state.bg.watermark = e.target.checked;
      render();
    });

    // Undo / Redo ボタン＆キーボードショートカット
    document.getElementById('undoBtn').addEventListener('click', undo);
    document.getElementById('redoBtn').addEventListener('click', redo);
    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA')) {
        if (e.key.toLowerCase() === 'z' && !e.shiftKey) {
          e.preventDefault();
          undo();
        } else if (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey)) {
          e.preventDefault();
          redo();
        }
      }
    });

    // X(Twitter)投稿文エディタモーダル（自動生成・自由編集・コピー・X投稿画面起動）
    function generateXPostText() {
      const lines = [
        `📅 ${state.meta.title || '今週の配信スケジュール'}`,
        state.meta.dateRange ? `【${state.meta.dateRange}】` : '',
        '',
      ];
      state.days.forEach((d) => {
        const dayPrefix = d.date ? `${d.date}(${d.weekday})` : `(${d.weekday})`;
        if (d.status === 'off') {
          lines.push(`${dayPrefix} おやすみ${d.note ? `（${d.note}）` : ''}`);
          return;
        }
        const hasMain = Boolean(d.time || d.title || d.note);
        const hasSecond = Boolean(d.secondSlot && d.secondSlot.enabled && (d.secondSlot.time || d.secondSlot.title));
        if (!hasMain && !hasSecond) return;

        const mark = d.status === 'special' ? '★' : d.status === 'collab' ? '🤝' : '・';
        const timePart = d.time ? `${d.time} ` : '';
        lines.push(`${dayPrefix} ${timePart}${mark}${d.title || '配信予定'}`);
        if (hasSecond) {
          const s2Time = d.secondSlot.time ? `${d.secondSlot.time} ` : '';
          lines.push(`　　 ${s2Time}・${d.secondSlot.title || '配信予定'}`);
        }
      });
      lines.push('');
      if (state.meta.footerNote) lines.push(state.meta.footerNote);
      const tags = [state.meta.hashtag, state.meta.vtuberName ? `#${state.meta.vtuberName.replace(/\s+/g, '')}` : ''].filter(Boolean).join(' ');
      if (tags) lines.push(tags);

      return lines.filter((l, i, arr) => !(l === '' && arr[i - 1] === '')).join('\n').trim();
    }

    const xPostModal = document.getElementById('xPostModal');
    const xPostTextarea = document.getElementById('xPostTextarea');
    const xPostCharCount = document.getElementById('xPostCharCount');

    function updateXPostCharCount() {
      if (!xPostTextarea || !xPostCharCount) return;
      const len = Array.from(xPostTextarea.value).length;
      xPostCharCount.textContent = `${len} / 140 文字目安`;
      xPostCharCount.classList.toggle('is-over', len > 140);
    }

    function openXPostModal() {
      if (!xPostModal || !xPostTextarea) return;
      if (!state.meta.xPostText) {
        xPostTextarea.value = generateXPostText();
      } else {
        xPostTextarea.value = state.meta.xPostText;
      }
      updateXPostCharCount();
      xPostModal.hidden = false;
      requestAnimationFrame(() => xPostTextarea.focus());
    }

    function closeXPostModal() {
      if (xPostModal) xPostModal.hidden = true;
    }

    function copyTextToClipboard(text, successMsg) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          () => showToast(successMsg),
          () => showToast('コピーに失敗しました')
        );
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        showToast(successMsg);
      }
    }

    document.getElementById('copyPostBtn').addEventListener('click', openXPostModal);
    const openXFromScheduleBtn = document.getElementById('openXPostFromScheduleBtn');
    if (openXFromScheduleBtn) {
      openXFromScheduleBtn.addEventListener('click', openXPostModal);
    }
    const closeXPostBtn = document.getElementById('closeXPostBtn');
    if (closeXPostBtn) {
      closeXPostBtn.addEventListener('click', closeXPostModal);
    }
    if (xPostModal) {
      xPostModal.addEventListener('click', (e) => {
        if (e.target === xPostModal) closeXPostModal();
      });
    }
    if (xPostTextarea) {
      xPostTextarea.addEventListener('input', () => {
        state.meta.xPostText = xPostTextarea.value;
        updateXPostCharCount();
        saveState();
      });
    }
    const regenerateXPostBtn = document.getElementById('regenerateXPostBtn');
    if (regenerateXPostBtn) {
      regenerateXPostBtn.addEventListener('click', () => {
        const text = generateXPostText();
        xPostTextarea.value = text;
        state.meta.xPostText = text;
        updateXPostCharCount();
        saveState();
        showToast('現在の予定から投稿文を生成しました');
      });
    }
    const copyXPostTextBtn = document.getElementById('copyXPostTextBtn');
    if (copyXPostTextBtn) {
      copyXPostTextBtn.addEventListener('click', () => {
        copyTextToClipboard(xPostTextarea.value, 'X投稿用テキストをコピーしました');
      });
    }
    const openXIntentBtn = document.getElementById('openXIntentBtn');
    if (openXIntentBtn) {
      openXIntentBtn.addEventListener('click', () => {
        const url = `https://x.com/intent/tweet?text=${encodeURIComponent(xPostTextarea.value)}`;
        window.open(url, '_blank', 'noopener,noreferrer');
      });
    }

    // 立ち絵から推し色自動抽出
    document.getElementById('extractColorBtn').addEventListener('click', () => {
      if (!assets.charImage) {
        showToast('先に立ち絵画像を読み込んでください');
        return;
      }
      if (typeof window.extractColorsFromImage !== 'function') return;
      const extracted = window.extractColorsFromImage(assets.charImage);
      state.bg.useCustomColors = true;
      state.bg.customColors = extracted;
      clearActiveThemeMark();
      syncFormFromState();
      render({ immediateHistory: true });
      showToast('立ち絵からイメージカラーを自動抽出しました');
    });

    // サンプル立ち絵で試す
    document.getElementById('sampleCharBtn').addEventListener('click', () => {
      createSampleCharacterImage((img) => {
        assets.charImage = img;
        document.getElementById('charFileName').textContent = '読込済み: サンプル立ち絵（デモ用）';
        if (state.character.position === 'none') {
          state.character.position = 'right';
          syncChoiceGroup('#charPositionGroup', 'pos', 'right');
        }
        render({ immediateHistory: true });
        showToast('サンプル立ち絵を読み込みました');
      });
    });

    // 画像をクリップボードへコピー
    document.getElementById('copyImageBtn').addEventListener('click', () => {
      const canvas = document.getElementById('scheduleCanvas');
      if (!navigator.clipboard || typeof window.ClipboardItem === 'undefined') {
        showToast('このブラウザは画像コピー非対応のためPNGダウンロードをご利用ください');
        return;
      }
      render({ hideSelection: true, skipSave: true });
      canvas.toBlob((blob) => {
        render({ skipSave: true });
        if (!blob) {
          showToast('画像生成に失敗しました');
          return;
        }
        navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blob })]).then(
          () => showToast('PNG画像をクリップボードにコピーしました'),
          () => showToast('画像コピーが拒否されました（HTTPS/localhostで利用可能）')
        );
      }, 'image/png');
    });

    // URL共有リンクをコピー
    document.getElementById('shareUrlBtn').addEventListener('click', () => {
      const encoded = encodeStateToHash(state);
      const base = window.location.href.split('#')[0];
      const shareUrl = `${base}#cfg=${encoded}`;
      try {
        window.history.replaceState(null, '', `#cfg=${encoded}`);
      } catch (_) {}
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareUrl).then(
          () => showToast('設定の共有URLをコピーしました'),
          () => showToast('URLバーに共有リンクを反映しました')
        );
      } else {
        showToast('URLバーに共有リンクを反映しました');
      }
    });

    // マイテンプレート保存
    document.getElementById('saveTemplateBtn').addEventListener('click', () => {
      const inp = document.getElementById('templateNameInput');
      const name = (inp.value || '').trim() || `テンプレート ${loadMyTemplates().length + 1}`;
      const list = loadMyTemplates();
      list.unshift({
        id: `tpl_${Date.now()}`,
        name,
        data: JSON.parse(snapshotState()),
      });
      saveMyTemplates(list.slice(0, 20));
      inp.value = '';
      renderMyTemplatesList();
      showToast(`テンプレート「${name}」を保存しました`);
    });

    // ヘルプモーダル
    const helpModal = document.getElementById('helpModal');
    const toggleHelp = (open) => {
      helpModal.hidden = !open;
    };
    document.getElementById('helpBtn').addEventListener('click', () => toggleHelp(true));
    document.getElementById('closeHelpBtn').addEventListener('click', () => toggleHelp(false));
    helpModal.addEventListener('click', (e) => {
      if (e.target === helpModal) toggleHelp(false);
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (xPostModal && !xPostModal.hidden) closeXPostModal();
        if (!helpModal.hidden) toggleHelp(false);
      }
      if (e.key === '?' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
        toggleHelp(helpModal.hidden);
      }
    });

    // PWA インストールプロンプト対応
    let deferredInstallPrompt = null;
    const installBtn = document.getElementById('installPwaBtn');
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      if (installBtn) installBtn.hidden = false;
    });
    if (installBtn) {
      installBtn.addEventListener('click', async () => {
        if (!deferredInstallPrompt) return;
        deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        installBtn.hidden = true;
      });
    }

    // 自由テキストスタンプ追加
    document.getElementById('addTextStampBtn').addEventListener('click', () => {
      const inp = document.getElementById('textStampInput');
      const txt = (inp.value || '').trim() || '重大告知!';
      const style = document.getElementById('textStampStyle').value;
      const { W, H } = window.getLogicalSize ? window.getLogicalSize(state) : { W: 1920, H: 1080 };
      const st = {
        id: `st_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        type: 'text',
        text: txt,
        textStyle: style,
        label: txt,
        x: Math.round(W * 0.68),
        y: Math.round(H * 0.28 + ((state.stamps.length * 48) % 300)),
        size: 120,
        rotation: -5,
      };
      state.stamps.push(st);
      selectedStampId = st.id;
      inp.value = '';
      syncStampControls();
      render({ immediateHistory: true });
      showToast(`テキストスタンプ「${txt}」を配置しました`);
    });

    // 解像度切替
    document.getElementById('resolution').addEventListener('change', (e) => {
      const [w, h] = e.target.value.split('x').map(Number);
      state.layout.width = w;
      state.layout.height = h;
      render();
    });

    // 基本情報
    [
      ['metaTitle', 'title'],
      ['metaDateRange', 'dateRange'],
      ['metaVtuberName', 'vtuberName'],
      ['metaHashtag', 'hashtag'],
      ['metaSnsId', 'snsId'],
      ['metaFooterNote', 'footerNote'],
    ].forEach(([id, key]) => {
      const el = document.getElementById(id);
      el.addEventListener('input', () => {
        state.meta[key] = el.value;
        render();
      });
    });

    document.getElementById('applyDatesBtn').addEventListener('click', applyWeekDates);

    // 立ち絵アップロード＆D&D
    const handleCharFile = (file) => {
      loadImageFile(file, (img, name) => {
        assets.charImage = img;
        document.getElementById('charFileName').textContent = `読込済み: ${name}`;
        if (state.character.position === 'none') {
          state.character.position = 'right';
          syncChoiceGroup('#charPositionGroup', 'pos', 'right');
        }
        render();
        showToast('立ち絵を読み込みました');
      });
    };

    document.getElementById('charFileInput').addEventListener('change', (e) => {
      if (e.target.files[0]) handleCharFile(e.target.files[0]);
      e.target.value = '';
    });

    const dz = document.getElementById('charDropzone');
    dz.addEventListener('dragover', (e) => {
      e.preventDefault();
      dz.classList.add('is-dragover');
    });
    dz.addEventListener('dragleave', () => dz.classList.remove('is-dragover'));
    dz.addEventListener('drop', (e) => {
      e.preventDefault();
      dz.classList.remove('is-dragover');
      if (e.dataTransfer.files[0]) handleCharFile(e.dataTransfer.files[0]);
    });

    document.getElementById('clearCharBtn').addEventListener('click', () => {
      assets.charImage = null;
      document.getElementById('charFileName').textContent = '画像をドラッグ＆ドロップ、またはクリックして選択';
      render();
      showToast('立ち絵をクリアしました');
    });

    // 立ち絵スライダー＆チェック
    document.getElementById('charScale').addEventListener('input', (e) => {
      state.character.scale = Number(e.target.value);
      document.getElementById('charScaleVal').textContent = `${Math.round(state.character.scale * 100)}%`;
      render();
    });
    document.getElementById('charOffsetX').addEventListener('input', (e) => {
      state.character.offsetX = Number(e.target.value);
      document.getElementById('charOffsetXVal').textContent = `${state.character.offsetX}px`;
      render();
    });
    document.getElementById('charOffsetY').addEventListener('input', (e) => {
      state.character.offsetY = Number(e.target.value);
      document.getElementById('charOffsetYVal').textContent = `${state.character.offsetY}px`;
      render();
    });

    [
      ['charOutline', 'outline'],
      ['charShadow', 'shadow'],
      ['charAura', 'aura'],
      ['charBottomFade', 'bottomFade'],
      ['charNameplate', 'nameplate'],
      ['charFlipX', 'flipX'],
      ['charPlaceholder', 'showPlaceholder'],
    ].forEach(([id, key]) => {
      document.getElementById(id).addEventListener('change', (e) => {
        state.character[key] = e.target.checked;
        render();
      });
    });

    // 推し色カスタム配色
    const updateCustomColor = () => {
      state.bg.useCustomColors = true;
      document.getElementById('useCustomColors').checked = true;
      state.bg.customColors.c1 = document.getElementById('customC1').value;
      state.bg.customColors.c2 = document.getElementById('customC2').value;
      state.bg.customColors.accent = document.getElementById('customAccent').value;
      state.bg.customColors.isDark = document.getElementById('customIsDark').checked;
      clearActiveThemeMark();
      document.querySelectorAll('[data-palette]').forEach((el) => el.classList.remove('is-active'));
      render();
    };
    document.getElementById('useCustomColors').addEventListener('change', (e) => {
      state.bg.useCustomColors = e.target.checked;
      buildPaletteControls();
      render();
    });
    ['customC1', 'customC2', 'customAccent'].forEach((id) => {
      document.getElementById(id).addEventListener('input', updateCustomColor);
    });
    document.getElementById('customIsDark').addEventListener('change', updateCustomColor);

    // シード＆再生成
    const reroll = () => {
      state.bg.seed = Math.floor(Math.random() * 100000);
      document.getElementById('bgSeed').value = state.bg.seed;
      render();
    };
    document.getElementById('bgSeed').addEventListener('input', (e) => {
      state.bg.seed = Number(e.target.value) || 1;
      render();
    });
    document.getElementById('rerollBtn').addEventListener('click', reroll);
    document.getElementById('quickRerollBtn').addEventListener('click', reroll);

    document.getElementById('patternOpacity').addEventListener('input', (e) => {
      state.bg.patternOpacity = Number(e.target.value);
      document.getElementById('patternOpacityVal').textContent = `${Math.round(state.bg.patternOpacity * 100)}%`;
      render();
    });

    document.getElementById('patternsAllOn').addEventListener('click', () => {
      PATTERN_META.forEach(({ key }) => {
        state.bg.patterns[key] = key !== 'koinobori';
      });
      buildPatternToggles();
      clearActiveThemeMark();
      render();
    });
    document.getElementById('patternsAllOff').addEventListener('click', () => {
      PATTERN_META.forEach(({ key }) => {
        state.bg.patterns[key] = false;
      });
      buildPatternToggles();
      clearActiveThemeMark();
      render();
    });

    // カスタム背景画像
    document.getElementById('bgFileInput').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      loadImageFile(file, (img, name) => {
        assets.bgImage = img;
        document.getElementById('bgFileName').textContent = `読込済み: ${name}`;
        render();
        showToast('カスタム背景を読み込みました');
      });
      e.target.value = '';
    });
    document.getElementById('clearBgBtn').addEventListener('click', () => {
      assets.bgImage = null;
      document.getElementById('bgFileName').textContent = '未設定（配色グラデーションを使用）';
      render();
      showToast('カスタム背景をクリアしました');
    });

    // スタンプ操作イベント
    document.getElementById('customStampInput').addEventListener('change', (e) => {
      Array.from(e.target.files || []).forEach((file) => {
        loadImageFile(file, (img, name) => {
          const imageId = `img_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
          assets.stampImages[imageId] = img;
          const st = {
            id: `st_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            type: 'image',
            imageId,
            label: name.replace(/\.[^.]+$/, '').slice(0, 14),
            x: 1320 + ((state.stamps.length * 40) % 200),
            y: 300 + ((state.stamps.length * 50) % 360),
            size: 160,
            rotation: 0,
          };
          state.stamps.push(st);
          selectedStampId = st.id;
          syncStampControls();
          render();
          showToast(`画像スタンプ「${st.label}」を追加しました`);
        });
      });
      e.target.value = '';
    });

    document.getElementById('stampSize').addEventListener('input', (e) => {
      const sel = state.stamps.find((s) => s.id === selectedStampId);
      if (!sel) return;
      sel.size = Number(e.target.value);
      document.getElementById('stampSizeVal').textContent = `${sel.size}px`;
      syncStampControls();
      render();
    });

    document.getElementById('stampRot').addEventListener('input', (e) => {
      const sel = state.stamps.find((s) => s.id === selectedStampId);
      if (!sel) return;
      sel.rotation = Number(e.target.value);
      document.getElementById('stampRotVal').textContent = `${sel.rotation}°`;
      render();
    });

    document.getElementById('dupStampBtn').addEventListener('click', () => {
      const sel = state.stamps.find((s) => s.id === selectedStampId);
      if (!sel) return;
      const copy = { ...sel, id: `st_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, x: sel.x + 36, y: sel.y + 36 };
      state.stamps.push(copy);
      selectedStampId = copy.id;
      syncStampControls();
      render();
    });

    document.getElementById('delStampBtn').addEventListener('click', () => {
      state.stamps = state.stamps.filter((s) => s.id !== selectedStampId);
      selectedStampId = state.stamps.length ? state.stamps[state.stamps.length - 1].id : null;
      syncStampControls();
      render();
      showToast('スタンプを削除しました');
    });

    document.getElementById('clearAllStampsBtn').addEventListener('click', () => {
      state.stamps = [];
      selectedStampId = null;
      syncStampControls();
      render();
      showToast('すべてのスタンプを削除しました');
    });

    bindCanvasStampDrag();

    // PNGダウンロード（選択枠を消して綺麗に書き出す）
    document.getElementById('downloadBtn').addEventListener('click', () => {
      const canvas = document.getElementById('scheduleCanvas');
      render({ hideSelection: true, skipSave: true });
      const safeRange = (state.meta.dateRange || 'week').replace(/[^\w\u3040-\u30ff\u4e00-\u9faf-]+/g, '_').replace(/^_+|_+$/g, '');
      const a = document.createElement('a');
      a.download = `vtuber-schedule_${safeRange || 'week'}_${state.layout.width}x${state.layout.height}.png`;
      a.href = canvas.toDataURL('image/png');
      a.click();
      render({ skipSave: true });
      showToast('PNG画像をダウンロードしました');
    });

    // JSON保存・読込
    document.getElementById('exportJsonBtn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.download = 'vtuber-schedule-config.json';
      a.href = url;
      a.click();
      URL.revokeObjectURL(url);
      showToast('設定JSONを保存しました');
    });

    document.getElementById('importJsonInput').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const parsed = JSON.parse(ev.target.result);
          state = mergeState(parsed);
          syncFormFromState();
          render();
          showToast('設定JSONを読み込みました');
        } catch (_) {
          showToast('JSONの読み込みに失敗しました');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    // 初期化
    document.getElementById('resetBtn').addEventListener('click', () => {
      if (!window.confirm('入力内容を初期状態にリセットしますか？')) return;
      state = createDefaultState();
      assets.charImage = null;
      assets.bgImage = null;
      document.getElementById('charFileName').textContent = '画像をドラッグ＆ドロップ、またはクリックして選択';
      document.getElementById('bgFileName').textContent = '未設定（配色グラデーションを使用）';
      syncFormFromState();
      render();
      showToast('初期状態にリセットしました');
    });
  }

  window.addEventListener('DOMContentLoaded', () => {
    syncFormFromState();
    bindEvents();
    render({ skipHistory: true });
    pushHistory(true);

    if (loadedFromUrl) {
      showToast('共有URLから設定を読み込みました');
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => render({ skipSave: true, skipHistory: true }));
    }

    // HTTP/HTTPS配信時のみ Service Worker を登録（file:// 互換性を維持）
    if ((window.location.protocol === 'http:' || window.location.protocol === 'https:') && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  });
})();
