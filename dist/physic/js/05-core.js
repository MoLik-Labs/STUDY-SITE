/* ---- phiên bản ---- */
/* phiên bản — sinh từ src/build.py */
const APP_VERSION = '12.0';

/* ---- thương hiệu ---- */
/* =========================================================
   BRAND — Study Focus Fox
   ---------------------------------------------------------
   One module owns the identity so nothing drifts: the product
   name, the pixel mark, the tagline, and the document title.

   The mark is a 16x16 grid. It is drawn from data, not from an
   image file, because:
     · a single HTML file must not depend on a second request;
     · CSP stays strict (no external image host);
     · it scales to any size with crispEdges semantics — no blur.
   Only the left half is stored; the right is mirrored, so the
   fox can never come out asymmetric by accident.
   ========================================================= */

const BRAND = {
  name: 'Study Focus Fox',
  short: 'Focus Fox',
  tagline: { vi: 'Tập trung sâu · Nhớ lâu hơn', en: 'Focus deep · Remember longer' },
  /* palette — must stay in sync with the CSS custom properties */
  colors: { fox: '#c6542d', deep: '#a53e20', ink: '#17150f', cream: '#fcf9f2' },
};

/* Left half of the 16x16 mark. Mirrored at render time.
   Legend: o = fox, d = deep shadow, k = ink (eyes, nose), w = cream muzzle */
const BRAND_MARK_HALF = [
  /* v6. Three earlier versions were rendered at 16, 24, 32 and 48 px and
     looked at side by side; this one survived all four.
       · ears sweep outward from index 0 (the outer edge) up to a 1px tip —
         an upright triangle reads as a cat, this reads as a fox;
       · the skull dips in the middle, so the silhouette is a W, not a dome;
       · eyes are 2x2, inboard (cols 3-4), i.e. under the ear inner edge —
         centred eyes make the animal stare, outboard eyes look like a mask;
       · cheek flare on row 11 gives the face its fox width;
       · cream starts as a narrow chin at row 12 and widens to a band at 14:
         a small muzzle, not a mouth. A wide cream band read as a slash.
       · the nose is ink at the centre bottom and overlaps the cream — that
         is what makes the two halves read as one face.
     Only the left 8 columns are stored; the right side is mirrored, so the
     mark can never come out asymmetric by accident. */
  'o.......',
  'oo......',
  'odo.....',
  'oodo....',
  'ooodo...',
  'oooooo..',
  'oooooooo',
  'oooooooo',
  'oookkooo',
  'oookkooo',
  'oooooooo',
  '.ooooooo',
  '..wooooo',
  '...wwwoo',
  '....wwkk',
  '......kk',
];

const BRAND_MARK_CLASS = { o: 'c1', d: 'c2', k: 'c3', w: 'c4' };

/* Render the mark as a grid of spans. CSS paints each cell. */
function brandMarkHtml(label) {
  const rows = BRAND_MARK_HALF.map(half => half + half.split('').reverse().join(''));
  const cells = rows.map(r => `<span>${[...r].map(c =>
    c === '.' ? '<i></i>' : `<i class="${BRAND_MARK_CLASS[c]}"></i>`).join('')}</span>`).join('');
  return `<span class="px-mark"${label ? ` role="img" aria-label="${label}"` : ' aria-hidden="true"'}>${cells}</span>`;
}

const GM_SPRITE_MARK = brandMarkHtml('');

/* Keep the browser tab and the <html> element in step with the brand.
   Called on every render, so a route change cannot leave a stale title. */
function syncBrandChrome() {
  const L = typeof i18nLang === 'function' ? i18nLang() : 'vi';
  const tag = BRAND.tagline[L] || BRAND.tagline.vi;
  try {
    document.documentElement.setAttribute('data-brand', 'focusfox');
    document.documentElement.setAttribute('lang', L);
    /* The first title comes from the static <head>, baked at build time in
       Vietnamese. Remember it once, then always regenerate it from the live
       language, otherwise switching to English leaves a Vietnamese tab —
       the one piece of chrome the in-page language switch used to miss. */
    if (!BRAND._title0) BRAND._title0 = document.title;
    const base = BRAND._title0 || '';
    /* Routes that set their own title are left alone; the home title is the
       only one built from the tagline. */
    if (!base || /Study Focus Fox/.test(base)) {
      document.title = BRAND.name + ' — ' + tag;
    }
  } catch (e) { }
}


/* ---- lưu trữ ---- */
/* =========================================================
   KHO LƯU BỀN — không phụ thuộc cache
   4 tầng:
     1. localStorage  : bản chính (đọc tức thì, đồng bộ)
     2. IndexedDB     : bản sao + LỊCH SỬ 20 phiên bản có giờ
     3. Cookie        : cấu hình + tiến độ gọn (sống qua cả khi xoá site data)
     4. Tệp .json     : người dùng tự tải về / nhập lại
   Ghi xoay vòng 3 bản dự phòng trong localStorage để hỏng 1 bản vẫn còn.
   ========================================================= */
const APP_KEY = 'vnl9.v2';
const BAK_KEYS = ['vnl9.b1', 'vnl9.b2', 'vnl9.b3'];
const PREFS_KEY = 'vnl9.prefs';
const JOURNAL_N = 20;
const COOKIE = 'vnl9core';

/* Tệp sao lưu lớn hơn mức này thì từ chối ngay trước khi JSON.parse —
   một tệp 200 MB làm treo tab chứ không phải "dữ liệu của bạn".
   Dữ liệu thật của người dùng nặng nhất khoảng 1–2 MB, nên 4 MB là rộng rãi. */
const MAX_IMPORT = 4 * 1024 * 1024;
/* Chỉ những khoá này được nhập từ tệp. Danh sách trắng, không phải danh sách
   đen: mọi thứ khác (kể cả __proto__, constructor) bị bỏ luôn tại cửa. */
/* Gồm cả dữ liệu học do người dùng tạo (sổ điểm, thời khoá biểu, ôn tập, kế hoạch tuần,
   đấu trường, khám phá). Thiếu khoá nào thì khoá đó không bao giờ được đồng bộ, không báo lỗi. */
const SAFE_KEYS = ['done', 'watched', 'ans', 'mine', 'note', 'runs', 'days', 'calc', 'book',
  'sheet', 'music', 'pomo', 'build', 'buildName', 'lab', 'cir', 'sim', 'school', 'pane', 'last', 'exam',
  'goal', 'doneAt', 'prefs', 'pomoCfg', 'seenWelcome',
  'grades', 'sched', 'study', 'weekly', 'game', 'explore'];
const UNSAFE_KEY = /^(__proto__|prototype|constructor)$/;

/* Sao chép sâu có kiểm soát: bỏ khoá nguy hiểm, chặn vòng lặp, chặn độ sâu
   và số nút để một tệp độc không làm nổ bộ nhớ. */
function sanitize(v, depth, budget) {
  if (v === null) return null;
  const t = typeof v;
  if (t === 'string') return v.length > 100000 ? v.slice(0, 100000) : v;
  if (t === 'number') return isFinite(v) ? v : 0;
  if (t === 'boolean') return v;
  if (t !== 'object') return undefined;
  if (depth > 8 || budget.n-- <= 0) return undefined;
  if (Array.isArray(v)) {
    const out = [];
    const n = Math.min(v.length, 20000);
    for (let i = 0; i < n; i++) {
      const c = sanitize(v[i], depth + 1, budget);
      if (c !== undefined) out.push(c);
    }
    return out;
  }
  const out = {};
  const keys = Object.keys(v);
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    if (UNSAFE_KEY.test(k) || k.length > 120) continue;
    const c = sanitize(v[k], depth + 1, budget);
    if (c !== undefined) out[k] = c;
  }
  return out;
}

const AppStore = (() => {
  let db = null, dbReady = null, lastWrite = 0, pending = null, cookieT = 0;

  /* Báo cho giao diện biết kho lưu đang có sự cố. store.js chạy trước app.js
     nên không gọi thẳng toast() được; phát sự kiện để app.js bắt. */
  let lastNotify = 0;
  function notify(kind) {
    const now = Date.now();
    if (now - lastNotify < 30000) return;
    lastNotify = now;
    try {
      document.dispatchEvent(new CustomEvent('store:issue', { detail: { kind: kind } }));
    } catch (e) {}
  }

  /* ---------- cookie ---------- */
  function setCookie(name, val, days) {
    try {
      const d = new Date(Date.now() + days * 864e5).toUTCString();
      document.cookie = name + '=' + encodeURIComponent(val) + '; expires=' + d + '; path=/; SameSite=Lax';
    } catch (e) {}
  }
  function getCookie(name) {
    try {
      const m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
      return m ? decodeURIComponent(m[1]) : null;
    } catch (e) { return null; }
  }

  /* ---------- bản gọn để nhét vừa cookie 4 KB ---------- */
  function core(st) {
    const done = Object.keys(st.done || {}).filter(k => st.done[k]).join(',');
    return {
      v: 1,
      at: Date.now(),
      prefs: st.prefs || {},
      pomo: st.pomoCfg || {},
      goal: st.goal || 20,
      streak: st.days ? Object.keys(st.days).length : 0,
      days: st.done ? Object.keys(st.done).length : 0,
      done: done.slice(0, 1400),
      last: st.last || null
    };
  }

  /* ---------- IndexedDB ---------- */
  function openDB() {
    if (dbReady) return dbReady;
    dbReady = new Promise(res => {
      if (!('indexedDB' in window)) return res(null);
      let req;
      try { req = indexedDB.open('vnl9', 1); } catch (e) { return res(null); }
      req.onupgradeneeded = () => {
        const d = req.result;
        if (!d.objectStoreNames.contains('kv')) d.createObjectStore('kv');
        if (!d.objectStoreNames.contains('journal')) d.createObjectStore('journal', { keyPath: 'at' });
      };
      req.onsuccess = () => { db = req.result; res(db); };
      req.onerror = () => res(null);
      setTimeout(() => res(db), 1200);
    });
    return dbReady;
  }
  function idbPut(store, val, key) {
    openDB().then(d => {
      if (!d) return;
      try {
        const tx = d.transaction(store, 'readwrite');
        const os = tx.objectStore(store);
        if (key === undefined) os.put(val);
        else os.put(val, key);
      } catch (e) {}
    });
  }
  function idbGet(store, key) {
    return openDB().then(d => new Promise(res => {
      if (!d) return res(null);
      try {
        const req = d.transaction(store, 'readonly').objectStore(store).get(key);
        req.onsuccess = () => res(req.result || null);
        req.onerror = () => res(null);
      } catch (e) { res(null); }
    }));
  }
  function idbAll(store) {
    return openDB().then(d => new Promise(res => {
      if (!d) return res([]);
      try {
        const req = d.transaction(store, 'readonly').objectStore(store).getAll();
        req.onsuccess = () => res(req.result || []);
        req.onerror = () => res([]);
      } catch (e) { res([]); }
    }));
  }
  /* Trả về Promise, resolve khi giao dịch xong. Trước đây hàm này không trả
     gì, nên `idbClear('journal').then(...)` ở dưới ném TypeError mỗi lần nhật
     ký vượt 20 mục: nhật ký không bao giờ được cắt và IndexedDB phình mãi. */
  function idbClear(store) {
    return openDB().then(d => new Promise(res => {
      if (!d) return res();
      try {
        const tx = d.transaction(store, 'readwrite');
        tx.objectStore(store).clear();
        tx.oncomplete = () => res();
        tx.onerror = tx.onabort = () => res();
      } catch (e) { res(); }
    }));
  }

  /* ---------- ghi ---------- */
  /* Ghi. Trả về true/false để nơi gọi biết được là đã ghi hay chưa —
     trước đây hàm này không trả gì và nuốt mọi lỗi, nên khi localStorage
     đầy thì người dùng vẫn thấy "Đã lưu" trong khi không có gì được lưu. */
  /* Bảo đảm một trường đúng kiểu. `ans` phải là object chứ không phải null,
     `mine` phải là mảng chứ không phải chuỗi — nếu không thì `Object.keys(x)`
     hay `x.y[id]` ném lỗi ở tận nơi khác (đã gặp thật: tệp có "done":null làm
     trắng cả trang vì doneCount() đọc state.done[id]). */
  function coerce(state) {
    const MAPS = ['done', 'watched', 'ans', 'doneAt', 'prefs', 'pomoCfg', 'note', 'days', 'school'];
    const ARRS = ['mine', 'runs', 'book'];
    MAPS.forEach(k => {
      if (state[k] === null || state[k] === undefined) { state[k] = {}; return; }
      if (typeof state[k] !== 'object' || Array.isArray(state[k])) state[k] = {};
    });
    ARRS.forEach(k => {
      if (!Array.isArray(state[k])) state[k] = [];
    });
    return state;
  }

  function write(state, opts) {
    opts = opts || {};
    const now = Date.now();
    let raw;
    try { raw = JSON.stringify(state); } catch (e) { return false; }

    /* localStorage: bản chính + xoay vòng 3 bản dự phòng.
       Phải ĐỌC bản cũ TRƯỚC khi ghi đè, nếu không cả 3 bản dự phòng sẽ trỏ
       về cùng một nội dung mới và lưới an toàn coi như không có.
       Vòng xoay được "mồi" ngay khi chưa có bản dự phòng nào: nếu chỉ dựa
       vào mốc 20 giây thì một phiên làm việc ngắn chưa kịp có bản sao, và
       một lần hỏng dữ liệu là mất trắng. */
    let ok = true;
    try {
      const prev = localStorage.getItem(APP_KEY);
      if (prev && prev !== raw && (!localStorage.getItem(BAK_KEYS[0]) || now - lastWrite > 20000)) {
        lastWrite = now;
        const old0 = localStorage.getItem(BAK_KEYS[0]);
        const old1 = localStorage.getItem(BAK_KEYS[1]);
        if (old0) localStorage.setItem(BAK_KEYS[1], old0);
        if (old1) localStorage.setItem(BAK_KEYS[2], old1);
        localStorage.setItem(BAK_KEYS[0], prev);
      }
      localStorage.setItem(APP_KEY, raw);
      write._fail = null;
    } catch (e) {
      /* Hết chỗ. Cứu bằng cách bỏ 3 bản dự phòng cũ rồi ghi lại bản chính —
         bản chính là thứ được đọc khi mở app, dự phòng là thứ bỏ được. */
      ok = false;
      try {
        BAK_KEYS.forEach(k => localStorage.removeItem(k));
        localStorage.setItem(APP_KEY, raw);
        ok = true;
        write._fail = null;
      } catch (e2) {
        write._fail = { reason: 'quota', at: now, size: raw.length };
        notify('quota');
      }
    }

    /* cookie: phần lõi, chỉ ghi mỗi 4 giây */
    if (now - cookieT > 4000 || opts.force) {
      cookieT = now;
      try { setCookie(COOKIE, JSON.stringify(core(state)), 400); } catch (e) {}
    }

    /* IndexedDB: bản sao + lịch sử (gộp 60 giây/lần để không phình) */
    clearTimeout(pending);
    pending = setTimeout(() => {
      idbPut('kv', raw, 'state');
      if (now - (write._lastJournal || 0) > 60000 || opts.force) {
        write._lastJournal = now;
        idbPut('journal', { at: now, raw, note: opts.note || 'tự động' });
        idbAll('journal').then(rows => {
          if (rows.length <= JOURNAL_N) return;
          rows.sort((a, b) => a.at - b.at);
          /* Cắt một lần rồi ghi lại, thay vì mỗi vòng `while` lại xoá cả
             object store rồi chèn lại toàn bộ — 20 vòng như vậy cho một
             lần dọn. */
          const keep = rows.slice(-JOURNAL_N);
          idbClear('journal').then(() => keep.forEach(r => idbPut('journal', r)));
        });
      }
    }, 400);

    return ok;
  }

  /* ---------- đọc ---------- */
  function parse(raw) {
    try { const o = JSON.parse(raw); return o && typeof o === 'object' ? o : null; }
    catch (e) { return null; }
  }
  /* Mọi dữ liệu đọc lên đều đi qua coerce(): dữ liệu cũ, dữ liệu nhập từ
     máy khác, hay dữ liệu bị sửa tay đều có thể sai kiểu. Sửa một chỗ ở đây
     rẻ hơn nhiều so với rải `|| {}` khắp 40 trang. */
  function readSync() {
    const main = parse(localStorage.getItem(APP_KEY));
    if (main && typeof main === 'object') return { data: coerce(main), from: 'máy này' };
    for (let i = 0; i < BAK_KEYS.length; i++) {
      const b = parse(localStorage.getItem(BAK_KEYS[i]));
      if (b && typeof b === 'object') return { data: coerce(b), from: 'bản dự phòng ' + (i + 1) };
    }
    const c = parse(getCookie(COOKIE));
    if (c && typeof c === 'object') return { data: coerce(c), from: 'cookie', partial: true };
    return { data: null, from: 'trống' };
  }
  function readAsync() {
    return idbGet('kv', 'state').then(raw => {
      const o = parse(raw);
      return o && typeof o === 'object' ? coerce(o) : null;
    });
  }
  function journal() { return idbAll('journal'); }

  function backupNow(state, note) { write(state, { force: true, note: note || 'thủ công' }); }

  function exportFile(state) {
    const blob = new Blob([JSON.stringify({ app: 'vat-li-9', v: 1, at: Date.now(), state }, null, 1)],
      { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    const d = new Date();
    a.download = 'vat-li-9-' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') +
      String(d.getDate()).padStart(2, '0') + '-' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0') + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  /* Nhập từ tệp sao lưu. Trả về:
       null                      → tệp không dùng được (báo "sai định dạng")
       { state, dropped:[khoá] }  → dùng được; `dropped` để giao diện nói thật
                                    là tệp có phần không nhập được, thay vì
                                    im lặng bỏ rồi báo "thành công". */
  function importText(txt) {
    if (typeof txt !== 'string' || txt.length > MAX_IMPORT) return null;
    const o = parse(txt);
    if (!o) return null;
    const s = o.state || o;
    if (!s || typeof s !== 'object' || Array.isArray(s)) return null;
    const keys = Object.keys(s);
    if (!keys.some(k => SAFE_KEYS.indexOf(k) >= 0)) return null;

    const budget = { n: 200000 };
    const state = {};
    const dropped = [];
    keys.forEach(k => {
      if (SAFE_KEYS.indexOf(k) < 0) { dropped.push(k); return; }
      const clean = sanitize(s[k], 0, budget);
      if (clean === undefined) { dropped.push(k); return; }
      state[k] = clean;
    });
    if (!Object.keys(state).length) return null;
    coerce(state);
    return { state: state, dropped: dropped };
  }

  /* Gộp một bản nhập vào state đang chạy.
     - Tệp có `ans` thì THAY cả bảng câu trả lời, không trộn: id câu hỏi trùng
       nhau giữa hai máy mà trộn thì câu đúng của bản nhập bị câu sai cũ đè.
     - Không có thì giữ nguyên của máy, vì "không có trong tệp" khác với
       "đã xoá trong tệp". */
  function merge(state, imported) {
    const out = {};
    Object.keys(state || {}).forEach(k => { out[k] = state[k]; });
    Object.keys(imported || {}).forEach(k => {
      if (UNSAFE_KEY.test(k)) return;
      const v = imported[k];
      const isMap = v && typeof v === 'object' && !Array.isArray(v);
      const replaceWhole = (k === 'ans' || k === 'done' || k === 'prefs' ||
        k === 'doneAt' || k === 'pomoCfg' || k === 'watched');
      out[k] = (isMap && replaceWhole) ? v : (isMap && out[k] && typeof out[k] === 'object'
        ? Object.assign({}, out[k], v) : v);
    });
    out.__from = 'tệp sao lưu';
    out.__partial = false;
    return out;
  }

  function status() {
    let ls = 0, bak = 0;
    try { ls = (localStorage.getItem(APP_KEY) || '').length; } catch (e) {}
    try { bak = BAK_KEYS.map(k => (localStorage.getItem(k) || '').length).filter(Boolean).length; } catch (e) {}
    const ck = getCookie(COOKIE);
    return { ls, bak, cookie: ck ? ck.length : 0, idb: !!db };
  }

  function clearAll() {
    try { [APP_KEY].concat(BAK_KEYS).forEach(k => localStorage.removeItem(k)); } catch (e) {}
    setCookie(COOKIE, '', -1);
    idbClear('kv'); idbClear('journal');
  }

  /* ghi nốt khi rời trang */
  window.addEventListener('pagehide', () => { if (write._state) write(write._state, { force: true, note: 'rời trang' }); });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && write._state) write(write._state, { force: true, note: 'ẩn tab' });
  });

  return { write, readSync, readAsync, journal, backupNow, exportFile, importText, merge, coerce, status,
    clearAll, core, remember: s => { write._state = s; },
    health: () => ({ fail: write._fail || null, backups: BAK_KEYS.filter(k => {
      try { return !!localStorage.getItem(k); } catch (e) { return false; }
    }).length }) };
})();


/* ---- hồ sơ ---- */
/* =========================================================
   HỒ SƠ HỌC SINH — danh mục môn và trạng thái lớp/môn đang chọn
   Lõi dùng chung: app.js, explore.js và bản Vật lí đều đọc từ đây.
   Tách khỏi school.js để bản Vật lí không kéo theo toàn bộ module trường học.
   ========================================================= */

const SUBJECTS = [
  { id: 'toan', name: 'Toán', short: 'TO', stages: [[1, 12]], note: 'Số học · hình học · đại số · giải tích' },
  { id: 'van', name: 'Ngữ văn', short: 'VĂ', stages: [[1, 12]], note: 'Đọc hiểu · tiếng Việt · làm văn' },
  { id: 'anh', name: 'Tiếng Anh', short: 'EN', stages: [[1, 12]], note: 'Nghe · nói · đọc · viết' },
  { id: 'vatli', name: 'Vật lí', short: 'LÍ', stages: [[6, 12]], note: 'Cơ · nhiệt · điện · quang · hạt nhân' },
  { id: 'hoa', name: 'Hoá học', short: 'HO', stages: [[8, 12]], note: 'Chất · phản ứng · dung dịch' },
  { id: 'sinh', name: 'Sinh học', short: 'SI', stages: [[6, 12]], note: 'Tế bào · cơ thể · di truyền · sinh thái' },
  { id: 'sudia', name: 'Lịch sử & Địa lí', short: 'SĐ', stages: [[6, 9]], note: 'Việt Nam · thế giới · bản đồ' },
  { id: 'su', name: 'Lịch sử', short: 'SƯ', stages: [[10, 12]], note: 'Việt Nam · thế giới · chuyên đề' },
  { id: 'dia', name: 'Địa lí', short: 'ĐI', stages: [[10, 12]], note: 'Tự nhiên · dân cư · kinh tế' },
  { id: 'gdcd', name: 'GDCD · KT&PL', short: 'GD', stages: [[6, 12]], note: 'Đạo đức · pháp luật · kinh tế' },
  { id: 'tin', name: 'Tin học', short: 'TI', stages: [[3, 12]], note: 'Máy tính · thuật toán · Python' },
  { id: 'congnghe', name: 'Công nghệ', short: 'CN', stages: [[3, 12]], note: 'Gia đình · nông nghiệp · công nghiệp' },
  { id: 'khtn', name: 'Khoa học tự nhiên', short: 'KN', stages: [[6, 9]], note: 'Vật lí · Hoá · Sinh tích hợp' },
  { id: 'tnxh', name: 'Tự nhiên & Xã hội', short: 'TX', stages: [[1, 3]], note: 'Gia đình · trường · quê hương' },
  { id: 'khoahoc', name: 'Khoa học', short: 'KH', stages: [[4, 5]], note: 'Vật chất · năng lượng · cơ thể' },
  { id: 'daoduc', name: 'Đạo đức', short: 'ĐĐ', stages: [[1, 5]], note: 'Lễ phép · trung thực · trách nhiệm' },
  { id: 'amnhac', name: 'Âm nhạc', short: 'NH', stages: [[1, 9]], note: 'Hát · nhạc lí · thưởng thức' },
  { id: 'mythuat', name: 'Mĩ thuật', short: 'MT', stages: [[1, 9]], note: 'Vẽ · tạo hình · sắp đặt' },
  { id: 'theduc', name: 'Giáo dục thể chất', short: 'TD', stages: [[1, 12]], note: 'Vận động · đội hình · sức bền' }
];

function schoolState() {
  if (!state.school || typeof state.school !== 'object' || Array.isArray(state.school)) {
    state.school = { grade: 9, subj: 'vatli', lessons: {}, soft: {} };
  }
  const S = state.school;
  if (!S.lessons || typeof S.lessons !== 'object' || Array.isArray(S.lessons)) S.lessons = {};
  if (!S.soft || typeof S.soft !== 'object' || Array.isArray(S.soft)) S.soft = {};
  if (!S.grade) S.grade = 9;
  if (!S.subj) S.subj = 'vatli';
  Object.keys(S.lessons).forEach(k => {
    if (!Array.isArray(S.lessons[k])) S.lessons[k] = [];
  });
  return S;
}


/* ---- song ngữ ---- */
/* =========================================================
   i18n — VIETNAMESE + ENGLISH, ONE BUILD
   ---------------------------------------------------------
   The site ships as a single self-contained HTML file, so both
   languages live in the same build. That is a deliberate choice:
   216 KB is one file either way, and a student switching to English
   should not pay for a second download.

   Rules of engagement:
     · Vietnamese is the source language and the default.
     · Keys are stable snake_case ids, never English prose — so the
       Vietnamese text can be rewritten without touching call sites.
     · t() falls back vi → en → key. A missing key shows its own id,
       which is how a bug becomes visible instead of silent.
     · The <html lang> attribute follows the choice; screen readers
       need it, and so does hyphenation.

   Content that is genuinely subject matter (physics explanations,
   question banks) is NOT translated here — it lives in content
   files. This table is the interface: chrome, buttons, headings,
   empty states, confirmations.
   ========================================================= */

const I18N = {
  /* ---------- chrome ---------- */
  brand_sub: { vi: 'HSG KHTN 1 · Chuyên Lý', en: 'Physics · Grade 9' },
  nav_study: { vi: 'Học hôm nay', en: 'Today' },
  nav_cards: { vi: 'Thẻ ghi nhớ', en: 'Flashcards' },
  nav_practice: { vi: 'Luyện đề tự tạo', en: 'Practice' },
  nav_plan: { vi: 'Kế hoạch học', en: 'Study plan' },
  nav_weekly: { vi: 'Kế hoạch tuần', en: 'Week plan' },
  nav_grades: { vi: 'Sổ điểm', en: 'Grade book' },
  nav_focus: { vi: 'Đồng hồ tập trung', en: 'Focus timer' },
  nav_timetable: { vi: 'Thời khoá biểu', en: 'Timetable' },
  nav_calendar: { vi: 'Lịch học', en: 'Calendar' },
  nav_subjects: { vi: 'Khoá học lớp 1–12', en: 'Courses 1–12' },
  nav_studio: { vi: 'Tạo bài học', en: 'Create a lesson' },
  nav_mine: { vi: 'Bài của tôi', en: 'My lessons' },
  nav_files: { vi: 'Kho tệp', en: 'Files' },
  nav_build: { vi: 'Bảng mạch', en: 'Circuit board' },
  nav_builder: { vi: 'Mạch lồng nhau', en: 'Nested circuits' },
  nav_lab: { vi: 'Phòng thí nghiệm', en: 'Lab' },
  nav_solve: { vi: 'Bài giải mẫu', en: 'Worked examples' },
  nav_library: { vi: 'Thư viện bài giảng', en: 'Video library' },
  nav_notes: { vi: 'Sổ tay công thức', en: 'Formula sheet' },
  nav_papers: { vi: 'Đề thi', en: 'Exam papers' },
  nav_qa: { vi: 'Hỏi đáp', en: 'Q&A' },
  nav_review: { vi: 'Luyện câu sai', en: 'Retry mistakes' },
  nav_progress: { vi: 'Tiến độ tổng · báo cáo', en: 'Progress & report' },
  nav_stats: { vi: 'Tiến độ Vật lí 9', en: 'Physics 9 progress' },
  nav_settings: { vi: 'Tuỳ biến giao diện', en: 'Appearance' },
  nav_about: { vi: 'Giới thiệu', en: 'About' },
  nav_game: { vi: 'Đấu trường Pixel', en: 'Pixel Arena' },
  nav_special: { vi: 'Góc Vật lí', en: 'Physics Lab' },
  nav_physics: { vi: 'Vật lí', en: 'Physics' },
  nav_share: { vi: 'Khoe tiến độ', en: 'Share progress' },
  lesson_share: { vi: 'Chia sẻ bài này', en: 'Share this lesson' },

  more: { vi: 'Khám phá', en: 'Explore' },
  nav_discover: { vi: 'Khám phá', en: 'Explore' },
  search_ph: { vi: 'Tìm bài, công thức, câu hỏi', en: 'Search lessons, formulas, questions' },
  scope_change: { vi: 'Đổi lớp và môn', en: 'Change grade and subject' },
  btn_calc: { vi: 'Máy giải', en: 'Solver' },
  btn_sim: { vi: 'Thí nghiệm', en: 'Simulate' },
  btn_exam: { vi: 'Thi thử', en: 'Mock exam' },

  /* ---------- rail ---------- */
  rail_today_sub: { vi: 'việc cần làm · chuỗi ngày', en: 'what to do · streak' },
  rail_plan: { vi: 'Kế hoạch', en: 'Plan' },
  rail_week: { vi: 'Tuần này', en: 'This week' },
  rail_focus: { vi: 'Tập trung', en: 'Focus' },
  rail_week_short: { vi: 'Thời khoá biểu', en: 'Timetable' },
  rail_cal: { vi: 'Lịch', en: 'Calendar' },
  rail_progress: { vi: 'Tiến độ', en: 'Progress' },
  rail_courses: { vi: 'Khoá học 1–12', en: 'Courses 1–12' },

  /* ---------- common actions ---------- */
  ok: { vi: 'Đồng ý', en: 'OK' },
  cancel: { vi: 'Huỷ', en: 'Cancel' },
  close: { vi: 'Đóng', en: 'Close' },
  save: { vi: 'Lưu', en: 'Save' },
  saved: { vi: 'Đã lưu', en: 'Saved' },
  delete: { vi: 'Xoá', en: 'Delete' },
  add: { vi: 'Thêm', en: 'Add' },
  next: { vi: 'Tiếp', en: 'Next' },
  back: { vi: 'Quay lại', en: 'Back' },
  done: { vi: 'Xong', en: 'Done' },
  start: { vi: 'Bắt đầu', en: 'Start' },
  retry: { vi: 'Làm lại', en: 'Retry' },
  reset: { vi: 'Đặt lại', en: 'Reset' },
  loading: { vi: 'Đang tải…', en: 'Loading…' },
  empty: { vi: 'Chưa có gì ở đây', en: 'Nothing here yet' },
  optional: { vi: 'không bắt buộc', en: 'optional' },
  today: { vi: 'Hôm nay', en: 'Today' },
  yesterday: { vi: 'Hôm qua', en: 'Yesterday' },
  minutes: { vi: 'phút', en: 'min' },
  days: { vi: 'ngày', en: 'days' },
  points: { vi: 'điểm', en: 'pts' },
  level: { vi: 'Cấp', en: 'Level' },
  streak: { vi: 'Chuỗi', en: 'Streak' },
  correct: { vi: 'đúng', en: 'correct' },
  wrong: { vi: 'sai', en: 'wrong' },
  score: { vi: 'Điểm', en: 'Score' },
  best: { vi: 'Kỷ lục', en: 'Best' },
  new_record: { vi: 'Kỷ lục mới!', en: 'New record!' },

  /* ---------- language ---------- */
  lang_label: { vi: 'Ngôn ngữ', en: 'Language' },
  lang_vi: { vi: 'Tiếng Việt', en: 'Vietnamese' },
  lang_en: { vi: 'English', en: 'English' },
  lang_note: {
    vi: 'Đổi ngôn ngữ giao diện. Nội dung bài học Vật lí giữ tiếng Việt để khớp đề thi.',
    en: 'Changes the interface language. Physics lesson content stays in Vietnamese to match the exam.',
  },

  /* ---------- game ---------- */
  game_title: { vi: 'Đấu trường Pixel', en: 'Pixel Arena' },
  game_sub: {
    vi: 'Trả lời đúng để gây sát thương. Sai thì bị đánh trả — và ôn lại ngay.',
    en: 'Answer right to deal damage. Answer wrong and you take the hit — then review it.',
  },
  game_start: { vi: 'Vào trận', en: 'Enter battle' },
  game_hp: { vi: 'Máu', en: 'HP' },
  game_coin: { vi: 'Xu', en: 'Coins' },
  game_combo: { vi: 'Liên hoàn', en: 'Combo' },
  game_topic_phys: { vi: 'Vật lí', en: 'Physics' },
  game_topic_math: { vi: 'Toán', en: 'Maths' },
  game_topic_eng: { vi: 'Ngữ pháp tiếng Anh', en: 'English grammar' },
  game_topic_chem: { vi: 'Hoá học', en: 'Chemistry' },
  game_over: { vi: 'Hết máu rồi', en: 'You ran out of HP' },
  game_win: { vi: 'Thắng rồi!', en: 'You win!' },
  game_again: { vi: 'Đánh lại', en: 'Fight again' },

  /* ---------- special / physics ---------- */
  special_title: { vi: 'Góc Vật lí', en: 'Physics Lab' },
  special_sub: {
    vi: 'Những thứ chỉ có ở đây: công thức tự đọc đề, mô phỏng, và bảng hằng số.',
    en: 'Things only this site has: formulas that read your problem, simulations, constants.',
  },

  /* ---------- grades ---------- */
  grades_title: { vi: 'Sổ điểm · THCS & THPT', en: 'Grade book · Secondary' },
  grades_target: { vi: 'Mục tiêu', en: 'Target' },
  grades_add_subject: { vi: 'Thêm môn', en: 'Add subject' },
  grades_need: { vi: 'Cần', en: 'Need' },
  grades_need_tail: { vi: 'điểm 1 tiết nữa để đạt', en: 'on the next test to reach' },

  /* ---------- weekly ---------- */
  weekly_title: { vi: 'Kế hoạch tuần', en: 'Week plan' },
  weekly_project: { vi: 'Dự án', en: 'Project' },
  weekly_task: { vi: 'Việc', en: 'Task' },
  weekly_subtask: { vi: 'Việc con', en: 'Subtask' },
  weekly_available: { vi: 'Ngày tôi có thể học', en: 'Days I can study' },
  weekly_pull: { vi: 'Kéo việc trễ về hôm nay', en: 'Pull overdue to today' },
};

/* ---------- current language ---------- */
const I18N_DEFAULT = 'vi';
function i18nLang() {
  const p = (typeof state !== 'undefined' && state && state.prefs) ? state.prefs : {};
  return p.lang === 'en' ? 'en' : (p.lang === 'vi' ? 'vi' : I18N_DEFAULT);
}

function t(key, lang) {
  const row = I18N[key];
  if (!row) return key;                     /* key tự hiện ra = bug nhìn thấy được */
  const L = lang || i18nLang();
  return row[L] != null ? row[L] : (row.vi != null ? row.vi : key);
}

/* Đặt ngôn ngữ, cập nhật <html lang>, lưu lại */
function setLang(lang) {
  const L = lang === 'en' ? 'en' : 'vi';
  if (!state.prefs) state.prefs = {};
  state.prefs.lang = L;
  try { document.documentElement.setAttribute('lang', L); } catch (e) { }
  save();
  if (typeof render === 'function') render();
  return L;
}

/* Dùng trong template cho gọn: tl('nav_study') */
const tl = key => t(key);


/* ---- tài khoản & đồng bộ ---- */
/* =========================================================
   TÀI KHOẢN & ĐỒNG BỘ — tuỳ chọn, không bắt buộc
   ---------------------------------------------------------
   · Chế độ khách (mặc định) chạy hoàn toàn trên máy và không tải thêm gì.
   · Đăng nhập bằng liên kết qua email hoặc Google, qua Firebase Auth.
     Firebase chỉ được tải khi cần: có phiên trước đó, đang quay về từ liên kết,
     hoặc mở mục Tài khoản trong Cài đặt.
   · Dữ liệu nằm trên máy chủ (/api/v1/keys), theo từng khoá. Chỉ gửi phần đã đổi.
     Máy chủ kiểm quyền bằng đăng nhập của chính người dùng. Trình duyệt chỉ giữ khoá web công khai.
   · Không bao giờ ghi đè dữ liệu của app đang chạy trong bộ nhớ. Thay đổi từ thiết bị
     khác được giữ trong vnl9.remote và áp dụng khi tải lại trang, TRƯỚC khi app đọc kho lưu.
   · Xung đột: khoá nào đang có sửa đổi chưa đồng bộ trên máy này thì giữ bản trên máy.
     Khi đăng nhập lần đầu, bản trên máy được sao lưu vào lịch sử trước khi lấy dữ liệu tài khoản.
   ========================================================= */
const Account = (() => {
  const SESSION_KEY = 'vnl9.session'; /* {user:{id,email}}: không có token, Firebase giữ phiên */
  const PENDING_KEY = 'vnl9.pending'; /* 'google' khi đang chờ quay về từ Google */
  const EMAIL_KEY = 'vnl9.email';     /* email đã nhận liên kết, để hoàn tất trên cùng trình duyệt */
  const BASE_KEY = 'vnl9.sync';       /* {khoá: hash bản đã đồng bộ} */
  const REMOTE_KEY = 'vnl9.remote';   /* thay đổi từ máy khác, chờ tải lại */
  const TIME_KEY = 'vnl9.synced';
  const PULL_KEY = 'vnl9.pulled';     /* mốc updatedAt đã kéo về (ISO) */
  const PULL_SLACK = 60000;           /* lùi 60 giây: hai lần ghi lệch thứ tự không bị bỏ sót */
  const SKIP = ['prefs', 'pane', 'last', 'seenWelcome']; /* trạng thái riêng từng máy */
  const BODY_BUDGET = 3000000;        /* ký tự cho một lần đẩy (máy chủ nhận tối đa 4 MB) */
  const BATCH = 200;                  /* máy chủ nhận tối đa 200 mục mỗi lần */
  const MAX_VALUE = 900000;           /* máy chủ: value ≤ 900 000 ký tự */
  const PUSH_DELAY = 1500;
  const PULL_EVERY = 120000;
  const ERR_KEY = 'vnl9.acct_err';    /* lỗi cần hiện sau khi tải lại trang */
  const MSG_EXPIRED = 'Liên kết đăng nhập không hợp lệ hoặc đã hết hạn. Hãy gửi lại liên kết.';
  const MSG_SAME_BROWSER = 'Hãy mở liên kết trên cùng trình duyệt đã dùng để nhận email.';
  const MSG_RECENT = 'Vì bảo mật, hãy đăng xuất, đăng nhập lại rồi xoá tài khoản ngay.';
  const CFG_URL = '/assets/config.js';   /* Worker phục vụ lúc chạy từ biến môi trường */
  const SDK_URL = '/assets/firebase-sdk.js';

  let cloudCfg = null, cfgLoaded = false, askDelete = false;
  const cfgReady = import(CFG_URL).then(m => { cloudCfg = m.CLOUD || null; return cloudCfg; }, () => null)
    .then(v => { cfgLoaded = true; return v; });
  const enabled = () => !!(cloudCfg && cloudCfg.apiKey);
  let sdkPromise = null, sdkNow = null;
  const sdkOf = () => sdkPromise || (sdkPromise = import(SDK_URL).then(m => (sdkNow = m.createSdk(cloudCfg))));
  /* Mã lỗi Firebase → câu tiếng Việt. Chỉ gọi sau khi SDK đã tải nên sdkNow có sẵn. */
  const friendly = e => (sdkNow ? sdkNow.friendly(e && e.code) : 'Có lỗi khi kết nối. Thử lại sau.');

  /* Ghi lại hàm gốc TRƯỚC khi bọc: đây là đường ghi không đồng bộ. */
  const rawWrite = AppStore.write;

  let session = null, timer = 0, running = false, again = false, wiping = false;
  let authMode = 'in';   /* 'in' đăng nhập bằng mật khẩu | 'up' tạo tài khoản — chỉ là giao diện */
  let lastError = '', syncState = 'idle', host = null, lastSig = '';

  /* ---------- lưu trữ nhỏ ---------- */
  const get = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const del = k => { try { localStorage.removeItem(k); } catch (e) {} };

  /* FNV-1a 32 bit: chỉ dùng để so sánh thay đổi, không dùng cho bảo mật. */
  function hashOf(v) {
    const s = JSON.stringify(v === undefined ? null : v);
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return (h >>> 0).toString(16) + ':' + s.length;
  }

  function localState() {
    try { const g = AppStore.readSync(); return (g && g.data) || {}; } catch (e) { return {}; }
  }
  /* Chỉ đồng bộ những khoá nằm trong danh sách trắng của store.js. */
  const syncKeys = st => Object.keys(st).filter(k => SAFE_KEYS.includes(k) && !SKIP.includes(k));

  /* ---------- phiên đăng nhập ---------- */
  function loadSession() {
    const s = get(SESSION_KEY);
    session = s && s.user && /^[A-Za-z0-9_-]{1,128}$/.test(String(s.user.id || '')) ? s : null;
  }
  function setSession(u) {
    session = { user: { id: u.uid, email: u.email || '' } };
    put(SESSION_KEY, session);
  }
  function clearSession() {
    session = null;
    [SESSION_KEY, BASE_KEY, REMOTE_KEY, TIME_KEY, PULL_KEY, PENDING_KEY, EMAIL_KEY].forEach(del);
  }
  const backUrl = () => location.origin + location.pathname;
  const uidOf = () => (session && session.user ? session.user.id : '');

  /* ---------- Firebase (qua firebase-sdk.js, tải lười) ---------- */
  async function sendLink(email) {
    const sdk = await sdkOf();
    try {
      await sdk.sendEmailLink(email, backUrl());
    } catch (e) {
      throw new Error(friendly(e));
    }
    put(EMAIL_KEY, email);
  }

  async function signInGoogle() {
    put(PENDING_KEY, 'google');
    const sdk = await sdkOf();
    try {
      await sdk.startGoogle(backUrl());
    } catch (e) {
      del(PENDING_KEY);
      throw new Error(friendly(e));
    }
  }

  /* Email + mật khẩu: nhận phiên ngay (không chuyển hướng), rồi tải lại có chủ đích để áp dụng dữ liệu
     tài khoản trước khi app đọc kho lưu. Không dùng location.replace: URL chỉ đổi hash nên trình duyệt
     không tải lại trang. */
  async function passwordAuth(mode, email, password) {
    const sdk = await sdkOf();
    let user;
    try {
      user = mode === 'up'
        ? await sdk.signUpWithPassword(email, password, backUrl())
        : await sdk.signInWithPassword(email, password);
    } catch (e) {
      throw new Error(friendly(e));
    }
    setSession(user);
    try {
      await prepareFirstSync();
    } catch (e) {
      clearSession();
      throw new Error('Đã đăng nhập nhưng chưa tải được dữ liệu. Thử đăng nhập lại.');
    }
    location.reload();
  }

  /* Luôn cùng một thông báo, không tiết lộ email có tồn tại hay không. */
  async function resetPassword(email) {
    const sdk = await sdkOf();
    try {
      await sdk.sendPasswordReset(email, backUrl());
    } catch (e) {
      throw new Error(friendly(e));
    }
    return 'Nếu email này đã đăng ký, thư đặt lại mật khẩu đã được gửi.';
  }

  /* Quay về từ liên kết email hoặc Google: nhận phiên rồi tải lại trang sạch. */
  async function takeCallback() {
    const href = location.href;
    const pending = get(PENDING_KEY) === 'google';
    const sdk = await sdkOf();
    const isLink = sdk.isEmailLink(href);
    if (!isLink && !pending) return;
    del(PENDING_KEY);
    history.replaceState(null, '', location.pathname + '#/settings?s=acct');
    const fail = msg => {
      put(ERR_KEY, msg);
      location.replace(backUrl() + '#/settings?s=acct');
    };
    try {
      let user = null;
      if (isLink) {
        const email = get(EMAIL_KEY);
        if (!email) return fail(MSG_SAME_BROWSER);
        user = await sdk.completeEmailLink(email, href);
      } else {
        user = await sdk.finishRedirect();
        if (!user) return;
      }
      setSession(user);
      del(EMAIL_KEY);
      await prepareFirstSync();
      /* Tải lại có chủ đích: áp dụng dữ liệu tài khoản TRƯỚC khi app đọc kho lưu. */
      location.replace(backUrl() + '#/settings?s=acct');
    } catch (e) {
      clearSession();
      fail(MSG_EXPIRED);
    }
  }

  async function signOut() {
    try { const sdk = await sdkOf(); await sdk.signOut(); } catch (e) { /* phiên có thể đã hết */ }
    clearSession();
    lastError = '';
    setSync('idle');
    banner();
  }

  /* Xoá toàn bộ dữ liệu của tài khoản (cả Vật lí lẫn kế hoạch học), rồi xoá tài khoản.
     Firebase chỉ cho xoá tài khoản khi vừa đăng nhập; kiểm tra trước để không xoá dở dang. */
  async function deleteAccount() {
    const sdk = await sdkOf();
    if (Date.now() - sdk.lastSignInMs() > 4 * 60 * 1000) throw new Error(MSG_RECENT);
    const uid = uidOf();
    try {
      await sdk.api('/api/v1/account', { method: 'DELETE' });
      await sdk.deleteAuthUser();
    } catch (e) {
      throw new Error(friendly(e));
    }
    clearSession();
    setSync('idle');
  }

  /* ---------- dữ liệu ---------- */
  const parseVal = s => { try { return JSON.parse(s); } catch (e) { return null; } };

  async function listKeys(uid, since) {
    const sdk = await sdkOf();
    const data = await sdk.api('/api/v1/keys' + (since ? '?since=' + encodeURIComponent(since) : ''));
    return ((data && data.keys) || []).map(d => ({ key: d.key, value: parseVal(d.value), updated_at: d.updatedAt || '' }));
  }

  /* Lần đầu trên máy này: lấy dữ liệu từ đám mây, nhưng sao lưu bản trên máy trước. */
  async function prepareFirstSync() {
    const st = localState();
    del(PULL_KEY);
    const rows = await listKeys(uidOf());
    if (!rows.length) { put(BASE_KEY, {}); return; } /* đám mây trống: đẩy hết lên sau */
    const remote = {};
    rows.forEach(r => { if (SAFE_KEYS.includes(r.key)) remote[r.key] = r.value; });
    put(REMOTE_KEY, { keys: remote, force: true, at: Date.now() });
    put(BASE_KEY, {});
    const differs = Object.keys(remote).some(k => k in st && hashOf(st[k]) !== hashOf(remote[k]));
    if (differs) { try { AppStore.backupNow(st, 'trước khi đồng bộ tài khoản'); } catch (e) {} }
  }

  /* Áp dụng thay đổi chờ sẵn. Chạy đồng bộ khi nạp script, trước khi app đọc state. */
  function applyPending() {
    const p = get(REMOTE_KEY);
    if (!p || !p.keys) return;
    const st = localState();
    const base = get(BASE_KEY) || {};
    const next = Object.assign({}, st);
    Object.keys(p.keys).forEach(k => {
      if (!SAFE_KEYS.includes(k) || SKIP.includes(k)) return;
      const remoteH = hashOf(p.keys[k]);
      const localH = k in st ? hashOf(st[k]) : null;
      const baseH = k in base ? base[k] : null;
      if (p.force || localH === baseH) {
        if (localH !== remoteH) next[k] = sanitize(p.keys[k], 0, { n: 200000 });
        base[k] = remoteH;
      }
      /* còn lại: máy này có sửa chưa đồng bộ — giữ bản trên máy, lần đẩy sau sẽ gửi đi */
    });
    try { rawWrite(next); } catch (e) { return; }
    put(BASE_KEY, base);
    del(REMOTE_KEY);
  }

  /* ---------- đồng bộ ---------- */
  function setSync(s) { syncState = s; emit(); }

  /* Chia các khoá thành lô: tối đa BATCH mục và BODY_BUDGET ký tự mỗi lô. */
  function batchItems(items) {
    const out = [];
    let cur = [];
    let size = 0;
    for (const it of items) {
      const n = JSON.stringify({ key: it.k, value: it.value }).length;
      if (cur.length && (cur.length >= BATCH || size + n > BODY_BUDGET)) { out.push(cur); cur = []; size = 0; }
      cur.push(it);
      size += n;
    }
    if (cur.length) out.push(cur);
    return out;
  }

  async function push() {
    if (!session || wiping) return;
    if (running) { again = true; return; } /* ghi mới trong lúc đang đẩy: chạy lại ngay khi xong */
    if (get(REMOTE_KEY)) return;           /* đang chờ tải lại: không đẩy bản cũ đè lên đám mây */
    running = true;
    setSync('syncing');
    try {
      const sdk = await sdkOf();
      const uid = uidOf();
      const st = localState();
      const base = get(BASE_KEY) || {};
      const changed = syncKeys(st).filter(k => base[k] !== hashOf(st[k]));
      /* Một khoá quá lớn làm cả lô bị từ chối. Tách ra: khoá đó báo riêng, các khoá còn lại vẫn đẩy. */
      const items = changed.map(k => ({ k, value: JSON.stringify(st[k] === undefined ? null : st[k]) }));
      const tooBig = items.filter(it => it.value.length > MAX_VALUE).map(it => it.k);
      const fit = items.filter(it => it.value.length <= MAX_VALUE);
      for (const slice of batchItems(fit)) {
        await sdk.api('/api/v1/keys', { method: 'PUT', body: { items: slice.map(it => ({ key: it.k, value: it.value })) } });
        slice.forEach(it => { base[it.k] = hashOf(st[it.k]); });
        put(BASE_KEY, base);
      }
      if (tooBig.length) {
        lastError = 'Mục ' + tooBig.join(', ') + ' quá lớn để đồng bộ. Hãy xoá bớt dữ liệu cũ; các mục khác vẫn được đồng bộ.';
        setSync('error');
        return;
      }
      put(TIME_KEY, Date.now());
      lastError = '';
      setSync('ok');
    } catch (e) {
      lastError = 'Chưa đồng bộ được. Dữ liệu vẫn an toàn trên máy này và sẽ thử lại.';
      setSync('error');
    } finally {
      running = false;
      if (again) { again = false; schedule(); }
    }
  }

  async function pull() {
    if (!session || running || wiping || get(REMOTE_KEY)) return;
    running = true;
    try {
      const mark = get(PULL_KEY);
      const since = mark ? new Date(Date.parse(mark) - PULL_SLACK).toISOString() : '';
      const rows = await listKeys(uidOf(), since);
      const remote = {};
      let newest = mark ? Date.parse(mark) : 0;
      rows.forEach(r => {
        const t = Date.parse(r.updated_at || '');
        if (t > newest) newest = t;
        if (SAFE_KEYS.includes(r.key) && !SKIP.includes(r.key)) remote[r.key] = r.value;
      });
      if (newest) put(PULL_KEY, new Date(newest).toISOString());
      const st = localState();
      const base = get(BASE_KEY) || {};
      const diff = {};
      Object.keys(remote).forEach(k => {
        const remoteH = hashOf(remote[k]);
        const localH = k in st ? hashOf(st[k]) : null;
        const baseH = k in base ? base[k] : null;
        if (localH !== remoteH && localH === baseH) diff[k] = remote[k];
      });
      if (Object.keys(diff).length) put(REMOTE_KEY, { keys: diff, force: false, at: Date.now() });
      lastError = '';
    } catch (e) {
      lastError = 'Không kiểm tra được thay đổi từ tài khoản lúc này.';
    } finally { running = false; emit(); banner(); }
  }

  /* Banner toàn trang khi có thay đổi từ máy khác: không để người dùng học
     hàng giờ trên một bản cũ mà không biết. Bấm để tải lại và áp dụng. */
  function banner() {
    let b = document.getElementById('acctBanner');
    const want = !!get(REMOTE_KEY) && !!session;
    if (!want) { if (b) b.remove(); return; }
    if (b) return;
    b = document.createElement('div');
    b.id = 'acctBanner';
    b.className = 'acct-banner';
    b.setAttribute('role', 'status');
    b.innerHTML = '<span>Có thay đổi từ thiết bị khác.</span><button class="btn sm" type="button">Tải lại để áp dụng</button>';
    b.querySelector('button').addEventListener('click', () => location.reload());
    document.body.appendChild(b);
  }

  function schedule() {
    if (!session) return;
    clearTimeout(timer);
    timer = setTimeout(() => { push(); }, PUSH_DELAY);
  }

  /* Xoá dữ liệu học của Vật lí trên đám mây, GIỮ tài khoản và hồ sơ (đặt rỗng).
     Chặn đồng bộ trong lúc xoá để không đẩy lại dữ liệu cũ. Nếu một bước lỗi thì ném lỗi,
     và người gọi không xoá dữ liệu trên máy: người dùng thử lại. */
  async function wipeCloud() {
    if (!session) return;
    wiping = true;
    try {
      clearTimeout(timer);
      /* đợi lần đẩy đang chạy kết thúc, nếu không nó sẽ ghi lại mốc cũ sau khi xoá */
      for (let i = 0; running && i < 400; i++) await new Promise(r => setTimeout(r, 25));
      const sdk = await sdkOf();
      const uid = uidOf();
      await sdk.api('/api/v1/keys', { method: 'DELETE' });
      await sdk.api('/api/v1/profile', { method: 'PUT', body: { displayName: '', grade: '' } });
      /* đám mây giờ rỗng: mốc đồng bộ cũng rỗng, không còn gì để kéo về */
      put(BASE_KEY, {});
      del(PULL_KEY);
      del(REMOTE_KEY);
      put(TIME_KEY, Date.now());
    } finally { wiping = false; }
  }

  async function loadProfile() {
    const sdk = await sdkOf();
    const d = ((await sdk.api('/api/v1/profile')) || {}).profile || {};
    return {
      display_name: (d && d.displayName) || null,
      grade: d && d.grade ? Number(d.grade) || null : null,
    };
  }

  async function saveProfile(name, grade) {
    const sdk = await sdkOf();
    await sdk.api('/api/v1/profile', {
      method: 'PUT',
      body: { displayName: String(name || '').slice(0, 60), grade: grade ? String(grade).slice(0, 40) : '' },
    });
  }

  /* ---------- giao diện ---------- */
  function snapshot() {
    return {
      enabled: enabled(),
      signedIn: !!session,
      mode: authMode,
      email: session ? session.user.email : '',
      pending: !!get(REMOTE_KEY),
      syncedAt: get(TIME_KEY) || 0,
      syncState: syncState,
      error: lastError || get(ERR_KEY) || '',
    };
  }

  const escH = s => String(s == null ? '' : s).replace(/[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function view(s) {
    /* cấu hình nạp bất đồng bộ: chưa xong thì chưa biết có bật đồng bộ không */
    if (!cfgLoaded) return '<p class="muted">Đang tải…</p>';
    if (!s.enabled) {
      return `<p class="acct-lead">Đồng bộ đám mây chưa bật trên bản này.</p>
        <p class="muted">Bạn vẫn dùng đầy đủ mọi tính năng ở chế độ khách: dữ liệu nằm trên máy này.</p>`;
    }
    if (!s.signedIn) {
      return `<p class="acct-lead">Đăng nhập để đồng bộ giữa các thiết bị.</p>
        <p class="muted">Không bắt buộc. Chế độ khách vẫn lưu mọi thứ trên máy này. Khi đăng nhập, chỉ lưu email, tên hiển thị, lớp và dữ liệu học.</p>
        <div class="acct-row" role="group" aria-label="Cách đăng nhập">
          <button class="btn ${s.mode === 'in' ? '' : 'ghost'} sm" type="button" data-acct="mode-in" aria-pressed="${s.mode === 'in'}">Đăng nhập</button>
          <button class="btn ${s.mode === 'up' ? '' : 'ghost'} sm" type="button" data-acct="mode-up" aria-pressed="${s.mode === 'up'}">Tạo tài khoản</button>
        </div>
        <form class="acct-form" data-acct="pw">
          <label class="acct-field">Email
            <input type="email" name="email" required autocomplete="email" maxlength="254"></label>
          <label class="acct-field">Mật khẩu
            <input type="password" name="password" required maxlength="128" ${s.mode === 'up' ? 'minlength="8"' : ''} autocomplete="${s.mode === 'up' ? 'new-password' : 'current-password'}"
              placeholder="${s.mode === 'up' ? 'Ít nhất 8 ký tự' : ''}"></label>
          <button class="btn sm" type="submit">${s.mode === 'up' ? 'Tạo tài khoản' : 'Đăng nhập'}</button>
        </form>
        <button class="btn ghost sm" type="button" data-acct="reset">Quên mật khẩu?</button>
        <details class="acct-alt">
          <summary class="muted">Đăng nhập không cần mật khẩu</summary>
          <p class="muted">Gói miễn phí chỉ cho phép một số lượt gửi liên kết mỗi ngày trên toàn dự án. Nếu không nhận được, hãy dùng mật khẩu hoặc thử lại ngày mai.</p>
          <form class="acct-form" data-acct="mail">
            <label class="acct-field">Email
              <input type="email" name="email" required autocomplete="email" maxlength="254"></label>
            <button class="btn ghost sm" type="submit">Gửi liên kết đăng nhập</button>
          </form>
        </details>
        <button class="btn ghost sm" type="button" data-acct="google">Tiếp tục với Google</button>
        <p class="muted acct-msg" data-acct-msg role="status">${escH(s.error)}</p>`;
    }
    const when = s.syncedAt ? new Date(s.syncedAt).toLocaleString('vi-VN') : 'chưa có';
    const stateTxt = { syncing: 'Đang đồng bộ…', error: 'Chưa đồng bộ được', ok: 'Đã đồng bộ', idle: 'Sẵn sàng' }[s.syncState] || 'Sẵn sàng';
    return `<p class="acct-lead">Đã đăng nhập: <b>${escH(s.email)}</b></p>
      <p class="muted">${stateTxt} · lần cuối: ${escH(when)}</p>
      <p class="muted acct-privacy">Chỉ lưu email, tên hiển thị, lớp và dữ liệu học. Không quảng cáo, không chia sẻ cho bên thứ ba.</p>
      ${s.pending ? `<div class="acct-pending"><span>Có thay đổi từ thiết bị khác.</span>
        <button class="btn sm" type="button" data-acct="reload">Tải lại để áp dụng</button></div>` : ''}
      <div class="acct-row">
        <button class="btn sm" type="button" data-acct="sync">Đồng bộ ngay</button>
        <button class="btn ghost sm" type="button" data-acct="out">Đăng xuất</button>
      </div>
      <form class="acct-form acct-profile" data-acct="profile">
        <label class="acct-field">Tên hiển thị
          <input name="name" maxlength="60" autocomplete="nickname" data-acct-name></label>
        <label class="acct-field">Lớp
          <select name="grade" data-acct-grade>
            <option value="">Chưa chọn</option>
            ${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">Lớp ${i + 1}</option>`).join('')}
          </select></label>
        <button class="btn ghost sm" type="submit">Lưu hồ sơ</button>
      </form>
      <div class="acct-danger">
        <span>Xoá tài khoản sẽ xoá dữ liệu trên máy chủ. Dữ liệu trên máy này vẫn còn.</span>
        ${askDelete
          ? `<div class="acct-row"><button class="btn sm" type="button" data-acct="delete-yes">Xoá vĩnh viễn</button>
        <button class="btn ghost sm" type="button" data-acct="delete-no">Huỷ</button></div>`
          : `<button class="btn ghost sm" type="button" data-acct="delete">Xoá tài khoản trên máy chủ</button>`}
      </div>
      <p class="muted acct-msg" data-acct-msg role="status">${escH(s.error)}</p>`;
  }

  function say(text) {
    const m = host && host.querySelector('[data-acct-msg]');
    if (m) m.textContent = text;
  }

  function bind(el) {
    el.addEventListener('click', async ev => {
      const b = ev.target.closest('[data-acct]');
      if (!b) return;
      const what = b.dataset.acct;
      try {
        if (what === 'mode-in' || what === 'mode-up') { authMode = what === 'mode-up' ? 'up' : 'in'; render(true); return; }
        if (what === 'reset') {
          const f = host.querySelector('[data-acct="pw"]');
          const email = f ? f.elements.email.value.trim() : '';
          if (!email) { say('Nhập email ở trên, rồi bấm lại để nhận thư đặt lại mật khẩu.'); return; }
          say('Đang gửi…');
          say(await resetPassword(email));
          return;
        }
        if (what === 'google') { say('Đang chuyển sang Google…'); await signInGoogle(); }
        if (what === 'sync') { await push(); say(syncState === 'error' ? lastError : 'Đã đồng bộ.'); }
        if (what === 'reload') { location.reload(); }
        if (what === 'out') { await signOut(); }
        /* xác nhận nội tuyến, không dùng hộp thoại chung: bản Vật lí không có module đó */
        if (what === 'delete') { askDelete = true; render(true); return; }
        if (what === 'delete-no') { askDelete = false; render(true); return; }
        if (what === 'delete-yes') {
          askDelete = false;
          try { await deleteAccount(); render(true); }
          catch (e) { render(true); say(e && e.message ? e.message : 'Không xoá được tài khoản lúc này. Thử lại sau.'); }
          return;
        }
      } catch (e) {
        say(e && e.message ? e.message : 'Có lỗi, thử lại sau.');
      }
      if (what === 'out') render(true);
    });

    el.addEventListener('submit', async ev => {
      ev.preventDefault();
      const f = ev.target;
      try {
        if (f.dataset.acct === 'pw') {
          const email = f.elements.email.value.trim();
          say(authMode === 'up' ? 'Đang tạo tài khoản…' : 'Đang đăng nhập…');
          await passwordAuth(authMode === 'up' ? 'up' : 'in', email, f.elements.password.value);
        }
        if (f.dataset.acct === 'mail') {
          const email = f.elements.email.value.trim();
          say('Đang gửi…');
          await sendLink(email);
          say('Đã gửi liên kết. Mở email và bấm vào liên kết để đăng nhập.');
        }
        if (f.dataset.acct === 'profile') {
          await saveProfile(f.elements.name.value.trim(), f.elements.grade.value);
          say('Đã lưu hồ sơ.');
        }
      } catch (e) {
        say(e && e.message ? e.message : 'Không gửi được. Kiểm tra kết nối rồi thử lại.');
      }
    });
  }

  function render(force) {
    if (!host || !host.isConnected) return;
    const s = snapshot();
    const sig = JSON.stringify(Object.assign({}, s, { syncedAt: 0 }));
    if (!force && sig === lastSig) return;
    lastSig = sig;
    host.innerHTML = view(s);
    if (s.signedIn && enabled()) {
      loadProfile().then(p => {
        const n = host.querySelector('[data-acct-name]');
        const g = host.querySelector('[data-acct-grade]');
        if (n) n.value = p.display_name || '';
        if (g) g.value = p.grade ? String(p.grade) : '';
      }).catch(() => {});
    }
  }

  function emit() {
    if (host && host.isConnected) render(false);
  }

  function mount(el) {
    if (!el) return;
    host = el;
    bind(el);
    render(true);
    cfgReady.then(() => render(true));
    del(ERR_KEY);
  }


  /* ---------- khởi động ---------- */
  /* Bọc đường ghi: mỗi lần app lưu thì lên lịch đẩy (chỉ khi đã đăng nhập). */
  AppStore.write = function (state, opts) {
    const ok = rawWrite(state, opts);
    schedule();
    return ok;
  };

  loadSession();
  applyPending();
  if (get(ERR_KEY) && !location.hash.startsWith('#/settings')) del(ERR_KEY);

  /* Khách không có gì để đồng bộ: không tải Firebase, không gọi mạng. */
  const cloudWanted = () => new URLSearchParams(location.search).has('oobCode')
    || !!get(PENDING_KEY) || !!session || location.hash.startsWith('#/settings');
  cfgReady.then(() => {
    if (!enabled()) return;
    document.addEventListener('DOMContentLoaded', banner);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) pull(); });
    setInterval(() => { if (!document.hidden) pull(); }, PULL_EVERY);
    if (!cloudWanted()) return;
    (async () => {
      try {
        await takeCallback();
        if (session) {
          const sdk = await sdkOf();
          const u = await sdk.authReady();
          if (u) setSession(u); else clearSession();
          if (session) setTimeout(pull, 1500);
        }
      } catch (e) {
        clearSession();
      }
      emit();
      banner();
    })();
  });

  return {
    mount, snapshot,
    enabled: () => enabled(),
    signedIn: () => !!session,
    wipeCloud,
  };
})();

/* Trang #/account của bản Vật lí: cùng khối tài khoản với mục Cài đặt, mở trực tiếp được.
   Bản Vật lí không có trang Cài đặt, nên không có trang này thì không ai đăng nhập được. */
function renderAccountPage() {
  $('#main').innerHTML = `<section class="wrap ab-page" aria-labelledby="acctTitle">
    <div class="ab-card">
      <span class="kicker">Tài khoản &amp; đồng bộ</span>
      <h1 id="acctTitle">giữ tiến độ<br><em>trên mọi máy</em></h1>
      <p class="ab-lead">Không đăng nhập vẫn học đầy đủ. Đăng nhập chỉ để đồng bộ tiến độ, ghi chú và câu sai giữa các máy.</p>
      <div id="acctRoot" class="acct" aria-live="polite"></div>
    </div>
  </section>`;
  Account.mount($('#acctRoot'));
}


/* ---- khung ứng dụng ---- */
/* =========================================================
   APP — Lớp Vật lí 9
   Dữ liệu: TOPICS, WHO, LIB, PLAN, EXT, MORE, PHASES, NOTES, PAPERS (từ bản kế hoạch)
            QA, QUIZ (ngân hàng hỏi đáp + trắc nghiệm)
========================================================= */
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const KEY='vnl9.v2';

/* ---------- schedule ---------- */
const SCHEDULE=(()=>{
  const order=[PLAN[0],PLAN[1],PLAN[2],PLAN[3],EXT[0],EXT[1],PLAN[6],PLAN[4],PLAN[5],MORE[0],MORE[1],MORE[2],MORE[3]];
  order.forEach((d,i)=>{ d.n=i+1; d.phase=i<=6?'I':i<=8?'II':i<=10?'III':'IV'; });
  return order;
})();
const DAYS=SCHEDULE;
const TOTAL_SESS=DAYS.reduce((a,d)=>a+d.sessions.length,0);
const VID_COUNT=Object.keys(LIB).length;
const sid=(d,s)=>`d${d}s${s}`;

/* ---------- state ---------- */
const loadState=()=>{
  let got={data:null,from:'trống'};
  try{ got = (typeof AppStore!=='undefined') ? AppStore.readSync() : {data:null,from:'trống'}; }catch(e){}
  const s=got.data||{};
  const st={
            done:s.done||{},watched:s.watched||{},ans:s.ans||{},mine:s.mine||[],
            note:s.note||{},runs:s.runs||[],days:s.days||{},calc:s.calc||null,book:s.book||[],sheet:s.sheet||null,
            music:s.music||null,pomo:s.pomo||null,build:s.build||null,lab:s.lab||null,cir:s.cir||null,sim:s.sim||null,school:s.school||null,
            pane:s.pane||'learn',last:s.last||null,exam:s.exam||null,goal:s.goal||20,doneAt:s.doneAt||{},
            prefs:s.prefs||{},pomoCfg:s.pomoCfg||{},seenWelcome:s.seenWelcome||0};
  st.__from=got.from; st.__partial=!!got.partial;
  return st;
};
let state=loadState();
const save=()=>{
  try{
    if(typeof AppStore!=='undefined'){ AppStore.write(state); AppStore.remember(state); }
    else{
      try{ localStorage.setItem(KEY,JSON.stringify(state)); }
      catch(e2){ notifyStoreIssue('quota'); }
    }
  }catch(e){ try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e2){ notifyStoreIssue('quota'); } }
};
/* Kho lưu đầy hoặc bị chặn thì phải NÓI RA. Im lặng ở đây nghĩa là người
   dùng học xong một buổi, đóng tab, và mất hết mà không biết vì sao. */
let __storeWarned=0;
const notifyStoreIssue=(kind)=>{
  if(Date.now()-__storeWarned<45000) return;
  __storeWarned=Date.now();
  if(kind==='quota'){
    toast('Bộ nhớ trình duyệt đã đầy — tiến độ mới chưa lưu được. Mở Cài đặt → Dữ liệu để xuất tệp sao lưu.');
  }else toast('Không lưu được tiến độ trên máy này.');
};
document.addEventListener('store:issue',e=>notifyStoreIssue((e.detail||{}).kind));

/* ---------- text utils ---------- */
const norm=s=>(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  .replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const STOP=new Set(('la gi the nao tai sao vi sao co khong khi cua va cho voi de mot nhung thi ma neu muon hoi tinh duoc ra sao bao nhieu giua tren duoi nay do nhu the nao cung mot vai ').split(' '));
const toks=s=>norm(s).split(' ').filter(w=>w.length>1&&!STOP.has(w));

const dkey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function activity(n=1){ const k=dkey(); state.days[k]=(state.days[k]||0)+n; save(); }
function streak(){
  let s=0, d=new Date();
  if(!state.days[dkey(d)]) d.setDate(d.getDate()-1);
  while(state.days[dkey(d)]){ s++; d.setDate(d.getDate()-1); }
  return s;
}
/* Đọc tiến độ phải chịu được state.done bị null/không phải object — đây là
   trường hay bị tệp sao lưu cũ ghi đè, và một lần ném lỗi ở đây là trắng cả
   thanh ray, trang chủ lẫn mọi trang có thanh tiến độ. */
const doneMap=()=>(state.done&&typeof state.done==='object')?state.done:{};
const doneCount=()=>DAYS.reduce((a,d)=>a+d.sessions.filter(s=>doneMap()[sid(d.n,s.n)]).length,0);
const dayDone=d=>d.sessions.filter(s=>doneMap()[sid(d.n,s.n)]).length;
const watchedCount=()=>Object.keys(state.watched||{}).length;

/* ---------- ui helpers ---------- */
function toast(msg){
  let t=$('.toast');
  if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');t.setAttribute('aria-live','polite');document.body.appendChild(t);}
  t.textContent=msg; t.classList.add('on');
  clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove('on'),1900);
}
/* Thoát ký tự cho HTML — dùng được cả trong nội dung lẫn trong thuộc tính
   (data-*, value="…", aria-label="…"). Thiếu `"` và `'` thì mọi tên do người
   dùng gõ mà có dấu nháy sẽ làm vỡ thuộc tính và hiện ra rỗng. */
const esc=s=>String(s==null?'':s)
  .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
  .replace(/"/g,'&quot;').replace(/'/g,'&#39;');

function go(hash){ if(location.hash===hash){render();} else location.hash=hash; }
const sessionHref=(d,s)=>`#/lesson/${d}/${s}`;

/* ---------- teacher labels ---------- */
const whoName=k=>WHO[k]||k;
const shortWho=k=>({VNA:'VNA',ĐVĐ:'ĐVĐ',NHL:'NHL',VTA:'VTA',PQT:'PQT',TS:'TS',HT:'HT',K:'K'})[k]||k;

/* =========================================================
   SEARCH
========================================================= */
function searchAll(q){
  const k=toks(q); if(!k.length) return [];
  const hit=(txt)=>{const t=norm(txt);return k.every(w=>t.includes(w));};
  const score=(txt)=>{const t=norm(txt);let s=0;k.forEach(w=>{if(t.includes(w))s++;});return s;};
  const out=[];
  DAYS.forEach(d=>d.sessions.forEach(s=>{
    if(hit(s.title+' '+s.obj+' '+d.title)) out.push({g:'Bài học',t:s.title,d:`Ngày ${String(d.n).padStart(2,'0')} · Ca ${s.n}`,href:sessionHref(d.n,s.n),sc:score(s.title+' '+s.obj)*2});
  }));
  Object.entries(LIB).forEach(([id,v])=>{
    if(hit(v.t+' '+(WHO[v.who]||''))) out.push({g:'Bài giảng',t:v.t,d:v.d,href:'#/vid/'+id,sc:score(v.t)});
  });
  QA.forEach((x,i)=>{
    if(hit(x.q+' '+x.k)) out.push({g:'Hỏi đáp',t:x.q,d:'',href:'#/qa?q='+encodeURIComponent(x.q),sc:score(x.q)*1.5});
  });
  NOTES.forEach(n=>n.rows.forEach(([a,b])=>{
    if(hit(a+' '+b.replace(/<[^>]+>/g,' '))) out.push({g:'Công thức',t:a,d:b.replace(/<[^>]+>/g,''),href:'#/notes?q='+encodeURIComponent(a),sc:score(a)});
  }));
  return out.sort((a,b)=>b.sc-a.sc).slice(0,14);
}

/* =========================================================
   Q&A ENGINE
========================================================= */
const QA_IDX=QA.map(x=>({x,set:new Set(norm(x.q+' '+x.k).split(' '))}));
const QA_DF=(()=>{const d={};QA_IDX.forEach(o=>o.set.forEach(w=>d[w]=(d[w]||0)+1));return d;})();

function askQA(query, topic){
  const raw=toks(query);
  if(!raw.length) return [];
  // bỏ những từ quá phổ biến (xuất hiện ở >22% câu) để tránh khớp rác
  const rare=raw.filter(w=>!QA_DF[w]||QA_DF[w]<=QA.length*0.22);
  const use=rare.length?rare:raw;
  const qn=norm(query);
  const scored=QA_IDX.map(o=>{
    let hit=0;
    use.forEach(w=>{ if(o.set.has(w)) hit++; });
    const frac=hit/use.length;
    if(!hit) return {x:o.x,s:-1};
    let s=frac*10+hit*0.4;
    if(topic&&o.x.t===topic) s+=0.9;
    if(qn.length>3&&norm(o.x.q).includes(qn)) s+=6;
    return {x:o.x,s,frac};
  }).filter(o=>o.s>=0&&o.frac>=0.5).sort((a,b)=>b.s-a.s);
  return scored.slice(0,3).map(o=>o.x);
}
const qaOfTopic=t=>QA.filter(x=>x.t===t);

/* =========================================================
   RENDER — SHELL
========================================================= */
/* =========================================================
   THANH TRÊN — dựng một lần, cập nhật phần đổi được
   ---------------------------------------------------------
   renderTop() dựng lại toàn bộ thanh trên ở MỖI lần đổi trang, kể cả menu
   Khám phá 36 mục. Đo được: 1709 ms trên 30 lần đổi trang — hàm tốn kém nhất
   trong cả ứng dụng, và nó chạy trước khi trang mới kịp hiện.
   Nhưng gần như không có gì trong đó thay đổi khi đổi trang: chỉ có lớp "đang
   ở đây" của ngăn kéo, và con số tiến độ. Giờ có hai đường:
     · topBuild()  — dựng HTML, chỉ gọi khi ngôn ngữ / phạm vi / tuỳ biến đổi
     · renderTop() — gọi topBuild() khi cần, rồi cập nhật đúng hai chỗ
   Không dựng lại nghĩa là cũng không gắn lại listener — hết một nguồn rò rỉ. */
let topSig = '';
function topBuild(){
  tbEls=null;
  const dc=doneCount();
  $('#top').innerHTML=`
    <div class="topbar-in">
      <button class="menu-btn" id="menuBtn" aria-label="${tl('more')}" aria-expanded="false">☰</button>
      <a class="brand" href="${(typeof prefs==='function'&&prefs().start)||'#/'}" aria-label="${BRAND.name}">
        <span class="brand-mk" aria-hidden="true">${GM_SPRITE_MARK}</span>
        <span class="brand-tx"><b>${BRAND.name}</b><span>${tl('brand_sub')}</span></span>
      </a>
      <span class="grow"></span>
      <button class="tb-ico" id="openSettingsM" aria-label="Tuỳ biến" title="Tuỳ biến giao diện">
        <svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="2.4"/><path d="M8 1.6v1.6M8 12.8v1.6M1.6 8h1.6M12.8 8h1.6M3.5 3.5l1.1 1.1M11.4 11.4l1.1 1.1M12.5 3.5l-1.1 1.1M4.6 11.4l-1.1 1.1"/></svg>
      </button>
      <button class="tb-ico" id="openSearchM" aria-label="Tìm kiếm">
        <svg viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.6"/><path d="M10.5 10.5 14 14"/></svg>
      </button>
      <a class="scope-chip" href="#/subjects" title="Đổi lớp và môn">
        <b>Lớp ${schoolState().grade}</b><span>${(SUBJECTS.find(x => x.id === schoolState().subj) || { name: 'Vật lí' }).name}</span>
      </a>
      <a class="tb-phys" id="tbPhys" href="#/physics" aria-label="${tl('nav_physics')}" title="${tl('nav_physics')}">
        <b>${tl('nav_physics')}</b><span id="tbPhysN">${dc}/${TOTAL_SESS}</span>
      </a>
      <button class="tb-btn" data-nav="#/calc">${tl('btn_calc')}</button>
      <button class="tb-btn" data-nav="#/sim">${tl('btn_sim')}</button>
      <button class="tb-btn" data-nav="#/exam">${tl('btn_exam')}</button>
      <a class="tb-gear" href="#/settings" aria-label="${tl('nav_settings')}" title="${tl('nav_settings')}">
        <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="2.4"/><path d="M8 1.6v1.6M8 12.8v1.6M1.6 8h1.6M12.8 8h1.6M3.5 3.5l1.1 1.1M11.4 11.4l1.1 1.1M12.5 3.5l-1.1 1.1M4.6 11.4l-1.1 1.1"/></svg>
      </a>
      <a class="tb-key" href="#/discover" aria-label="${tl('nav_discover')}">${tl('more')} ▾</a>
      <span class="tb-more">
        <button class="tb-btn" id="tbMoreBtn" aria-expanded="false" aria-controls="tbMenu" aria-haspopup="true">${tl('more')} ▾</button>
        <span class="tb-menu" id="tbMenu" role="menu" aria-label="${tl('more')}">${typeof explMenuBody === 'function' ? explMenuBody() : ''}</span>
      </span>
      <button class="tb-search" id="openSearch">
        <svg viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.6"/><path d="M10.5 10.5 14 14"/></svg>
        <span>${tl('search_ph')}</span><kbd>⌘K</kbd>
      </button>
      <a class="tb-owner" href="#/about" title="${tl('nav_about')} · @its.fox_">@its.fox_</a>
      <span class="kicker" id="tbCount" style="white-space:nowrap">${String(dc).padStart(2,'0')} / ${TOTAL_SESS}</span>
    </div>`;
  $('#menuBtn').onclick=()=>{
    const on=$('#rail').classList.toggle('open');
    $('#backdrop').classList.toggle('on',on);
  };
  $('#backdrop').onclick=closeRail;
  $$('[data-nav]').forEach(b=>b.onclick=()=>{go(b.dataset.nav);closeRail();});
  $('#openSearch').onclick=openSearchOverlay;
  const gear=$('#openSettings');
  if(gear) gear.onclick=()=>go('#/settings');
  bindExploreMenu();
  const gearM=$('#openSettingsM');
  if(gearM) gearM.onclick=()=>{go('#/settings');closeRail();};
  $('#openSearchM').onclick=openSearchOverlay;
  topSig = topSignature();
  topSync();
}
/* Những thứ làm HTML thanh trên phải dựng lại. Route KHÔNG nằm trong đây —
   đó chính là điểm mấu chốt. */
function topSignature(){
  return [i18nLang(), doneCount(), (typeof prefs==='function'?prefs().start:''),
          (typeof prefs==='function'?prefs().accent:''),
          (typeof schoolState==='function'?(schoolState().grade+'|'+schoolState().subj):'')].join('~');
}
/* Cập nhật tại chỗ: con số tiến độ + trạng thái "đang ở đây". */
/* Danh sách liên kết trong menu Khám phá không đổi giữa các lần điều hướng
   (chỉ dựng lại khi topBuild chạy), nên giữ luôn mảng phần tử thay vì gọi
   querySelectorAll mỗi lần — đo được 6,9 ms/lần, chiếm gần hết chi phí của
   renderTop trong khi phần chỉ cần đổi là 2 nhãn chữ. */
/* Hai nhãn chữ và một nút là tất cả những gì thanh trên cần cập nhật khi
   chuyển trang. Tra DOM bằng $() mỗi lần tốn ~0,8 ms cho mỗi lần gọi trong
   khi dựng lại cả thanh chỉ tốn ~3,7 ms — nên giữ sẵn phần tử. */
let tbEls = null;
function topSync(){
  const dc=doneCount();
  /* So trước khi ghi: gán textContent kể cả khi chuỗi không đổi vẫn làm
     trình duyệt đánh dấu lại layout của cả thanh. */
  const setText=(el,txt)=>{ if(el && el.textContent!==txt) el.textContent=txt; };
  if(!tbEls){
    const links=[...document.querySelectorAll('#tbMenu [data-nav]')];
    tbEls={ physN:$('#tbPhysN'), count:$('#tbCount'), phys:$('#tbPhys'),
      links:links, nav:links.map(a=>a.dataset.nav||'') };
  }
  setText(tbEls.physN, dc+'/'+TOTAL_SESS);
  setText(tbEls.count, String(dc).padStart(2,'0')+' / '+TOTAL_SESS);
  const h=(location.hash||'#/').split('?')[0];
  for(let i=0;i<tbEls.links.length;i++){
    const a=tbEls.links[i], want=tbEls.nav[i]===h;
    if(a.classList.contains('on')!==want) a.classList.toggle('on', want);
  }
  if(tbEls.phys) tbEls.phys.classList.toggle('on', h.startsWith('#/physics'));
}
function renderTop(){
  if(!$('#tbMenu') || !document.querySelector('#tbCount') || topSig !== topSignature()) return topBuild();
  topSync();
}

/* Khám phá — popup trên thanh trên.
   Trước đây mỗi lần đổi trang lại gắn thêm một listener 'click' vào document
   mà không bao giờ gỡ, nên sau N trang có N listener chạy mãi. Giờ chỉ gắn
   một lần; phần tử được thay bằng innerHTML nên gắn lại cũng vô hại. */
let explMenuOff = null;
function bindExploreMenu() {
  const mb = $('#tbMoreBtn'), mm = $('#tbMenu');
  if (!mb || !mm) return;
  const setOpen = on => {
    mm.classList.toggle('on', on);
    mb.setAttribute('aria-expanded', String(on));
  };
  const isOpen = () => mm.classList.contains('on');
  if (explMenuOff) explMenuOff();
  mb.onclick = e => { e.stopPropagation(); setOpen(!isOpen()); };
  const onDoc = ev => { if (isOpen() && !mm.contains(ev.target) && ev.target !== mb) setOpen(false); };
  const onKey = ev => {
    if (ev.key === 'Escape' && isOpen()) { setOpen(false); mb.focus(); }
  };
  document.addEventListener('click', onDoc);
  document.addEventListener('keydown', onKey);
  explMenuOff = () => {
    document.removeEventListener('click', onDoc);
    document.removeEventListener('keydown', onKey);
    explMenuOff = null;
  };
  /* Chọn một mục thì ĐI TỚI ĐÓ rồi mới đóng.
     Bản cũ chỉ đóng menu: handler đóng được gán sau handler điều hướng nên ghi
     đè nó, và vì <a> không có href nên trình duyệt cũng không tự chuyển trang.
     Kết quả: bấm mục nào cũng chỉ làm menu biến mất — không đi đâu cả. */
  $$('#tbMenu [data-nav]').forEach(a => {
    a.onclick = ev => {
      ev.preventDefault();
      setOpen(false);
      closeRail();
      go(a.dataset.nav);
    };
    a.onkeydown = ev => {
      const rows = $$('#tbMenu [data-nav]');
      const i = rows.indexOf(a);
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
        ev.preventDefault();
        const next = ev.key === 'ArrowDown' ? (i + 1) % rows.length : (i - 1 + rows.length) % rows.length;
        rows[next].focus();
      } else if (ev.key === 'Home') { ev.preventDefault(); rows[0].focus(); }
      else if (ev.key === 'End') { ev.preventDefault(); rows[rows.length - 1].focus(); }
    };
  });
}

/* thanh trên + rail đọc lại lớp/môn đang chọn sau khi trang đổi phạm vi */
function syncScope(){ try{ renderTop(); renderRail(); }catch(e){} }

function closeRail(){
  $('#rail').classList.remove('open');
  const b=$('#backdrop'); if(b) b.classList.remove('on');
}
/* Ngăn kéo cũng bị dựng lại cả trăm dòng HTML mỗi lần đổi trang (555 ms / 30
   lần). Nội dung của nó chỉ đổi khi lớp/môn hoặc tiến độ đổi — còn "đang ở
   đâu" thì chỉ là một lớp CSS. */
let railSig='';
function railSignature(){
  return [i18nLang(), doneCount(), (typeof schoolState==='function'?(schoolState().grade+'|'+schoolState().subj):''),
          (typeof syDue==='function'?syDue().length:0),
          (typeof allLessons==='function'?allLessons().filter(l=>l.own).length:0),
          (typeof prefs==='function'?prefs().railStart:true)].join('~');
}
function renderRail(){
  /* Chỉ dùng lại khi khung ray còn thật trong DOM — trang khác có thể đã
     thay cả #rail, lúc đó tái sử dụng sẽ vẽ vào hư không. */
  if($('#rail') && $('#rail').childElementCount && document.querySelector('#rail [data-rail-on]')
     && railSig===railSignature()) return railSync();
  railBuild();
}
/* Danh sách [data-rail-on] chỉ đổi khi railBuild chạy — giữ lại thay vì
   truy vấn lại DOM ở mỗi lần đổi trang (cùng lý do như topSync). */
let railOnLinks = null;
function railSync(){
  /* CHỈ cập nhật những gì hàm dựng ngăn kéo đánh dấu được (data-rail-on).
     Bản đầu quét mọi thẻ <a> và tự so khớp — nó ghi đè luôn lớp 'on' mà
     template đặt cho ca đang học, nên ngăn kéo mất dấu trang hiện tại. */
  const h=(location.hash||'#/').split('?')[0];
  if(!railOnLinks || !railOnLinks.length || !document.contains(railOnLinks[0])){
    railOnLinks=[...document.querySelectorAll('#rail [data-rail-on]')];
  }
  for(let i=0;i<railOnLinks.length;i++){
    const a=railOnLinks[i];
    const base=(a.getAttribute('href')||'').split('?')[0];
    const want=!!base && (base===h || (base!=='#/' && h.startsWith(base+'/')));
    if(a.classList.contains('on')!==want) a.classList.toggle('on', want);
  }
}
/* ---------- ngăn kéo ray: nhóm công cụ ----------
   Thanh ray từng có 48 lối ra phẳng, nhiều lối trùng nhau (Máy giải, Bảng mạch,
   Vật lí, Học hôm nay xuất hiện hai lần). Chia thành 5 nhóm có tiêu đề để mắt
   quét theo mục đích thay vì đọc từng dòng, và đóng sẵn để thanh ray chỉ còn
   phần việc thật sự dùng hằng ngày. Mở/đóng được, nhớ trạng thái. */
const RAIL_GROUPS = [
  { t:'Vật lí', l:[['#/physics','Mục Vật lí · 13 ngày'],['#/calc','Máy giải từng bước'],
    ['#/build','Bảng mạch'],['#/lab','Phòng thí nghiệm'],['#/sim','Mô phỏng'],
    ['#/special','Chuyên đề nâng cao'],['#/notes','Sổ tay công thức'],['#/exam','Thi thử 15 câu']] },
  { t:'Học', l:[['#/study','Học hôm nay'],['#/cards','Thẻ ghi nhớ'],['#/practice','Luyện tập'],
    ['#/review','Luyện câu sai'],['#/focus','Phiên tập trung'],['#/plan','Kế hoạch tuần'],
    ['#/weekly','Lịch 7 ngày']] },
  { t:'Trường lớp', l:[['#/subjects','Khoá học lớp 1–12'],['#/grades','Bảng điểm'],
    ['#/timetable','Thời khoá biểu'],['#/calendar','Lịch &amp; nhắc hẹn']] },
  { t:'Nội dung', l:[['#/library','Thư viện bài giảng'],['#/papers','Đề thi'],['#/qa','Hỏi đáp'],
    ['#/studio','Tạo bài học'],['#/mine','Bài của tôi'],['#/files','Kho tệp']] },
  { t:'Tuỳ biến', l:[['#/settings','Cài đặt đầy đủ'],['#/stats','Tiến độ của bạn'],
    ['#/discover','Khám phá · mọi lối vào'],['#/share','Chia sẻ tiến độ'],['#/about','Về Study Focus Fox']] }
];
const DRAWER_N = RAIL_GROUPS.reduce((n,g)=>n+g.l.length,0);
/* Mở sẵn ngăn kéo nếu tuyến đang mở chỉ nằm trong đó — nếu không người dùng
   vào thẳng #/papers sẽ thấy không có mục nào được chọn. */
function railDrawerOpen(h0){
  if(state.railOpen) return true;
  return RAIL_GROUPS.some(g=>g.l.some(([href])=>href!=='#/'&&h0.startsWith(href)));
}

function railBuild(){
  const byPhase={I:[],II:[],III:[],IV:[]};
  DAYS.forEach(d=>byPhase[d.phase].push(d));
  const dc=doneCount();
  const sch=(state.school||{}), sg=sch.grade||9, ss=sch.subj||'vatli';
  const sObj=(typeof SUBJECTS!=='undefined'&&SUBJECTS.find(x=>x.id===ss))||{name:'Vật lí'};
  const h0=location.hash||'';
  const onS=h0.startsWith('#/subjects')||h0.startsWith('#/subject/')||h0.startsWith('#/read/');
  const mineN=(typeof allLessons==='function')?allLessons().filter(l=>l.own).length:0;
  $('#rail').innerHTML=`
    ${(typeof prefs !== 'function' || prefs().railStart !== false) ? `<div class="rail-phys${h0.startsWith('#/physics')||h0==='#/'||h0===''||h0.startsWith('#/day/')||h0.startsWith('#/lesson/')?' on':''}">
      <a class="rp-main" href="#/physics" data-rail-on>
        <span class="rp-k">${tl('nav_physics')}</span>
        <b>Vật lí 9 · ${dc}/${TOTAL_SESS} ca</b>
        <span class="rp-bar"><i style="width:${TOTAL_SESS?Math.round(dc/TOTAL_SESS*100):0}%"></i></span>
      </a>
      <div class="rp-links">
        <a href="#/" data-rail-on class="${h0==='#/'||h0===''?'on':''}">Lộ trình 13 ngày</a>
        <a href="#/library" data-rail-on class="${h0.startsWith('#/library')?'on':''}">Thư viện bài giảng</a>
      </div>
    </div>` : ''}
    <div class="rail-study">
      <a href="#/study" data-rail-on class="rs-main${h0.startsWith('#/study')?' on':''}"><b>${tl('nav_study')}</b><span>${tl('rail_today_sub')}</span></a>
      <div class="rs-links">
        <a href="#/cards" data-rail-on class="${h0.startsWith('#/cards')?'on':''}">${tl('nav_cards')}${(typeof syDue==='function'&&syDue().length)?'<i>'+syDue().length+'</i>':''}</a>
        <a href="#/practice" class="${h0.startsWith('#/practice')?'on':''}">${tl('nav_practice')}</a>
        <a href="#/plan" class="${h0.startsWith('#/plan')&&!h0.startsWith('#/weekly')?'on':''}">${tl('rail_plan')}</a>
        <a href="#/weekly" class="${h0.startsWith('#/weekly')?'on':''}">${tl('rail_week')}</a>
        <a href="#/grades" class="${h0.startsWith('#/grades')?'on':''}">${tl('nav_grades')}</a>
      </div>
    </div>
    <div class="rail-school">
      <a class="rs-scope${onS?' on':''}" href="#/subjects" title="Đổi lớp, đổi môn">
        <b>Lớp ${sg} · ${esc(sObj.name)}</b><span>Chạm để đổi lớp &amp; môn</span>
      </a>
      <div class="rs-links">
        <a href="#/studio" class="${h0.startsWith('#/studio')?'on':''}">Tạo bài học</a>
        <a href="#/mine" class="${h0.startsWith('#/mine')?'on':''}">Bài của tôi${mineN?'<i>'+mineN+'</i>':''}</a>
        <a href="#/files" class="${h0.startsWith('#/files')?'on':''}">Kho tệp</a>
      </div>
    </div>
    <div class="rail-h">Lộ trình Vật lí 9 · 13 ngày</div>
    ${['I','II','III','IV'].map(p=>`
      <div class="rail-phase">${PHASES[p].t}</div>
      ${byPhase[p].map(d=>{
        const on=(location.hash||'').startsWith(`#/day/${d.n}`)||(location.hash||'').startsWith(`#/lesson/${d.n}/`);
        const k=dayDone(d);
        return `<a class="rail-link${on?' on':''}" data-rail-on href="#/day/${d.n}">
          <span class="n">${String(d.n).padStart(2,'0')}</span>
          <span class="t">${d.title}<i>${k}/4 ca${k===4?' · xong':''}</i></span>
        </a>`;
      }).join('')}
    `).join('')}
    <div class="rail-prog">
      <div class="kicker">Tiến độ ${dc}/${TOTAL_SESS} ca</div>
      <div class="bar"><i style="width:${TOTAL_SESS?dc/TOTAL_SESS*100:0}%"></i></div>
    </div>
    <div class="rail-nav">
      <button class="rn-toggle" type="button" aria-expanded="${railDrawerOpen(h0)?'true':'false'}" aria-controls="railGroups"
        data-rail-on-retain id="railMore"><b>${railDrawerOpen(h0)?'Thu gọn':'Mọi công cụ'}</b><span class="rn-n">${DRAWER_N} lối vào</span></button>
      <div class="rn-body" id="railGroups"${railDrawerOpen(h0)?'':' hidden'}>
        ${RAIL_GROUPS.map(g=>`
          <div class="rn-group">
            <span class="rn-h">${g.t}</span>
            ${g.l.map(([href,label])=>`<a href="${href}" data-rail-on class="${h0===href||(href!=='#/'&&h0.startsWith(href))?'on':''}">${label}</a>`).join('')}
          </div>`).join('')}
      </div>
    </div>`;
  railOnLinks=null;
  $$('#rail a').forEach(a=>a.addEventListener('click',closeRail));
  const more=$('#railMore');
  if(more) more.onclick=()=>{
    const body=$('#railGroups'); if(!body) return;
    const open=body.hidden;
    body.hidden=!open;
    more.setAttribute('aria-expanded', open?'true':'false');
    more.querySelector('b').textContent = open?'Thu gọn':'Mọi công cụ';
    state.railOpen=open;
    if(typeof save==='function') save();
  };
  railSig=railSignature();
  railSync();
}

/* =========================================================
   RENDER — HOME
========================================================= */
/* Trang chủ dựng lại toàn bộ ở MỖI lần quay về (703 ms / 15 lần) — nhưng chỉ
   có ba chỗ phụ thuộc tiến độ: thẻ "học tiếp", dải thống kê, và thẻ Vật lí.
   Khi tiến độ không đổi (chỉ đi qua lại giữa các trang), cập nhật tại chỗ. */
let homeSig='', homeRoute='';
function homeSignature(){
  /* Phải có cả TUYẾN đang mở: hash lạ rơi xuống chính hàm này, nên nếu chỉ
     so tiến độ thì từ #/ho-so-luu về #/ sẽ tưởng "không đổi" và giữ nguyên
     nội dung của trang trước. */
  return [location.hash||'#/', doneCount(), watchedCount(), (state.last?(state.last.d+'|'+state.last.s):''),
          (typeof state.goal!=='undefined'?state.goal:0), i18nLang(),
          (typeof syStreak==='function'?syStreak():0),
          Object.keys(state.days||{}).length].join('~');
}
function homeSync(){
  const dc=doneCount();
  const setText=(el,txt)=>{ if(el && el.textContent!==txt) el.textContent=txt; };
  setText($('#hmDone'), dc+'/'+TOTAL_SESS);
  setText($('#hmWatch'), watchedCount()+'/'+VID_COUNT);
  const bar=$('#hmPhysBar'); if(bar) bar.style.width=(TOTAL_SESS?Math.round(dc/TOTAL_SESS*100):0)+'%';
  const k=$('#hmPhysK'); if(k) k.textContent=k.textContent.replace(/\d+\/\d+/, dc+'/'+TOTAL_SESS);
  const c=$('#hmContinue');
  if(c){
    let next=null;
    const last=state.last;
    if(last&&last.d){ const ld=DAYS.find(d=>d.n===+last.d); const ls=ld&&ld.sessions.find(s=>s.n===+last.s);
      if(ld&&ls&&!doneMap()[sid(ld.n,ls.n)]) next={d:ld,s:ls}; }
    if(!next) for(const d of DAYS){ for(const s of d.sessions){ if(!doneMap()[sid(d.n,s.n)]){ next={d,s}; break; } } if(next) break; }
    if(next){
      c.setAttribute('href', sessionHref(next.d.n,next.s.n));
      const t=$('#hmContinueT'), m=$('#hmContinueM'), kk=$('#hmContinueK');
      setText(t, next.s.title);
      setText(m, 'Ngày '+String(next.d.n).padStart(2,'0')+' · '+next.s.label+' · '+next.d.title);
      setText(kk, (state.last&&state.last.d*1===next.d.n&&state.last.s*1===next.s.n)?'Đang học dở':'Học tiếp');
    }
  }
}

function renderHome(){
  /* Dùng lại bản dựng chỉ khi CẢ HAI đều đúng: tiến độ không đổi và trang
     chủ vẫn còn nguyên trong DOM. So mỗi dấu hiệu thôi là đủ để trang cũ
     sống sót sau khi tuyến khác đã xoá #main. */
  if($('#main') && document.querySelector('#hmPhysBar') && homeSig===homeSignature()
     && document.querySelector('#main .hero')) return homeSync();
  homeSig=homeSignature();
  const dc=doneCount();
  /* "Học tiếp" phải trỏ về chỗ bạn vừa rời đi, không phải ca trống đầu tiên.
     Trước đây mở ca 5 cần mua, đóng tab, mở lại thì nút đưa về ca 1 — người
     dùng mất chỗ đang học, đúng lúc họ muốn tiếp tục nhất. state.last đã được
     ghi mỗi lần vào ca nhưng không ai đọc. */
  let next=null;
  const last=state.last;
  if(last&&last.d){
    const ld=DAYS.find(d=>d.n===+last.d);
    const ls=ld&&ld.sessions.find(s=>s.n===+last.s);
    if(ld&&ls&&!doneMap()[sid(ld.n,ls.n)]) next={d:ld,s:ls};
  }
  if(!next){
    for(const d of DAYS){ for(const s of d.sessions){ if(!doneMap()[sid(d.n,s.n)]){ next={d,s}; break; } } if(next) break; }
  }
  const byPhase={I:[],II:[],III:[],IV:[]};
  DAYS.forEach(d=>byPhase[d.phase].push(d));
  $('#main').innerHTML=`
    <section class="wrap hero">
      <span class="kicker">Chương trình Vật lí 9 · Ảnh 1 &amp; Ảnh 2 · và phần ngoài giới hạn</span>
      <h1>Học trực tiếp<br>từng ca — <em>13 ngày</em></h1>
      <p>52 ca, ${VID_COUNT} bài giảng phát ngay trong trang, ${QUIZ.length} câu hỏi sáu dạng (trắc nghiệm · nhiều đáp án · đúng–sai · điền số · sắp xếp bước · chọn hình) và ${QA.length} câu hỏi đáp tra được ngay trong bài.</p>
      <div class="hero-row">
        <div class="stats">
          <div class="stat"><div class="k">Đã học</div><div class="v" id="hmDone">${dc} / ${TOTAL_SESS}</div></div>
          <div class="stat"><div class="k">Bài giảng đã xem</div><div class="v" id="hmWatch">${watchedCount()} / ${VID_COUNT}</div></div>
          <div class="stat"><div class="k">Hỏi đáp</div><div class="v">${QA.length}</div></div>
          <div class="stat"><div class="k">Câu hỏi</div><div class="v">${QUIZ.length}</div></div>
        </div>
      </div>
      ${typeof etaText==='function'?`<p class="eta">${etaText()}</p>`:''}
      <p class="hero-sign">Biên soạn &amp; thiết kế: <a href="https://github.com/MoLik-Labs/STUDY-SITE" target="_blank" rel="noopener">@its.fox_</a>
        <span>·</span> <a href="#/about">về trang này</a></p>
      <a class="hero-phys" href="#/physics">
        <span class="hp-l">
          <span class="kicker" id="hmPhysK">${tl('nav_physics')} · ${dc}/${TOTAL_SESS} ca</span>
          <b>Vào mục Vật lí</b>
          <span class="hp-sub">Lộ trình 13 ngày · máy giải 16 dạng · bảng mạch · phòng thí nghiệm · 8 công cụ</span>
        </span>
        <span class="hp-r">
          <span class="hp-bar"><i id="hmPhysBar" style="width:${TOTAL_SESS?Math.round(dc/TOTAL_SESS*100):0}%"></i></span>
          <u>Mở →</u>
        </span>
      </a>
      <a class="hero-study" href="#/study">
        <span class="hs-l">
          <span class="kicker">Trung tâm tự học</span>
          <b>Học hôm nay</b>
          <span class="hs-sub">Thẻ ghi nhớ · luyện đề tự tạo · kế hoạch tới ngày thi · đồng hồ tập trung</span>
        </span>
        <span class="hs-r"><em id="hsMin">0</em><i>phút hôm nay</i><u>Mở →</u></span>
      </a>
      ${typeof examBanner==='function' && typeof examRestore==='function' ? examBanner(examRestore()) : ''}
      ${typeof syIfThenHtml==='function'?syIfThenHtml():''}
      ${typeof todayStrip==='function'?todayStrip():''}
      ${typeof routineCard==='function'?routineCard():''}
      ${next?`<a class="continue" id="hmContinue" href="${sessionHref(next.d.n,next.s.n)}">
        <div>
          <span class="kicker" id="hmContinueK">${state.last&&state.last.d*1===next.d.n&&state.last.s*1===next.s.n?'Đang học dở':'Học tiếp'}</span>
          <h3 id="hmContinueT">${next.s.title}</h3>
          <p id="hmContinueM">Ngày ${String(next.d.n).padStart(2,'0')} · ${next.s.label} · ${next.d.title}</p>
        </div>
        <span class="btn">Vào ca học →</span>
      </a>`:''}
    </section>
    <section class="wrap"><div id="toolsMount"></div></section>
    <section class="wrap school-strip">
      <a class="ss-main" href="#/subjects">
        <span class="kicker">Trường học · lớp 1 đến lớp 12</span>
        <b>Không chỉ Vật lí 9 — mọi môn, mọi lớp, trong cùng một máy</b>
        <span class="ss-sub">Toán, Văn, Anh, Hoá, Sinh, Sử – Địa, GDCD, Tin, Công nghệ… · tự soạn bài, tải tệp lên, xuất ra tệp để chia sẻ</span>
      </a>
      <div class="ss-links">
        <a href="#/subjects"><b>Chọn lớp &amp; môn</b><span>1 → 12</span></a>
        <a href="#/studio"><b>Tạo bài học</b><span>soạn · gắn tệp</span></a>
        <a href="#/files"><b>Kho tệp</b><span>ảnh · PDF · Word</span></a>
      </div>
    </section>
    ${['I','II','III','IV'].map(p=>`
      <section class="wrap">
        <div class="phase-block">
          <div class="phase-head">
            <span class="ph-n">${PHASES[p].t}</span>
            <h2>${PHASES[p].s}</h2>
          </div>
          <div class="days">
            ${byPhase[p].map(d=>{
              const k=dayDone(d);
              return `<a class="daycard${k===4?' done':''}" href="#/day/${d.n}">
                <div class="d"><span>Ngày ${String(d.n).padStart(2,'0')}</span><span>${k===4?'✓':''}</span></div>
                <div class="t">${d.title}</div>
                <div class="m"><span>${d.sessions.length} ca</span>
                  <span class="dots">${d.sessions.map(s=>`<i class="${doneMap()[sid(d.n,s.n)]?'on':''}"></i>`).join('')}</span>
                </div>
              </a>`;
            }).join('')}
          </div>
        </div>
      </section>`).join('')}
  `;
  mountHomeTools();
  try{
    const hm=$('#hsMin');
    if(hm && typeof syMinutesOn==='function' && typeof syDayKey==='function') hm.textContent=syMinutesOn(syDayKey());
  }catch(e){}
}

/* =========================================================
   RENDER — DAY
========================================================= */
function renderDay(n){
  const d=DAYS.find(x=>x.n===+n); if(!d){go('#/');return;}
  $('#main').innerHTML=`
    <section class="wrap">
      <div class="day-hero">
        <div class="crumb"><a href="#/">Lộ trình</a><span>/</span><span>${PHASES[d.phase].t}</span></div>
        <span class="kicker">Ngày ${String(d.n).padStart(2,'0')} · ${d.theme}</span>
        <h1 style="margin-top:8px">${d.title}</h1>
        <p>${d.desc||''}</p>
      </div>
      <div class="sess-list">
        ${d.sessions.map(s=>{
          const dn=doneMap()[sid(d.n,s.n)];
          return `<div class="sess${dn?' done':''}" data-go="${sessionHref(d.n,s.n)}">
            <div class="sess-n">CA ${s.n}<br>${s.time.replace('–','<br>')}</div>
            <div>
              <div class="sess-c"><span class="sess-t">${s.title}</span></div>
              <div class="sess-o">${s.obj}</div>
            </div>
            <div class="sess-r"><b>${s.v.length} bài giảng</b>${s.v.length?'Xem ngay →':'Tự làm đề'}</div>
          </div>`;
        }).join('')}
      </div>
    </section>`;
  $$('.sess').forEach(x=>x.onclick=()=>go(x.dataset.go));
}

/* =========================================================
   PLAYER
========================================================= */
function playerHTML(id,title,meta){
  return `<div class="player" data-vid="${id}">
    <img class="thumb" src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy" decoding="async" data-thumb>
    <div class="scrim"></div>
    <button class="poster" data-play="${id}" data-title="${esc(title)}">
      <span class="play" aria-hidden="true"></span>
      <span class="p-k">Bài giảng · phát tại chỗ</span>
      <span class="p-t">${esc(title)}</span>
      <span class="p-m">${meta||''}</span>
    </button>
  </div>`;
}
/* Ảnh bìa YouTube có thể 404 (video bị gỡ). `error` không bốc bọt nên phải
   bắt ở pha capture; KHÔNG gắn thuộc tính xử lý sự kiện trong HTML vì CSP cấm. */
document.addEventListener('error', e => {
  const t = e.target;
  if (t && t.tagName === 'IMG' && t.hasAttribute('data-thumb')) t.style.display = 'none';
}, true);

function mountPlayer(host,id,title,meta){
  host.innerHTML=playerHTML(id,title,meta);
  const b=$('.poster',host);
  b.onclick=()=>{
    host.innerHTML=`<div class="player"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&modestbranding=1" title="${esc(title)}" allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture;web-share" allowfullscreen></iframe></div>`;
    if(!state.watched[id]){ state.watched[id]=1; save(); }
  };
}

/* =========================================================
   RENDER — LESSON
========================================================= */
function renderLesson(dn,sn,pane){
  const d=DAYS.find(x=>x.n===+dn), s=d&&d.sessions.find(x=>x.n===+sn);
  if(!d||!s){go('#/');return;}
  state.last={d:d.n,s:s.n}; save();
  const P=pane||state.pane||'learn';
  const done=!!doneMap()[sid(d.n,s.n)];
  const qs=quizFor(d.n,s.n,d);
  const qaList=qaOfTopic(TOPIC_OF_DAY(d));
  const answerdCount=qs.filter(x=>{const a=ansOf(x.id);return a&&a.ok;}).length;

  $('#main').innerHTML=`
    <section class="wrap">
      <div class="lesson-head">
        <div class="crumb">
          <a href="#/">Lộ trình</a><span>/</span>
          <a href="#/day/${d.n}">Ngày ${String(d.n).padStart(2,'0')}</a><span>/</span>
          <span>Ca ${s.n}</span>
        </div>
        <h1>${s.title}</h1>
        <div class="lesson-meta">
          <span>${s.label} · ${s.time} · ${d.title} · ${s.v.length} bài giảng</span>
          ${done?'<span class="tag" style="border-color:#a9c1ad;color:var(--green)">đã học</span>':''}
          <a class="tag tag-share" href="#/share/lesson/${d.n}/${s.n}">${tl('lesson_share')}</a>
        </div>
        <div class="seg" role="tablist">
          <button role="tab" data-pane="learn" aria-selected="${P==='learn'}">Bài giảng</button>
          <button role="tab" data-pane="quiz" aria-selected="${P==='quiz'}">Trắc nghiệm<span class="cnt">${qs.length}</span></button>
          <button role="tab" data-pane="qa" aria-selected="${P==='qa'}">Hỏi đáp<span class="cnt">${qaList.length}</span></button>
        </div>
      </div>
      <div class="pane" id="pane"></div>
      <div class="lesson-nav" id="lnav"></div>
    </section>`;

  // ca trước / ca sau trong toàn lộ trình
  const flat=[];
  DAYS.forEach(dd=>dd.sessions.forEach(ss=>flat.push({d:dd.n,s:ss.n,done:!!doneMap()[sid(dd.n,ss.n)],title:ss.title})));
  const idx=flat.findIndex(x=>x.d===d.n&&x.s===s.n);
  const prev=flat[idx-1], next=flat[idx+1];
  $('#lnav').innerHTML=`
    ${prev?`<a class="lnav-btn" href="#/lesson/${prev.d}/${prev.s}"><span class="kicker">← Ca trước</span><span>${prev.title}</span></a>`:'<span></span>'}
    ${next?`<a class="lnav-btn r" href="#/lesson/${next.d}/${next.s}"><span class="kicker">Ca tiếp →</span><span>${next.title}</span></a>`:''}`;

  $$('.seg button').forEach(b=>b.onclick=()=>{state.pane=b.dataset.pane;save();renderLesson(d.n,s.n,b.dataset.pane);});
  const host=$('#pane');
  if(P==='quiz') renderQuizPane(host,d,s,qs);
  else if(P==='qa') renderQAPane(host,d,s,qaList);
  else renderLearnPane(host,d,s);
}

function renderLearnPane(host,d,s){
  const ids=s.v;
  const first=ids[0];
  host.innerHTML=`
    <div class="room">
      <div>
        <div id="room-player">${first?playerHTML(first,LIB[first].t,`${LIB[first].d} · ${whoName(LIB[first].who)}`):`
          <div class="player" style="display:grid;place-items:center;background:var(--card);border-color:var(--rule)">
            <div style="text-align:center;color:var(--ink-2);padding:24px">
              <div class="kicker" style="margin-bottom:8px">Không có bài giảng</div>
              <p style="font-size:13.5px;max-width:34ch">Ca này để tự làm đề. Bấm giờ 150 phút, sau đó chữa bằng đề trong tab <a href="#/papers" style="color:var(--accent)">Đề thi</a>.</p>
            </div>
          </div>`}</div>
        ${first?`<div class="player-note">
          <span>Nếu khung phát không hiện (chế độ xem trước chặn mạng), mở trực tiếp:</span>
          <a href="https://www.youtube.com/watch?v=${first}" target="_blank" rel="noopener">YouTube ↗</a>
        </div>`:''}
        ${ids.length>1?`<div class="vidlist">
          ${ids.map((id,i)=>{
            const v=LIB[id]||{t:id,d:'—',who:'K'};
            const seen=state.watched[id];
            return `<button class="vidrow" data-vid="${id}">
              <span class="i">${String(i+1).padStart(2,'0')}</span>
              <span class="t">${v.pick?'<em>chọn</em>':''}${v.t}${seen?' · <span style="color:var(--green)">đã xem</span>':''}</span>
              <span class="d">${v.d||'—'}</span>
            </button>`;
          }).join('')}
        </div>`:''}
      </div>
      <aside class="side">
        <div class="side-box">
          <span class="kicker">Mục tiêu ca học</span>
          <p>${s.obj}</p>
        </div>
        <div class="side-box">
          <span class="kicker">Công thức cần nhớ</span>
          <div class="formula">${s.f}</div>
        </div>
        <div class="side-actions">
          <button class="done-btn" aria-pressed="${!!doneMap()[sid(d.n,s.n)]}" id="doneBtn">${doneMap()[sid(d.n,s.n)]?'Đã học xong':'Đánh dấu đã học'}</button>
          <button class="btn ghost sm" data-pane="quiz" style="justify-content:center">Làm trắc nghiệm →</button>
          <button class="btn ghost sm" data-pane="qa" style="justify-content:center">Hỏi đáp ca này →</button>
        </div>
      </aside>
    </div>
    <div id="noteMount">${noteHTML(d,s)}</div>
    <div id="simMount"></div>`;

  const room=$('#room-player');
  if(ids[0]) mountPlayer(room,ids[0],LIB[ids[0]].t,`${LIB[ids[0]].d} · ${whoName(LIB[ids[0]].who)}`);
  $$('.vidrow').forEach(r=>r.onclick=()=>{
    const id=r.dataset.vid;
    mountPlayer(room,id,LIB[id].t,`${LIB[id].d} · ${whoName(LIB[id].who)}`);
    $$('.vidrow').forEach(x=>x.classList.toggle('on',x.dataset.vid===id));
    window.scrollTo({top:0,behavior:'smooth'});
  });
  $('#doneBtn').onclick=()=>{
    const k=sid(d.n,s.n);
    if(state.done[k]){ delete state.done[k]; delete state.doneAt[k]; } else { state.done[k]=1; state.doneAt[k]=Date.now(); }
    save(); renderLesson(d.n,s.n,'learn'); renderRail(); renderTop();
    toast(state.done[k]?'Đã đánh dấu xong ca này':'Bỏ đánh dấu');
  };
  $$('[data-pane]').forEach(b=>b.onclick=()=>{state.pane=b.dataset.pane;save();renderLesson(d.n,s.n,b.dataset.pane);});

  mountNote(d,s);
  const tp=TOPIC_OF_DAY(d);
  if(tp===4||tp===8) mountLensSim($('#simMount'));
}

/* ---------- mô phỏng thấu kính ---------- */
function mountLensSim(host){
  if(!host) return;
  host.innerHTML=`
    <section class="sim">
      <div class="sim-h">
        <span class="kicker">Mô phỏng tương tác</span>
        <h3>Dựng ảnh qua thấu kính hội tụ</h3>
        <p>Kéo hai thanh trượt để đổi tiêu cự và vị trí vật. Ảnh, chiều và độ lớn cập nhật ngay.</p>
      </div>
      <div class="sim-grid">
        <div class="sim-canvas"><svg id="lensSvg" viewBox="0 0 640 250" role="img" aria-label="Sơ đồ dựng ảnh qua thấu kính hội tụ"></svg></div>
        <div class="sim-ctrl">
          <label class="sim-row"><span>Tiêu cự f</span><b id="fVal">10 cm</b>
            <input type="range" id="fRange" min="5" max="25" step="1" value="10"></label>
          <label class="sim-row"><span>Khoảng cách d</span><b id="dVal">30 cm</b>
            <input type="range" id="dRange" min="4" max="70" step="1" value="30"></label>
          <div class="sim-out" id="lensOut"></div>
          <div class="sim-legend">
            <span><i style="background:var(--accent)"></i>vật</span>
            <span><i style="background:var(--ink)"></i>ảnh thật</span>
            <span><i style="background:var(--ink-3)"></i>ảnh ảo (nét đứt)</span>
          </div>
        </div>
      </div>
    </section>`;
  const draw=()=>{
    const f=+$('#fRange').value, d=+$('#dRange').value;
    $('#fVal').textContent=f+' cm'; $('#dVal').textContent=d+' cm';
    const S=3.1, AX=132, LX=320, H=44;
    const xO=LX-d*S;
    const atFocus=Math.abs(d-f)<0.4;
    const dp=atFocus?null:d*f/(d-f);
    const real=dp!==null&&dp>0;
    const xi=dp===null?null:LX+dp*S;
    // ảnh thật thì ngược chiều (nằm dưới trục), ảnh ảo thì cùng chiều (nằm trên)
    const hiRaw=dp===null?0:-(H*dp/d);
    const hi=Math.max(-104,Math.min(104,hiRaw));
    const inFrame=xi!==null&&xi>8&&xi<632;
    const cx=xi===null?null:Math.max(16,Math.min(624,xi));
    const yTip=dp===null?null:AX-hi;
    const F1=LX-f*S, F2=LX+f*S;

    let rays='';
    // tia tới song song trục chính
    rays+=`<path d="M${xO} ${AX-H} H${LX}" class="ray"/>`;
    // tia tới qua quang tâm
    rays+=`<path d="M${xO} ${AX-H} L${LX} ${AX}" class="ray"/>`;

    if(dp!==null){
      if(real){
        rays+=`<path d="M${LX} ${AX-H} L${cx} ${yTip}" class="ray"/>`;
        rays+=`<path d="M${LX} ${AX} L${cx} ${yTip}" class="ray"/>`;
        // kéo dài qua ảnh một đoạn ngắn
        const dx=cx-LX, dy=yTip-(AX-H);
        rays+=`<path d="M${cx} ${yTip} L${Math.min(628,cx+26)} ${yTip+dy*26/Math.max(dx,1)}" class="ray" opacity=".45"/>`;
      }else{
        const m1=H/(f*S);
        rays+=`<path d="M${LX} ${AX-H} L${628} ${(AX-H)+m1*(628-LX)}" class="ray"/>`;
        const m2=H/(d*S);
        rays+=`<path d="M${LX} ${AX} L${628} ${AX+m2*(628-LX)}" class="ray"/>`;
        rays+=`<path d="M${LX} ${AX-H} L${cx} ${yTip}" class="ray dash"/>`;
        rays+=`<path d="M${LX} ${AX} L${cx} ${yTip}" class="ray dash"/>`;
      }
    }else{
      // vật tại tiêu điểm: tia ló song song
      rays+=`<path d="M${LX} ${AX-H} L${628} ${AX-H}" class="ray"/>`;
      rays+=`<path d="M${LX} ${AX} L${628} ${AX-(AX-H)/Math.max(1,(LX-xO))*(628-LX)}" class="ray" opacity=".5"/>`;
    }

    $('#lensSvg').innerHTML=`
      <defs>
        <marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="#8b2e22"/>
        </marker>
        <marker id="ab" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="#17150f"/>
        </marker>
      </defs>
      <line x1="12" y1="${AX}" x2="628" y2="${AX}" class="axis"/>
      <line x1="${LX}" y1="18" x2="${LX}" y2="246" class="lens"/>
      <path d="M${LX-7} 30 L${LX} 18 L${LX+7} 30" class="lenscap"/>
      <path d="M${LX-7} 234 L${LX} 246 L${LX+7} 234" class="lenscap"/>
      <circle cx="${F1}" cy="${AX}" r="2.6" class="fdot"/><circle cx="${F2}" cy="${AX}" r="2.6" class="fdot"/>
      <text x="${F1-4}" y="${AX+18}" class="flab">F</text>
      <text x="${F2-4}" y="${AX+18}" class="flab">F′</text>
      <text x="${LX+8}" y="${AX-9}" class="flab">O</text>
      <line x1="${xO}" y1="${AX}" x2="${xO}" y2="${AX-H}" class="obj" marker-end="url(#ar)"/>
      <text x="${xO-4}" y="${AX-H-8}" class="oblab">AB</text>
      ${rays}
      ${dp!==null&&inFrame?`<line x1="${cx}" y1="${AX}" x2="${cx}" y2="${yTip}" class="${real?'img':'img virt'}" marker-end="url(#ab)"/>
      <text x="${cx-8}" y="${yTip+(yTip<AX?-8:16)}" class="oblab">A′B′</text>`:''}
      <text x="16" y="242" class="small">d = ${d} cm · f = ${f} cm</text>
      <text x="466" y="242" class="small">${dp===null?'d = f → chùm ló song song':`d′ = ${dp.toFixed(1)} cm`}</text>`;

    const out=$('#lensOut');
    if(dp===null){ out.innerHTML='<b>Vật đặt đúng tiêu điểm.</b> Các tia ló song song với nhau, không tạo ảnh rõ trên màn.'; return; }
    const k=Math.abs(dp/d);
    const kind=real?'Ảnh thật, ngược chiều':'Ảnh ảo, cùng chiều';
    const size=k>1.02?'lớn hơn vật':(k<0.98?'nhỏ hơn vật':'bằng vật');
    const zone=real&&d>2*f?'Vật ngoài 2F ⇒ ảnh trong khoảng F′–2F′.':(real&&d<2*f?'Vật trong khoảng F–2F ⇒ ảnh ngoài 2F′.':'');
    out.innerHTML=`<b>${kind}, ${size}.</b> d′ = ${dp.toFixed(1)} cm · |k| = ${k.toFixed(2)}.
      <span style="display:block;color:var(--ink-3);margin-top:4px">${real?'Hứng được trên màn, khác phía vật.':'Không hứng được trên màn, cùng phía với vật.'} ${zone}</span>`;
  };
  $('#fRange').oninput=draw; $('#dRange').oninput=draw; draw();
}

/* ---------- question engine ---------- */
const QS=QUIZ.map((q,i)=>Object.assign({id:i},q));
const qType=q=>q.type||'mcq';

/* ---------- chấm câu điền số: dung sai tương đối + kiểm tra đơn vị ---------- */
const UNIT_ALIAS={'ω':'Ω','ohm':'Ω','ôôm':'Ω','vôn':'V','ampe':'A','watt':'W','jun':'J','niuton':'N',
  'gam':'g','kilogam':'kg','giây':'s','phút':'min','giờ':'h','độ':'°C','do':'°C','c':'°C','oc':'°C'};
const unitNorm=u=>{
  let x=norm(u).replace(/\s+/g,'');
  x=x.replace(/m3/g,'m³').replace(/cm3/g,'cm³').replace(/dm3/g,'dm³').replace(/mm2/g,'mm²').replace(/cm2/g,'cm²');
  return UNIT_ALIAS[x]||x;
};
const unitOf=q=>unitNorm(q.unit||'');
function parseNum(str){
  const raw=String(str||'').replace(',','.').replace(/−/g,'-').trim();
  const m=raw.match(/^([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s*([^\d.\s].*)?$/);
  if(!m) return {v:NaN,unit:''};
  return {v:parseFloat(m[1]),unit:m[2]||''};
}
const numTol=q=>Math.max(q.tol||0,Math.abs(q.a)*0.005);
const numOK=(q,p)=>{
  if(typeof p!=='number'||!isFinite(p)) return false;
  const d=Math.abs(p-q.a);
  if(d<=numTol(q)) return true;
  /* chấp nhận làm tròn khác số chữ số có nghĩa: so ở mức 3 chữ số */
  const sig=v=>{const s=Math.abs(v).toPrecision(3);return parseFloat(s);};
  return sig(p)===sig(q.a)&&Math.abs(q.a)>0;
};
const MULTI={};

function isCorrect(q,p){
  const t=qType(q);
  if(t==='multi') return Array.isArray(p)&&p.length===q.a.length&&q.a.every(x=>p.includes(x));
  if(t==='tf') return p===q.a;
  if(t==='num') return numOK(q,p);
  if(t==='order') return Array.isArray(p)&&p.length===q.s.length&&p.every((v,i)=>v===i);
  return p===q.a;
}
function recordAns(id,ok,p){
  if(typeof srsRecord==='function') return srsRecord(id,ok,p);
  state.ans[id]={ok:ok,p:p,at:Date.now()};
  activity(1); save();
}
function quizFor(dn,sn,d){
  const t=TOPIC_OF_DAY(d);
  const bank=QS.filter(q=>q.t===t);
  if(!bank.length) return [];
  const start=(dn*3+sn)%bank.length;
  const out=[];
  for(let i=0;i<Math.min(3,bank.length);i++) out.push(bank[(start+i)%bank.length]);
  return out;
}
const TYPE_LABEL={mcq:'Trắc nghiệm',multi:'Nhiều đáp án',tf:'Đúng / Sai',num:'Điền số',order:'Sắp xếp bước',pick:'Chọn hình'};
const ORD={},PICK={},ordSeen={};

function renderQuestion(host,q,opt){
  opt=opt||{};
  const t=qType(q);
  const exam=!!opt.exam;
  const revealed=!exam&&!!opt.revealed;
  const picked=exam?(opt.picks?opt.picks[q.id]:opt.picked):opt.picked;
  const ok=revealed?isCorrect(q,picked):null;
  let body='';

  if(t==='mcq'||t==='multi'){
    const sel=t==='multi'?(Array.isArray(picked)?picked:(MULTI[q.id]||[])):picked;
    body='<div class="opts">'+q.o.map((o,i)=>{
      const on=t==='multi'?sel.includes(i):sel===i;
      let cls='opt'+(on?' pick':'');
      if(revealed){
        const isAns=t==='multi'?q.a.includes(i):i===q.a;
        if(isAns) cls+=' right';
        if(on&&!isAns) cls+=' wrong';
      }
      return `<button class="${cls}" data-o="${i}" ${revealed?'disabled':''}>
        <span class="oi">${t==='multi'?'<span class="mbox'+(on?' on':'')+'"></span>':'ABCD'[i]}</span>
        <span class="ot">${o}</span></button>`;
    }).join('')+'</div>';
    if(t==='multi'&&!revealed&&!exam){
      body+=`<div class="qfoot"><span class="qscore">Chọn tất cả đáp án đúng rồi bấm kiểm tra</span><button class="btn sm" data-check="1">Kiểm tra</button></div>`;
    }
  }else if(t==='tf'){
    const cls=(v)=>{let c='opt tfb';if(revealed){ if(q.a===v)c+=' right'; else if(picked===v)c+=' wrong'; }else if(picked===v)c+=' pick';return c;};
    body=`<div class="tfrow">
      <button class="${cls(true)}" data-tf="1" ${revealed?'disabled':''}>Đúng</button>
      <button class="${cls(false)}" data-tf="0" ${revealed?'disabled':''}>Sai</button>
    </div>`;
  }else if(t==='order'){
    if(!ORD[q.id]) ORD[q.id]=shuffleIdx(q.s.map((_,i)=>i));
    const cur=picked&&Array.isArray(picked)?picked.slice():ORD[q.id].slice();
    body=`<div class="ordlist">`+cur.map((oi,pos)=>{
      let cls='ord-row';
      if(revealed) cls+=oi===pos?' right':' wrong';
      return `<div class="${cls}" draggable="${revealed?'false':'true'}" data-pos="${pos}">
        <span class="ord-n">${pos+1}</span><span class="ord-t">${q.s[oi]}</span>
        ${revealed?'':`<span class="ord-mv"><button data-up="${pos}" aria-label="Lên">↑</button><button data-dn="${pos}" aria-label="Xuống">↓</button></span>`}
      </div>`;
    }).join('')+`</div>`;
    if(!revealed) body+=`<div class="qfoot"><span class="qscore">Kéo thả hoặc dùng mũi tên để xếp đúng thứ tự</span><button class="btn sm" data-check="1">Kiểm tra</button></div>`;
  }else if(t==='pick'){
    if(PICK[q.id]===undefined&&!picked) PICK[q.id]=null;
    const sel=(picked!==undefined&&picked!==null)?picked:PICK[q.id];
    body=`<div class="pickgrid">`+q.tiles.map((svg,i)=>{
      let cls='picktile'+(sel===i?' on':'');
      if(revealed) cls+=i===q.a?' right':(sel===i?' wrong':'');
      return `<button class="${cls}" data-i="${i}" draggable="${revealed?'false':'true'}" aria-pressed="${sel===i}">${svg}<span class="picklbl">${'ABCD'[i]}</span></button>`;
    }).join('')+`</div>`;
    if(!revealed) body+=`<div class="qfoot"><span class="qscore">Chọn hoặc kéo hình đúng vào khung bên dưới</span><button class="btn sm" data-check="1">Kiểm tra</button></div><div class="pickslot" id="pickSlot">Kéo hình đúng vào đây</div>`;
  }else{
    body=`<div class="numrow">
      <span class="numbox"><input class="numin" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="Nhập số" title="Gõ số, hoặc số kèm đơn vị (ví dụ 12${q.unit?' '+q.unit:''})" value="${picked===undefined||picked===null?'':picked}" ${revealed?'disabled':''}><span class="unit">${q.unit||''}</span></span>
      ${revealed?'':'<button class="btn sm" data-check="1">Kiểm tra</button>'}
    </div><div class="uunit"></div>`;
  }

  let fb='';
  if(revealed){
    const right=t==='multi'?q.a.map(i=>'ABCD'[i]).join(', '):(t==='num'?q.a+(q.unit?' '+q.unit:'')+(numTol(q)>0?` <span class="tol">(nhận sai số ±${Math.round(numTol(q)*1000)/1000}${q.unit?' '+q.unit:''})</span>`:''):(t==='tf'?(q.a?'Đúng':'Sai'):(t==='pick'?'Hình '+'ABCD'[q.a]:(t==='order'?'Thứ tự đúng là các bước 1 → '+q.s.length:'ABCD'[q.a]))));
    fb=`<div class="exp${ok?'':' bad'}"><b>${ok?'Đúng.':'Chưa đúng — đáp án '+right+'.'}</b> ${q.e||''}</div>`;
  }

  host.innerHTML=`<div class="qcard">
    <div class="qtop"><span class="qtype">${TYPE_LABEL[t]}</span><span class="qtopic">${topicName(q.t)}</span></div>
    <div class="qst">${q.q}</div>
    ${body}${fb}
  </div>`;

  const finish=(p)=>{
    if(exam){ opt.picks[q.id]=p; if(opt.onPick) opt.onPick(q.id,p); renderQuestion(host,q,opt); return; }
    const good=isCorrect(q,p);
    recordAns(q.id,good,p);
    opt.picked=p; opt.revealed=true;
    renderQuestion(host,q,opt);
    if(opt.onAnswer) opt.onAnswer(good);
  };

  if(t==='multi'&&!revealed&&!exam){
    $$('.opt',host).forEach(b=>b.onclick=()=>{
      const i=+b.dataset.o; const cur=MULTI[q.id]||[];
      MULTI[q.id]=cur.includes(i)?cur.filter(x=>x!==i):cur.concat(i);
      renderQuestion(host,q,opt);
    });
    const c=$('[data-check]',host); if(c) c.onclick=()=>finish(MULTI[q.id]||[]);
  }else if(t==='multi'&&exam){
    $$('.opt',host).forEach(b=>b.onclick=()=>{
      const i=+b.dataset.o; const cur=(opt.picks[q.id]||[]);
      finish(cur.includes(i)?cur.filter(x=>x!==i):cur.concat(i));
    });
  }else if(t==='mcq'){
    $$('.opt',host).forEach(b=>b.onclick=()=>finish(+b.dataset.o));
  }else if(t==='tf'){
    $$('[data-tf]',host).forEach(b=>b.onclick=()=>finish(b.dataset.tf==='1'));
  }else if(t==='order'){
    const cur=(picked&&Array.isArray(picked)?picked.slice():ORD[q.id].slice());
    const move=(from,to)=>{
      if(to<0||to>=cur.length) return;
      const a=cur.slice(); const [x]=a.splice(from,1); a.splice(to,0,x);
      ORD[q.id]=a; renderQuestion(host,q,Object.assign({},opt,{picked:undefined,revealed:false}));
    };
    $$('.ord-row',host).forEach(r=>{
      r.ondragstart=e=>{ e.dataTransfer.setData('text/plain',r.dataset.pos); r.classList.add('drag'); };
      r.ondragend=()=>r.classList.remove('drag');
      r.ondragover=e=>e.preventDefault();
      r.ondrop=e=>{ e.preventDefault(); const from=+e.dataTransfer.getData('text/plain'); move(from,+r.dataset.pos); };
    });
    $$('.ord-mv button',host).forEach(b=>b.onclick=()=>{
      const p=+ (b.dataset.up!==undefined?b.dataset.up:b.dataset.dn);
      move(p, b.dataset.up!==undefined?p-1:p+1);
    });
    const c=$('[data-check]',host); if(c) c.onclick=()=>finish(cur);
  }else if(t==='pick'){
    const choose=i=>{ PICK[q.id]=i; renderQuestion(host,q,Object.assign({},opt,{picked:undefined,revealed:false})); };
    $$('.picktile',host).forEach(b=>{
      b.onclick=()=>{ if(exam){ finish(+b.dataset.i); } else choose(+b.dataset.i); };
      b.ondragstart=e=>{ e.dataTransfer.setData('text/plain','pick:'+b.dataset.i); };
    });
    const ps=$('#pickSlot',host);
    if(ps){
      ps.ondragover=e=>{ e.preventDefault(); ps.classList.add('hot'); };
      ps.ondragleave=()=>ps.classList.remove('hot');
      ps.ondrop=e=>{
        e.preventDefault(); ps.classList.remove('hot');
        const raw=e.dataTransfer.getData('text/plain')||'';
        const i=+raw.replace('pick:','');
        if(!isNaN(i)){ PICK[q.id]=i; const c2=$('[data-check]',host); c2&&c2.click(); }
      };
    }
    const c=$('[data-check]',host); if(c) c.onclick=()=>{ if(PICK[q.id]===null||PICK[q.id]===undefined) return; finish(PICK[q.id]); };
  }else if(t==='num'){
    const inp=$('.numin',host);
    const read=()=>{
      const {v,unit}=parseNum(inp.value);
      if(!isFinite(v)) return {v:NaN,unit};
      if(unit&&q.unit&&unitNorm(unit)!==unitOf(q)) return {v,unit,mismatch:true};
      if(unit&&!q.unit) return {v,unit};
      return {v,unit};
    };
    const warn=(msg)=>{
      inp.classList.add('shake'); setTimeout(()=>inp.classList.remove('shake'),400);
      const w=$('.uunit',host); if(w){ w.textContent=msg; w.style.display='block'; }
      toast(msg); inp.focus();
    };
    if(inp){
      inp.onchange=()=>{
        if(!exam) return;
        const r=read();
        if(r.mismatch){ warn('Sai đơn vị — đáp án cần '+q.unit); return; }
        finish(isFinite(r.v)?r.v:null);
      };
      inp.onkeydown=e=>{ if(e.key==='Enter'){e.preventDefault();const b=$('[data-check]',host);b&&b.click();} };
      inp.oninput=()=>{ const w=$('.uunit',host); if(w) w.style.display='none'; };
    }
    const c=$('[data-check]',host);
    if(c) c.onclick=()=>{
      const r=read();
      if(!isFinite(r.v)){ warn('Chưa có số. Gõ ví dụ: 12 hoặc 12 '+(q.unit||'')); return; }
      if(r.mismatch){ warn('Số đúng hướng rồi, nhưng đơn vị phải là '+q.unit+'.'); return; }
      finish(r.v);
    };
  }
}

const topicName=id=>{const t=TOPICS.find(x=>x.id===id);return t?'Chủ đề '+t.id:'Tổng hợp';};
function shuffleIdx(a){ a=a.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; }

function renderQuizPane(host,d,s,qs){
  if(!qs.length){host.innerHTML='<p style="color:var(--ink-3)">Chưa có câu hỏi cho chủ đề này.</p>';return;}
  let idx=0;
  const draw=()=>{
    const q=qs[idx];
    const a=ansOf(q.id);
    host.innerHTML=`
      <div class="quiz">
        <div class="qmeta">
          <span class="kicker">Câu ${idx+1} / ${qs.length}</span>
          <span class="qdots">${qs.map((x,i)=>{
            const p=ansOf(x.id);
            const c=i===idx?'cur':(p?(p.ok?'ok':'no'):'');
            return `<i class="${c}"></i>`;
          }).join('')}</span>
        </div>
        <div id="qslot"></div>
        <div class="qfoot">
          <span class="qscore">${qs.filter(x=>!!ansOf(x.id)).length} / ${qs.length} câu đã trả lời · đúng ${qs.filter(x=>{const a=ansOf(x.id);return a&&a.ok;}).length}</span>
          <span style="display:flex;gap:8px">
            ${idx>0?'<button class="btn ghost sm" id="prevQ">← Câu trước</button>':''}
            ${idx<qs.length-1?'<button class="btn ghost sm" id="nextQ">Câu tiếp →</button>':''}
            <button class="btn sm" id="againQ">Làm lại</button>
          </span>
        </div>
      </div>`;
    renderQuestion($('#qslot'),q,{picked:a?a.p:undefined,revealed:!!a,onAnswer:()=>{draw();}});
    const n=$('#nextQ'),p=$('#prevQ'),ag=$('#againQ');
    if(n) n.onclick=()=>{idx=Math.min(qs.length-1,idx+1);draw();};
    if(p) p.onclick=()=>{idx=Math.max(0,idx-1);draw();};
    if(ag) ag.onclick=()=>{qs.forEach(x=>delete state.ans[x.id]);save();idx=0;draw();};
  };
  draw();
}

/* ---------- Q&A pane ---------- */
function renderQAPane(host,d,s,list){
  const topic=TOPIC_OF_DAY(d);
  host.innerHTML=`
    <div class="qa">
      <form class="qa-search" id="qaForm">
        <input id="qaInput" placeholder="Hỏi: công thức tính công suất? mạch cầu cân bằng là gì?" autocomplete="off">
        <button type="submit">Tra</button>
      </form>
      <div class="qa-hint">Gõ không dấu cũng được. Ngân hàng có ${QA.length} câu — trả lời ngay, kèm công thức và bài giảng liên quan.</div>
      <div class="qa-chips">
        ${list.slice(0,4).map(x=>`<button class="qa-chip" data-q="${esc(x.q)}">${x.q}</button>`).join('')}
      </div>
      <div class="qa-out" id="qaOut">
        ${list.slice(0,3).map(x=>qaItemHTML(x,topic)).join('')}
      </div>
      <div class="qa-mine">
        <h4>Câu hỏi của tôi (${state.mine.length})</h4>
        ${state.mine.length?state.mine.map((m,i)=>`<div class="mine-row"><span>${esc(m.q)}</span><button data-del="${i}">xoá</button></div>`).join(''):
          `<p style="font-size:12.5px;color:var(--ink-3);padding:8px 0">Chưa có. Khi tra không ra, bấm “Lưu câu hỏi” để giữ lại và hỏi thầy sau.</p>`}
      </div>
    </div>`;

  const run=q=>{
    const res=askQA(q,topic);
    const out=$('#qaOut');
    if(res.length){
      out.innerHTML=res.map(x=>qaItemHTML(x,topic)).join('');
    }else{
      const rel=Object.entries(LIB).filter(([id,v])=>v.topic===topic&&v.pick).slice(0,2);
      out.innerHTML=`<div class="qa-empty">
        <h4>Chưa có câu trả lời sẵn cho câu này</h4>
        <p>Thử diễn đạt bằng từ khoá khác, hoặc lưu lại để hỏi thầy. Trong lúc đó xem bài giảng trọng tâm của chủ đề:</p>
        <div class="qa-src" style="padding-left:0;margin-top:10px">
          ${rel.map(([id,v])=>`<a href="#/vid/${id}">▶ ${esc(v.t)}</a>`).join('')}
          <a href="#" id="saveQ">＋ Lưu câu hỏi</a>
        </div></div>`;
      const sv=$('#saveQ'); if(sv) sv.onclick=e=>{e.preventDefault();state.mine.push({q:q,at:Date.now(),d:d.n,s:s.n});save();renderQAPane(host,d,s,list);toast('Đã lưu câu hỏi');};
    }
  };
  $('#qaForm').onsubmit=e=>{e.preventDefault();run($('#qaInput').value);};
  $$('.qa-chip').forEach(c=>c.onclick=()=>{$('#qaInput').value=c.dataset.q;run(c.dataset.q);});
  $$('[data-del]').forEach(b=>b.onclick=()=>{state.mine.splice(+b.dataset.del,1);save();renderQAPane(host,d,s,list);});
}

function qaItemHTML(x,topic){
  const rel=Object.entries(LIB).filter(([id,v])=>v.topic===x.t&&v.pick).slice(0,2);
  return `<div class="qa-item">
    <div class="qq"><span class="qmark">?</span><span>${x.q}</span></div>
    <div class="qa-a">${x.a}</div>
    ${rel.length?`<div class="qa-src">${rel.map(([id,v])=>`<a href="#/vid/${id}">▶ ${esc(v.t)}</a>`).join('')}</div>`:''}
  </div>`;
}

const TOPIC_OF_DAY=d=>{
  const m=String(d.theme).match(/Chủ đề\s+(\d+)/);
  return m?+m[1]:12;
};

/* =========================================================
   RENDER — QA PAGE
========================================================= */
function renderQA(q0){
  const q=q0||'';
  const res=q?askQA(q,null):[];
  $('#main').innerHTML=`
    <section class="wrap">
      <div class="page-head">
        <span class="kicker">Hỏi đáp · ${QA.length} câu thường gặp</span>
        <h1 style="margin-top:8px">Hỏi gì cũng tra được tại đây</h1>
        <p>Câu hỏi được trả lời bằng công thức và lí giải, kèm bài giảng trọng tâm của đúng chủ đề. Gõ không dấu vẫn tra được.</p>
      </div>
      <div class="pane">
        <div class="qa">
          <form class="qa-search" id="qaPageForm">
            <input id="qaPageInput" value="${esc(q)}" placeholder="Ví dụ: vì sao ảnh gương phẳng không hứng được?" autocomplete="off">
            <button type="submit">Tra</button>
          </form>
          <div class="qa-chips">
            <button class="qa-chip" id="qaAll">Tất cả</button>
            ${TOPICS.map(t=>`<button class="qa-chip" data-q="${esc(qaOfTopic(t.id)[0]?qaOfTopic(t.id)[0].q:'')}">${t.name.replace(/<[^>]+>/g,'')}</button>`).join('')}
          </div>
          <div class="qa-out" id="qaPageOut">
            ${q?(res.length?res.map(x=>qaItemHTML(x,null)).join(''):'<div class="qa-empty"><h4>Không tìm thấy</h4><p>Thử từ khoá ngắn hơn, ví dụ “công suất”, “mạch cầu”, “mắt cận”.</p></div>')
              :TOPICS.map(t=>{
                const list=qaOfTopic(t.id); if(!list.length) return '';
                const K=3;
                return `<div class="qa-group" data-topic="${t.id}" style="margin-top:26px" data-total="${list.length}" data-shown="${Math.min(K,list.length)}">
                  <div class="lib-head"><span class="n">${t.n}</span><h3>${t.name}</h3>
                    <span class="c">${list.length} câu</span></div>
                  <div class="qa-glist">${list.slice(0,K).map(x=>qaItemHTML(x,t.id)).join('')}</div>
                  ${list.length>K?`<button class="qa-more" data-more="${t.id}">Xem thêm ${list.length-K} câu về chủ đề ${t.id} ↓</button>`:''}
                </div>`;
              }).join('')}
          </div>
        </div>
      </div>
    </section>`;
  $('#qaPageForm').onsubmit=e=>{e.preventDefault();go('#/qa?q='+encodeURIComponent($('#qaPageInput').value));};
  $$('.qa-chip[data-q]').forEach(c=>c.onclick=()=>{if(c.dataset.q)go('#/qa?q='+encodeURIComponent(c.dataset.q));});
  if($('#qaAll')) $('#qaAll').onclick=()=>go('#/qa');
  $$('[data-more]').forEach(b=>b.onclick=()=>{
    const g=b.closest('.qa-group'); const tid=+b.dataset.more;
    const list=qaOfTopic(tid); const shown=+g.dataset.shown;
    const next=Math.min(list.length,shown+6);
    g.querySelector('.qa-glist').insertAdjacentHTML('beforeend',list.slice(shown,next).map(x=>qaItemHTML(x,tid)).join(''));
    g.dataset.shown=next;
    if(next>=list.length) b.remove();
    else b.textContent=`Xem thêm ${list.length-next} câu về chủ đề ${tid} ↓`;
  });
  if(q) window.scrollTo({top:0});
}

/* =========================================================
   RENDER — LIBRARY
========================================================= */
let libFilter={scope:'all',teacher:'all',q:''};
function renderLibrary(){
  /* The search box wrote to this variable, so it has to be mutable. It was
     `const`, and every keystroke threw "Assignment to constant variable" — the
     library search was dead, with no visible error beyond the box not
     filtering. Keep it in libFilter so the text survives a re-render. */
  let q=libFilter.q;
  const counts={};
  Object.values(LIB).forEach(v=>counts[v.topic]=(counts[v.topic]||0)+1);
  $('#main').innerHTML=`
    <section class="wrap wide">
      <div class="page-head">
        <span class="kicker">Thư viện · ${VID_COUNT} bài giảng đã kiểm chứng</span>
        <h1 style="margin-top:8px">Toàn bộ bài giảng</h1>
        <p>Bấm vào một dòng để phát ngay trong trang. Bài đánh dấu <b>chọn</b> là bài nên xem trước.</p>
      </div>
      <div class="filters">
        <button class="chip" data-scope="all" aria-pressed="${libFilter.scope==='all'}">Tất cả</button>
        <button class="chip" data-scope="pick" aria-pressed="${libFilter.scope==='pick'}">Bài chọn</button>
        <button class="chip" data-scope="vna" aria-pressed="${libFilter.scope==='vna'}">Thầy VNA</button>
        <button class="chip" data-scope="seen" aria-pressed="${libFilter.scope==='seen'}">Đã xem</button>
        <span class="sep"></span>
        <input id="libq" value="${esc(q)}" placeholder="Tìm bài giảng…" style="border:1px solid var(--rule);background:var(--card);padding:6px 10px;font:inherit;font-size:12.5px;min-width:200px" autocomplete="off">
        <span class="count" id="libcount"></span>
      </div>
      <div id="libgroups"></div>
    </section>`;
  const draw=()=>{
    const normq=norm(q); const out=$('#libgroups'); let total=0; out.innerHTML='';
    TOPICS.forEach(tp=>{
      const rows=Object.entries(LIB).filter(([id,v])=>{
        if(v.topic!==tp.id) return false;
        if(libFilter.scope==='pick'&&!v.pick) return false;
        if(libFilter.scope==='vna'&&v.who!=='VNA') return false;
        if(libFilter.scope==='seen'&&!state.watched[id]) return false;
        if(normq && !norm(v.t+' '+id+' '+(WHO[v.who]||'')).includes(normq)) return false;
        return true;
      });
      if(!rows.length) return;
      total+=rows.length;
      rows.sort((a,b)=>(b[1].pick?1:0)-(a[1].pick?1:0));
      const g=document.createElement('div');
      g.className='lib-group';
      const K=normq?rows.length:4;        /* có từ khoá thì mở hết */
      const rowHTML=([id,v],i)=>`<button class="lib-row${(state.watched||{})[id]?' seen':''}" data-vid="${id}">
          <span class="i">${String(i+1).padStart(2,'0')}</span>
          <span class="t">${v.pick?'<em>chọn</em>':''}${v.t}</span>
          <span class="w">${shortWho(v.who)}</span>
          <span class="d">${v.d||'—'}</span>
        </button>`;
      g.innerHTML=`<div class="lib-head"><span class="n">${tp.n}</span><h3>${tp.name}</h3><span class="c">${rows.length} bài</span></div>
        <div class="lib-rows">${rows.slice(0,K).map(rowHTML).join('')}</div>
        ${rows.length>K?`<button class="lib-more" data-left="${rows.length-K}">+ ${rows.length-K} bài nữa của chủ đề ${tp.n}</button>`:''}`;
      const more=g.querySelector('.lib-more');
      if(more) more.onclick=()=>{
        g.querySelector('.lib-rows').insertAdjacentHTML('beforeend',rows.slice(K).map(rowHTML).join(''));
        more.remove();
        $$('.lib-row',g).forEach(r=>r.onclick=()=>openVideoModal(r.dataset.vid));
      };
      out.appendChild(g);
    });
    $('#libcount').textContent=`${total} / ${VID_COUNT} bài`;
    $$('.lib-row').forEach(r=>r.onclick=()=>openVideoModal(r.dataset.vid));
  };
  draw();
  $$('.chip[data-scope]').forEach(b=>b.onclick=()=>{
    libFilter.scope=b.dataset.scope;
    $$('.chip[data-scope]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.scope===libFilter.scope));
    draw();
  });
  $('#libq').oninput=e=>{q=e.target.value;libFilter.q=q;draw();};
}

/* =========================================================
   RENDER — NOTES
========================================================= */
function renderNotes(q0){
  let q=q0||'';
  $('#main').innerHTML=`
    <section class="wrap wide">
      <div class="page-head">
        <span class="kicker">Sổ tay · 8 khối công thức</span>
        <h1 style="margin-top:8px">Công thức cả chương trình</h1>
        <p>Bấm vào một dòng để chép công thức. Dùng ô tìm để lọc nhanh trước khi làm đề.</p>
      </div>
      <div class="filters">
        <input id="noteq" value="${esc(q)}" placeholder="Tìm công thức: thấu kính, jun, hiệu suất…" style="border:1px solid var(--rule);background:var(--card);padding:6px 10px;font:inherit;font-size:12.5px;min-width:240px" autocomplete="off">
        <span class="count" id="notecount"></span>
      </div>
      <div class="notes" id="notes"></div>
    </section>`;
  const draw=()=>{
    const nq=norm(q); let n=0;
    $('#notes').innerHTML=NOTES.map(b=>{
      const rows=b.rows.filter(([k,v])=>!nq||norm(k+' '+v.replace(/<[^>]+>/g,' ')).includes(nq));
      if(!rows.length) return '';
      n+=rows.length;
      return `<div class="note-block">
        <div class="note-h"><span class="n">${b.n}</span><h3>${b.name}</h3><span class="g">${b.grade}</span></div>
        ${rows.map(([k,v])=>`<div class="note-row" data-copy="${esc(k+': '+v.replace(/<[^>]+>/g,''))}">
          <span class="note-k">${k}</span><span class="note-f">${v}</span></div>`).join('')}
        <p class="note-foot">${b.foot}</p>
      </div>`;
    }).join('');
    $('#notecount').textContent=`${n} công thức`;
    $$('[data-copy]').forEach(r=>r.onclick=()=>{
      const t=r.dataset.copy;
      if(navigator.clipboard) navigator.clipboard.writeText(t).then(()=>toast('Đã chép: '+t)).catch(()=>toast(t));
      else toast(t);
    });
  };
  draw();
  $('#noteq').oninput=e=>{q=e.target.value;draw();};
}

/* =========================================================
   RENDER — PAPERS : ngân hàng đề có lọc, có nguồn, có luyện phổ
========================================================= */
const PF={kind:'all',y:'all',tag:'all',star:false,q:''};
function paperYears(){ return [...new Set(PAPER_BANK.map(p=>p.y).filter(Boolean))].sort((a,b)=>b-a); }
function renderPapers(){
  const all=PAPER_BANK;
  const count=k=>all.filter(p=>p.kind===k).length;
  $('#main').innerHTML=`
    <section class="wrap wide">
      ${pageHead('Ngân hàng đề · '+all.length+' bộ',
        'Quét từ nguồn công khai, mỗi mục có link gốc',
        'Chuyên Lý vào 10 các tỉnh và trường chuyên, HSG tỉnh – thành phố nhiều năm, chuyên đề thực nghiệm và đề học kì. Bấm “Luyện phổ đề” để máy bốc một đề 12 câu đúng các chủ đề mà đề gốc hay hỏi.')}
      <div class="pstats">
        <div class="pstat"><b>${count('chuyen')}</b><span>đề chuyên</span></div>
        <div class="pstat"><b>${count('hsg')}</b><span>đề HSG</span></div>
        <div class="pstat"><b>${count('chuyende')}</b><span>chuyên đề</span></div>
        <div class="pstat"><b>${count('pdf')}</b><span>PDF gốc</span></div>
        <div class="pstat"><b>${PAPER_HUBS.length}</b><span>kho cả bộ</span></div>
      </div>
      <div class="pfilter">
        <div class="pchips" id="pKind">
          <button data-k="all" class="on">Tất cả</button>
          ${Object.entries(PAPER_KINDS).map(([k,v])=>`<button data-k="${k}">${v}</button>`).join('')}
        </div>
        <div class="prow">
          <select id="pYear" aria-label="Năm">
            <option value="all">Mọi năm</option>
            ${paperYears().map(y=>`<option value="${y}">${y}</option>`).join('')}
          </select>
          <select id="pTag" aria-label="Chủ đề">
            <option value="all">Mọi chủ đề</option>
            ${TOPICS.map(t=>`<option value="${t.id}">Chủ đề ${t.id} · ${t.name.replace(/&amp;/g,'&')}</option>`).join('')}
          </select>
          <label class="pstar"><input type="checkbox" id="pStar"> chỉ đề kinh điển ★</label>
          <input id="pQ" class="pq" type="search" placeholder="Tìm theo tỉnh, trường, năm…">
        </div>
      </div>
      <div id="pList"></div>
      <div class="phubs">
        <div class="ph-h"><h3>Kho tải cả bộ</h3><span>Tải một lần, dùng cả mùa ôn</span></div>
        ${PAPER_HUBS.map(h=>`<a class="phub" href="${h.u}" target="_blank" rel="noopener">
          <span class="ph-src">${h.src}</span><b>${h.t}</b><span class="ph-d">${h.d} ↗</span></a>`).join('')}
      </div>
    </section>`;

  const draw=()=>{
    const q=PF.q.trim().toLowerCase();
    let list=all.filter(p=>
      (PF.kind==='all'||p.kind===PF.kind)&&
      (PF.y==='all'||String(p.y)===PF.y)&&
      (PF.tag==='all'||p.tags.includes(+PF.tag))&&
      (!PF.star||p.star)&&
      (!q||(p.reg+' '+p.note+' '+(p.vt||'')+' '+p.y).toLowerCase().includes(q))
    );
    list.sort((a,b)=> (b.star?a.star:0)-(a.star?a.star:0) || b.y-a.y || a.reg.localeCompare(b.reg));
    $('#pList').innerHTML = list.length ? `<div class="pcards">${list.map((p,i)=>`
      <article class="pcard${p.star?' star':''}">
        <div class="pc-top">
          <span class="pc-kind">${PAPER_KINDS[p.kind]}</span>
          <span class="pc-y">${p.y||'—'}</span>
        </div>
        <h4>${p.reg}</h4>
        <p class="pc-note">${p.note}${p.star?' <b class="st">★ kinh điển</b>':''}</p>
        <div class="pc-tags">${p.tags.map(t=>`<span>${topicName(t)}</span>`).join('')}</div>
        <div class="pc-act">
          ${p.vid?`<button class="pc-b" data-vid="${p.vid}">Chữa đề ↗</button>`:''}
          ${p.drive?`<a class="pc-b" href="https://drive.google.com/file/d/${p.drive}/view" target="_blank" rel="noopener">PDF gốc ↗</a>`:''}
          <button class="pc-b ghost" data-drill="${p.tags.join(',')}" data-name="${esc(p.reg)}">Luyện phổ đề →</button>
        </div>
        ${p.src?`<div class="pc-src">${p.src}</div>`:''}
      </article>`).join('')}</div>`
      : `<div class="pempty">Không có đề nào khớp bộ lọc. <button class="btn ghost sm" id="pClear">Xoá lọc</button></div>`;
    $$('[data-vid]').forEach(b=>b.onclick=()=>openVideoModal(b.dataset.vid));
    $$('[data-drill]').forEach(b=>b.onclick=()=>{
      drillExam(b.dataset.drill.split(',').map(Number), 12, b.dataset.name);
    });
    const c=$('#pClear'); if(c) c.onclick=()=>{PF.kind='all';PF.y='all';PF.tag='all';PF.star=false;PF.q='';renderPapers();};
  };

  $$('#pKind button').forEach(b=>b.onclick=()=>{
    PF.kind=b.dataset.k;
    $$('#pKind button').forEach(x=>x.classList.toggle('on',x===b));
    draw();
  });
  $('#pYear').onchange=e=>{PF.y=e.target.value;draw();};
  $('#pTag').onchange=e=>{PF.tag=e.target.value;draw();};
  $('#pStar').onchange=e=>{PF.star=e.target.checked;draw();};
  $('#pQ').oninput=e=>{PF.q=e.target.value;draw();};
  draw();
}

/* =========================================================
   MODALS
========================================================= */
function openVideoModal(id){
  const v=LIB[id];
  const title=v?v.t:'Video chữa đề';
  const meta=v?(v.d||''):'';
  const m=document.createElement('div');
  m.className='modal';
  m.innerHTML=`<div class="modal-in" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="modal-h"><span class="kicker">${esc(title)}${meta?' · '+meta:''}</span><button class="x" aria-label="Đóng">✕ Đóng</button></div>
      <div class="modal-b"><div style="position:relative;aspect-ratio:16/9">
        <iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0" title="${esc(title)}" style="position:absolute;inset:0;width:100%;height:100%;border:0" allow="autoplay;encrypted-media;picture-in-picture" allowfullscreen></iframe>
      </div></div>
      <div class="modal-f"><a href="https://www.youtube.com/watch?v=${encodeURIComponent(id)}" target="_blank" rel="noopener">Mở trên YouTube ↗</a>
        <span>Khung phát có thể bị chặn khi xem offline — mở trực tiếp nếu không thấy hình.</span></div>
    </div>`;
  document.body.appendChild(m);
  state.watched[id]=1; save();
  if(typeof musicDuck==='function') musicDuck(true);
  const close=()=>{ m.remove(); if(typeof musicDuck==='function') musicDuck(false); };
  $('.x',m).onclick=close;
  m.onclick=e=>{if(e.target===m)close();};
  document.addEventListener('keydown',function esc2(e){if(e.key==='Escape'){close();document.removeEventListener('keydown',esc2);}});
}

let searchOverlay=null;
function openSearchOverlay(){
  if(typeof openPalette==='function') return openPalette();
  if(searchOverlay) return;
  const d=document.createElement('div');
  d.className='overlay';
  d.innerHTML=`<div class="ov-panel" role="dialog" aria-label="Tìm kiếm">
    <div class="ov-in">
      <svg viewBox="0 0 16 16" style="width:15px;height:15px;stroke:#8b8478;fill:none;stroke-width:1.6"><circle cx="7" cy="7" r="4.6"/><path d="M10.5 10.5 14 14"/></svg>
      <input id="ovq" placeholder="Tìm bài học, bài giảng, công thức, câu hỏi…" autocomplete="off">
      <span class="kicker">ESC</span>
    </div>
    <div class="ov-body" id="ovbody">
      <div class="ov-sec">Gợi ý</div>
      ${QA.slice(0,5).map(x=>`<div class="ov-row" data-href="#/qa?q=${encodeURIComponent(x.q)}"><span class="k">Hỏi đáp</span><span class="t">${x.q}</span></div>`).join('')}
    </div>
  </div>`;
  document.body.appendChild(d); searchOverlay=d;
  const input=$('#ovq',d); input.focus();
  const close=()=>{d.remove();searchOverlay=null;};
  d.onclick=e=>{if(e.target===d)close();};
  const draw=()=>{
    const q=input.value.trim();
    const body=$('#ovbody',d);
    if(!q){
      body.innerHTML=`<div class="ov-sec">Gợi ý</div>`+QA.slice(0,5).map(x=>`<div class="ov-row" data-href="#/qa?q=${encodeURIComponent(x.q)}"><span class="k">Hỏi đáp</span><span class="t">${x.q}</span></div>`).join('');
    }else{
      const res=searchAll(q);
      body.innerHTML=res.length?res.map(r=>`<div class="ov-row" data-href="${r.href}"><span class="k">${r.g}</span><span class="t">${esc(r.t)}</span><span class="d">${esc(r.d||'')}</span></div>`).join(''):
        '<div class="ov-sec">Không thấy kết quả. Thử: thấu kính, mạch cầu, nhiệt lượng…</div>';
    }
    $$('.ov-row',body).forEach(r=>r.onclick=()=>{const h=r.dataset.href;close();go(h);});
  };
  input.oninput=draw;
  input.onkeydown=e=>{if(e.key==='Enter'){const first=$('.ov-row',d);if(first){const h=first.dataset.href;close();go(h);}}};
  document.addEventListener('keydown',function k(e){
    if(e.key==='Escape'){close();document.removeEventListener('keydown',k);}
  });
  draw();
  $$('.ov-row',d).forEach(r=>r.onclick=()=>{const h=r.dataset.href;close();go(h);});
}

/* Mọi trang dựng xong đều đi qua đây: thêm dải "Đi tiếp" ở cuối trang.
   Làm ở một chỗ thay vì sửa 30 hàm render — và nhờ vậy không trang nào
   quên (trước đây 24 trang là ngõ cụt: chỉ còn thanh trên để thoát). */
/* Quay lại: nút thật trên trang, không bắt người dùng mò nút Back của trình
   duyệt — trên web app, nút đó thường rời khỏi trang này luôn. */
function routeBack(){
  const main=$('#main');
  if(!main) return;
  const path=(location.hash||'#/').replace(/^#/,'').split('?')[0];
  const root=(path.split('/').filter(Boolean)[0])||'';
  if(!root||root==='discover') return;          /* trang chủ và Khám phá không cần lùi */
  if(main.querySelector('.pg-back')) return;
  const a=document.createElement('a');
  a.className='pg-back'; a.href='#/discover';
  a.innerHTML='<span aria-hidden="true">←</span> Khám phá';
  a.setAttribute('aria-label','Về trang Khám phá');
  main.insertBefore(a, main.firstChild);
}

function routeNext(){
  const main=$('#main');
  if(!main) return;
  routeBack();
  if(main.querySelector('.next-steps')) return;      /* đã có, không thêm lần nữa */
  const host=document.createElement('div');
  host.innerHTML=(typeof explNextHtml==='function')?explNextHtml(location.hash):'';
  const node=host.firstElementChild;
  if(node) main.appendChild(node);
}
function routeOut(){
  routeNext();
  return undefined;
}

/* =========================================================
   ROUTER
========================================================= */
function render(){
  /* rời trang khi đang mở video bài giảng: đóng modal để nhạc trả lại âm lượng */
  const openModal=document.querySelector('.modal');
  if(openModal && typeof musicDuck==='function') musicDuck(false);
  if(openModal && !/^#\/vid/.test(location.hash)) openModal.remove();
  /* dọn listener của phiên thi cũ để phím tắt không đè lên trang mới */
  if (typeof EXAM !== 'undefined' && EXAM && typeof EXAM._cleanup === 'function' && !/^#\/exam/.test(location.hash||'')) {
    try { EXAM._cleanup(); } catch (e) {}
    if (EXAM.done) EXAM = null;
  }
  /* dọn thanh tiến độ đọc của trang bài học cũ */
  if (typeof readProgOff === 'function') { try { readProgOff(); } catch (e) {} }
  /* rời #/build: gỡ listener cấp document của bảng mạch (nếu không nó sống
     mãi và bắt phím Delete/Escape trên mọi trang khác) */
  if (typeof bdDocOff !== 'undefined' && bdDocOff && !/^#\/build/.test(location.hash || '')) {
    try { bdDocOff(); } catch (e) {}
  }
  if (typeof syCleanup === 'function') { try { syCleanup(); } catch (e) {} }
  if (typeof mountDocks === 'function') mountDocks();
  const h=location.hash||'#/';
  renderTop(); renderRail();
  /* ghi lại lối vào vừa mở để trang Khám phá có mục "Vừa mở".
     Chỉ những route không tham số mới được ghi (hàm tự lọc). */
  if(typeof explRecord==='function') { try{ explRecord(h); }catch(e){} }
  syncBrandChrome();
  const [path,query]=h.replace(/^#/,'').split('?');
  const p=path.split('/').filter(Boolean);
  const qp=new URLSearchParams(query||'');
  window.scrollTo(0,0);
  const mainEl=$('#main');
  if(mainEl&&document.activeElement&&document.activeElement!==document.body&&!mainEl.contains(document.activeElement)){
    mainEl.setAttribute('tabindex','-1'); try{mainEl.focus({preventScroll:true});}catch(e){}
  }
  if(p[0]==='lesson'&&p[1]&&p[2]) return routeOut(renderLesson(p[1],p[2],qp.get('pane')||state.pane));
  if(p[0]==='day'&&p[1]) return routeOut(renderDay(p[1]));
  if(p[0]==='discover') return routeOut(renderDiscover(qp.get('q')||''));
  if(p[0]==='library') return routeOut(renderLibrary());
  if(p[0]==='notes') return routeOut(renderNotes(qp.get('q')||''));
  if(p[0]==='papers') return routeOut(renderPapers());
  if(p[0]==='qa') return routeOut(renderQA(qp.get('q')||''));
  if(p[0]==='exam') return routeOut(renderExam());
  if(p[0]==='review') return routeOut(renderReview());
  if(p[0]==='solve') return routeOut(renderSolve(p[1]===undefined?undefined:+p[1]));
  if(p[0]==='flash') return routeOut(renderFlash());
  if(p[0]==='stats') return routeOut(renderStats());
  if(p[0]==='calc') return routeOut(renderCalc());
  if(p[0]==='build') return routeOut(renderBoard());
  if(p[0]==='builder') return routeOut(renderBuild());
  if(p[0]==='sim') return routeOut(renderSim());
  if(p[0]==='subjects') return routeOut(renderShelf());
  if(p[0]==='subject'&&p[1]&&p[2]) return routeOut(renderSubject(+p[1],p[2]));
  if(p[0]==='read'&&p[1]) return routeOut(renderRead(p[1]));
  if(p[0]==='studio') return routeOut(renderStudio(p[1]||null));
  if(p[0]==='mine') return routeOut(renderMine());
  if(p[0]==='files') return routeOut(renderFiles());
  if(p[0]==='study') return routeOut(renderStudy());
  if(p[0]==='cards') return routeOut(renderCards());
  if(p[0]==='practice') return routeOut(renderPractice());
  if(p[0]==='plan') return routeOut(renderPlan());
  if(p[0]==='focus') return routeOut(renderFocus());
  if(p[0]==='progress') return routeOut(renderProgress());
  if(p[0]==='game') return routeOut(renderGame());
  if(p[0]==='physics') return routeOut(renderPhysics());
  if(p[0]==='account') return routeOut(renderAccountPage());
  if(p[0]==='special') return routeOut(renderSpecial());
  if(p[0]==='share'&&p[1]==='lesson'&&p[2]&&p[3]) return routeOut(renderShareLesson(p[2],p[3]));
  if(p[0]==='share') return routeOut(renderShare());
  if(p[0]==='grades') return routeOut(renderGrades(p[1]));
  if(p[0]==='weekly') return routeOut(renderWeekly());
  if(p[0]==='timetable') return routeOut(renderTimetable());
  if(p[0]==='calendar') return routeOut(renderCalendar());
  if(p[0]==='about') return routeOut(renderAbout());
  if(p[0]==='privacy') return routeOut(renderPrivacy());
  if(p[0]==='lab') return routeOut(renderLab());
  if(p[0]==='sheet') return routeOut(renderSheet());
  if(p[0]==='settings') return routeOut(renderSettings());
  if(p[0]==='vid'&&p[1]){ renderHome(); routeNext(); setTimeout(()=>openVideoModal(p[1]),60); return; }
  return renderHome();
}

/* =========================================================
   FOCUS TRAP — giữ phím Tab trong hộp thoại đang mở
   Mọi overlay (lịch, thời khoá biểu, uiPrompt, xoá dữ liệu) đều dựa vào
   phần tử .ov-panel[role=dialog|alertdialog]. Không có bẫy này thì Tab
   sẽ chạy ra sau lớp phủ và người dùng bàn phím bị lạc.
   ========================================================= */
document.addEventListener('keydown', e => {
  if (e.key !== 'Tab') return;
  const panels = [...document.querySelectorAll('.ov-panel[role="dialog"],.ov-panel[role="alertdialog"]')];
  const panel = panels[panels.length - 1];
  if (!panel) return;
  const items = [...panel.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')]
    .filter(el => el.offsetParent !== null || el === document.activeElement);
  if (!items.length) return;
  const first = items[0], last = items[items.length - 1];
  if (e.shiftKey && (document.activeElement === first || !panel.contains(document.activeElement))) {
    e.preventDefault(); last.focus();
  } else if (!e.shiftKey && (document.activeElement === last || !panel.contains(document.activeElement))) {
    e.preventDefault(); first.focus();
  }
}, true);

window.addEventListener('hashchange',render);
document.addEventListener('keydown',e=>{
  const tgt=e.target||document.activeElement;
  const inField=/INPUT|TEXTAREA|SELECT/.test((tgt&&tgt.tagName)||'')||!!(tgt&&tgt.isContentEditable);
  /* M: tắt/bật tiếng nhạc nền (không chen vào ô nhập và phòng thi) */
  if((e.key==='m'||e.key==='M')&&!inField&&!e.metaKey&&!e.ctrlKey&&!/^#\/exam/.test(location.hash)&&typeof musicState==='function'){
    const ms=musicState();
    if(ms.q.length){
      ms.muted=!ms.muted;
      if(typeof musicApplyVol==='function') musicApplyVol(true);
      save();
      const btn=document.querySelector('#muMute');
      if(btn){ btn.textContent=ms.muted?'bật lại':'tắt'; btn.setAttribute('aria-pressed',String(ms.muted)); }
      const ico=document.querySelector('#muVolIco'); if(ico) ico.textContent=ms.muted?'🔇':'🔈';
      toast(ms.muted?'Đã tắt tiếng nhạc (M để bật lại)':'Đã bật lại nhạc nền');
    } else toast('Chưa có bài nhạc nào — mở phòng nghe để thêm link');
  }
  if((e.key==='k'&&(e.metaKey||e.ctrlKey))||(e.key==='/'&&!inField)){e.preventDefault();openSearchOverlay();}
  if(e.key==='Escape'){closeRail();const ko=document.querySelector('.keys-ov');if(ko)ko.remove();}
  if(e.key==='?'&&!inField){e.preventDefault();
    let m=document.querySelector('.keys-ov');
    if(m){m.remove();return;}
    m=document.createElement('div');m.className='overlay keys-ov';
    m.innerHTML=`<div class="ov-panel" style="max-width:520px"><div style="padding:22px 24px">
      <span class="kicker">Phím tắt</span>
      <h3 style="font-family:var(--serif);font-size:21px;margin:8px 0 14px">Làm mọi thứ không cần chuột</h3>
      <div class="keys-grid">
        ${[['⌘K / Ctrl+K','Bảng lệnh — tìm bài, công thức, câu hỏi'],
           ['/','Mở nhanh ô tìm'],
           ['?','Bảng phím tắt này'],
           ['M','Tắt / bật tiếng nhạc nền'],
           ['1–4 · A–D','Chọn đáp án trong đề thi'],
           ['↑ ↓','Chuyển câu trong đề thi'],
           ['F','Cắm cờ câu cần xem lại'],
           ['Enter','Sang câu trống kế tiếp'],
           ['← →','Ca trước / ca sau trong bài học'],
           ['Esc','Đóng mọi bảng đang mở']]
          .map(([k,t])=>`<div class="krow"><kbd>${k}</kbd><span>${t}</span></div>`).join('')}
      </div>
      <p class="muted" style="font-size:11px;margin-top:14px">Bấm ra ngoài hoặc Esc để đóng.</p>
    </div></div>`;
    document.body.appendChild(m);
    m.onclick=ev=>{if(ev.target===m)m.remove();};
  }
  if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&!inField&&/^#\/lesson\//.test(location.hash)){
    const b=e.key==='ArrowLeft'?$('.lnav-btn:not(.r)'):$('.lnav-btn.r');
    if(b){e.preventDefault();go(b.getAttribute('href'));}
  }
});
document.addEventListener('DOMContentLoaded',()=>{
  if(typeof applyPrefs==='function') applyPrefs();
  render();
  if(typeof rebuildPomo==='function') setTimeout(rebuildPomo,50);
  /* nếu bản chính trống/hỏng nhưng IndexedDB còn bản đầy đủ thì nhận lại */
  if(typeof AppStore!=='undefined' && (state.__from==='trống'||state.__partial)){
    AppStore.readAsync().then(d=>{
      if(!d) return;
      const richer=(Object.keys(d.ans||{}).length>Object.keys(state.ans||{}).length)
                || (Object.keys(d.done||{}).length>Object.keys(state.done||{}).length);
      if(richer){
        state=Object.assign(state,d); state.__from='kho trình duyệt'; state.__partial=false;
        if(typeof applyPrefs==='function') applyPrefs();
        save(); render();
        if(typeof rebuildPomo==='function') rebuildPomo();
        toast('Đã khôi phục từ kho trình duyệt');
      }
    });
  }
  if(typeof maybeWelcome==='function') setTimeout(maybeWelcome,900);
});


/* ---- tiện ích ---- */
/* =========================================================
   TOOLS — thi thử, luyện câu sai, bài giải mẫu, flashcard,
            ghi chú từng ca, bảng thống kê
   Nạp sau app.js, dùng chung scope.
========================================================= */

/* ---------- helpers ---------- */
const ALLQ=QS;
const wrongList=()=>ALLQ.filter(q=>{const a=ansOf(q.id);return a&&!a.ok;});
const reviewList=()=>typeof dueList==='function'?dueList():wrongList();
const answerStats=()=>{
  /* đếm qua ansOf: một mục null trong state.ans làm Object.values().filter
     ném lỗi và cả trang Thống kê trắng. */
  const keys=Object.keys(state.ans||{});
  let ok=0, n=0;
  keys.forEach(k=>{ const a=ansOf(k); if(a){ n++; if(a.ok) ok++; } });
  return {n, ok};
};
function pageHead(kicker,h1,p){
  return `<div class="page-head"><span class="kicker">${kicker}</span>
    <h1 style="margin-top:8px">${h1}</h1><p>${p||''}</p></div>`;
}
function shuffle(a){ a=a.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; }

/* =========================================================
   1 · EXAM — 15 câu ngẫu nhiên, 20 phút, bảng điểm theo chủ đề
========================================================= */
const EXAM_N=15, EXAM_SEC=20*60;
let EXAM=null;

function pickExam(n){
  const byTopic={};
  ALLQ.forEach(q=>{(byTopic[q.t]=byTopic[q.t]||[]).push(q);});
  const keys=Object.keys(byTopic);
  const out=[];
  // vòng 1: mỗi chủ đề một câu
  shuffle(keys).forEach(k=>{ if(out.length<n) out.push(shuffle(byTopic[k])[0]); });
  // vòng 2: lấp đầy từ pool còn lại
  const rest=shuffle(ALLQ.filter(q=>!out.includes(q)));
  while(out.length<n&&rest.length) out.push(rest.pop());
  return shuffle(out);
}

function drillExam(tags,n,label){
  const pool=ALLQ.filter(q=>tags.includes(q.t));
  if(!pool.length){ toast('Chưa có câu cho chủ đề này'); return; }
  const byT={};
  pool.forEach(q=>{(byT[q.t]=byT[q.t]||[]).push(q);});
  const out=[];
  Object.keys(byT).forEach(k=>out.push(shuffle(byT[k])[0]));
  const rest=shuffle(pool.filter(q=>!out.includes(q)));
  while(out.length<(n||12)&&rest.length) out.push(rest.pop());
  EXAM={qs:shuffle(out),picks:{},left:EXAM_SEC,t0:Date.now(),done:false,report:null,
        label:'Luyện phổ đề · '+(label||'đề đã chọn')};
  location.hash='#/exam';
  if(location.hash==='#/exam') renderExam();
}
function drillQuestions(list,label){
  if(!list||!list.length){ toast('Không có câu nào'); return; }
  EXAM={qs:list.slice(),picks:{},left:EXAM_SEC,t0:Date.now(),done:false,report:null,
        label:'Luyện lại · '+(label||list.length+' câu')};
  location.hash='#/exam';
  if(location.hash==='#/exam') renderExam();
}

let __examUnbind=null;   /* gỡ listener + đồng hồ của lượt thi trước (kể cả khi đã bốc đề mới) */
function renderExam(){
  if(!EXAM){
    const r=typeof examRestore==='function'?examRestore():null;
    if(r){ EXAM=r; setTimeout(()=>toast('Đã khôi phục đề đang làm'),60); }
    else EXAM={qs:pickExam(EXAM_N),picks:{},left:EXAM_SEC,t0:Date.now(),done:false,report:null,label:''};
  }
  /* dọn listener + đồng hồ của lượt vẽ trước, tránh gắn trùng (bấm F sẽ đảo 2 lần) */
  if(__examUnbind){ try{ __examUnbind(); }catch(e){} __examUnbind=null; }
  if(typeof EXAM._cleanup==='function'){ try{ EXAM._cleanup(); }catch(e){} delete EXAM._cleanup; }
  const EH=EXAM.label||'Thi thử · 15 câu · 20 phút';
  const ES=EXAM.label
    ? 'Đề luyện riêng · '+EXAM.qs.length+' câu · chấm xong có bảng theo chủ đề'
    : 'Đề ngẫu nhiên toàn chương trình · '+EXAM.qs.length+' câu';
  $('#main').innerHTML=`<section class="wrap wide">
    ${pageHead(EH,ES,'Mỗi lượt bốc lại câu mới từ 12 chủ đề. Không xem lời giải trong lúc làm; nộp bài mới có bảng điểm theo chủ đề.')}
    <div class="exam-bar" id="examBar">
      <span class="exam-clock" id="clock">20:00</span>
      <div class="exam-prog"><i id="examProg"></i></div>
      <span class="exam-cnt" id="examCnt">0 / 15</span>
      <button class="btn sm" id="examSubmit">Nộp bài</button>
      <button class="btn ghost sm" id="examReset">Đề mới</button>
    </div>
    <div class="exam-map" id="examMap"></div>
    <div id="examBody"></div>
    <p class="exam-keys">Phím: <b>1–4 / A–D</b> chọn đáp án · <b>↑ ↓</b> chuyển câu · <b>F</b> cắm cờ xem lại · <b>Enter</b> sang câu trống kế tiếp</p>
  </section>`;
  const body=$('#examBody');
  if(EXAM.done&&EXAM.report){
    const bar=$('#examBar'); if(bar) bar.style.display='none';
    showReport(EXAM.report.rows,EXAM.report.rep,EXAM.report.auto);
    return;
  }
  startClock();

  const drawList=()=>{
    body.innerHTML=EXAM.qs.map((q,i)=>`<div class="exam-q" id="eq${i}">
      <div class="exam-qn"><span class="num">${i+1}</span><span class="qtype">${TYPE_LABEL[qType(q)]}</span></div>
      <div id="eqslot${i}"></div>
    </div>`).join('');
    EXAM.qs.forEach((q,i)=>{
      renderQuestion($('#eqslot'+i),q,{exam:true,picks:EXAM.picks,onPick:updateBar});
    });
    updateBar();
  };
  const updateBar=()=>{
    const n=Object.keys(EXAM.picks).filter(k=>EXAM.picks[k]!==undefined&&EXAM.picks[k]!==null&&!(Array.isArray(EXAM.picks[k])&&!EXAM.picks[k].length)).length;
    $('#examCnt').textContent=`${n} / ${EXAM.qs.length}`;
    $('#examProg').style.width=(n/EXAM.qs.length*100)+'%';
    if(typeof examPersist==='function') examPersist(EXAM);
    paintMap(n);
  };
  let CUR=0;
  const isAnswered=i=>{const v=EXAM.picks[EXAM.qs[i].id];return v!==undefined&&v!==null&&!(Array.isArray(v)&&!v.length);};
  const paintMap=(n)=>{
    const m=$('#examMap'); if(!m) return;
    m.innerHTML=EXAM.qs.map((q,i)=>`<button class="em${isAnswered(i)?' done':''}${EXAM.flags&&EXAM.flags[q.id]?' flag':''}${i===CUR?' cur':''}"
      data-j="${i}" aria-label="Câu ${i+1}${isAnswered(i)?' đã làm':''}">${i+1}</button>`).join('')
      +`<span class="em-l">${n}/${EXAM.qs.length} đã làm · ${EXAM.flags?Object.keys(EXAM.flags).filter(k=>EXAM.flags[k]).length:0} cờ</span>`;
    $$('.em',m).forEach(b=>b.onclick=()=>jumpTo(+b.dataset.j));
  };
  const jumpTo=i=>{
    i=Math.max(0,Math.min(EXAM.qs.length-1,i)); CUR=i;
    const el=$('#eq'+i); if(!el) return;
    el.scrollIntoView({block:'center',behavior:'smooth'});
    $$('.exam-q').forEach(x=>x.classList.remove('cur'));
    el.classList.add('cur');
    paintMap(Object.keys(EXAM.picks).filter(k=>EXAM.picks[k]!==undefined).length);
    const f=el.querySelector('.opt:not([disabled])'); if(f) setTimeout(()=>f.focus({preventScroll:true}),220);
  };
  const currentFromScroll=()=>{
    const bar=$('#examBar'); const top=(bar?bar.getBoundingClientRect().bottom:0)+70;
    let best=0,bd=1e9;
    $$('.exam-q').forEach((el,i)=>{const d=Math.abs(el.getBoundingClientRect().top-top); if(d<bd){bd=d;best=i;}});
    return best;
  };
  const pickNth=n=>{
    const i=CUR, q=EXAM.qs[i], slot=$('#eqslot'+i); if(!slot) return;
    const t=qType(q);
    if(t==='mcq'){const b=slot.querySelectorAll('.opt')[n]; if(b) b.click();}
    else if(t==='multi'){const b=slot.querySelectorAll('.opt')[n]; if(b) b.click();}
    else if(t==='tf'){const b=slot.querySelector('[data-tf="'+(n===0?'1':'0')+'"]'); if(b) b.click();}
    else if(t==='num'){
      const inp=slot.querySelector('.numin');
      if(inp){ inp.focus(); inp.select&&inp.select(); toast('Câu này điền số — gõ đáp án rồi Enter'); }
    }
    else {const b=slot.querySelectorAll('.picktile')[n]; if(b) b.click();}
  };
  const onKey=e=>{
    if(!EXAM||EXAM.done) return;
    if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const k=e.key;
    if(/^[1-4]$/.test(k)){e.preventDefault(); pickNth(+k-1);}
    else if(/^[a-dA-D]$/.test(k)){e.preventDefault(); pickNth('abcd'.indexOf(k.toLowerCase()));}
    else if(k==='ArrowDown'||k==='j'){e.preventDefault(); jumpTo(CUR+1);}
    else if(k==='ArrowUp'||k==='k'){e.preventDefault(); jumpTo(CUR-1);}
    else if(k==='f'||k==='F'){
      e.preventDefault(); EXAM.flags=EXAM.flags||{};
      const id=EXAM.qs[CUR].id; EXAM.flags[id]=!EXAM.flags[id];
      if(typeof examPersist==='function') examPersist(EXAM);
      paintMap(Object.keys(EXAM.picks).filter(x=>EXAM.picks[x]!==undefined).length);
      toast(EXAM.flags[id]?'Đã cắm cờ câu '+(CUR+1):'Bỏ cờ câu '+(CUR+1));
    }
    else if(k==='Enter'){
      e.preventDefault();
      let next=-1;
      for(let d=1;d<=EXAM.qs.length;d++){const i=(CUR+d)%EXAM.qs.length; if(!isAnswered(i)){next=i;break;}}
      jumpTo(next<0?CUR:next);
    }
  };
  document.addEventListener('keydown',onKey);
  const scroller=()=>{if(!EXAM||EXAM.done)return; CUR=currentFromScroll(); paintMap(Object.keys(EXAM.picks).filter(k=>EXAM.picks[k]!==undefined).length);};
  window.addEventListener('scroll',scroller,{passive:true});
  drawList();

  EXAM._cleanup=()=>{ document.removeEventListener('keydown',onKey); window.removeEventListener('scroll',scroller); clearInterval(EXAM.timer); };
  __examUnbind=EXAM._cleanup;
  function startClock(){
    const tick=()=>{
      if(!EXAM||EXAM.done) return;
      const left=EXAM_SEC-Math.floor((Date.now()-EXAM.t0)/1000);
      EXAM.left=Math.max(0,left);
      const m=String(Math.floor(EXAM.left/60)).padStart(2,'0'), s=String(EXAM.left%60).padStart(2,'0');
      const c=$('#clock'); if(!c) return;
      c.textContent=`${m}:${s}`;
      c.classList.toggle('warn',EXAM.left<=120);
      EXAM._tk=(EXAM._tk||0)+1;
      if(typeof examPersist==='function'&&EXAM._tk%5===0) examPersist(EXAM);
      if(EXAM.left<=0){ clearInterval(EXAM.timer); submit(true); }
    };
    clearInterval(EXAM.timer); EXAM.timer=setInterval(tick,1000); tick();
    return ()=>clearInterval(EXAM.timer);
  }

  function submit(auto){
    if(EXAM.done) return;
    EXAM.done=true; clearInterval(EXAM.timer);
    if(typeof examClear==='function') examClear();
    const bar=$('#examBar'); if(bar) bar.style.display='none';
    const rows=EXAM.qs.map(q=>{
      const p=EXAM.picks[q.id];
      const ok=isCorrect(q,p);
      if(typeof srsRecord==='function') srsRecord(q.id,ok,p);
      else state.ans[q.id]={ok:ok,p:p,at:Date.now()};
      return {q,ok,p};
    });
    const score=rows.filter(r=>r.ok).length;
    const byT={};
    rows.forEach(r=>{ const k=r.q.t; byT[k]=byT[k]||{n:0,ok:0}; byT[k].n++; if(r.ok) byT[k].ok++; });
    if(auto){
      try{ if(typeof chime==='function') chime(true); }catch(e){}
      toast('Hết giờ — đã tự nộp bài');
    }
    const rep={score,n:rows.length,byT,at:Date.now(),sec:EXAM_SEC-EXAM.left};
    state.runs=(state.runs||[]).concat(rep).slice(-20); save(); activity(3);
    EXAM.report={rows,rep,auto};
    showReport(rows,rep,auto);
  }

  function showReport(rows,rep,auto){
    const score=rep.score, byT=rep.byT;
    const pass=score>=rows.length*0.6;
    body.innerHTML=`
      <div class="exam-report">
        <div class="er-top">
          <div><span class="kicker">Kết quả</span><div class="er-score">${score}<span>/${rows.length}</span></div></div>
          <div class="er-verdict${pass?' ok':''}">${auto?'Hết giờ — tự nộp bài. ':''}${pass?'Đạt ngưỡng 60% · giữ nhịp này':'Dưới 60% · xem lại bảng chủ đề bên dưới'}</div>
        </div>
        <table class="er-tab"><thead><tr><th>Chủ đề</th><th>Đúng</th><th></th></tr></thead><tbody>
          ${Object.keys(byT).sort((a,b)=>a-b).map(k=>{
            const v=byT[k]; const pc=Math.round(v.ok/v.n*100);
            return `<tr><td>${topicName(+k)} · ${TOPICS.find(t=>t.id===+k)?TOPICS.find(t=>t.id===+k).name.replace(/<[^>]+>/g,''):''}</td>
              <td class="mono">${v.ok}/${v.n}</td>
              <td><span class="er-bar"><i style="width:${pc}%;background:${pc>=60?'var(--green)':'var(--accent)'}"></i></span></td></tr>`;
          }).join('')}
        </tbody></table>
        <div class="er-acts">
          <button class="btn" id="examAgain">Thi đề mới</button>
          <button class="btn ghost" id="examWrong">Luyện lại ${rows.filter(r=>!r.ok).length} câu sai</button>
          <a class="btn ghost" href="#/review">Vào hộp ôn cách quãng</a>
          <a class="btn ghost" href="#/stats">Xem toàn bộ tiến độ</a>
        </div>
        ${Object.keys(byT).filter(k=>byT[k].ok/byT[k].n<0.6).length?`<div class="er-weak">
          <span class="kicker">Chủ đề dưới 60% — luyện ngay</span>
          ${Object.keys(byT).filter(k=>byT[k].ok/byT[k].n<0.6).sort((a,b)=>byT[a].ok/byT[a].n-byT[b].ok/byT[b].n)
            .map(k=>`<button class="chip-btn" data-weak="${k}">${topicName(+k)} · ${Math.round(byT[k].ok/byT[k].n*100)}%</button>`).join('')}
        </div>`:''}
        <h3 class="er-h">Chữa từng câu</h3>
        ${rows.map((r,i)=>`<div class="exam-q${r.ok?' good':' bad'}">
          <div class="exam-qn"><span class="num">${i+1}</span><span class="qtype">${r.ok?'đúng':'sai'}</span></div>
          <div id="erslot${i}"></div></div>`).join('')}
      </div>`;
    rows.forEach((r,i)=>renderQuestion($('#erslot'+i),r.q,{picked:r.p,revealed:true}));
    $('#examAgain').onclick=()=>{ EXAM=null; if(typeof examClear==='function') examClear(); renderExam(); };
    const wb=$('#examWrong');
    if(wb) wb.onclick=()=>{ const bad=rows.filter(r=>!r.ok).map(r=>r.q); EXAM=null;
      if(typeof examClear==='function') examClear();
      drillQuestions(bad,'câu sai vừa làm'); };
    $$('[data-weak]').forEach(b=>b.onclick=()=>{ EXAM=null;
      if(typeof examClear==='function') examClear();
      drillExam([+b.dataset.weak],10,'chủ đề '+b.dataset.weak); });
    window.scrollTo({top:0,behavior:'smooth'});
  }

  $('#examSubmit').onclick=()=>{
    const n=Object.values(EXAM.picks).filter(v=>v!==undefined&&v!==null).length;
    if(!n) toast('Chưa chọn đáp án nào');
    submit(false);
  };
  $('#examReset').onclick=()=>{
    const answered=Object.keys(EXAM.picks||{}).length;
    const fresh=()=>{ EXAM=null; if(typeof examClear==='function') examClear(); renderExam(); toast('Đã bốc đề mới'); };
    if(!answered) return fresh();
    uiConfirm('Bốc đề mới', 'Đang làm dở <b>'+answered+' câu</b>. Bốc đề mới sẽ bỏ hết đáp án đã chọn.',
      fresh, { okText: 'Bốc đề mới' });
  };
}

/* =========================================================
   2 · REVIEW — luyện lại đúng những câu từng sai
========================================================= */
function renderReview(){
  const list=reviewList();
  const bx=typeof srsBoxes==='function'?srsBoxes():null;
  $('#main').innerHTML=`<section class="wrap">
    ${pageHead('Ôn cách quãng · hộp Leitner','Câu đến hạn được hỏi lại đúng lúc bạn sắp quên',
      list.length?`${list.length} câu đến hạn hôm nay. Trả lời đúng, câu lên hộp cao hơn (1 → 3 → 7 → 21 ngày); trả lời sai, câu về hộp 1 và gặp lại ngay.`
        :'Hôm nay không còn câu nào đến hạn. Làm một đề mới để mở rộng vùng lỗi.')}
    ${bx?`<div class="srs-strip">${bx.map((n,i)=>`<span class="${n?'':'dim'}"><b>${n}</b> ${['hộp 1 · hôm nay','hộp 2 · 1 ngày','hộp 3 · 3 ngày','hộp 4 · 7 ngày','hộp 5 · 21 ngày'][i]}</span>`).join('')}</div>`:''}
    <div id="revBody"></div>
  </section>`;
  const body=$('#revBody');
  if(!list.length){
    body.innerHTML=`<div class="empty-card"><p>Không còn câu đến hạn. Làm một đề thi thử để kiểm tra lại toàn bộ 12 chủ đề — câu sai sẽ tự vào hộp 1.</p>
      <a class="btn" href="#/exam">Thi thử 15 câu →</a></div>`;
    return;
  }
  let run=shuffle(list);
  let idx=0;
  const draw=()=>{
    if(idx>=run.length){
      const left=reviewList();
      if(left.length){ run=shuffle(left); idx=0; }
      else{
        body.innerHTML=`<div class="empty-card"><p>Đã sạch danh sách câu sai. Làm một đề mới để mở rộng vùng lỗi.</p><a class="btn" href="#/exam">Thi thử →</a></div>`;
        return;
      }
    }
    const q=run[idx];
    body.innerHTML=`
      <div class="qmeta"><span class="kicker">Câu ${idx+1} / ${run.length} · còn ${reviewList().length} câu đến hạn</span></div>
      <div id="revSlot"></div>
      <div class="qfoot"><span class="qscore">Nguồn: ${topicName(q.t)}</span>
        <span style="display:flex;gap:8px">
          <button class="btn ghost sm" id="revSkip">Bỏ qua</button>
          <button class="btn ghost sm" id="revNext">Câu tiếp →</button>
        </span></div>`;
    const slot=$('#revSlot');
    renderQuestion(slot,q,{revealed:false,picked:undefined,onAnswer:ok=>{
      const a=ansOf(q.id);
      if(a){
        const box=Math.min(4,a.box||0);
        toast(ok?`Đúng · lên hộp ${box+1}${SRS_DAYS[box]?` — ôn lại sau ${SRS_DAYS[box]} ngày`:' — ôn lại sau 21 ngày'}`
                :'Sai · về hộp 1, gặp lại ngay hôm nay');
      }
      setTimeout(()=>{ idx++; draw(); },1500);
    }});
    $('#revSkip').onclick=()=>{ idx++; draw(); };
    $('#revNext').onclick=()=>{ idx++; draw(); };
  };
  draw();
}

/* =========================================================
   3 · SOLVE — bài giải mẫu, mở dần từng bước
========================================================= */
function renderSolve(one){
  const list=SOLVE;
  if(one!==undefined&&!isNaN(one)&&list[one]) return renderSolveOne(one);
  $('#main').innerHTML=`<section class="wrap wide">
    ${pageHead(`Bài giải mẫu · ${list.length} bài`, 'Cách trình bày một bài tự luận', 'Mỗi bài mở dần theo bước: đọc đề → dựng lập luận → thay số → kết luận. Bấm từng bước để tự kiểm tra trước khi xem bước kế.')}
    <div class="solve-grid">
      ${list.map((x,i)=>`<a class="solve-card" href="#/solve/${i}">
        <span class="kicker">${topicName(x.t)}</span>
        <h3>${esc(x.title)}</h3>
        <p>${esc(x.problem).slice(0,120)}…</p>
        <span class="solve-more">${x.steps.length} bước →</span>
      </a>`).join('')}
    </div>
  </section>`;
}

function renderSolveOne(i){
  const x=SOLVE[i];
  $('#main').innerHTML=`<section class="wrap">
    <div class="crumb"><a href="#/solve">Bài giải mẫu</a><span>/</span><span>Bài ${i+1}</span></div>
    <div class="solve-head">
      <span class="kicker">${topicName(x.t)}</span>
      <h1>${esc(x.title)}</h1>
    </div>
    <div class="solve-prob"><div class="kicker">Đề bài</div><p>${esc(x.problem)}</p></div>
    <div class="solve-steps" id="steps"></div>
    <div class="solve-foot">
      <button class="btn" id="revealAll">Mở tất cả các bước</button>
      <span class="kicker" id="stepCnt">0 / ${x.steps.length} bước</span>
    </div>
    <div class="solve-ans" id="ans" hidden>
      <div class="kicker">Kết luận</div><p>${esc(x.answer)}</p>
    </div>
    <div class="lesson-nav">
      ${i>0?`<a class="lnav-btn" href="#/solve/${i-1}"><span class="kicker">← Bài trước</span><span>${esc(SOLVE[i-1].title)}</span></a>`:'<span></span>'}
      ${i<SOLVE.length-1?`<a class="lnav-btn r" href="#/solve/${i+1}"><span class="kicker">Bài tiếp →</span><span>${esc(SOLVE[i+1].title)}</span></a>`:''}
    </div>
  </section>`;
  const host=$('#steps');
  const render=()=>{
    host.innerHTML=x.steps.map((s,k)=>`<div class="sstep${k<x.steps.length?'':''}" data-k="${k}">
      <div class="sstep-n">Bước ${k+1}</div>
      <div class="sstep-b">${k<x.steps.length?'':''}${esc(s)}</div></div>`).join('');
  };
  render();
  let open=1;
  const paint=()=>{
    $$('.sstep',host).forEach((el,k)=>{
      el.classList.toggle('open',k<open);
    });
    $('#stepCnt').textContent=`${open} / ${x.steps.length} bước`;
    const ans=$('#ans');
    if(open>=x.steps.length){ ans.hidden=false; }
    const b=$('#revealAll');
    b.textContent=open>=x.steps.length?'Thu gọn':'Mở tất cả các bước';
  };
  $$('.sstep',host).forEach(el=>{
    el.onclick=()=>{
      const k=+el.dataset.k;
      open = k<open ? Math.max(1,k) : k+1;
      paint();
    };
  });
  $('#revealAll').onclick=()=>{ open=open>=x.steps.length?1:x.steps.length; paint(); };
  paint();
}

/* =========================================================
   4 · FLASH — flashcard công thức
========================================================= */
function renderFlash(){
  const cards=[];
  NOTES.forEach(b=>b.rows.forEach(([k,v])=>cards.push({b:b.name,k,v})));
  $('#main').innerHTML=`<section class="wrap">
    ${pageHead(`Flashcard · ${cards.length} công thức`,'Lật thẻ để nhớ công thức','Nhìn tên đại lượng, tự đọc công thức rồi bấm để lật. Nút xáo trộn đổi thứ tự để không học thuộc theo vị trí.')}
    <div class="flash-bar">
      <span class="kicker" id="flashCnt">1 / ${cards.length}</span>
      <div style="display:flex;gap:8px">
        <button class="btn ghost sm" id="flashShuffle">Xáo trộn</button>
        <button class="btn ghost sm" id="flashPrev">←</button>
        <button class="btn ghost sm" id="flashNext">→</button>
      </div>
    </div>
    <div class="flash-wrap"><button class="flash" id="flashCard" aria-label="Lật thẻ">
      <div class="flash-in">
        <div class="flash-front"><span class="kicker" id="flashGroup"></span><div class="flash-q" id="flashQ"></div><span class="flash-hint">bấm để xem công thức</span></div>
        <div class="flash-back"><span class="kicker">Công thức</span><div class="flash-f" id="flashF"></div><span class="flash-hint">bấm để lật lại</span></div>
      </div></button></div>
  </section>`;
  let order=shuffle(cards.map((_,i)=>i)), pos=0;
  const draw=()=>{
    const c=cards[order[pos]];
    $('#flashGroup').innerHTML=c.b;
    $('#flashQ').textContent=c.k;
    $('#flashF').innerHTML=c.v;
    $('#flashCnt').textContent=`${pos+1} / ${cards.length}`;
    $('#flashCard').classList.remove('flip');
  };
  $('#flashCard').onclick=()=>$('#flashCard').classList.toggle('flip');
  $('#flashShuffle').onclick=()=>{order=shuffle(order);pos=0;draw();toast('Đã xáo trộn');};
  $('#flashNext').onclick=()=>{pos=(pos+1)%cards.length;draw();};
  $('#flashPrev').onclick=()=>{pos=(pos-1+cards.length)%cards.length;draw();};
  draw();
}

/* =========================================================
   5 · STATS — bảng tiến độ
========================================================= */
function renderStats(){
  const st=answerStats();
  const byT={};
  ALLQ.forEach(q=>{const k=q.t;byT[k]=byT[k]||{n:0,seen:0,ok:0};byT[k].n++;const a=ansOf(q.id);if(a){byT[k].seen++;if(a.ok)byT[k].ok++;}});
  const runs=(state.runs||[]).slice().reverse();
  $('#main').innerHTML=`<section class="wrap wide">
    ${pageHead('Tiến độ','Toàn bộ số liệu học tập của bạn','Lưu trong trình duyệt này. Không có tài khoản, không gửi dữ liệu đi đâu.')}
    <div class="stats stats-4">
      <div class="stat"><div class="k">Ca đã học</div><div class="v">${doneCount()} / ${TOTAL_SESS}</div></div>
      <div class="stat"><div class="k">Câu đã làm</div><div class="v">${st.n} / ${ALLQ.length}</div></div>
      <div class="stat"><div class="k">Đúng</div><div class="v">${st.n?Math.round(st.ok/st.n*100):0}<small>%</small></div></div>
      <div class="stat"><div class="k">Chuỗi ngày</div><div class="v">${streak()}<small> ngày</small></div></div>
    </div>
    ${typeof heatStrip==='function'?heatStrip(14):''}
    ${typeof planCard==='function'?planCard():''}
    <h2 class="sec-h">Theo chủ đề</h2>
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>Chủ đề</th><th>Đã làm</th><th>Đúng</th><th>Tỉ lệ</th></tr></thead>
      <tbody>${Object.keys(byT).sort((a,b)=>a-b).map(k=>{
        const v=byT[k], pc=v.seen?Math.round(v.ok/v.seen*100):0;
        return `<tr><td>${topicName(+k)}</td><td class="mono">${v.seen}/${v.n}</td><td class="mono">${v.ok}</td>
          <td><span class="er-bar"><i style="width:${pc}%;background:${pc>=60?'var(--green)':'var(--accent)'}"></i></span> <span class="mono">${pc}%</span></td></tr>`;
      }).join('')}</tbody></table></div>
    <h2 class="sec-h">Lượt thi thử</h2>
    ${runs.length?`<div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>#</th><th>Thời điểm</th><th>Điểm</th><th>Tỉ lệ</th><th>Thời gian</th></tr></thead><tbody>
      ${runs.map((r,i)=>`<tr><td class="mono">${runs.length-i}</td><td>${new Date(r.at).toLocaleString('vi-VN')}</td>
        <td class="mono">${r.score}/${r.n}</td>
        <td><span class="er-bar"><i style="width:${Math.round(r.score/r.n*100)}%;background:${r.score/r.n>=0.6?'var(--green)':'var(--accent)'}"></i></span></td>
        <td class="mono">${Math.floor(r.sec/60)}:${String(r.sec%60).padStart(2,'0')}</td></tr>`).join('')}
      </tbody></table></div>`:'<p class="muted">Chưa có lượt thi thử nào. <a href="#/exam">Bắt đầu 15 câu →</a></p>'}
  </section>`;
}

/* =========================================================
   6 · NOTE — ghi chú riêng từng ca
========================================================= */
function noteHTML(d,s){
  const k=`d${d.n}s${s.n}`;
  const v=state.note[k]||'';
  return `<section class="mynote">
    <div class="mynote-h"><span class="kicker">Ghi chú của bạn · ca này</span>
      <span class="mynote-st" id="noteSt">${v?'đã lưu':'trống'}</span></div>
    <textarea id="noteBox" rows="4" placeholder="Chỗ chưa hiểu, công thức cần nhớ, bài tập phải làm lại…">${esc(v)}</textarea>
    <div class="mynote-f"><span>Tự lưu khi ngừng gõ · chỉ ở trình duyệt này</span>
      <button class="btn ghost sm" id="noteDel">Xoá</button></div>
  </section>`;
}
function mountNote(d,s){
  const box=$('#noteBox'); if(!box) return;
  const k=`d${d.n}s${s.n}`;
  box.oninput=()=>{
    const v=box.value.trim();
    if(v) state.note[k]=box.value; else delete state.note[k];
    save();
    const st=$('#noteSt'); if(st) st.textContent=v?'đã lưu':'trống';
  };
  $('#noteDel').onclick=()=>{
    box.value=''; delete state.note[k]; save();
    const st=$('#noteSt'); if(st) st.textContent='trống';
  };
}

/* =========================================================
   7 · HOME PANEL — dải công cụ dưới hero
========================================================= */
function mountHomeTools(){
  const host=$('#toolsMount'); if(!host) return;
  const st=answerStats(), wr=wrongList().length;
  host.innerHTML=`
    <div class="toolbar">
      <a class="tool" href="#/calc"><span class="kicker">00 · Máy giải</span><h3>Nhập số liệu → ra lời giải</h3><p>16 dạng bài điện – quang – cơ – nhiệt – từ, tự vẽ hình theo tỉ lệ.</p></a>
      <a class="tool" href="#/build"><span class="kicker">01 · Mạch tự dựng</span><h3>Thêm bớt R tuỳ ý</h3><p>Lồng nối tiếp – song song bao nhiêu tầng cũng được, tự vẽ và tự giải.</p></a>
      <a class="tool" href="#/lab"><span class="kicker">02 · Phòng thí nghiệm</span><h3>Bốn bàn thực hành</h3><p>Đo điện trở bằng vôn–ampe kế, đo tiêu cự, đo lực đẩy Archimedes, trộn nước nóng lạnh.</p></a>
      <a class="tool" href="#/papers"><span class="kicker">03 · Ngân hàng đề</span><h3>${PAPER_BANK.length} bộ đề có nguồn</h3><p>Chuyên Lý các tỉnh, HSG nhiều năm, chuyên đề thực nghiệm — lọc và luyện theo phổ đề.</p></a>
      <a class="tool" href="#/exam"><span class="kicker">04 · Thi thử</span><h3>Đề 15 câu · 20 phút</h3><p>Bốc ngẫu nhiên đủ 12 chủ đề, nộp bài có bảng điểm từng chủ đề.</p></a>
      <a class="tool" href="#/review"><span class="kicker">05 · Luyện câu sai</span><h3>${wr?wr+' câu đang chờ':'Chưa có lỗi nào'}</h3><p>Đúng một câu thì gỡ khỏi danh sách — lặp lại cách quãng.</p></a>
      <a class="tool" href="#/solve"><span class="kicker">06 · Bài giải mẫu</span><h3>${SOLVE.length} bài tự luận</h3><p>Từng bước mở dần, đúng cách trình bày bài thi chuyên.</p></a>
      <a class="tool" href="#/flash"><span class="kicker">07 · Flashcard</span><h3>${NOTES.reduce((a,b)=>a+b.rows.length,0)} công thức</h3><p>Lật thẻ, xáo trộn, nhớ công thức trước khi vào đề.</p></a>
      <a class="tool" href="#/sheet"><span class="kicker">08 · Phiếu in</span><h3>Tạo đề cho cả lớp</h3><p>Chọn chủ đề, dạng câu, mã đề — in ra phiếu sạch kèm đáp án.</p></a>
      <a class="tool" href="#/stats"><span class="kicker">09 · Tiến độ</span><h3>${st.n} câu đã làm · ${st.n?Math.round(st.ok/st.n*100):0}% đúng</h3><p>Bảng theo chủ đề, chuỗi ngày và lịch sử thi thử.</p></a>
    </div>`;
}


/* ---- máy tính ---- */
/* =========================================================
   LEARNING ENGINE v2
   · Ôn cách quãng 5 hộp (Leitner): 0 · 1 · 3 · 7 · 21 ngày
   · Mục tiêu ngày + chuỗi ngày học
   · Chẩn đoán chủ đề yếu, gợi ý việc học tiếp theo
   · Lưu và khôi phục bài thi đang làm
   ========================================================= */

const SRS_DAYS = [0, 1, 3, 7, 21];
const DAY_MS = 86400000;

/* ---------- ghi nhận một câu trả lời, cập nhật hộp ---------- */
function srsRecord(id, ok, p) {
  const prev = ansOf(id) || {};
  const box = ok ? Math.min(SRS_DAYS.length - 1, (prev.box || 0) + 1) : 0;
  const due = ok ? Date.now() + SRS_DAYS[box] * DAY_MS : Date.now();
  state.ans[id] = { ok, p, at: Date.now(), box, due, tries: (prev.tries || 0) + 1 };
  activity(ok ? 2 : 1);
  save();
}

/* ---------- danh sách đến hạn ôn ---------- */
function dueList() {
  const now = Date.now();
  return ALLQ.filter(q => {
    const a = ansOf(q.id);
    if (!a) return false;
    if (a.due === undefined) return !a.ok;       /* dữ liệu cũ: chỉ câu sai */
    return a.due <= now;
  });
}
function srsBoxes() {
  const c = [0, 0, 0, 0, 0];
  ALLQ.forEach(q => {
    const a = ansOf(q.id);
    if (!a) return;
    c[Math.min(4, a.box || 0)]++;
  });
  return c;
}

/* ---------- thống kê hôm nay ---------- */
/* Every reader of state.ans goes through here.
   The map is user-writable through localStorage/JSON import, so an entry can
   be null, a string, or `{}`. Before this guard, one null entry made
   todayStats() throw and the HOME PAGE failed to render — the most important
   page in the product, killed by a corrupt save. `at` defaults to 0 instead
   of undefined so arithmetic on it stays finite. */
function ansOf(id) {
  const a = state && state.ans ? state.ans[id] : null;
  return (a && typeof a === 'object') ? a : null;
}

function todayStats() {
  const t0 = new Date(); t0.setHours(0, 0, 0, 0);
  const from = t0.getTime();
  let n = 0, ok = 0;
  Object.keys(state.ans || {}).forEach(k => {
    const a = ansOf(k);
    if (a && typeof a.at === 'number' && a.at >= from) { n++; if (a.ok) ok++; }
  });
  const goal = state.goal || 20;
  return { n, ok, goal, pct: Math.min(100, Math.round(n / goal * 100)), streak: streak(), due: dueList().length };
}

/* ---------- chẩn đoán chủ đề ---------- */
function topicStats() {
  const rows = TOPICS.map(t => ({ id: t.id, name: t.name.replace(/&amp;/g, '&'), n: 0, ok: 0 }));
  const byId = {};
  rows.forEach(r => byId[r.id] = r);
  ALLQ.forEach(q => {
    const a = ansOf(q.id);
    if (!a) return;
    const r = byId[q.t]; if (!r) return;
    r.n++; if (a.ok) r.ok++;
  });
  rows.forEach(r => r.acc = r.n ? r.ok / r.n : null);
  return rows;
}
function weakTopics(k = 3) {
  const rows = topicStats().filter(r => r.n >= 2 && r.acc < 0.75);
  rows.sort((a, b) => a.acc - b.acc || b.n - a.n);
  const untouched = topicStats().filter(r => r.n === 0).slice(0, 2);
  return rows.slice(0, k).concat(rows.length < k ? untouched.slice(0, k - rows.length) : []);
}
function firstSessionOfTopic(tid) {
  for (const d of DAYS) for (const s of d.sessions) {
    if (TOPIC_OF_DAY(d) === tid) return { d, s };
  }
  return null;
}

/* ---------- dải "hôm nay" trên trang chủ ---------- */
function todayStrip() {
  const t = todayStats();
  const weak = weakTopics(1)[0];
  const ring = 2 * Math.PI * 15;
  const out = `<div class="today">
    <div class="today-ring">
      <svg viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="18" r="15" fill="none" stroke="var(--rule)" stroke-width="2.4"/>
        <circle cx="18" cy="18" r="15" fill="none" stroke="var(--accent)" stroke-width="2.4"
          stroke-dasharray="${(ring * t.pct / 100).toFixed(1)} ${ring}" stroke-linecap="round"
          transform="rotate(-90 18 18)"/>
      </svg>
      <b>${t.n}</b>
    </div>
    <div class="today-txt">
      <span class="kicker">Hôm nay · mục tiêu ${t.goal} câu</span>
      <h2>${t.n === 0 ? 'Chưa làm câu nào hôm nay' : `${t.n} câu, đúng ${t.ok} · ${Math.round(t.ok / t.n * 100)}%`}</h2>
      <p>${t.due ? `<b>${t.due}</b> câu đến hạn ôn cách quãng.` : 'Không còn câu nào đến hạn — làm đề mới để mở rộng.'}
        ${weak ? ` Chủ đề yếu nhất: <b>${weak.name}</b>${weak.acc !== null ? ` (${Math.round(weak.acc * 100)}%)` : ''}.` : ''}</p>
    </div>
    <div class="today-act">
      <a class="btn sm" href="#/review">${t.due ? `Ôn ${t.due} câu →` : 'Ôn cách quãng →'}</a>
      ${weak ? `<a class="btn ghost sm" href="#/exam" data-drill-topic="${weak.id}">Luyện chủ đề ${weak.id} →</a>` : ''}
      <span class="today-streak">${t.streak ? `Chuỗi ${t.streak} ngày` : 'Bắt đầu chuỗi hôm nay'}</span>
    </div>
  </div>`;
  /* todayStrip() trả về chuỗi HTML, nên phải gắn hành động sau khi đã chèn vào DOM */
  setTimeout(() => mountTopicDrills(), 0);
  return out;
}

/* ---------- ước lượng thời gian còn lại theo nhịp thực tế ---------- */
function etaText() {
  const dm = doneMap();
  const done = Object.keys(dm).filter(k => dm[k]).length;
  const left = TOTAL_SESS - done;
  if (left <= 0) return 'Đã học hết 52 ca — quay lại ôn cách quãng để giữ kiến thức.';
  const days = Object.keys(state.days || {}).filter(d => (state.days[d] || 0) > 0).length;
  if (days < 2) return `Còn ${left} ca. Học đều 4 ca/ngày là xong trong ${Math.ceil(left / 4)} ngày.`;
  const perDay = done / days;
  if (perDay <= 0.01) return `Còn ${left} ca — bắt đầu hôm nay để máy tính được nhịp của bạn.`;
  const daysLeft = Math.ceil(left / perDay);
  return `Còn ${left} ca · nhịp hiện tại ${perDay.toFixed(1)} ca/ngày ⇒ khoảng ${daysLeft} ngày nữa.`;
}

/* ---------- lịch 14 ngày ---------- */
function heatStrip(days = 14) {
  const out = [];
  const t = new Date(); t.setHours(0, 0, 0, 0);
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(t.getTime() - i * DAY_MS);
    const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const n = state.days[k] || 0;
    const lv = n === 0 ? 0 : n < 4 ? 1 : n < 10 ? 2 : n < 20 ? 3 : 4;
    const wd = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][d.getDay()];
    out.push({ wd, n, lv, d: d.getDate(), today: i === 0 });
  }
  const max = Math.max(1, ...out.map(o => o.n));
  return `<div class="heat">
    <div class="heat-h"><span class="kicker">Nhịp học ${days} ngày</span>
      <span class="muted">Đỉnh ${max} hoạt động/ngày · ${out.filter(o => o.n).length}/${days} ngày có học</span></div>
    <div class="heat-cells">${out.map(o => `<div class="hc l${o.lv}${o.today ? ' now' : ''}" title="${o.d}: ${o.n} hoạt động">
      <b>${o.n || ''}</b><span>${o.today ? 'nay' : o.wd}</span></div>`).join('')}</div>
    <p class="muted" style="font-size:11px;margin:6px 0 0">Mỗi ô là một ngày: số trong ô là số hoạt động (câu trả lời, ca học, lượt thi). Ô đậm = ngày học dày.</p>
  </div>`;
}

/* ---------- bảng kế hoạch cho trang tiến độ ---------- */
function planCard() {
  const rows = topicStats();
  const weak = weakTopics(3);
  const boxes = srsBoxes();
  const total = boxes.reduce((a, b) => a + b, 0);
  return `<div class="plan">
    <div class="plan-h"><span class="kicker">Việc nên làm tiếp</span>
      <span class="muted">Tính từ ${total} câu bạn đã trả lời</span></div>
    <div class="plan-grid">
      <div class="plan-col">
        <h4>Chủ đề cần vá</h4>
        ${weak.length ? weak.map(w => {
          const fs = firstSessionOfTopic(w.id);
          const href = fs ? sessionHref(fs.d.n, fs.s.n) : '#/';
          return `<div class="plan-row">
            <span class="plan-n">${w.id}</span>
            <div><b>${w.name}</b><span class="muted">${w.n ? `${w.ok}/${w.n} câu đúng` : 'chưa làm câu nào'}</span></div>
            <a class="plan-a" href="${href}">Học ca →</a>
          </div>`;
        }).join('') : '<p class="muted" style="font-size:12px">Chưa đủ dữ liệu — làm thêm vài đề để máy chẩn đoán.</p>'}
      </div>
      <div class="plan-col">
        <h4>Hộp ôn cách quãng</h4>
        <div class="srs-bars">
          ${SRS_DAYS.map((d, i) => `<div class="srs-row">
            <span class="srs-k">Hộp ${i + 1} · ${d ? d + ' ngày' : 'hôm nay'}</span>
            <span class="srs-bar"><i style="width:${total ? Math.max(2, boxes[i] / total * 100) : 0}%"></i></span>
            <span class="srs-v">${boxes[i]}</span>
          </div>`).join('')}
        </div>
        <p class="muted" style="font-size:11.5px;margin-top:8px">Trả lời đúng thì câu lên hộp cao hơn và lâu mới hỏi lại; sai thì về hộp 1 và hỏi lại ngay hôm nay.</p>
      </div>
    </div>
  </div>`;
}

/* ---------- phiên học hôm nay: 3 việc, đo được ---------- */
function nextSessionLink() {
  for (const d of DAYS) for (const s of d.sessions)
    if (!doneMap()[sid(d.n, s.n)]) return sessionHref(d.n, s.n);
  return '#/review';
}
function routineState() {
  const t0 = new Date(); t0.setHours(0, 0, 0, 0);
  const from = t0.getTime();
  const ansN = Object.keys(state.ans || {}).filter(k => {
    const a = ansOf(k);
    return a && typeof a.at === 'number' && a.at >= from;
  }).length;
  const lesN = Object.keys(state.doneAt || {}).filter(k => state.doneAt[k] >= from).length;
  const runN = (state.runs || []).filter(r => r.at >= from).length;
  const goal = state.goal || 20;
  return [
    { k: 'Ôn tập', need: Math.min(10, goal), have: ansN, href: '#/review', unit: 'câu' },
    { k: 'Học một ca', need: 1, have: lesN, href: nextSessionLink(), unit: 'ca' },
    { k: 'Thi một lượt', need: 1, have: runN, href: '#/exam', unit: 'lượt' }
  ];
}
function routineCard() {
  const rows = routineState();
  const done = rows.filter(r => r.have >= r.need).length;
  if (done === rows.length) {
    return `<div class="routine all"><div class="rt-h"><span class="kicker">Phiên hôm nay</span>
      <b>Đủ 3 việc — chốt sổ hôm nay.</b></div>
      <p class="muted">Mai quay lại: câu đến hạn sẽ tự xếp hàng vào mục Ôn cách quãng.</p></div>`;
  }
  return `<div class="routine"><div class="rt-h"><span class="kicker">Phiên hôm nay · ${done}/3 việc</span>
    <span class="rt-bar"><i style="width:${done / rows.length * 100}%"></i></span></div>
    <div class="rt-rows">${rows.map(r => {
      const ok = r.have >= r.need;
      return `<a class="rt-row${ok ? ' ok' : ''}" href="${r.href}">
        <span class="rt-tick">${ok ? '✓' : ''}</span>
        <span class="rt-k">${r.k}</span>
        <span class="rt-v">${Math.min(r.have, r.need)}/${r.need} ${r.unit}</span>
        ${ok ? '' : '<span class="rt-go">làm →</span>'}
      </a>`;
    }).join('')}</div></div>`;
}

/* =========================================================
   LƯU BÀI THI ĐANG LÀM
========================================================= */
function examSnapshot(EX) {
  if (!EX) return null;
  return { ids: EX.qs.map(q => q.id), picks: EX.picks, t0: EX.t0, left: EX.left, done: EX.done, label: EX.label || '' };
}
function examPersist(EX) {
  state.exam = examSnapshot(EX);
  save();
}
function examRestore() {
  const s = state.exam;
  if (!s || s.done || !s.ids) return null;
  const qs = s.ids.map(id => ALLQ.find(q => q.id === id)).filter(Boolean);
  if (qs.length < 3) return null;
  const left = s.left || 0;
  if (left <= 0) return null;
  return { qs, picks: s.picks || {}, left, t0: Date.now() - (EXAM_SEC - left) * 1000, done: false, report: null, label: s.label || '' };
}
function examClear() { delete state.exam; save(); }

/* Gắn hành động cho nút trong examBanner(). Gọi ngay sau khi chèn HTML. */
function examBannerBind() {
  const r = $('#examResume'), d = $('#examDrop');
  if (r) r.onclick = () => go('#/exam');
  if (d) d.onclick = () => {
    uiConfirm('Bỏ đề đang làm', 'Xoá đề và toàn bộ đáp án đã chọn?', () => {
      if (typeof examClear === 'function') examClear();
      EXAM = null; render();
    }, { danger: true, okText: 'Bỏ đề' });
  };
}

function examBanner(EX) {
  setTimeout(examBannerBind, 0);
  if (!EX) return '';
  const n = Object.keys(EX.picks || {}).length;
  return `<div class="exam-resume">
    <span class="kicker">Đang có đề làm dở</span>
    <b>${EX.qs.length} câu · đã trả lời ${n} · còn ${Math.floor(EX.left / 60)} phút</b>
    <span>
      <button class="btn sm" id="examResume">Làm tiếp</button>
      <button class="btn ghost sm" id="examDrop">Bỏ đề này</button>
    </span>
  </div>`;
}

/* =========================================================
   THANH TÌM KIẾM — mở rộng phạm vi, điều hướng bằng bàn phím
========================================================= */
function paletteIndex() {
  const out = [
    { g: 'Công cụ', t: 'Máy giải 16 dạng bài', href: '#/calc', k: 'may giai solver bai tap' },
    { g: 'Công cụ', t: 'Mạch tự dựng', href: '#/build', k: 'mach tu dung dien tro noi tiep song song' },
    { g: 'Công cụ', t: 'Phòng thí nghiệm · 4 bàn', href: '#/lab', k: 'phong thi nghiem thuc hanh do dien tro tieu cu archimedes nhiet' },
    { g: 'Công cụ', t: 'Ngân hàng đề', href: '#/papers', k: 'de thi chuyen hsg pdf' },
    { g: 'Công cụ', t: 'Thi thử 15 câu', href: '#/exam', k: 'thi thu de 15 cau 20 phut' },
    { g: 'Công cụ', t: 'Ôn cách quãng', href: '#/review', k: 'on cach quang cau sai' },
    { g: 'Công cụ', t: 'Bài giải mẫu', href: '#/solve', k: 'bai giai mau tu luan' },
    { g: 'Công cụ', t: 'Flashcard công thức', href: '#/flash', k: 'flashcard cong thuc' },
    { g: 'Công cụ', t: 'Tạo phiếu in', href: '#/sheet', k: 'phieu in de cho lop giao vien' },
    { g: 'Công cụ', t: 'Tiến độ học tập', href: '#/stats', k: 'tien do thong ke' }
  ];
  DAYS.forEach(d => d.sessions.forEach(s => out.push({
    g: 'Bài học', t: s.title, d: `Ngày ${String(d.n).padStart(2, '0')} · ${s.label}`,
    href: sessionHref(d.n, s.n), k: `ngay ${d.n} ${s.title} ${d.title}`
  })));
  QA.forEach(x => out.push({ g: 'Hỏi đáp', t: x.q, href: '#/qa?q=' + encodeURIComponent(x.q), k: x.k }));
  NOTES.forEach(n => n.rows.forEach(([a, b]) => out.push({
    g: 'Công thức', t: a, d: b.replace(/<[^>]+>/g, ''), href: '#/notes?q=' + encodeURIComponent(a), k: a + ' ' + b.replace(/<[^>]+>/g, ' ')
  })));
  SOLVE.forEach((s, i) => out.push({ g: 'Bài giải', t: s.title, d: `Chủ đề ${s.t}`, href: '#/solve/' + i, k: s.title + ' ' + s.problem }));
  ALLQ.forEach(q => out.push({
    g: 'Câu hỏi', t: q.q.replace(/<[^>]+>/g, '').slice(0, 90), d: `Chủ đề ${q.t} · ${TYPE_LABEL[qType(q)] || 'trắc nghiệm'}`,
    href: '#/exam', act: q.id, k: q.q.replace(/<[^>]+>/g, '') + ' ' + (q.e || '') + ' cau hoi luyen'
  }));
  PAPER_BANK.forEach(p => out.push({
    g: 'Đề thi', t: `${p.reg}${p.y ? ' · ' + p.y : ''}`, d: p.note, href: '#/papers',
    k: `${p.reg} ${p.note} ${p.y || ''} de thi ${PAPER_KINDS[p.kind]}`
  }));
  /* trường học: điều hướng + bài mẫu + bài tự soạn (đọc trực tiếp từ state) */
  out.push({ g: 'Tự học', t: 'Học hôm nay', d: 'việc cần làm · chuỗi ngày', href: '#/study', k: 'hoc hom nay dashboard viec can lam chuoi ngay hom nay hoc gi' });
  out.push({ g: 'Tự học', t: 'Thẻ ghi nhớ', d: 'lặp lại cách quãng', href: '#/cards', k: 'the ghi nho flashcard on cach quang spaced repetition' });
  out.push({ g: 'Tự học', t: 'Luyện đề tự tạo', d: 'mọi lớp · mọi môn', href: '#/practice', k: 'luyen de tu tao de kiem tra cau hoi on tap' });
  out.push({ g: 'Tự học', t: 'Kế hoạch học tới ngày thi', d: 'chia bài theo ngày', href: '#/plan', k: 'ke hoach hoc lich on thi deadline' });
  out.push({ g: 'Tự học', t: 'Đồng hồ tập trung', d: '15 · 25 · 45 · 50 phút', href: '#/focus', k: 'dong ho tap trung pomodoro hen gio hoc' });
  out.push({ g: 'Tự học', t: 'Tiến độ tổng · báo cáo', d: 'thời gian · độ chính xác', href: '#/progress', k: 'tien do bao cao thong ke phut hoc do chinh xac' });
  out.push({ g: 'Trường học', t: 'Khoá học lớp 1–12', d: 'chọn lớp, chọn môn', href: '#/subjects', k: 'truong hoc khoa hoc lop 1 2 3 4 5 6 7 8 9 10 11 12 mon' });
  out.push({ g: 'Trường học', t: 'Kho tệp của tôi', d: 'ảnh · PDF · Word · bảng tính', href: '#/files', k: 'kho tep tai len upload file anh pdf word excel' });
  out.push({ g: 'Trường học', t: 'Bài của tôi', d: 'bài tự soạn', href: '#/mine', k: 'bai cua toi tu soan studio' });
  if (typeof allLessons === 'function' && typeof SUBJECTS !== 'undefined') {
    const nm = id => { const x = SUBJECTS.find(s => s.id === id); return x ? x.name : id; };
    allLessons().forEach(l => out.push({
      g: 'Bài lớp ' + l.g, t: l.t, d: nm(l.s) + (l.own ? ' · bài tự soạn' : ''),
      href: '#/read/' + l.id, k: `${l.t} ${nm(l.s)} lop ${l.g} ${(l.aim || '')} ${(l.tag || '')} bai hoc doc`
    }));
  }
  (window.__filesCache || []).forEach(f => out.push({
    g: 'Tệp', t: f.name, d: fileSizeCached(f.size), href: '#/files?f=' + f.id,
    k: `${f.name} tep tai lieu file anh pdf word ${f.name.replace(/\.[a-z0-9]+$/i, '')}`
  }));
  return out.map(o => Object.assign(o, { n: norm(o.t + ' ' + (o.k || '') + ' ' + (o.d || '')) }));
}

let PAL = null;
function openPalette() {
  if (PAL && document.body.contains(PAL)) { PAL.querySelector('#ovq').focus(); return; }
  PAL = null;                        /* lớp phủ cũ bị gỡ tay thì mở lại được */
  const idx = PAL_INDEX_CACHE || (PAL_INDEX_CACHE = paletteIndex());
  const d = document.createElement('div');
  d.className = 'overlay';
  d.innerHTML = `<div class="ov-panel" role="dialog" aria-label="Bảng lệnh">
    <div class="ov-in">
      <svg viewBox="0 0 16 16" style="width:15px;height:15px;stroke:#8b8478;fill:none;stroke-width:1.6"><circle cx="7" cy="7" r="4.6"/><path d="M10.5 10.5 14 14"/></svg>
      <input id="ovq" placeholder="Gõ để tìm bài học, công thức, đề, dạng bài…" autocomplete="off">
      <span class="kicker">↑↓ · ENTER · ESC</span>
    </div>
    <div class="ov-body" id="ovbody"></div>
  </div>`;
  document.body.appendChild(d); PAL = d;
  const input = $('#ovq', d);
  input.focus();
  let sel = 0, rows = [];
  const close = () => { d.remove(); PAL = null; };
  d.onclick = e => { if (e.target === d) close(); };
  const render = () => {
    const q = input.value.trim();
    const k = toks(q);
    if (!k.length) {
      rows = idx.filter(o => o.g === 'Công cụ').slice(0, 8);
    } else {
      rows = idx.map(o => {
        let sc = 0;
        k.forEach(w => { if (o.n.includes(w)) sc += o.t.toLowerCase().includes(w) ? 3 : 1; });
        if (q && norm(o.t).includes(norm(q))) sc += 6;       /* khớp cả cụm thì lên đầu */
        if (o.act) sc -= 0.5;                          /* câu hỏi lẻ xếp sau bài học */
        return { o, sc };
      }).filter(x => x.sc > 0).sort((a, b) => b.sc - a.sc).slice(0, 16).map(x => x.o);
    }
    sel = 0;
    paint();
  };
  const paint = () => {
    $('#ovbody', d).innerHTML = rows.length
      ? `<div class="ov-sec">${input.value.trim() ? rows.length + ' kết quả' : 'Đi nhanh'}</div>` +
        rows.map((r, i) => `<div class="ov-row${i === sel ? ' on' : ''}" data-href="${r.href}"${r.act ? ` data-act="${r.act}"` : ''}>
          <span class="k">${r.g}</span><span class="t">${esc(r.t)}</span><span class="d">${r.act ? '↵ luyện ngay' : esc((r.d || '').slice(0, 60))}</span></div>`).join('')
      : '<div class="ov-sec">Không thấy. Thử: thấu kính, mạch cầu, hệ số góc, Bessel…</div>';
    $$('.ov-row', d).forEach((r, i) => {
      r.onmouseenter = () => { sel = i; paint(); };
      r.onclick = () => {
        const h = r.dataset.href, qid = r.dataset.act ? +r.dataset.act : null;
        close();
        if (qid) { const q = ALLQ.find(x => x.id === qid); if (q) drillQuestions([q], 'câu đã chọn'); }
        else go(h);
      };
    });
  };
  input.oninput = render;
  input.onkeydown = e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(rows.length - 1, sel + 1); paint(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); paint(); }
    else if (e.key === 'Enter') {
      const r = rows[sel]; if (!r) return;
      close();
      if (r.act) { const q = ALLQ.find(x => x.id === r.act); if (q) drillQuestions([q], 'câu đã chọn'); }
      else go(r.href);
    }
  };
  document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc); } });
  render();
}
let PAL_INDEX_CACHE = null;

/* =========================================================
   NÚT "LUYỆN CHỦ ĐỀ" BẤT KỲ ĐÂU
========================================================= */
function mountTopicDrills(root) {
  $$('[data-drill-topic]', root || document).forEach(a => {
    a.onclick = e => {
      e.preventDefault();
      const t = +a.dataset.drillTopic;
      drillExam([t], 10, 'Chủ đề ' + t);
    };
  });
}
