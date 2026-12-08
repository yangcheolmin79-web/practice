// ===== 🤖 업무 자동화: 안내 문자 자동 작성 / 서류 체크리스트 / 상담 메모 정리 =====

// 문자 템플릿: {이름} {차종} {날짜} {시간} {담당} {전화} {대리점} {금액} {기간} 자리에 값이 들어감
const SMS_TEMPLATES = {
  first:    { name: '첫 상담 감사', text: '{이름}님, 안녕하세요. {대리점} {담당}입니다.\n오늘 {차종} 상담 시간 내주셔서 감사합니다.\n궁금하신 점은 언제든 편하게 연락 주세요.\n☎ {전화}' },
  quote:    { name: '견적 안내', text: '{이름}님, {대리점} {담당}입니다.\n요청하신 {차종} 견적 안내드립니다.\n\n· {기간}개월 할부 기준 월 약 {금액}\n\n자세한 조건은 통화로 다시 설명드릴게요.\n☎ {전화}' },
  testdrive:{ name: '시승 예약 확인', text: '{이름}님, {대리점} {담당}입니다.\n{차종} 시승 예약 확인드립니다.\n\n📅 {날짜} {시간}\n📍 {대리점}\n\n운전면허증 꼭 챙겨 와 주세요. 감사합니다!' },
  contract: { name: '계약 감사', text: '{이름}님, {차종} 계약해 주셔서 진심으로 감사드립니다.\n출고까지 진행 상황 꼼꼼히 안내드리겠습니다.\n{대리점} {담당} 드림 ☎ {전화}' },
  delivery: { name: '출고 일정 안내', text: '{이름}님, 기다리시던 {차종} 출고 일정 안내드립니다.\n\n📅 {날짜} {시간}\n\n당일 신분증 지참 부탁드립니다.\n{대리점} {담당} ☎ {전화}' },
  after:    { name: '출고 후 안부', text: '{이름}님, 새 {차종}와 함께한 일주일 어떠셨어요?\n사용하시다 불편한 점이나 궁금한 점 있으면 편하게 연락 주세요.\n{대리점} {담당} ☎ {전화}' },
  birthday: { name: '생일 축하', text: '{이름}님, 생일 진심으로 축하드립니다 🎂\n늘 안전운전 하시고 행복한 하루 보내세요!\n{대리점} {담당} 드림' },
};

App.programs.push({
  id: 'automation', icon: '🤖', name: '업무 자동화', group: '업무',
  desc: '안내 문자 자동 작성, 서류 체크리스트, 상담 메모 자동 정리',
  state: { tab: 'sms', tpl: 'first', name: '김*준', car: '쏘렌토', date: '', time: '14:00', amount: '85만원', months: 36,
           buyer: '개인', pay: '할부', ev: false, memo: '' },

  render(el) {
    const st = this.state;
    // 다른 화면에서 넘어온 값 채우기 (고객 관리 💬, 견적 계산기 💬)
    if (App.prefillMessage) {
      const p = App.prefillMessage; App.prefillMessage = null;
      st.tab = 'sms';
      if (p.template) st.tpl = p.template;
      if (p.name) st.name = p.name;
      if (p.car) st.car = p.car;
      if (p.amount) st.amount = p.amount;
      if (p.months) st.months = p.months;
    }
    if (!st.date) st.date = D.add(2);

    el.innerHTML = `
      ${pageHead('🤖', '업무 자동화', '반복되는 일을 버튼 몇 번으로 끝내는 도구 모음이에요')}
      <div class="tabs" role="tablist">
        ${[['sms', '💬 안내 문자 만들기'], ['docs', '📋 서류 체크리스트'], ['memo', '🧠 상담 메모 정리']].map(([k, n]) =>
          `<button class="tab ${st.tab === k ? 'on' : ''}" data-tab="${k}" role="tab">${n}</button>`).join('')}
      </div>
      <div data-body></div>`;

    el.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => { st.tab = b.dataset.tab; App.refresh(); }));
    const body = el.querySelector('[data-body]');
    ({ sms: () => this.sms(body), docs: () => this.docs(body), memo: () => this.memo(body) })[st.tab]();
  },

  // ---------- 1) 안내 문자 만들기 ----------
  sms(body) {
    const st = this.state;
    body.innerHTML = `
      <div class="grid-2">
        <section class="panel">
          <h3 class="panel-title">1. 상황 고르기</h3>
          <div class="tpl-grid">
            ${Object.entries(SMS_TEMPLATES).map(([k, t]) => `<button class="tpl ${st.tpl === k ? 'on' : ''}" data-tpl="${k}">${t.name}</button>`).join('')}
          </div>
          <h3 class="panel-title">2. 내용 채우기</h3>
          <div class="form-grid">
            <label class="field"><span>고객 이름</span><input data-k="name" value="${esc(st.name)}"></label>
            <label class="field"><span>차종</span><input data-k="car" value="${esc(st.car)}"></label>
            <label class="field"><span>날짜</span><input type="date" data-k="date" value="${esc(st.date)}"></label>
            <label class="field"><span>시간</span><input type="time" data-k="time" value="${esc(st.time)}"></label>
            <label class="field"><span>월 납입금</span><input data-k="amount" value="${esc(st.amount)}"></label>
            <label class="field"><span>할부 기간 (개월)</span><input type="number" data-k="months" value="${esc(st.months)}"></label>
          </div>
          <p class="fine">담당자 이름·대리점 전화번호는 ⚙️ 설정에서 바꿀 수 있어요.</p>
        </section>

        <section class="panel phone-panel">
          <h3 class="panel-title">3. 완성된 문자 <span class="muted small" data-len></span></h3>
          <div class="phone">
            <div class="bubble" data-out></div>
          </div>
          <div class="btn-row">
            <button class="btn primary" data-copy>📋 문자 복사</button>
            <button class="btn ghost" data-edit-text>✏️ 직접 고치기</button>
          </div>
          <p class="fine">복사한 뒤 휴대폰 문자·카카오톡에 붙여넣어 보내면 돼요. (자동 발송은 하지 않아요)</p>
        </section>
      </div>`;

    const out = body.querySelector('[data-out]');
    const update = () => {
      const s = Store.data.settings;
      const map = { 이름: st.name, 차종: st.car, 날짜: D.pretty(st.date), 시간: st.time, 담당: s.staff, 전화: s.phone, 대리점: s.shop, 금액: st.amount, 기간: st.months };
      out.textContent = SMS_TEMPLATES[st.tpl].text.replace(/\{(.+?)\}/g, (_, k) => map[k] ?? '');
      body.querySelector('[data-len]').textContent = `${out.textContent.length}자`;
    };
    body.querySelectorAll('[data-tpl]').forEach(b => b.addEventListener('click', () => {
      st.tpl = b.dataset.tpl;
      body.querySelectorAll('[data-tpl]').forEach(x => x.classList.toggle('on', x === b));
      update();
    }));
    body.querySelectorAll('[data-k]').forEach(inp => inp.addEventListener('input', () => { st[inp.dataset.k] = inp.value; update(); }));
    body.querySelector('[data-copy]').addEventListener('click', () => copyText(out.innerText, '문자를 복사했어요'));
    body.querySelector('[data-edit-text]').addEventListener('click', e => {
      const on = out.isContentEditable;
      out.contentEditable = !on;
      e.target.textContent = on ? '✏️ 직접 고치기' : '✅ 고치기 끝';
      if (!on) out.focus();
    });
    update();
  },

  // ---------- 2) 서류 체크리스트 ----------
  docs(body) {
    const st = this.state;
    const list = [];
    const add = (group, items) => list.push({ group, items });

    if (st.buyer === '개인') add('본인 확인', ['신분증 (주민등록증·운전면허증)', '주민등록등본 (필요 시)']);
    if (st.buyer === '개인사업자') add('사업자 서류', ['사업자등록증 사본', '대표자 신분증', '대표자 주민등록등본 (필요 시)']);
    if (st.buyer === '법인') add('법인 서류', ['사업자등록증 사본', '법인 등기부등본', '법인 인감증명서', '법인 인감도장 (또는 사용인감계)', '방문자 재직증명서·위임장']);
    if (st.pay === '할부') add('할부 서류', ['할부 약정서 서명', '소득 증빙 서류 (금융사 요청 시)', '인감증명서 또는 본인서명사실확인서 (금융사 요청 시)']);
    if (st.pay === '리스·렌트') add('리스·렌트 서류', ['리스·렌트 계약서', '소득·재무 증빙 (금융사 요청 시)']);
    if (st.pay === '현금') add('결제', ['계약금 입금 확인', '잔금 입금 확인']);
    if (st.ev) add('전기차 보조금', ['보조금 신청서', '주민등록초본 (거주 기간 확인)', '충전기 설치 관련 확인 (필요 시)']);
    add('출고 전', ['보험 가입 확인', '임시운행·등록 일정 확인', '선팅·블랙박스 등 추가 작업 확인']);

    body.innerHTML = `
      <div class="grid-2 wide-right">
        <section class="panel">
          <h3 class="panel-title">조건 고르기</h3>
          <p class="field-label">구매자</p>
          <div class="chips">${['개인', '개인사업자', '법인'].map(x => `<button class="chip ${st.buyer === x ? 'on' : ''}" data-buyer="${x}">${x}</button>`).join('')}</div>
          <p class="field-label">결제 방법</p>
          <div class="chips">${['현금', '할부', '리스·렌트'].map(x => `<button class="chip ${st.pay === x ? 'on' : ''}" data-pay="${x}">${x}</button>`).join('')}</div>
          <p class="field-label">전기차 보조금</p>
          <label class="switch"><input type="checkbox" data-ev ${st.ev ? 'checked' : ''}><span>보조금 신청함</span></label>
          <p class="fine">※ 참고용 예시 목록이에요. 금융사·지자체·시기마다 필요한 서류가 다를 수 있으니 대리점 기준에 맞게 고쳐 쓰세요.</p>
        </section>

        <section class="panel checklist-sheet">
          <div class="panel-head"><h3>📋 준비 서류 (${list.reduce((a, g) => a + g.items.length, 0)}개)</h3>
            <div class="btn-row"><button class="btn ghost small" data-copy>복사</button><button class="btn ghost small" data-print>인쇄</button></div></div>
          ${list.map(g => `
            <h4 class="check-group">${esc(g.group)}</h4>
            <ul class="checks">${g.items.map(i => `<li><label><input type="checkbox"><span>${esc(i)}</span></label></li>`).join('')}</ul>`).join('')}
        </section>
      </div>`;

    body.querySelectorAll('[data-buyer]').forEach(b => b.addEventListener('click', () => { st.buyer = b.dataset.buyer; App.refresh(); }));
    body.querySelectorAll('[data-pay]').forEach(b => b.addEventListener('click', () => { st.pay = b.dataset.pay; App.refresh(); }));
    body.querySelector('[data-ev]').addEventListener('change', e => { st.ev = e.target.checked; App.refresh(); });
    body.querySelector('[data-print]').addEventListener('click', () => window.print());
    body.querySelector('[data-copy]').addEventListener('click', () =>
      copyText(`[준비 서류 안내]\n` + list.map(g => `\n■ ${g.group}\n` + g.items.map(i => `□ ${i}`).join('\n')).join('\n'), '서류 목록을 복사했어요'));
  },

  // ---------- 3) 상담 메모 정리 ----------
  memo(body) {
    const st = this.state;
    const sample = '오늘 김*준 고객 방문. 쏘렌토 하이브리드 관심 있고 카니발도 비교 중. 연락처 010-0000-0001. 다음주 화요일 오후 3시 시승 원함. 타던 차 보상 문의, 예산 4천만원 정도. 아이 둘이라 3열 필요.';
    body.innerHTML = `
      <div class="grid-2">
        <section class="panel">
          <h3 class="panel-title">상담하면서 적은 메모를 그대로 붙여넣기</h3>
          <textarea class="memo-input" data-memo placeholder="예) ${esc(sample)}">${esc(st.memo)}</textarea>
          <div class="btn-row">
            <button class="btn primary" data-run>🧠 자동 정리</button>
            <button class="btn ghost" data-sample>예시 넣어보기</button>
          </div>
          <p class="fine">지금은 정해진 규칙으로 정리하는 간단 버전이에요. 나중에 AI를 연결하면 더 똑똑하게 정리할 수 있어요.</p>
        </section>
        <section class="panel" data-result><p class="empty big">왼쪽에 메모를 넣고 <strong>자동 정리</strong>를 눌러보세요</p></section>
      </div>`;

    const ta = body.querySelector('[data-memo]');
    ta.addEventListener('input', () => { st.memo = ta.value; });
    body.querySelector('[data-sample]').addEventListener('click', () => { ta.value = st.memo = sample; run(); });
    body.querySelector('[data-run]').addEventListener('click', run);
    if (st.memo) run();

    function run() {
      const t = ta.value;
      if (!t.trim()) { toast('메모를 먼저 넣어주세요'); return; }
      const models = ['쏘렌토', '스포티지', '카니발', '셀토스', 'K5', 'K8', 'K9', 'EV3', 'EV4', 'EV5', 'EV6', 'EV9', '레이', '모닝', '니로', '모하비', '봉고'];
      const found = models.filter(m => t.toUpperCase().includes(m.toUpperCase()));
      const phones = t.match(/01[016789][-\s]?\d{3,4}[-\s]?\d{4}/g) || [];
      const money = t.match(/\d[\d,.]*\s*(천만|만|억)\s*원?/g) || [];
      const when = (t.match(/(오늘|내일|모레|이번\s?주|다음\s?주)\s?[월화수목금토일]?요?일?|\d{1,2}월\s?\d{1,2}일|(오전|오후)\s?\d{1,2}시(\s?\d{1,2}분)?|\d{1,2}시/g) || []).map(s => s.trim());
      const name = (t.match(/([가-힣*]{2,4})\s?(고객|님)/) || [])[1];
      const flags = [
        [/보상|중고|타던\s?차/, '🔁 타던 차 보상(중고차) 문의'],
        [/할부|리스|렌트|금리/, '💳 할부·리스 조건 안내 필요'],
        [/시승/, '🚗 시승 희망'],
        [/보조금|전기|충전/, '⚡ 전기차·보조금 안내 필요'],
        [/법인|사업자/, '🏢 법인·사업자 구매'],
        [/아이|가족|3열|7인|9인/, '👨‍👩‍👧 가족용·다인승 필요'],
      ].filter(([re]) => re.test(t)).map(([, s]) => s);

      body.querySelector('[data-result]').innerHTML = `
        <h3 class="panel-title">📄 정리 결과</h3>
        <dl class="memo-result">
          <div><dt>고객</dt><dd>${esc(name || '(이름 못 찾음)')}</dd></div>
          <div><dt>연락처</dt><dd>${phones.length ? phones.map(esc).join(', ') : '-'}</dd></div>
          <div><dt>관심 차종</dt><dd>${found.length ? found.map(m => `<span class="pill">${esc(m)}</span>`).join(' ') : '-'}</dd></div>
          <div><dt>예산</dt><dd>${money.length ? money.map(esc).join(', ') : '-'}</dd></div>
          <div><dt>날짜·시간</dt><dd>${when.length ? when.map(esc).join(', ') : '-'}</dd></div>
        </dl>
        <h4 class="sub-title">챙길 것</h4>
        <ul class="flag-list">${flags.map(f => `<li>${f}</li>`).join('') || '<li class="muted">특별히 찾은 항목이 없어요</li>'}</ul>
        <div class="btn-row">
          <button class="btn primary" data-save>👥 고객으로 등록</button>
          <button class="btn ghost" data-sms>💬 감사 문자 만들기</button>
        </div>`;

      const r = body.querySelector('[data-result]');
      r.querySelector('[data-save]').addEventListener('click', () => {
        Store.data.customers.push({ id: Store.newId(), name: name || '새 고객', phone: phones[0] || '', car: found[0] || '기타',
          stage: '상담', next: D.add(1), memo: flags.map(f => f.replace(/^\S+\s/, '')).join(', ') || t.slice(0, 40), created: D.today() });
        Store.save(); toast('고객 관리에 등록했어요');
      });
      r.querySelector('[data-sms]').addEventListener('click', () => {
        st.tab = 'sms'; st.tpl = 'first'; if (name) st.name = name; if (found[0]) st.car = found[0]; App.refresh();
      });
    }
  },
});
