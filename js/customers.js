// ===== 👥 고객 관리: 등록·검색·수정·삭제 =====
App.programs.push({
  id: 'customers', icon: '👥', name: '고객 관리', group: '영업',
  desc: '고객 정보와 상담 메모, 다음 연락일을 한곳에서',
  state: { q: '', stage: '전체', sort: 'next' },

  render(el) {
    const S = Store.data;
    const st = this.state;

    let list = S.customers.filter(c => {
      const hay = `${c.name} ${c.phone} ${c.car} ${c.memo}`.toLowerCase();
      return (st.stage === '전체' || c.stage === st.stage) && hay.includes(st.q.toLowerCase());
    });
    list.sort((a, b) => st.sort === 'next'
      ? (a.next || '9999').localeCompare(b.next || '9999')
      : (b.created || '').localeCompare(a.created || ''));

    el.innerHTML = `
      ${pageHead('👥', '고객 관리', '고객 정보와 상담 메모, 다음 연락일을 한곳에서 관리해요', '<button class="btn primary" data-add>＋ 고객 등록</button>')}

      <div class="notice-bar">🔒 시연용이에요. 이 화면의 데이터는 <strong>지금 쓰는 브라우저에만</strong> 저장돼요. 실제 고객 정보는 넣지 마세요.</div>

      <section class="panel">
        <div class="toolbar">
          <input class="search" type="search" placeholder="🔍 이름·차종·메모 검색" value="${esc(st.q)}" data-q>
          <div class="chips">
            ${['전체', ...STAGES].map(s => `<button class="chip ${st.stage === s ? 'on' : ''}" data-stage="${s}">${s}
              <span class="chip-n">${s === '전체' ? S.customers.length : S.customers.filter(c => c.stage === s).length}</span></button>`).join('')}
          </div>
          <select data-sort class="select-sm">
            <option value="next" ${st.sort === 'next' ? 'selected' : ''}>연락일 빠른 순</option>
            <option value="new" ${st.sort === 'new' ? 'selected' : ''}>최근 등록 순</option>
          </select>
        </div>

        ${list.length ? `
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>고객</th><th>연락처</th><th>관심 차종</th><th>단계</th><th>다음 연락</th><th>메모</th><th></th></tr></thead>
            <tbody>
              ${list.map(c => `
              <tr>
                <td><strong>${esc(c.name)}</strong></td>
                <td class="muted">${esc(c.phone)}</td>
                <td>${esc(c.car)}</td>
                <td><span class="stage s-${esc(c.stage)}">${esc(c.stage)}</span></td>
                <td><span class="due ${c.next && D.diff(c.next) < 0 && c.stage !== '출고완료' ? 'late' : ''}">${esc(D.relative(c.next))}</span></td>
                <td class="memo">${esc(c.memo)}</td>
                <td class="row-actions">
                  <button class="icon-btn" title="안내 문자 만들기" data-msg="${c.id}">💬</button>
                  <button class="icon-btn" title="수정" data-edit="${c.id}">✏️</button>
                </td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>` : '<p class="empty big">조건에 맞는 고객이 없어요</p>'}
      </section>`;

    // 검색 (글자 칠 때마다, 커서 위치 유지)
    const q = el.querySelector('[data-q]');
    q.addEventListener('input', () => {
      st.q = q.value; App.refresh();
      const nq = document.querySelector('[data-q]'); nq.focus(); nq.setSelectionRange(nq.value.length, nq.value.length);
    });
    el.querySelectorAll('[data-stage]').forEach(b => b.addEventListener('click', () => { st.stage = b.dataset.stage; App.refresh(); }));
    el.querySelector('[data-sort]').addEventListener('change', e => { st.sort = e.target.value; App.refresh(); });
    el.querySelector('[data-add]').addEventListener('click', () => this.edit());
    el.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => this.edit(b.dataset.edit)));
    el.querySelectorAll('[data-msg]').forEach(b => b.addEventListener('click', () => {
      const c = S.customers.find(x => x.id === b.dataset.msg);
      App.prefillMessage = { name: c.name, car: c.car };
      location.hash = 'automation';
    }));
  },

  edit(id) {
    const S = Store.data;
    const c = S.customers.find(x => x.id === id) || { stage: '신규', next: D.today() };
    openForm({
      title: id ? '고객 정보 수정' : '새 고객 등록',
      fields: [
        { name: 'name', label: '이름', value: c.name, required: true, placeholder: '예) 홍*동' },
        { name: 'phone', label: '연락처', value: c.phone, placeholder: '010-0000-0000' },
        { name: 'car', label: '관심 차종', type: 'select', value: c.car, options: ['쏘렌토', '스포티지', '카니발', '셀토스', 'K5', 'K8', 'EV3', 'EV6', 'EV9', '레이', '모닝', '기타'] },
        { name: 'stage', label: '진행 단계', type: 'select', value: c.stage, options: STAGES },
        { name: 'next', label: '다음 연락일', type: 'date', value: c.next },
        { name: 'memo', label: '메모', type: 'textarea', value: c.memo, full: true, placeholder: '상담 내용, 특이사항' },
      ],
      onSubmit: v => {
        if (id) Object.assign(c, v);
        else S.customers.push({ id: Store.newId(), created: D.today(), ...v });
        Store.save(); App.refresh(); toast(id ? '수정했어요' : '고객을 등록했어요');
      },
      onDelete: id ? () => {
        S.customers = S.customers.filter(x => x.id !== id); Store.save(); App.refresh(); toast('삭제했어요');
      } : null,
    });
  },
});
