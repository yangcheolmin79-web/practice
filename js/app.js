// =====================================================================
//  화면 전환(주소 #이름), 왼쪽 메뉴, 모바일 메뉴
//  프로그램 순서는 index.html 에서 js 파일을 불러오는 순서
// =====================================================================
Store.load();

const menuEl = document.querySelector('.menu');
const contentEl = document.querySelector('.content');
const titleEl = document.querySelector('.page-title');
const sidebarEl = document.querySelector('.sidebar');
const overlayEl = document.querySelector('.overlay');

function buildMenu() {
  let html = '', last = '';
  App.programs.forEach(p => {
    if (p.group !== last) { html += `<p class="menu-group">${esc(p.group)}</p>`; last = p.group; }
    html += `<a href="#${p.id}" class="menu-item" data-id="${p.id}"><span class="menu-icon">${p.icon}</span>${esc(p.name)}</a>`;
  });
  menuEl.innerHTML = html;
}

function current() {
  const id = location.hash.slice(1) || 'dashboard';
  return App.programs.find(p => p.id === id) || App.programs[0];
}

// 화면 그리기 (animate: 메뉴 이동할 때만 살짝 나타나는 효과)
function render(animate) {
  const p = current();
  const y = window.scrollY;
  try {
    p.render(contentEl);
  } catch (err) {
    console.error(err);
    contentEl.innerHTML = `<p class="empty big">화면을 그리다 문제가 생겼어요. ⚙️ 설정에서 "처음 예시 데이터로 되돌리기"를 해보세요.</p>`;
  }
  titleEl.textContent = p.name;
  document.title = `${p.name} | 영광제일 업무 프로그램 시연`;
  menuEl.querySelectorAll('.menu-item').forEach(a => a.classList.toggle('active', a.dataset.id === p.id));
  if (animate) {
    contentEl.classList.remove('fade-in'); void contentEl.offsetWidth; contentEl.classList.add('fade-in');
    window.scrollTo(0, 0);
  } else {
    window.scrollTo(0, y);   // 같은 화면 새로 그릴 때는 스크롤 위치 유지
  }
}
App.refresh = () => render(false);

function closeSidebar() { sidebarEl.classList.remove('open'); overlayEl.classList.remove('show'); }
document.querySelector('.menu-toggle').addEventListener('click', () => { sidebarEl.classList.add('open'); overlayEl.classList.add('show'); });
overlayEl.addEventListener('click', closeSidebar);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSidebar(); });

document.querySelector('.today').textContent = D.pretty(D.today());
document.querySelector('.year').textContent = new Date().getFullYear();

buildMenu();
window.addEventListener('hashchange', () => { closeSidebar(); render(true); });
render(true);
