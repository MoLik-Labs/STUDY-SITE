/* =========================================================
   TRANG VẬT LÍ · #/physics
   ---------------------------------------------------------
   Trang vào của môn. Chỉ bốn việc, theo thứ tự:
     1. đang ở đâu trong lộ trình, ca tiếp theo là gì
     2. các công cụ, nhóm theo việc cần làm
     3. công thức đã thuộc và chủ đề cần ôn lại
     4. tiến độ từng giai đoạn
   Mọi con số lấy từ trạng thái hiện có; không có số liệu cứng.
   ========================================================= */

/* Danh mục công cụ là dữ liệu, để trang này không lệch khỏi các route thật.
   `need` nói khi nào nên mở công cụ đó. Tên gọi khớp tiêu đề trong từng màn. */
const PH_TOOLS = [
  {
    group: 'Giải bài',
    items: [
      { href: '#/calc', name: 'Máy giải đề', need: 'Nhập số liệu, ra lời giải và hình vẽ' },
      { href: '#/special', name: 'Đọc đề tự động', need: 'Dán nguyên đề, máy tìm đại lượng và định luật' },
      { href: '#/solve', name: 'Bài giải mẫu', need: 'Bài tự luận mở dần theo từng bước' },
    ],
  },
  {
    group: 'Mạch điện',
    items: [
      { href: '#/build', name: 'Bảng mạch', need: 'Gõ công thức hoặc kéo thả linh kiện' },
      { href: '#/builder', name: 'Mạch tự dựng', need: 'Thêm bớt điện trở, nối tiếp hoặc song song' },
    ],
  },
  {
    group: 'Thực hành',
    items: [
      { href: '#/lab', name: 'Phòng thí nghiệm', need: 'Bốn bàn thực hành, đo đạc ngay trên màn hình' },
      { href: '#/sim', name: 'Mô phỏng', need: 'Xem hiện tượng chạy thay vì chỉ đọc công thức' },
    ],
  },
  {
    group: 'Ôn tập',
    items: [
      { href: '#/flash', name: 'Thẻ công thức', need: 'Ôn theo hộp lặp lại cách quãng' },
      { href: '#/review', name: 'Ôn đúng lúc', need: 'Câu đến hạn được hỏi lại trước khi quên' },
      { href: '#/papers', name: 'Luyện đề', need: 'Đề tự tạo, chấm theo chủ đề' },
      { href: '#/exam', name: 'Đề thi thử', need: 'Bốc đề ngẫu nhiên, nộp bài có bảng điểm' },
      { href: '#/qa', name: 'Hỏi đáp', need: 'Ngân hàng câu hỏi có đáp án' },
    ],
  },
  {
    group: 'Tra cứu',
    items: [
      { href: '#/notes', name: 'Sổ tay công thức', need: 'Tra nhanh công thức của cả chương trình' },
      { href: '#/library', name: 'Bài giảng', need: 'Bài giảng chọn lọc, xếp theo chủ đề' },
      { href: '#/sheet', name: 'Phiếu in', need: 'Soạn phiếu bài tập để in' },
      { href: '#/stats', name: 'Thống kê', need: 'Kết quả làm bài và tiến độ' },
    ],
  },
];

/* Chủ đề yếu nhất, tính từ đáp án thật. Dưới ba câu thì chưa đủ dữ liệu để gọi
   là "yếu"; nói khác đi sẽ đưa học sinh đi ôn những thứ họ đã thuộc. */
function phWeakTopics(limit) {
  /* Đáp án lưu theo mã câu hỏi, không kèm chủ đề; chủ đề tra từ ngân hàng câu hỏi. */
  const topicOf = {};
  (typeof QS !== 'undefined' ? QS : []).forEach(q => { topicOf[q.id] = q.t; });
  const stat = {};
  TOPICS.forEach(t => { stat[t.id] = { id: t.id, name: t.name, n: 0, ok: 0 }; });
  Object.keys(state.ans || {}).forEach(k => {
    const a = ansOf(k);
    if (!a) return;
    let tp = topicOf[k];
    if (tp === undefined) {
      /* thẻ công thức có mã bắt đầu bằng số chủ đề */
      const m = String(k).match(/^t(\d+)/);
      if (m) tp = +m[1];
    }
    if (tp === undefined || !stat[tp]) return;
    stat[tp].n++;
    if (a.ok) stat[tp].ok++;
  });
  const rows = Object.keys(stat).map(k => stat[k]).filter(r => r.n >= 3);
  rows.forEach(r => { r.rate = r.ok / r.n; });
  rows.sort((a, b) => a.rate - b.rate || b.n - a.n);
  return rows.slice(0, limit || 3);
}

function renderPhysics() {
  const en = i18nLang() === 'en';
  const T = (vi, e) => (en ? e : vi);
  const dc = doneCount();
  const pct = TOTAL_SESS ? Math.round(dc / TOTAL_SESS * 100) : 0;
  const next = (() => {
    for (const d of DAYS) {
      for (const s of d.sessions) {
        if (!doneMap()[sid(d.n, s.n)]) return { d, s };
      }
    }
    return null;
  })();
  const weak = phWeakTopics(3);
  const cards = (state.cards || []).length;
  const mastered = (state.cards || []).filter(c => (c.box || 0) >= 4).length;

  const phaseRows = ['I', 'II', 'III', 'IV'].map(ph => {
    const days = DAYS.filter(d => d.phase === ph);
    const all = days.reduce((a, d) => a + d.sessions.length, 0);
    const done = days.reduce((a, d) => a + dayDone(d), 0);
    return { ph, all, done, pct: all ? Math.round(done / all * 100) : 0 };
  });

  $('#main').innerHTML = `<section class="wrap hub">
    <header class="hub-head">
      <h1>${T('Vật lí', 'Physics')}</h1>
      <p class="hub-sub">${T(`Đã học ${dc} / ${TOTAL_SESS} ca · ${pct}%`, `${dc} / ${TOTAL_SESS} sessions done · ${pct}%`)}</p>
      <div class="hub-bar" aria-hidden="true"><i style="width:${pct}%"></i></div>
    </header>

    ${next ? `<a class="hub-next" href="${sessionHref(next.d.n, next.s.n)}">
      <span class="hub-label">${T('Ca tiếp theo', 'Next session')} · ${T('ngày', 'day')} ${String(next.d.n).padStart(2, '0')}</span>
      <span class="hub-next-t">${esc(next.s.title)}</span>
    </a>` : `<p class="hub-next hub-next-done">${T('Đã đánh dấu xong cả lộ trình.', 'Every session is marked done.')}</p>`}

    <section class="hub-sec">
      <h2>${T('Lộ trình', 'Plan')}</h2>
      <ol class="hub-phases">
        ${phaseRows.map(r => `<li class="hub-phase">
          <span class="hub-phase-k">${T('Giai đoạn', 'Phase')} ${r.ph}</span>
          <span class="hub-phase-d">${esc(PHASES[r.ph].s)}</span>
          <span class="hub-phase-n">${r.done}/${r.all}</span>
          <span class="hub-phase-bar"><i style="width:${r.pct}%"></i></span>
        </li>`).join('')}
      </ol>
    </section>

    <section class="hub-sec">
      <h2>${T('Công cụ', 'Tools')}</h2>
      <div class="hub-groups">
        ${PH_TOOLS.map(g => `<div class="hub-group">
          <h3>${g.group}</h3>
          <ul>
            ${g.items.map(it => `<li><a href="${it.href}">
              <span class="hub-name">${it.name}</span>
              <span class="hub-need">${it.need}</span>
            </a></li>`).join('')}
          </ul>
        </div>`).join('')}
      </div>
    </section>

    <div class="hub-two">
      <section class="hub-sec">
        <h2>${T('Công thức đã thuộc', 'Formulas learned')}</h2>
        <p class="hub-big">${mastered}<span> / ${cards}</span></p>
        <p class="hub-note">${T('Thẻ được tính là thuộc sau bốn lần trả lời đúng liên tiếp.', 'A card counts as learned after four correct answers in a row.')}</p>
        <a class="hub-link" href="#/flash">${T('Ôn thẻ', 'Review cards')} →</a>
      </section>

      <section class="hub-sec">
        <h2>${T('Cần ôn lại', 'Needs review')}</h2>
        ${weak.length ? `<ul class="hub-weak">${weak.map(w => `<li>
            <span class="hub-name">${esc(w.name)}</span>
            <span class="hub-weak-r">${Math.round(w.rate * 100)}% · ${w.n} ${T('câu', 'questions')}</span>
          </li>`).join('')}</ul>`
        : `<p class="hub-note">${T('Chưa đủ dữ liệu. Sau ba câu trong một chủ đề, chủ đề đó xuất hiện ở đây, yếu nhất trước.', 'Not enough answers yet. After three answers in a topic, it appears here, weakest first.')}</p>`}
      </section>
    </div>
  </section>`;
}
