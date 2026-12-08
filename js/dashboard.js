// ===== 🏠 대시보드: 다른 프로그램 데이터를 모아서 한눈에 =====
App.programs.push({
  id: 'dashboard', icon: '🏠', name: '대시보드', group: '홈',
  desc: '오늘 할 일과 주요 숫자를 한눈에',

  render(el) {
    const S = Store.data;
    const today = D.today();
    const thisMonth = today.slice(0, 7);

    const active = S.customers.filter(c => ['상담', '견적'].includes(c.stage)).length;
    const contracts = S.customers.filter(c => c.stage === '계약').length;
    const callToday = S.customers.filter(c => c.next && c.next <= today && c.stage !== '출고완료');
    const todayEvents = S.events.filter(e => e.date === today).sort((a, b) => a.time.localeCompare(b.time));
    const weekDeliveries = S.events.filter(e => e.type === '출고' && D.diff(e.date) >= 0 && D.diff(e.date) <= 7).length;
    const monthSales = S.monthly[S.monthly.length - 1];
    const rate = Math.round((monthSales / S.target) * 100);

    const hour = new Date().getHours();
    const hello = hour < 12 ? '좋은 아침이에요' : hour < 18 ? '오후도 힘내세요' : '오늘도 수고 많으셨어요';

    // 단계별 고객 수 (상담 흐름 막대)
    const stageCounts = STAGES.map(s => ({ s, n: S.customers.filter(c => c.stage === s).length }));
    const maxStage = Math.max(1, ...stageCounts.map(x => x.n));

    el.innerHTML = `
      <section class="welcome">
        <div>
          <p class="welcome-date">${esc(D.pretty(today))}</p>
          <h2>${esc(S.settings.staff)}님, ${hello} 👋</h2>
          <p>오늘 일정 <strong>${todayEvents.length}건</strong>, 연락할 고객 <strong>${callToday.length}명</strong>이 있어요.</p>
        </div>
        <a href="#automation" class="btn light">🤖 안내 문자 만들기</a>
      </section>

      <section class="stat-grid">
        ${stat('👥', '관리 중인 고객', S.customers.length, '명', '#customers')}
        ${stat('💬', '상담·견적 진행', active, '건', '#pipeline')}
        ${stat('✍️', '계약 완료 (출고 전)', contracts, '건', '#pipeline')}
        ${stat('🚚', '7일 안 출고', weekDeliveries, '대', '#schedule')}
      </section>

      <div class="grid-3">
        <section class="panel">
          <div class="panel-head"><h3>📅 오늘 일정</h3><a href="#schedule" class="link">전체 보기</a></div>
          ${todayEvents.length ? `<ul class="timeline">${todayEvents.map(e => `
            <li><span class="time">${esc(e.time)}</span><span class="tag t-${esc(e.type)}">${esc(e.type)}</span>${esc(e.title)}</li>`).join('')}</ul>`
            : '<p class="empty">오늘은 일정이 없어요</p>'}
        </section>

        <section class="panel">
          <div class="panel-head"><h3>📞 연락할 고객</h3><a href="#customers" class="link">고객 관리</a></div>
          ${callToday.length ? `<ul class="call-list">${callToday.map(c => `
            <li>
              <div><strong>${esc(c.name)}</strong> <span class="muted">${esc(c.car)} · ${esc(c.stage)}</span>
              <p class="muted small">${esc(c.memo)}</p></div>
              <span class="due ${D.diff(c.next) < 0 ? 'late' : ''}">${esc(D.relative(c.next))}</span>
            </li>`).join('')}</ul>`
            : '<p class="empty">오늘 연락할 고객이 없어요 👍</p>'}
        </section>

        <section class="panel">
          <div class="panel-head"><h3>✅ 할 일</h3><span class="muted small">${S.todos.filter(t => t.done).length}/${S.todos.length} 완료</span></div>
          <ul class="todo-list">${S.todos.map(t => `
            <li class="${t.done ? 'done' : ''}">
              <label><input type="checkbox" data-todo="${t.id}" ${t.done ? 'checked' : ''}><span>${esc(t.text)}</span></label>
              <button class="icon-btn small" data-del-todo="${t.id}" aria-label="삭제">✕</button>
            </li>`).join('')}</ul>
          <form class="inline-form" data-todo-form>
            <input name="text" placeholder="할 일 추가하고 Enter" autocomplete="off">
          </form>
        </section>
      </div>

      <div class="grid-2">
        <section class="panel">
          <div class="panel-head"><h3>🎯 이번 달 목표</h3><a href="#sales" class="link">실적 보기</a></div>
          <div class="goal">
            <p class="goal-num"><strong>${monthSales}</strong> / ${S.target}대 <span class="goal-rate">${rate}%</span></p>
            <div class="bar-track"><span style="width:${Math.min(rate, 100)}%"></span></div>
            <p class="muted small">${monthSales >= S.target ? '목표 달성! 🎉' : `목표까지 ${S.target - monthSales}대 남았어요`}</p>
          </div>
        </section>

        <section class="panel">
          <div class="panel-head"><h3>🔁 고객 단계별 현황</h3><a href="#pipeline" class="link">상담 보드</a></div>
          <div class="stage-bars">
            ${stageCounts.map(x => `
              <div class="stage-row">
                <span class="stage-name">${x.s}</span>
                <div class="bar-track thin"><span style="width:${(x.n / maxStage) * 100}%"></span></div>
                <span class="stage-n">${x.n}</span>
              </div>`).join('')}
          </div>
        </section>
      </div>`;

    // 할 일 체크·삭제·추가
    el.querySelectorAll('[data-todo]').forEach(box => box.addEventListener('change', () => {
      const t = S.todos.find(x => x.id === box.dataset.todo);
      t.done = box.checked; Store.save(); App.refresh();
    }));
    el.querySelectorAll('[data-del-todo]').forEach(b => b.addEventListener('click', () => {
      S.todos = S.todos.filter(x => x.id !== b.dataset.delTodo); Store.save(); App.refresh();
    }));
    el.querySelector('[data-todo-form]').addEventListener('submit', e => {
      e.preventDefault();
      const text = e.target.text.value.trim();
      if (!text) return;
      S.todos.push({ id: Store.newId(), text, done: false }); Store.save(); App.refresh();
      document.querySelector('[data-todo-form] input')?.focus();
    });

    function stat(icon, label, value, unit, href) {
      return `<a class="stat-card" href="${href}">
        <span class="stat-icon">${icon}</span>
        <p class="stat-label">${esc(label)}</p>
        <p class="stat-value">${value}<small>${unit}</small></p>
      </a>`;
    }
  },
});
