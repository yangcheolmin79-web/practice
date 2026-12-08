// ===== 🚗 재고·출고: 차종별 재고 수량과 상태 =====
App.programs.push({
  id: 'stock', icon: '🚗', name: '재고·출고', group: '차량',
  desc: '재고·전시차·출고예정 차량을 한눈에, 수량은 ＋/－로 바로 조정',
  state: { status: '전체' },

  render(el) {
    const S = Store.data;
    const st = this.state;
    const STATUS = ['재고', '전시', '출고예정'];
    const list = S.stock.filter(s => st.status === '전체' || s.status === st.status);
    const total = S.stock.reduce((a, s) => a + Number(s.qty), 0);
    const out = S.stock.filter(s => Number(s.qty) === 0);

    el.innerHTML = `
      ${pageHead('🚗', '재고·출고', '재고 수량은 ＋/－ 버튼으로 바로 바꿀 수 있어요', '<button class="btn primary" data-add>＋ 차량 추가</button>')}

      <section class="stat-grid">
        <div class="stat-card"><span class="stat-icon">📦</span><p class="stat-label">전체 대수</p><p class="stat-value">${total}<small>대</small></p></div>
        ${STATUS.map(x => `<div class="stat-card"><span class="stat-icon">${{ '재고': '🅿️', '전시': '✨', '출고예정': '🚚' }[x]}</span>
          <p class="stat-label">${x}</p><p class="stat-value">${S.stock.filter(s => s.status === x).reduce((a, s) => a + Number(s.qty), 0)}<small>대</small></p></div>`).join('')}
      </section>

      ${out.length ? `<div class="notice-bar warn">⚠️ 재고 없음: ${out.map(s => `<strong>${esc(s.model)} ${esc(s.trim)}</strong>`).join(', ')} — 추가 발주가 필요한지 확인하세요</div>` : ''}

      <section class="panel">
        <div class="toolbar">
          <div class="chips">${['전체', ...STATUS].map(x => `<button class="chip ${st.status === x ? 'on' : ''}" data-status="${x}">${x}</button>`).join('')}</div>
        </div>
        <div class="stock-grid">
          ${list.map(s => `
            <article class="stock-card ${Number(s.qty) === 0 ? 'empty-stock' : ''}">
              <div class="stock-top">
                <span class="stock-status st-${esc(s.status)}">${esc(s.status)}</span>
                <button class="icon-btn small" data-edit="${s.id}" title="수정">✏️</button>
              </div>
              <h4>${esc(s.model)}</h4>
              <p class="muted small">${esc(s.trim)}</p>
              <p class="color-line"><span class="swatch"></span>${esc(s.color)}</p>
              <div class="qty">
                <button class="qty-btn" data-qty="${s.id}" data-d="-1" aria-label="한 대 빼기">－</button>
                <strong>${s.qty}</strong><span>대</span>
                <button class="qty-btn" data-qty="${s.id}" data-d="1" aria-label="한 대 더하기">＋</button>
              </div>
            </article>`).join('') || '<p class="empty big">해당 차량이 없어요</p>'}
        </div>
      </section>`;

    el.querySelectorAll('[data-status]').forEach(b => b.addEventListener('click', () => { st.status = b.dataset.status; App.refresh(); }));
    el.querySelectorAll('[data-qty]').forEach(b => b.addEventListener('click', () => {
      const s = S.stock.find(x => x.id === b.dataset.qty);
      s.qty = Math.max(0, Number(s.qty) + Number(b.dataset.d)); Store.save(); App.refresh();
    }));
    el.querySelector('[data-add]').addEventListener('click', () => this.edit());
    el.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => this.edit(b.dataset.edit)));
  },

  edit(id) {
    const S = Store.data;
    const s = S.stock.find(x => x.id === id) || { status: '재고', qty: 1 };
    openForm({
      title: id ? '차량 정보 수정' : '차량 추가',
      fields: [
        { name: 'model', label: '차종', value: s.model, required: true, placeholder: '예) 쏘렌토' },
        { name: 'trim', label: '트림', value: s.trim, placeholder: '예) 하이브리드 시그니처' },
        { name: 'color', label: '색상', value: s.color, placeholder: '예) 스노우 화이트 펄' },
        { name: 'qty', label: '수량', type: 'number', value: s.qty },
        { name: 'status', label: '상태', type: 'select', value: s.status, options: ['재고', '전시', '출고예정'] },
      ],
      onSubmit: v => {
        v.qty = Math.max(0, Number(v.qty) || 0);
        if (id) Object.assign(s, v); else S.stock.push({ id: Store.newId(), ...v });
        Store.save(); App.refresh(); toast('저장했어요');
      },
      onDelete: id ? () => { S.stock = S.stock.filter(x => x.id !== id); Store.save(); App.refresh(); toast('삭제했어요'); } : null,
    });
  },
});
