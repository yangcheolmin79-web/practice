// ===== 📊 실적·통계: 월별 판매 막대그래프 + 차종별 비중 =====
App.programs.push({
  id: 'sales', icon: '📊', name: '실적·통계', group: '업무',
  desc: '최근 12개월 판매 대수와 차종별 비중을 그래프로',
  state: { table: false },

  render(el) {
    const S = Store.data;
    const now = new Date();
    const months = S.monthly.map((v, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (S.monthly.length - 1 - i), 1);
      return { label: `${d.getMonth() + 1}월`, full: `${d.getFullYear()}년 ${d.getMonth() + 1}월`, v };
    });
    const total = S.monthly.reduce((a, b) => a + b, 0);
    const avg = total / S.monthly.length;
    const thisM = S.monthly.at(-1), lastM = S.monthly.at(-2);
    const change = thisM - lastM;
    const best = months.reduce((a, b) => (b.v > a.v ? b : a));
    const modelTotal = S.byModel.reduce((a, b) => a + b.count, 0);

    el.innerHTML = `
      ${pageHead('📊', '실적·통계', '막대에 마우스를 올리면 숫자가 보여요 · 예시 데이터',
        `<button class="btn ghost" data-table>${this.state.table ? '📊 그래프로 보기' : '📋 표로 보기'}</button>
         <button class="btn primary" data-target>🎯 목표 바꾸기</button>`)}

      <section class="stat-grid">
        <div class="stat-card"><span class="stat-icon">📅</span><p class="stat-label">이번 달 판매</p>
          <p class="stat-value">${thisM}<small>대</small></p>
          <p class="trend ${change >= 0 ? 'up' : 'down'}">${change >= 0 ? '▲' : '▼'} 지난달보다 ${Math.abs(change)}대</p></div>
        <div class="stat-card"><span class="stat-icon">🎯</span><p class="stat-label">목표 달성률</p>
          <p class="stat-value">${Math.round(thisM / S.target * 100)}<small>%</small></p><p class="trend">목표 ${S.target}대</p></div>
        <div class="stat-card"><span class="stat-icon">📈</span><p class="stat-label">월 평균</p>
          <p class="stat-value">${avg.toFixed(1)}<small>대</small></p><p class="trend">최근 12개월</p></div>
        <div class="stat-card"><span class="stat-icon">🏆</span><p class="stat-label">최고 기록</p>
          <p class="stat-value">${best.v}<small>대</small></p><p class="trend">${best.full}</p></div>
      </section>

      <div class="grid-2 wide-left">
        <section class="panel">
          <div class="panel-head"><h3>월별 판매 대수</h3><span class="muted small">점선 = 목표 ${S.target}대</span></div>
          ${this.state.table ? table(['월', '판매 대수'], months.map(x => [x.full, x.v + '대'])) : barChart(months, S.target)}
        </section>
        <section class="panel">
          <div class="panel-head"><h3>차종별 판매 비중</h3><span class="muted small">누적 ${modelTotal}대</span></div>
          ${this.state.table ? table(['차종', '대수', '비중'], S.byModel.map(x => [x.model, x.count + '대', Math.round(x.count / modelTotal * 100) + '%']))
            : `<div class="hbars">${S.byModel.map(x => `
              <div class="hbar" title="${esc(x.model)} ${x.count}대">
                <span class="hbar-name">${esc(x.model)}</span>
                <div class="hbar-track"><span style="width:${x.count / S.byModel[0].count * 100}%"></span></div>
                <span class="hbar-val">${x.count}대 <em>${Math.round(x.count / modelTotal * 100)}%</em></span>
              </div>`).join('')}</div>`}
        </section>
      </div>
      <div class="chart-tip" hidden></div>`;

    el.querySelector('[data-table]').addEventListener('click', () => { this.state.table = !this.state.table; App.refresh(); });
    el.querySelector('[data-target]').addEventListener('click', () => openForm({
      title: '이번 달 목표 대수',
      fields: [{ name: 'target', label: '목표 (대)', type: 'number', value: S.target }],
      onSubmit: v => { S.target = Math.max(1, Number(v.target) || 1); Store.save(); App.refresh(); toast('목표를 바꿨어요'); },
    }));

    // 막대 위에 마우스 올리면 숫자 말풍선
    const tip = el.querySelector('.chart-tip');
    el.querySelectorAll('.bar-hit').forEach(b => {
      b.addEventListener('mouseenter', () => { tip.hidden = false; tip.innerHTML = `<strong>${b.dataset.label}</strong><br>${b.dataset.v}대 판매`; });
      b.addEventListener('mousemove', e => { tip.style.left = e.clientX + 14 + 'px'; tip.style.top = e.clientY - 10 + 'px'; });
      b.addEventListener('mouseleave', () => { tip.hidden = true; });
    });

    // --- 막대그래프 (SVG) ---
    function barChart(data, target) {
      const W = 640, H = 260, L = 34, B = 28, T = 16;
      const max = Math.ceil(Math.max(target, ...data.map(d => d.v)) / 5) * 5;
      const step = (W - L) / data.length;
      const bw = Math.min(26, step * 0.55);
      const y = v => T + (H - T - B) * (1 - v / max);
      const grid = [0, max / 2, max].map(v => `
        <line x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}" class="grid-line"/>
        <text x="${L - 8}" y="${y(v) + 4}" class="axis-text" text-anchor="end">${v}</text>`).join('');
      const bars = data.map((d, i) => {
        const x = L + step * i + (step - bw) / 2, top = y(d.v), h = y(0) - top;
        const last = i === data.length - 1;
        return `
          <path d="M${x},${y(0)} V${top + 4} Q${x},${top} ${x + 4},${top} H${x + bw - 4} Q${x + bw},${top} ${x + bw},${top + 4} V${y(0)} Z" class="bar ${last ? 'bar-now' : ''}"/>
          ${last ? `<text x="${x + bw / 2}" y="${top - 6}" class="bar-label" text-anchor="middle">${d.v}</text>` : ''}
          <text x="${x + bw / 2}" y="${H - 8}" class="axis-text" text-anchor="middle">${d.label}</text>
          <rect x="${L + step * i}" y="${T}" width="${step}" height="${H - T - B}" class="bar-hit" data-label="${d.full}" data-v="${d.v}"/>`;
      }).join('');
      return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="월별 판매 대수 막대그래프">
        ${grid}
        <line x1="${L}" x2="${W}" y1="${y(target)}" y2="${y(target)}" class="target-line"/>
        ${bars}
      </svg>`;
    }

    function table(head, rows) {
      return `<table class="table"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead>
        <tbody>${rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    }
  },
});
