// ===== 🧮 견적 계산기: 차량가·선수금·기간·금리 → 월 납입금 =====
// ※ 가격은 시연용 예시. 실제 가격표가 아니니 상담 때는 직접 고쳐서 쓰기
const QUOTE_PRICES = {   // 단위: 만원 (예시)
  '모닝': 1400, '레이': 1450, '셀토스': 2300, 'K5': 2900, '스포티지': 3000,
  '쏘렌토': 3700, 'K8': 4000, '카니발': 4100, 'EV3': 4200, 'EV6': 5000, 'EV9': 7300,
};

App.programs.push({
  id: 'quote', icon: '🧮', name: '견적 계산기', group: '영업',
  desc: '차량가·할부 조건을 넣으면 월 납입금을 바로 계산',
  state: { car: '쏘렌토', price: 3700, option: 150, discount: 100, downRate: 30, months: 36, rate: 5.5, tax: '7' },

  render(el) {
    const st = this.state;

    el.innerHTML = `
      ${pageHead('🧮', '견적 계산기', '숫자를 바꾸면 결과가 바로 바뀌어요. 가격은 예시라서 실제 상담 때는 직접 고쳐 쓰세요',
        '<button class="btn ghost" data-print>🖨️ 견적서 인쇄</button><button class="btn primary" data-sms>💬 견적 문자 만들기</button>')}

      <div class="quote-layout">
        <section class="panel">
          <h3 class="panel-title">조건 입력</h3>
          <div class="form-grid">
            <label class="field"><span>차종</span>
              <select data-k="car">${Object.keys(QUOTE_PRICES).map(c => `<option ${c === st.car ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
            <label class="field"><span>차량 가격 (만원) <em>예시</em></span><input type="number" data-k="price" value="${st.price}" min="0" step="10"></label>
            <label class="field"><span>옵션 추가 (만원)</span><input type="number" data-k="option" value="${st.option}" min="0" step="10"></label>
            <label class="field"><span>할인 (만원)</span><input type="number" data-k="discount" value="${st.discount}" min="0" step="10"></label>
            <label class="field full"><span>선수금 <b data-out="downRate">${st.downRate}%</b></span>
              <input type="range" data-k="downRate" min="0" max="70" step="5" value="${st.downRate}"></label>
            <label class="field"><span>할부 기간</span>
              <select data-k="months">${[12, 24, 36, 48, 60].map(m => `<option value="${m}" ${m == st.months ? 'selected' : ''}>${m}개월</option>`).join('')}</select></label>
            <label class="field"><span>연 금리 (%)</span><input type="number" data-k="rate" value="${st.rate}" min="0" max="20" step="0.1"></label>
            <label class="field full"><span>취득세 (참고용)</span>
              <select data-k="tax">
                <option value="7" ${st.tax === '7' ? 'selected' : ''}>일반 승용 7%</option>
                <option value="4" ${st.tax === '4' ? 'selected' : ''}>경차 4% (감면 별도 확인)</option>
                <option value="0" ${st.tax === '0' ? 'selected' : ''}>계산에 넣지 않음</option>
              </select></label>
          </div>
        </section>

        <section class="panel quote-sheet" data-result></section>
      </div>`;

    // 입력값이 바뀌면 상태 저장 후 결과만 다시 계산 (입력칸은 그대로 둬서 커서가 안 튐)
    el.querySelectorAll('[data-k]').forEach(inp => inp.addEventListener('input', () => {
      const k = inp.dataset.k;
      st[k] = ['car', 'tax'].includes(k) ? inp.value : Number(inp.value);
      if (k === 'car') { st.price = QUOTE_PRICES[st.car]; el.querySelector('[data-k="price"]').value = st.price; }
      if (k === 'downRate') el.querySelector('[data-out="downRate"]').textContent = st.downRate + '%';
      this.update(el);
    }));
    el.querySelector('[data-print]').addEventListener('click', () => window.print());
    el.querySelector('[data-sms]').addEventListener('click', () => {
      const r = this.calc();
      App.prefillMessage = { template: 'quote', car: st.car, amount: manwon(r.monthly), months: st.months };
      location.hash = 'automation';
    });
    this.update(el);
  },

  calc() {
    const st = this.state;
    const carPrice = (st.price + st.option - st.discount) * 10000;
    const tax = carPrice * Number(st.tax) / 100;
    const down = carPrice * st.downRate / 100;
    const principal = Math.max(carPrice - down, 0);
    const monthlyOf = months => {
      const r = st.rate / 100 / 12;
      return r === 0 ? principal / months : principal * r / (1 - Math.pow(1 + r, -months));
    };
    const monthly = monthlyOf(st.months);
    return { carPrice, tax, down, principal, monthly, interest: monthly * st.months - principal, monthlyOf };
  },

  update(el) {
    const st = this.state;
    const r = this.calc();
    el.querySelector('[data-result]').innerHTML = `
      <div class="sheet-head">
        <div><p class="muted small">${esc(Store.data.settings.shop)} · ${esc(D.pretty(D.today()))}</p><h3>${esc(st.car)} 견적</h3></div>
        <span class="badge">예시 견적</span>
      </div>

      <div class="hero-number">
        <p class="muted">월 납입금 (${st.months}개월)</p>
        <p class="big-num">${won(r.monthly)}</p>
      </div>

      <dl class="quote-rows">
        <div><dt>차량 가격 (옵션·할인 반영)</dt><dd>${won(r.carPrice)}</dd></div>
        <div><dt>선수금 (${st.downRate}%)</dt><dd>${won(r.down)}</dd></div>
        <div><dt>할부 원금</dt><dd>${won(r.principal)}</dd></div>
        <div><dt>총 이자 (연 ${st.rate}%)</dt><dd>${won(r.interest)}</dd></div>
        <div><dt>취득세 (참고)</dt><dd>${st.tax === '0' ? '-' : won(r.tax)}</dd></div>
        <div class="total"><dt>처음에 낼 돈 (선수금 + 취득세)</dt><dd>${won(r.down + (st.tax === '0' ? 0 : r.tax))}</dd></div>
      </dl>

      <h4 class="sub-title">기간별 비교</h4>
      <div class="compare">
        ${[24, 36, 48, 60].map(m => `
          <div class="compare-item ${m == st.months ? 'on' : ''}">
            <span>${m}개월</span><strong>${manwon(r.monthlyOf(m))}</strong>
          </div>`).join('')}
      </div>
      <p class="fine">※ 시연용 계산이에요. 실제 금리·세금·보조금은 상담 시점 조건으로 다시 확인해 주세요.</p>`;
  },
});
