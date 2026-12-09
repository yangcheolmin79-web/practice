// ===== 📒 영업일지: 하루하루 영업 활동(상담·시승·신규방문 등) 기록 =====
//  ※ JOURNAL_API 가 비어 있으면 → 이 브라우저(localStorage)에만 저장 (예시 데이터)
//  ※ JOURNAL_API 에 Render 서버 주소를 넣으면 → 서버(Supabase DB)에 저장
//  ※ 예시 이름·번호는 전부 가짜

// 👇 Render 배포 후 서버 주소를 여기에 넣기. 예) 'https://journal-api-xxxx.onrender.com'
const JOURNAL_API = 'https://practice-api-6ozq.onrender.com';

// 서버와 주고받는 도우미
const JApi = {
  on: !!JOURNAL_API,
  pwKey: 'yg-journal-pw',   // 입력한 비밀번호를 이 브라우저에 기억
  async call(method, path, body) {
    const res = await fetch(JOURNAL_API.replace(/\/$/, '') + path, {
      method,
      headers: { 'Content-Type': 'application/json', 'X-App-Password': localStorage.getItem(JApi.pwKey) || '' },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status === 401) { const e = new Error('비밀번호가 틀렸어요'); e.auth = true; throw e; }
    if (!res.ok) {
      let msg = `서버 오류 (${res.status})`;
      try { const j = await res.json(); if (typeof j.detail === 'string') msg = j.detail; else if (j.detail) msg = '입력값을 확인해 주세요'; } catch {}
      throw new Error(msg);
    }
    return res.status === 204 ? null : res.json();
  },
};

const J_TYPES = ['신규방문', '상담', '전화상담', '시승', '견적', '계약', '출고', '사후관리'];
const J_CUST = ['신규고객', '기존고객', '소개고객', '법인고객'];
const J_CHANNEL = ['매장 방문', '전화 문의', '홈페이지', '지인 소개', '기존 고객 소개', '광고·이벤트', '기타'];
const J_GRADE = ['상 (이번 달)', '중 (3개월 안)', '하 (미정)'];
const J_RESULT = ['진행중', '계약', '보류', '실패'];
const J_CARS = ['쏘렌토', '스포티지', '카니발', '셀토스', 'K5', 'K8', 'EV3', 'EV6', 'EV9', '레이', '모닝', '기타', '-'];

function journalSeed() {
  const id = Store.newId;
  return [
    { id: id(), date: D.add(0), time: '10:20', type: '신규방문', target: '최*아', phone: '010-0000-0004', cust: '신규고객', channel: '홈페이지', car: '스포티지', testCar: '', grade: '중 (3개월 안)', result: '진행중', content: '홈페이지 보고 첫 방문. 하이브리드/가솔린 차이 설명', nextDate: D.add(2), nextAction: '가솔린·하이브리드 견적 2안 전달' },
    { id: id(), date: D.add(0), time: '14:00', type: '시승', target: '김*준', phone: '010-0000-0001', cust: '기존고객', channel: '매장 방문', car: '쏘렌토', testCar: '쏘렌토 하이브리드', grade: '상 (이번 달)', result: '진행중', content: '시승 만족. 아이 카시트 장착 공간 확인함', nextDate: D.add(1), nextAction: '최종 견적 + 할부 조건 안내' },
    { id: id(), date: D.add(0), time: '16:30', type: '전화상담', target: '한*지', phone: '010-0000-0008', cust: '법인고객', channel: '전화 문의', car: 'EV9', testCar: '', grade: '중 (3개월 안)', result: '진행중', content: '법인 리스 조건 문의. 3대 검토 중', nextDate: D.add(3), nextAction: '리스사 견적 받아서 회신' },
    { id: id(), date: D.add(-1), time: '11:00', type: '상담', target: '정*우', phone: '010-0000-0005', cust: '신규고객', channel: '지인 소개', car: 'K5', testCar: '', grade: '중 (3개월 안)', result: '진행중', content: '타던 차 보상 원함. 중고차 시세 확인 요청', nextDate: D.add(0), nextAction: '중고차 보상 금액 알려주기' },
    { id: id(), date: D.add(-1), time: '15:30', type: '계약', target: '박*호', phone: '010-0000-0003', cust: '기존고객', channel: '기존 고객 소개', car: '카니발', testCar: '', grade: '상 (이번 달)', result: '계약', content: '카니발 9인승 노블레스 계약 완료', nextDate: D.add(3), nextAction: '출고 일정 안내' },
    { id: id(), date: D.add(-2), time: '13:00', type: '신규방문', target: '오*진', phone: '010-0000-0011', cust: '신규고객', channel: '광고·이벤트', car: '셀토스', testCar: '', grade: '하 (미정)', result: '보류', content: '구경 차 방문. 내년 초 구매 예정', nextDate: D.add(25), nextAction: '연초 프로모션 나오면 연락' },
    { id: id(), date: D.add(-3), time: '10:00', type: '시승', target: '이*연', phone: '010-0000-0002', cust: '신규고객', channel: '홈페이지', car: 'EV3', testCar: 'EV3 어스', grade: '상 (이번 달)', result: '진행중', content: '주행감 만족. 집 충전기 설치 가능 여부가 관건', nextDate: D.add(1), nextAction: '충전기 설치 업체 연결' },
    { id: id(), date: D.add(-4), time: '17:00', type: '상담', target: '윤*석', phone: '010-0000-0007', cust: '기존고객', channel: '전화 문의', car: '쏘렌토', testCar: '', grade: '중 (3개월 안)', result: '진행중', content: '견적 2안 비교 중. 옵션 정리 요청', nextDate: D.add(-1), nextAction: '옵션별 견적 다시 보내기' },
    { id: id(), date: D.add(-6), time: '11:30', type: '사후관리', target: '강*희', phone: '010-0000-0006', cust: '기존고객', channel: '기타', car: '셀토스', testCar: '', grade: '하 (미정)', result: '진행중', content: '출고 후 불편사항 없는지 안부 연락', nextDate: D.add(6), nextAction: '1개월 점검 안내' },
    { id: id(), date: D.add(-8), time: '15:00', type: '신규방문', target: '서*민', phone: '010-0000-0012', cust: '신규고객', channel: '매장 방문', car: '레이', testCar: '', grade: '하 (미정)', result: '실패', content: '타사 차량으로 결정', nextDate: '', nextAction: '' },
  ];
}

App.programs.push({
  id: 'journal', icon: '📒', name: '영업일지', group: '영업',
  desc: '상담·시승·신규방문 등 하루 영업 활동 기록',
  state: { period: 'week', day: '', type: '전체', result: '전체', q: '' },

  // 기간에 맞는 시작·끝 날짜
  range() {
    const st = this.state, t = new Date(D.today() + 'T00:00');
    if (st.period === 'today') return [D.today(), D.today()];
    if (st.period === 'day') return [st.day, st.day];
    if (st.period === 'week') {
      const mon = (t.getDay() + 6) % 7;          // 월요일부터
      return [D.add(-mon, t), D.add(6 - mon, t)];
    }
    if (st.period === 'month') {
      const first = new Date(t.getFullYear(), t.getMonth(), 1), last = new Date(t.getFullYear(), t.getMonth() + 1, 0);
      return [D.str(first), D.str(last)];
    }
    return ['0000-00-00', '9999-99-99'];
  },

  // ----- 서버 모드: 불러온 기록을 잠깐 들고 있는 곳 -----
  cache: null, loading: false, error: '',

  // 지금 쓰는 기록 목록 (서버 모드면 서버에서 받은 것, 아니면 브라우저 저장분)
  rows() {
    if (JApi.on) return this.cache || [];
    const S = Store.data;
    if (!Array.isArray(S.journal)) { S.journal = journalSeed(); Store.save(); }
    return S.journal;
  },

  async load() {
    this.loading = true; this.error = '';
    try { this.cache = await JApi.call('GET', '/journal'); }
    catch (e) {
      this.error = e.auth ? 'auth' : (e.message === 'Failed to fetch' ? '서버에 연결이 안 돼요. 인터넷 연결이나 서버 주소를 확인해 주세요' : e.message);
    }
    this.loading = false;
    if (location.hash === '#journal') App.refresh();
  },

  askPassword() {
    openForm({
      title: '영업일지 비밀번호',
      fields: [{ name: 'pw', label: '비밀번호 (이 브라우저에 기억돼요)', type: 'password', required: true, full: true }],
      submitText: '확인',
      onSubmit: v => { localStorage.setItem(JApi.pwKey, v.pw); this.cache = null; this.error = ''; App.refresh(); },
    });
  },

  // 서버 모드에서 불러오기 전·실패했을 때 보여줄 화면. 보여줬으면 true
  serverGate(el) {
    if (!JApi.on || this.cache) return false;
    const head = pageHead('📒', '영업일지', '상담·시승·신규방문 등 하루 영업 활동을 기록하고 모아 봐요');
    if (this.error === 'auth' || (!this.error && !localStorage.getItem(JApi.pwKey))) {
      el.innerHTML = `${head}<section class="panel"><p class="empty big">🔒 영업일지는 비밀번호가 필요해요<br><br>
        <button class="btn primary" data-pw>비밀번호 입력</button></p>
        ${this.error === 'auth' ? '<p class="empty" style="color:#c4002a">비밀번호가 틀렸어요. 다시 입력해 주세요</p>' : ''}</section>`;
      el.querySelector('[data-pw]').addEventListener('click', () => this.askPassword());
      if (!el.dataset.pwAsked) { el.dataset.pwAsked = '1'; this.askPassword(); }
      return true;
    }
    if (this.error) {
      el.innerHTML = `${head}<section class="panel"><p class="empty big">⚠️ ${esc(this.error)}<br><br>
        <button class="btn primary" data-retry>다시 시도</button></p></section>`;
      el.querySelector('[data-retry]').addEventListener('click', () => { this.error = ''; App.refresh(); });
      return true;
    }
    if (!this.loading) this.load();
    el.innerHTML = `${head}<section class="panel"><p class="empty big">⏳ 서버에서 불러오는 중이에요…<br>
      <span class="small muted">서버가 쉬고 있었다면 처음 한 번은 30초~1분 걸릴 수 있어요</span></p></section>`;
    return true;
  },

  render(el) {
    if (this.serverGate(el)) return;
    const all = this.rows();
    const st = this.state;
    const [from, to] = this.range();

    // 기간 안 기록 (통계용) → 그 안에서 구분·결과·검색 걸러냄 (목록용)
    const inPeriod = all.filter(j => j.date >= from && j.date <= to);
    const list = inPeriod.filter(j => {
      const hay = `${j.target} ${j.phone} ${j.car} ${j.testCar} ${j.content} ${j.nextAction}`.toLowerCase();
      return (st.type === '전체' || j.type === st.type)
        && (st.result === '전체' || j.result === st.result)
        && hay.includes(st.q.toLowerCase());
    }).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));

    const count = t => inPeriod.filter(j => j.type === t).length;
    const followUps = all
      .filter(j => j.nextDate && j.result !== '실패' && j.result !== '계약' && D.diff(j.nextDate) <= 2)
      .sort((a, b) => a.nextDate.localeCompare(b.nextDate));

    // 날짜별로 묶기
    const groups = {};
    list.forEach(j => (groups[j.date] ||= []).push(j));

    const periodName = { today: '오늘', week: '이번 주', month: '이번 달', all: '전체', day: D.pretty(st.day) }[st.period];

    el.innerHTML = `
      ${pageHead('📒', '영업일지', '상담·시승·신규방문 등 하루 영업 활동을 기록하고 모아 봐요',
        `<button class="btn ghost" data-csv>⬇ 엑셀로 받기</button>
         <button class="btn ghost" data-print>🖨 인쇄</button>
         <button class="btn primary" data-add>＋ 일지 쓰기</button>`)}

      ${JApi.on
        ? `<div class="notice-bar">☁️ 기록은 <strong>서버(DB)</strong>에 저장돼요. 다른 컴퓨터·폰에서도 같은 비밀번호로 볼 수 있어요.
            <button class="link" data-reload>새로고침</button> · <button class="link" data-logout>이 브라우저에서 비밀번호 지우기</button></div>`
        : '<div class="notice-bar">🔒 시연용이에요. 기록은 <strong>지금 쓰는 브라우저에만</strong> 저장돼요(서버로 안 감). 실제 고객 정보는 넣지 마세요.</div>'}

      <section class="stat-grid j-stats">
        ${stat('🗂', `${periodName} 전체 활동`, inPeriod.length, '건')}
        ${stat('🚶', '신규방문', count('신규방문'), '명')}
        ${stat('💬', '상담 (방문+전화)', count('상담') + count('전화상담'), '건')}
        ${stat('🚗', '시승', count('시승'), '건')}
        ${stat('✍️', '계약 성사', inPeriod.filter(j => j.result === '계약').length, '건')}
      </section>

      ${followUps.length ? `
      <section class="panel">
        <h3 class="panel-title">📞 다시 연락할 고객 <span class="muted small">(지난 것 + 2일 안)</span></h3>
        <ul class="call-list j-follow">
          ${followUps.map(j => `
          <li data-open="${j.id}" class="clickable">
            <span class="due ${D.diff(j.nextDate) < 0 ? 'late' : ''}">${esc(D.relative(j.nextDate))}</span>
            <strong>${esc(j.target)}</strong>
            <span class="muted">${esc(j.car)}</span>
            <span>${esc(j.nextAction || '연락하기')}</span>
          </li>`).join('')}
        </ul>
      </section>` : ''}

      <section class="panel journal">
        <div class="toolbar j-toolbar">
          <div class="chips">
            ${[['today', '오늘'], ['week', '이번 주'], ['month', '이번 달'], ['all', '전체']].map(([k, n]) =>
              `<button class="chip ${st.period === k ? 'on' : ''}" data-period="${k}">${n}</button>`).join('')}
          </div>
          <label class="j-day">날짜 지정 <input type="date" class="select-sm" data-day value="${st.period === 'day' ? esc(st.day) : ''}"></label>
          <input class="search" type="search" placeholder="🔍 고객·차종·내용 검색" value="${esc(st.q)}" data-q>
        </div>
        <div class="toolbar j-toolbar">
          <div class="chips">
            ${['전체', ...J_TYPES].map(t => `<button class="chip ${st.type === t ? 'on' : ''}" data-type="${t}">${t}
              <span class="chip-n">${t === '전체' ? inPeriod.length : count(t)}</span></button>`).join('')}
          </div>
          <select class="select-sm" data-result>
            ${['전체', ...J_RESULT].map(r => `<option value="${r}" ${st.result === r ? 'selected' : ''}>결과: ${r}</option>`).join('')}
          </select>
        </div>

        <h3 class="j-print-title">영업일지 · ${esc(periodName)} (${esc(Store.data.settings?.staff || '')})</h3>

        ${list.length ? Object.keys(groups).map(date => `
          <div class="j-day-head">
            <strong>${esc(D.pretty(date))}</strong>
            <span class="muted small">${esc(D.relative(date))} · ${groups[date].length}건</span>
          </div>
          <div class="table-wrap">
            <table class="table j-table">
              <thead><tr><th>시간</th><th>구분</th><th>상담 대상</th><th>고객 구분 / 경로</th><th>차종</th><th>구매 가능성</th><th>내용</th><th>다음 할 일</th><th>결과</th></tr></thead>
              <tbody>
                ${groups[date].map(j => `
                <tr data-open="${j.id}" class="clickable" title="눌러서 수정">
                  <td class="muted">${esc(j.time || '-')}</td>
                  <td><span class="jt jt-${esc(j.type)}">${esc(j.type)}</span></td>
                  <td><strong>${esc(j.target)}</strong><br><span class="muted small">${esc(j.phone)}</span></td>
                  <td>${esc(j.cust)}<br><span class="muted small">${esc(j.channel)}</span></td>
                  <td>${esc(j.car)}${j.testCar ? `<br><span class="muted small">🚗 ${esc(j.testCar)}</span>` : ''}</td>
                  <td><span class="jg jg-${esc((j.grade || '').charAt(0))}">${esc((j.grade || '-').charAt(0))}</span></td>
                  <td class="memo">${esc(j.content)}</td>
                  <td class="memo">${j.nextDate ? `<span class="due ${D.diff(j.nextDate) < 0 && j.result === '진행중' ? 'late' : ''}">${esc(D.relative(j.nextDate))}</span> ` : ''}${esc(j.nextAction)}</td>
                  <td><span class="jr jr-${esc(j.result)}">${esc(j.result)}</span></td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>`).join('') : `<p class="empty big">${esc(periodName)}에 해당하는 기록이 없어요. <br>오른쪽 위 <strong>＋ 일지 쓰기</strong>로 추가해 보세요</p>`}
      </section>`;

    function stat(icon, label, value, unit) {
      return `<div class="stat-card"><span class="stat-icon">${icon}</span>
        <p class="stat-label">${esc(label)}</p><p class="stat-value">${value}<small>${unit}</small></p></div>`;
    }

    // ----- 버튼 연결 -----
    el.querySelectorAll('[data-period]').forEach(b => b.addEventListener('click', () => { st.period = b.dataset.period; App.refresh(); }));
    el.querySelector('[data-day]').addEventListener('change', e => {
      if (e.target.value) { st.period = 'day'; st.day = e.target.value; } else st.period = 'week';
      App.refresh();
    });
    el.querySelectorAll('[data-type]').forEach(b => b.addEventListener('click', () => { st.type = b.dataset.type; App.refresh(); }));
    el.querySelector('[data-result]').addEventListener('change', e => { st.result = e.target.value; App.refresh(); });
    const q = el.querySelector('[data-q]');
    q.addEventListener('input', () => {
      st.q = q.value; App.refresh();
      const nq = document.querySelector('[data-q]'); nq.focus(); nq.setSelectionRange(nq.value.length, nq.value.length);
    });
    el.querySelectorAll('[data-open]').forEach(r => r.addEventListener('click', () => this.edit(r.dataset.open)));
    el.querySelector('[data-add]').addEventListener('click', () => this.edit());
    el.querySelector('[data-print]').addEventListener('click', () => window.print());
    el.querySelector('[data-csv]').addEventListener('click', () => this.download(list, periodName));
    el.querySelector('[data-reload]')?.addEventListener('click', () => { this.cache = null; App.refresh(); });
    el.querySelector('[data-logout]')?.addEventListener('click', () => {
      localStorage.removeItem(JApi.pwKey); this.cache = null; this.error = ''; delete el.dataset.pwAsked;
      App.refresh(); toast('이 브라우저에서 비밀번호를 지웠어요');
    });
  },

  // 서버 모드 저장/삭제 (실패하면 입력한 내용 그대로 창 다시 열기)
  async serverSave(id, v) {
    toast('저장 중…');
    try {
      const saved = await JApi.call(id ? 'PUT' : 'POST', id ? `/journal/${id}` : '/journal', v);
      this.cache = id ? this.cache.map(x => x.id === id ? saved : x) : [saved, ...this.cache];
      App.refresh(); toast(id ? '수정했어요' : '일지를 저장했어요');
    } catch (e) {
      toast(`저장 못 했어요: ${e.message}`);
      if (e.auth) { this.error = 'auth'; this.cache = null; App.refresh(); }
      else this.edit(id, v);
    }
  },
  async serverDelete(id) {
    try {
      await JApi.call('DELETE', `/journal/${id}`);
      this.cache = this.cache.filter(x => x.id !== id);
      App.refresh(); toast('삭제했어요');
    } catch (e) { toast(`삭제 못 했어요: ${e.message}`); }
  },

  edit(id, draft) {
    const S = Store.data;
    const found = this.rows().find(x => x.id === id);
    const j = draft ? { ...found, ...draft } : found || {
      date: this.state.period === 'day' ? this.state.day : D.today(),
      time: new Date().toTimeString().slice(0, 5),
      type: '상담', cust: '신규고객', channel: '매장 방문', car: '쏘렌토', grade: '중 (3개월 안)', result: '진행중',
    };
    openForm({
      title: id ? '영업일지 수정' : '영업일지 쓰기',
      fields: [
        { name: 'date', label: '날짜', type: 'date', value: j.date, required: true },
        { name: 'time', label: '시간', type: 'time', value: j.time },
        { name: 'type', label: '활동 구분', type: 'select', value: j.type, options: J_TYPES },
        { name: 'result', label: '결과', type: 'select', value: j.result, options: J_RESULT },
        { name: 'target', label: '상담 대상 (고객 이름)', value: j.target, required: true, placeholder: '예) 홍*동' },
        { name: 'phone', label: '연락처', value: j.phone, placeholder: '010-0000-0000' },
        { name: 'cust', label: '고객 구분', type: 'select', value: j.cust, options: J_CUST },
        { name: 'channel', label: '방문 경로 (어떻게 왔나)', type: 'select', value: j.channel, options: J_CHANNEL },
        { name: 'car', label: '관심 차종', type: 'select', value: j.car, options: J_CARS },
        { name: 'testCar', label: '시승 차량 (시승일 때만)', value: j.testCar, placeholder: '예) 쏘렌토 하이브리드' },
        { name: 'grade', label: '구매 가능성', type: 'select', value: j.grade, options: J_GRADE },
        { name: 'nextDate', label: '다음 연락일', type: 'date', value: j.nextDate },
        { name: 'content', label: '상담 내용', type: 'textarea', value: j.content, full: true, placeholder: '고객 요구사항, 반응, 특이사항' },
        { name: 'nextAction', label: '다음 할 일', value: j.nextAction, full: true, placeholder: '예) 견적서 문자로 보내기' },
      ],
      onSubmit: v => {
        if (JApi.on) { this.serverSave(id, v); return; }
        if (id) Object.assign(j, v);
        else S.journal.push({ id: Store.newId(), ...v });
        Store.save(); App.refresh(); toast(id ? '수정했어요' : '일지를 저장했어요');
      },
      onDelete: id ? () => {
        if (JApi.on) { this.serverDelete(id); return; }
        S.journal =S.journal.filter(x => x.id !== id); Store.save(); App.refresh(); toast('삭제했어요');
      } : null,
    });
  },

  // 지금 보이는 목록을 엑셀에서 열 수 있는 파일(CSV)로 내려받기
  download(list, periodName) {
    if (!list.length) { toast('내려받을 기록이 없어요'); return; }
    const head = ['날짜', '시간', '구분', '상담 대상', '연락처', '고객 구분', '방문 경로', '관심 차종', '시승 차량', '구매 가능성', '상담 내용', '다음 연락일', '다음 할 일', '결과'];
    const keys = ['date', 'time', 'type', 'target', 'phone', 'cust', 'channel', 'car', 'testCar', 'grade', 'content', 'nextDate', 'nextAction', 'result'];
    const cell = s => `"${String(s ?? '').replace(/"/g, '""')}"`;
    const csv = '﻿' + [head, ...list.map(j => keys.map(k => j[k]))].map(r => r.map(cell).join(',')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `영업일지_${periodName.replace(/\s/g, '')}_${D.today()}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('엑셀 파일로 내려받았어요');
  },
});
