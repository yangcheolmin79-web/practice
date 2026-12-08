// =====================================================================
//  공통 기능: 데이터 저장, 예시 데이터, 화면 도우미
//  ※ 모든 데이터는 "이 브라우저"에만 저장됨 (서버로 안 감)
//  ※ 예시 이름·번호는 전부 가짜. 실제 고객 정보는 넣지 말 것
// =====================================================================

const App = { programs: [] };   // 각 프로그램 파일이 여기에 자기 자신을 등록함

// ---------- 날짜 도우미 ----------
const D = {
  // 오늘 기준으로 n일 뒤 날짜를 'YYYY-MM-DD' 글자로
  add(n, base = new Date()) {
    const d = new Date(base); d.setDate(d.getDate() + n);
    return D.str(d);
  },
  str(d) {
    const p = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  },
  today() { return D.str(new Date()); },
  // 'YYYY-MM-DD' → '12월 8일 (월)'
  pretty(s) {
    if (!s) return '-';
    const d = new Date(s + 'T00:00');
    return d.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' });
  },
  // 오늘과 며칠 차이인지 (음수면 지난 날)
  diff(s) {
    const a = new Date(D.today() + 'T00:00'), b = new Date(s + 'T00:00');
    return Math.round((b - a) / 86400000);
  },
  relative(s) {
    if (!s) return '-';
    const n = D.diff(s);
    if (n === 0) return '오늘';
    if (n === 1) return '내일';
    if (n === -1) return '어제';
    return n > 0 ? `${n}일 후` : `${-n}일 지남`;
  },
};

// ---------- 예시 데이터 (처음 열 때 한 번 만들어짐) ----------
function makeSeed() {
  const id = () => Math.random().toString(36).slice(2, 9);
  return {
    version: 1,
    settings: { staff: '홍길동 과장', phone: '031-233-1122', shop: '기아 영광제일대리점' },

    customers: [
      { id: id(), name: '김*준', phone: '010-0000-0001', car: '쏘렌토', stage: '상담', next: D.add(0), memo: '하이브리드 관심, 아이 2명', created: D.add(-5) },
      { id: id(), name: '이*연', phone: '010-0000-0002', car: 'EV3', stage: '견적', next: D.add(1), memo: '집에 충전기 설치 가능 여부 확인 필요', created: D.add(-9) },
      { id: id(), name: '박*호', phone: '010-0000-0003', car: '카니발', stage: '계약', next: D.add(3), memo: '9인승, 출고 일정 문의', created: D.add(-20) },
      { id: id(), name: '최*아', phone: '010-0000-0004', car: '스포티지', stage: '신규', next: D.add(0), memo: '홈페이지 보고 문의', created: D.add(-1) },
      { id: id(), name: '정*우', phone: '010-0000-0005', car: 'K5', stage: '상담', next: D.add(2), memo: '타던 차 보상 원함', created: D.add(-3) },
      { id: id(), name: '강*희', phone: '010-0000-0006', car: '셀토스', stage: '출고완료', next: D.add(6), memo: '출고 1주 후 안부 연락', created: D.add(-40) },
      { id: id(), name: '윤*석', phone: '010-0000-0007', car: '쏘렌토', stage: '견적', next: D.add(-1), memo: '견적 2안 비교 중', created: D.add(-7) },
      { id: id(), name: '한*지', phone: '010-0000-0008', car: 'EV9', stage: '신규', next: D.add(1), memo: '법인 리스 문의', created: D.add(0) },
    ],

    stock: [
      { id: id(), model: '쏘렌토', trim: '하이브리드 시그니처', color: '스노우 화이트 펄', qty: 2, status: '재고' },
      { id: id(), model: '카니발', trim: '9인승 노블레스', color: '오로라 블랙 펄', qty: 1, status: '출고예정' },
      { id: id(), model: 'EV3', trim: '어스', color: '아이보리 실버', qty: 1, status: '전시' },
      { id: id(), model: '스포티지', trim: '1.6T 프레스티지', color: '그래비티 그레이', qty: 3, status: '재고' },
      { id: id(), model: 'K5', trim: '2.0 노블레스', color: '스틸 그레이', qty: 0, status: '재고' },
      { id: id(), model: '셀토스', trim: '트렌디', color: '글레이셜 화이트 펄', qty: 2, status: '재고' },
    ],

    events: [
      { id: id(), date: D.add(0), time: '11:00', type: '연락', title: '김*준 고객 견적 설명' },
      { id: id(), date: D.add(0), time: '15:00', type: '시승', title: '쏘렌토 하이브리드 시승' },
      { id: id(), date: D.add(1), time: '10:30', type: '상담', title: '이*연 고객 방문 상담' },
      { id: id(), date: D.add(3), time: '14:00', type: '출고', title: '박*호 고객 카니발 출고' },
      { id: id(), date: D.add(6), time: '16:00', type: '연락', title: '강*희 고객 출고 후 안부' },
      { id: id(), date: D.add(9), time: '09:00', type: '기타', title: '월간 프로모션 교육' },
    ],

    todos: [
      { id: id(), text: '윤*석 고객 견적 2안 다시 보내기', done: false },
      { id: id(), text: '카니발 출고 서류 확인', done: false },
      { id: id(), text: '이달 프로모션 문자 문구 만들기', done: true },
    ],

    // 최근 12개월 판매 대수 (예시)
    monthly: [9, 11, 8, 12, 14, 10, 13, 15, 12, 16, 14, 12],
    byModel: [
      { model: '쏘렌토', count: 38 }, { model: '스포티지', count: 31 }, { model: '카니발', count: 24 },
      { model: '셀토스', count: 19 }, { model: 'EV3', count: 14 }, { model: 'K5', count: 11 },
    ],
    target: 15,   // 이번 달 목표 대수

    notices: [
      { id: id(), tag: '프로모션', title: '이달의 구매 혜택 정리', date: D.add(-2), body: '차종별 할인·저금리 할부 조건을 정리해 두는 곳이에요. (예시 공지)' },
      { id: id(), tag: '업무', title: '출고 전 체크리스트 변경 안내', date: D.add(-6), body: '출고 전 확인 항목에 "블랙박스·틴팅 시공 여부"가 추가됐어요. (예시 공지)' },
      { id: id(), tag: '교육', title: '전기차 보조금 신청 절차', date: D.add(-12), body: '지역별 보조금 신청 순서와 필요 서류를 정리한 자료예요. (예시 공지)' },
    ],
  };
}

// ---------- 저장·불러오기 ----------
const STORE_KEY = 'yg-demo-data';
const Store = {
  data: null,
  load() {
    try { Store.data = JSON.parse(localStorage.getItem(STORE_KEY)); } catch { Store.data = null; }
    if (!Store.data || Store.data.version !== 1) { Store.data = makeSeed(); Store.save(); }
    return Store.data;
  },
  save() { localStorage.setItem(STORE_KEY, JSON.stringify(Store.data)); },
  reset() { Store.data = makeSeed(); Store.save(); },
  newId() { return Math.random().toString(36).slice(2, 9); },
};

// ---------- 화면 도우미 ----------
// 글자를 화면에 넣을 때 안전하게 (꺾쇠 등이 코드로 실행되지 않게)
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const won = n => Math.round(n).toLocaleString('ko-KR') + '원';
const manwon = n => (Math.round(n / 10000)).toLocaleString('ko-KR') + '만원';

// 아래쪽 작은 알림
function toast(msg) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove('show'), 2000);
}

// 클립보드 복사
async function copyText(text, msg = '복사했어요') {
  try { await navigator.clipboard.writeText(text); toast(msg); }
  catch { toast('복사가 안 됐어요. 직접 선택해서 복사해 주세요'); }
}

// 입력 창(팝업) 띄우기
// fields: [{ name, label, type:'text'|'date'|'time'|'select'|'number'|'textarea', options:[], value }]
function openForm({ title, fields, submitText = '저장', onSubmit, onDelete }) {
  const wrap = document.createElement('div');
  wrap.className = 'modal';
  wrap.innerHTML = `
    <form class="modal-box" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="modal-head"><h3>${esc(title)}</h3><button type="button" class="icon-btn" data-close aria-label="닫기">✕</button></div>
      <div class="modal-body">
        ${fields.map(f => `
          <label class="field ${f.full ? 'full' : ''}">
            <span>${esc(f.label)}</span>
            ${f.type === 'select'
              ? `<select name="${f.name}">${f.options.map(o => `<option ${o === f.value ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`
              : f.type === 'textarea'
                ? `<textarea name="${f.name}" rows="3" placeholder="${esc(f.placeholder || '')}">${esc(f.value || '')}</textarea>`
                : `<input name="${f.name}" type="${f.type || 'text'}" value="${esc(f.value ?? '')}" placeholder="${esc(f.placeholder || '')}" ${f.required ? 'required' : ''}>`}
          </label>`).join('')}
      </div>
      <div class="modal-foot">
        ${onDelete ? '<button type="button" class="btn ghost danger" data-delete>삭제</button>' : ''}
        <span class="spacer"></span>
        <button type="button" class="btn ghost" data-close>취소</button>
        <button type="submit" class="btn primary">${esc(submitText)}</button>
      </div>
    </form>`;
  document.body.appendChild(wrap);
  requestAnimationFrame(() => wrap.classList.add('open'));

  const close = () => { wrap.classList.remove('open'); setTimeout(() => wrap.remove(), 150); };
  wrap.addEventListener('click', e => { if (e.target === wrap || e.target.closest('[data-close]')) close(); });
  wrap.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  wrap.querySelector('[data-delete]')?.addEventListener('click', () => {
    if (confirm('정말 삭제할까요?')) { onDelete(); close(); }
  });
  wrap.querySelector('form').addEventListener('submit', e => {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.target).entries());
    onSubmit(values);
    close();
  });
  setTimeout(() => wrap.querySelector('input, select, textarea')?.focus(), 50);
}

// 화면 위쪽 제목 영역
function pageHead(icon, title, desc, actions = '') {
  return `
    <section class="page-head">
      <span class="page-icon">${icon}</span>
      <div><h2>${esc(title)}</h2><p>${esc(desc)}</p></div>
      <div class="page-actions">${actions}</div>
    </section>`;
}

// 고객 단계 순서와 색 이름
const STAGES = ['신규', '상담', '견적', '계약', '출고완료'];
