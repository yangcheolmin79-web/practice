// =====================================================================
//  업무 프로그램 시연 홈
//  - 메뉴와 각 프로그램 화면은 아래 programs 목록 하나로 만들어짐
//  - 프로그램을 추가·수정하려면 이 목록만 고치면 됨
//  - 화면에 나오는 숫자·이름은 전부 "예시"임 (실제 고객 정보 넣지 말 것)
// =====================================================================

const programs = [
  {
    id: 'dashboard', icon: '🏠', name: '대시보드', group: '홈',
    desc: '오늘 해야 할 일과 주요 숫자를 한눈에 보는 첫 화면',
  },

  // ----- 영업 -----
  {
    id: 'customers', icon: '👥', name: '고객 관리', group: '영업', status: '준비 중',
    desc: '고객 정보와 상담 이력을 한곳에 모아 관리',
    features: ['고객 등록·검색', '상담 이력 기록', '관심 차종·연락 예정일 표시', '엑셀로 내보내기'],
    columns: ['고객', '관심 차종', '단계', '다음 연락'],
    rows: [['고객 A', '쏘렌토', '상담 중', '내일'], ['고객 B', 'EV3', '견적 발송', '3일 후'], ['고객 C', '카니발', '계약 완료', '-']],
  },
  {
    id: 'consult', icon: '📝', name: '상담·계약', group: '영업', status: '준비 중',
    desc: '상담 → 견적 → 계약 → 출고까지 진행 단계를 관리',
    features: ['단계별 칸반 보드', '계약서 체크리스트', '진행 상황 알림'],
    columns: ['건', '차종', '현재 단계', '담당'],
    rows: [['상담 #1', '스포티지', '견적', '영업 1'], ['상담 #2', 'K5', '계약', '영업 2'], ['상담 #3', 'EV3', '출고 대기', '영업 1']],
  },
  {
    id: 'quote', icon: '🧮', name: '견적 계산기', group: '영업', status: '준비 중',
    desc: '차량가·할부·리스 조건을 넣으면 월 납입금을 바로 계산',
    features: ['차종·트림 선택', '할부 기간·금리별 월 납입금', '견적서 PDF 저장'],
  },

  // ----- 차량 -----
  {
    id: 'stock', icon: '🚗', name: '재고·출고', group: '차량', status: '준비 중',
    desc: '전시차·재고 현황과 출고 일정을 관리',
    features: ['재고 목록·색상별 수량', '출고 예정일 달력', '탁송 일정 메모'],
    columns: ['차종', '색상', '수량', '상태'],
    rows: [['쏘렌토', '스노우 화이트', '2', '재고'], ['카니발', '오로라 블랙', '1', '출고 예정'], ['EV3', '아이보리', '1', '전시차']],
  },

  // ----- 업무 -----
  {
    id: 'schedule', icon: '📅', name: '일정·할 일', group: '업무', status: '준비 중',
    desc: '시승·출고·연락 일정과 오늘 할 일을 정리',
    features: ['월간·주간 달력', '오늘 할 일 체크리스트', '연락 예정 고객 알림'],
  },
  {
    id: 'sales', icon: '📊', name: '실적·통계', group: '업무', status: '준비 중',
    desc: '월별 판매 실적과 차종별 비중을 그래프로 확인',
    features: ['월별 판매 대수 그래프', '차종별·담당자별 실적', '목표 대비 달성률'],
  },
  {
    id: 'automation', icon: '🤖', name: '업무 자동화', group: '업무', status: '준비 중',
    desc: 'AI와 자동화로 반복 업무를 줄이는 도구 모음',
    features: ['안내 문자 템플릿 자동 작성', '서류 체크리스트 자동 생성', '상담 내용 요약'],
  },

  // ----- 기타 -----
  {
    id: 'notice', icon: '📢', name: '공지·자료실', group: '기타', status: '준비 중',
    desc: '프로모션 공지와 업무 자료를 모아두는 곳',
    features: ['이달의 프로모션', '자주 쓰는 서류 양식', '교육 자료'],
  },
  {
    id: 'settings', icon: '⚙️', name: '설정', group: '기타', status: '준비 중',
    desc: '직원 계정, 알림 등 프로그램 기본 설정',
    features: ['직원 계정 관리', '알림 설정', '데이터 백업'],
  },
];

// 대시보드에 보여줄 예시 숫자·할 일
const demoStats = [
  { label: '이번 달 계약', value: 12, unit: '건' },
  { label: '상담 진행 중', value: 8, unit: '건' },
  { label: '출고 예정', value: 5, unit: '대' },
  { label: '오늘 연락할 고객', value: 3, unit: '명' },
];
const demoTodos = ['고객 A 견적서 보내기', '오후 3시 시승 준비 (쏘렌토)', '출고 서류 확인 2건', '이달 프로모션 공지 확인'];

// ---------------------------------------------------------------------
const menu = document.querySelector('.menu');
const content = document.querySelector('.content');
const pageTitle = document.querySelector('.page-title');
const sidebar = document.querySelector('.sidebar');
const overlay = document.querySelector('.overlay');

// 글자를 화면에 넣을 때 안전하게 (꺾쇠 등이 코드로 실행되지 않게)
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ===== 1. 왼쪽 메뉴 만들기 (그룹별로 묶어서) =====
function buildMenu() {
  let html = '';
  let lastGroup = '';
  programs.forEach(p => {
    if (p.group !== lastGroup) {
      html += `<p class="menu-group">${esc(p.group)}</p>`;
      lastGroup = p.group;
    }
    html += `<a href="#${p.id}" class="menu-item" data-id="${p.id}">
      <span class="menu-icon">${p.icon}</span>${esc(p.name)}
      ${p.status ? '<span class="menu-dot" title="준비 중"></span>' : ''}
    </a>`;
  });
  menu.innerHTML = html;
}

// ===== 2. 화면 그리기 =====
function renderDashboard() {
  const stats = demoStats.map(s => `
    <div class="stat-card">
      <p class="stat-label">${esc(s.label)}</p>
      <p class="stat-value"><span class="count" data-to="${s.value}">0</span><small>${esc(s.unit)}</small></p>
    </div>`).join('');

  const todos = demoTodos.map((t, i) => `
    <li><label><input type="checkbox" data-todo="${i}"> <span>${esc(t)}</span></label></li>`).join('');

  const shortcuts = programs.filter(p => p.id !== 'dashboard').map(p => `
    <a href="#${p.id}" class="program-card">
      <span class="program-icon">${p.icon}</span>
      <strong>${esc(p.name)}</strong>
      <span class="program-desc">${esc(p.desc)}</span>
      ${p.status ? `<span class="badge">${esc(p.status)}</span>` : ''}
    </a>`).join('');

  return `
    <section class="welcome">
      <h2>안녕하세요 👋</h2>
      <p>영광제일대리점 업무를 도와줄 프로그램들을 시연하는 곳이에요. 왼쪽 메뉴나 아래 카드를 눌러 둘러보세요.</p>
    </section>

    <section>
      <h3 class="block-title">오늘 요약 <span class="hint">예시 숫자</span></h3>
      <div class="stat-grid">${stats}</div>
    </section>

    <div class="two-col">
      <section class="panel">
        <h3 class="block-title">오늘 할 일 <span class="hint">체크하면 이 기기에 저장돼요</span></h3>
        <ul class="todo-list">${todos}</ul>
      </section>
      <section class="panel">
        <h3 class="block-title">진행 상황</h3>
        <p class="panel-text">프로그램 ${programs.length - 1}개 중 <strong>0개 완성</strong> · 나머지는 하나씩 만들어 갈 예정이에요.</p>
        <div class="progress"><span style="width:0%"></span></div>
      </section>
    </div>

    <section>
      <h3 class="block-title">프로그램 바로가기</h3>
      <div class="program-grid">${shortcuts}</div>
    </section>`;
}

function renderProgram(p) {
  const features = (p.features || []).map(f => `<li>${esc(f)}</li>`).join('');

  let preview = `<div class="placeholder">🛠️ 화면을 만드는 중이에요</div>`;
  if (p.columns) {
    preview = `
      <table class="demo-table">
        <thead><tr>${p.columns.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead>
        <tbody>${p.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>
      </table>`;
  }

  return `
    <section class="program-head">
      <span class="program-icon big">${p.icon}</span>
      <div>
        <h2>${esc(p.name)} ${p.status ? `<span class="badge">${esc(p.status)}</span>` : ''}</h2>
        <p>${esc(p.desc)}</p>
      </div>
    </section>

    <div class="two-col">
      <section class="panel">
        <h3 class="block-title">시연할 기능</h3>
        <ul class="feature-list">${features}</ul>
      </section>
      <section class="panel">
        <h3 class="block-title">화면 미리보기 <span class="hint">예시 데이터</span></h3>
        ${preview}
      </section>
    </div>`;
}

// ===== 3. 주소 뒤 #이름 에 맞는 화면 보여주기 =====
function route() {
  const id = location.hash.replace('#', '') || 'dashboard';
  const p = programs.find(x => x.id === id) || programs[0];

  content.innerHTML = p.id === 'dashboard' ? renderDashboard() : renderProgram(p);
  pageTitle.textContent = p.name;
  document.title = `${p.name} | 영광제일 업무 프로그램 시연`;

  menu.querySelectorAll('.menu-item').forEach(a => {
    a.classList.toggle('active', a.dataset.id === p.id);
  });

  content.classList.remove('fade-in');
  void content.offsetWidth;            // 애니메이션 다시 시작
  content.classList.add('fade-in');
  window.scrollTo(0, 0);
  closeSidebar();

  if (p.id === 'dashboard') { countUp(); setupTodos(); }
}

// ===== 4. 숫자가 0부터 올라가는 효과 (짧게) =====
function countUp() {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  content.querySelectorAll('.count').forEach(el => {
    const to = Number(el.dataset.to);
    if (calm) { el.textContent = to; return; }
    const start = performance.now();
    const step = now => {
      const t = Math.min((now - start) / 700, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    setTimeout(() => { el.textContent = to; }, 900);   // 화면이 가려져 애니메이션이 멈춰도 최종 숫자는 꼭 보이게
  });
}

// ===== 5. 오늘 할 일 체크 상태를 이 기기에 저장 =====
function setupTodos() {
  const key = 'demo-todos-' + new Date().toISOString().slice(0, 10);   // 날짜별로 따로 저장
  const saved = JSON.parse(localStorage.getItem(key) || '[]');
  content.querySelectorAll('[data-todo]').forEach(box => {
    box.checked = saved.includes(box.dataset.todo);
    box.addEventListener('change', () => {
      const checked = [...content.querySelectorAll('[data-todo]:checked')].map(b => b.dataset.todo);
      localStorage.setItem(key, JSON.stringify(checked));
    });
  });
}

// ===== 6. 휴대폰에서 메뉴 열고 닫기 =====
function closeSidebar() { sidebar.classList.remove('open'); overlay.classList.remove('show'); }
document.querySelector('.menu-toggle').addEventListener('click', () => {
  sidebar.classList.add('open'); overlay.classList.add('show');
});
overlay.addEventListener('click', closeSidebar);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSidebar(); });

// ===== 7. 위쪽 날짜, 아래 연도 =====
document.querySelector('.today').textContent =
  new Date().toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' });
document.querySelector('.year').textContent = new Date().getFullYear();

// 시작
buildMenu();
window.addEventListener('hashchange', route);
route();
