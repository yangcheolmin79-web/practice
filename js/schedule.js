// ===== 📅 일정: 월 달력 + 날짜별 일정 =====
App.programs.push({
  id: 'schedule', icon: '📅', name: '일정 관리', group: '업무',
  desc: '시승·출고·상담·연락 일정을 달력으로',
  state: { ym: null, sel: null },

  render(el) {
    const S = Store.data;
    const st = this.state;
    if (!st.ym) st.ym = D.today().slice(0, 7);
    if (!st.sel) st.sel = D.today();

    const [y, m] = st.ym.split('-').map(Number);
    const first = new Date(y, m - 1, 1);
    const days = new Date(y, m, 0).getDate();
    const startPad = first.getDay();
    const cells = [];
    for (let i = 0; i < startPad; i++) cells.push(null);
    for (let d = 1; d <= days; d++) cells.push(`${st.ym}-${String(d).padStart(2, '0')}`);

    const byDate = {};
    S.events.forEach(e => (byDate[e.date] ||= []).push(e));
    const selEvents = (byDate[st.sel] || []).sort((a, b) => a.time.localeCompare(b.time));
    const upcoming = S.events.filter(e => D.diff(e.date) >= 0).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).slice(0, 6);

    el.innerHTML = `
      ${pageHead('📅', '일정 관리', '날짜를 누르면 그날 일정이 보여요', '<button class="btn primary" data-add>＋ 일정 추가</button>')}

      <div class="schedule-layout">
        <section class="panel">
          <div class="cal-head">
            <button class="icon-btn" data-month="-1" aria-label="이전 달">◀</button>
            <h3>${y}년 ${m}월</h3>
            <button class="icon-btn" data-month="1" aria-label="다음 달">▶</button>
            <button class="btn ghost small" data-today>오늘</button>
          </div>
          <div class="cal">
            ${['일', '월', '화', '수', '목', '금', '토'].map((w, i) => `<div class="cal-w ${i === 0 ? 'sun' : i === 6 ? 'sat' : ''}">${w}</div>`).join('')}
            ${cells.map((c, i) => c ? `
              <button class="cal-d ${c === D.today() ? 'today' : ''} ${c === st.sel ? 'sel' : ''} ${i % 7 === 0 ? 'sun' : i % 7 === 6 ? 'sat' : ''}" data-day="${c}">
                <span class="num">${Number(c.slice(8))}</span>
                <span class="dots">${(byDate[c] || []).slice(0, 3).map(e => `<i class="dot t-${esc(e.type)}"></i>`).join('')}</span>
              </button>` : '<div></div>').join('')}
          </div>
          <div class="legend">${['시승', '출고', '상담', '연락', '기타'].map(t => `<span><i class="dot t-${t}"></i>${t}</span>`).join('')}</div>
        </section>

        <div class="side-col">
          <section class="panel">
            <div class="panel-head"><h3>${esc(D.pretty(st.sel))}</h3><span class="muted small">${selEvents.length}건</span></div>
            ${selEvents.length ? `<ul class="timeline">${selEvents.map(e => `
              <li class="clickable" data-edit="${e.id}"><span class="time">${esc(e.time)}</span><span class="tag t-${esc(e.type)}">${esc(e.type)}</span>${esc(e.title)}</li>`).join('')}</ul>`
              : '<p class="empty">일정이 없어요</p>'}
          </section>
          <section class="panel">
            <div class="panel-head"><h3>다가오는 일정</h3></div>
            <ul class="timeline">${upcoming.map(e => `
              <li class="clickable" data-edit="${e.id}"><span class="time">${esc(D.relative(e.date))}</span><span class="tag t-${esc(e.type)}">${esc(e.type)}</span>${esc(e.title)}</li>`).join('')}</ul>
          </section>
        </div>
      </div>`;

    el.querySelectorAll('[data-month]').forEach(b => b.addEventListener('click', () => {
      const d = new Date(y, m - 1 + Number(b.dataset.month), 1);
      st.ym = D.str(d).slice(0, 7); App.refresh();
    }));
    el.querySelector('[data-today]').addEventListener('click', () => { st.ym = D.today().slice(0, 7); st.sel = D.today(); App.refresh(); });
    el.querySelectorAll('[data-day]').forEach(b => b.addEventListener('click', () => { st.sel = b.dataset.day; App.refresh(); }));
    el.querySelector('[data-add]').addEventListener('click', () => this.edit(null, st.sel));
    el.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => this.edit(b.dataset.edit)));
  },

  edit(id, date) {
    const S = Store.data;
    const e = S.events.find(x => x.id === id) || { date: date || D.today(), time: '10:00', type: '상담' };
    openForm({
      title: id ? '일정 수정' : '일정 추가',
      fields: [
        { name: 'title', label: '내용', value: e.title, required: true, full: true, placeholder: '예) 홍*동 고객 시승' },
        { name: 'date', label: '날짜', type: 'date', value: e.date },
        { name: 'time', label: '시간', type: 'time', value: e.time },
        { name: 'type', label: '종류', type: 'select', value: e.type, options: ['시승', '출고', '상담', '연락', '기타'] },
      ],
      onSubmit: v => {
        if (id) Object.assign(e, v); else S.events.push({ id: Store.newId(), ...v });
        this.state.sel = v.date; this.state.ym = v.date.slice(0, 7);
        Store.save(); App.refresh(); toast('일정을 저장했어요');
      },
      onDelete: id ? () => { S.events = S.events.filter(x => x.id !== id); Store.save(); App.refresh(); toast('삭제했어요'); } : null,
    });
  },
});
