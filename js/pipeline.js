// ===== 📝 상담·계약 보드: 고객을 단계별 칸에 놓고 끌어서 옮기기 =====
App.programs.push({
  id: 'pipeline', icon: '📝', name: '상담·계약 보드', group: '영업',
  desc: '신규 → 상담 → 견적 → 계약 → 출고완료, 카드를 끌어서 단계 이동',

  render(el) {
    const S = Store.data;

    el.innerHTML = `
      ${pageHead('📝', '상담·계약 보드', '고객 카드를 끌어다 놓으면 진행 단계가 바뀌어요. 휴대폰에서는 ◀ ▶ 버튼으로 옮기세요', '<a class="btn ghost" href="#customers">👥 고객 목록</a>')}
      <div class="board">
        ${STAGES.map((s, i) => {
          const cards = S.customers.filter(c => c.stage === s);
          return `
          <section class="column" data-col="${s}">
            <header><span class="stage s-${s}">${s}</span><span class="col-n">${cards.length}</span></header>
            <div class="cards">
              ${cards.map(c => `
                <article class="card" draggable="true" data-id="${c.id}">
                  <div class="card-top"><strong>${esc(c.name)}</strong><span class="car">${esc(c.car)}</span></div>
                  <p class="card-memo">${esc(c.memo)}</p>
                  <div class="card-foot">
                    <span class="due ${c.next && D.diff(c.next) < 0 && s !== '출고완료' ? 'late' : ''}">📞 ${esc(D.relative(c.next))}</span>
                    <span class="move">
                      ${i > 0 ? `<button class="icon-btn small" data-move="${c.id}" data-dir="-1" aria-label="이전 단계로">◀</button>` : ''}
                      ${i < STAGES.length - 1 ? `<button class="icon-btn small" data-move="${c.id}" data-dir="1" aria-label="다음 단계로">▶</button>` : ''}
                    </span>
                  </div>
                </article>`).join('') || '<p class="col-empty">여기로 끌어다 놓기</p>'}
            </div>
          </section>`;
        }).join('')}
      </div>`;

    const moveTo = (id, stage) => {
      const c = S.customers.find(x => x.id === id);
      if (!c || c.stage === stage) return;
      c.stage = stage; Store.save(); App.refresh();
      toast(`${c.name} 고객 → ${stage}`);
    };

    // 끌어다 놓기
    el.querySelectorAll('.card').forEach(card => {
      card.addEventListener('dragstart', e => { e.dataTransfer.setData('text/plain', card.dataset.id); card.classList.add('dragging'); });
      card.addEventListener('dragend', () => card.classList.remove('dragging'));
    });
    el.querySelectorAll('.column').forEach(col => {
      col.addEventListener('dragover', e => { e.preventDefault(); col.classList.add('over'); });
      col.addEventListener('dragleave', () => col.classList.remove('over'));
      col.addEventListener('drop', e => { e.preventDefault(); col.classList.remove('over'); moveTo(e.dataTransfer.getData('text/plain'), col.dataset.col); });
    });
    // 버튼으로 옮기기
    el.querySelectorAll('[data-move]').forEach(b => b.addEventListener('click', () => {
      const c = S.customers.find(x => x.id === b.dataset.move);
      moveTo(c.id, STAGES[STAGES.indexOf(c.stage) + Number(b.dataset.dir)]);
    }));
  },
});
