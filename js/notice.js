// ===== 📢 공지·자료실 =====
App.programs.push({
  id: 'notice', icon: '📢', name: '공지·자료실', group: '기타',
  desc: '프로모션 공지와 업무 자료를 모아두는 곳',
  state: { tag: '전체', open: null },

  render(el) {
    const S = Store.data;
    const st = this.state;
    const TAGS = ['프로모션', '업무', '교육'];
    const list = S.notices.filter(n => st.tag === '전체' || n.tag === st.tag).sort((a, b) => b.date.localeCompare(a.date));

    el.innerHTML = `
      ${pageHead('📢', '공지·자료실', '제목을 누르면 내용이 펼쳐져요', '<button class="btn primary" data-add>＋ 공지 쓰기</button>')}
      <section class="panel">
        <div class="toolbar"><div class="chips">${['전체', ...TAGS].map(t => `<button class="chip ${st.tag === t ? 'on' : ''}" data-tag="${t}">${t}</button>`).join('')}</div></div>
        <ul class="notice-list">
          ${list.map(n => `
            <li class="${st.open === n.id ? 'open' : ''}">
              <button class="notice-q" data-open="${n.id}" aria-expanded="${st.open === n.id}">
                <span class="ntag nt-${esc(n.tag)}">${esc(n.tag)}</span>
                <strong>${esc(n.title)}</strong>
                ${D.diff(n.date) >= -3 ? '<span class="new">NEW</span>' : ''}
                <span class="muted small date">${esc(D.pretty(n.date))}</span>
              </button>
              <div class="notice-a">
                <p>${esc(n.body).replace(/\n/g, '<br>')}</p>
                <button class="btn ghost small" data-edit="${n.id}">✏️ 수정</button>
              </div>
            </li>`).join('') || '<p class="empty big">공지가 없어요</p>'}
        </ul>
      </section>`;

    el.querySelectorAll('[data-tag]').forEach(b => b.addEventListener('click', () => { st.tag = b.dataset.tag; App.refresh(); }));
    el.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => { st.open = st.open === b.dataset.open ? null : b.dataset.open; App.refresh(); }));
    el.querySelector('[data-add]').addEventListener('click', () => this.edit());
    el.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => this.edit(b.dataset.edit)));
  },

  edit(id) {
    const S = Store.data;
    const n = S.notices.find(x => x.id === id) || { tag: '업무', date: D.today() };
    openForm({
      title: id ? '공지 수정' : '공지 쓰기',
      fields: [
        { name: 'title', label: '제목', value: n.title, required: true, full: true },
        { name: 'tag', label: '분류', type: 'select', value: n.tag, options: ['프로모션', '업무', '교육'] },
        { name: 'date', label: '날짜', type: 'date', value: n.date },
        { name: 'body', label: '내용', type: 'textarea', value: n.body, full: true },
      ],
      onSubmit: v => {
        if (id) Object.assign(n, v); else { const nid = Store.newId(); S.notices.push({ id: nid, ...v }); this.state.open = nid; }
        Store.save(); App.refresh(); toast('저장했어요');
      },
      onDelete: id ? () => { S.notices = S.notices.filter(x => x.id !== id); Store.save(); App.refresh(); toast('삭제했어요'); } : null,
    });
  },
});
