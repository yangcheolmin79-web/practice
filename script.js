// 자바스크립트가 켜졌다는 표시 (서서히 나타나기 효과에 사용)
document.documentElement.classList.add('js');

// ===== 1. 메인 문구 타자 치는 효과 =====
const typing = document.querySelector('.typing');
if (typing) {
  const words = typing.dataset.words.split('|');
  let w = 0, c = 0, deleting = false;

  function type() {
    const word = words[w];
    c += deleting ? -1 : 1;
    typing.textContent = word.slice(0, c);

    let delay = deleting ? 60 : 140;
    if (!deleting && c === word.length) { delay = 1800; deleting = true; }      // 다 쓰면 잠깐 멈춤
    else if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; delay = 400; }
    setTimeout(type, delay);
  }
  c = words[0].length;      // 처음엔 첫 문구가 보이는 상태에서 시작
  deleting = true;
  setTimeout(type, 1800);
}

// ===== 2. 스크롤하면 상단 메뉴에 그림자 + 맨 위로 버튼 표시 =====
const header = document.querySelector('.header');
const topBtn = document.querySelector('.top-btn');

window.addEventListener('scroll', () => {
  const y = window.scrollY;
  header.classList.toggle('scrolled', y > 50);
  topBtn.classList.toggle('show', y > 400);
  highlightMenu();
});

topBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ===== 3. 지금 보고 있는 구역의 메뉴 강조 =====
const navLinks = document.querySelectorAll('.nav a');
function highlightMenu() {
  let current = '';
  document.querySelectorAll('section[id]').forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 120) current = sec.id;
  });
  navLinks.forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + current);
  });
}

// ===== 4. 모바일 메뉴 열고 닫기 =====
const menuBtn = document.querySelector('.menu-btn');
const nav = document.querySelector('.nav');
menuBtn.addEventListener('click', () => {
  nav.classList.toggle('open');
  menuBtn.textContent = nav.classList.contains('open') ? '✕' : '☰';
});
navLinks.forEach(a => a.addEventListener('click', () => {
  nav.classList.remove('open');
  menuBtn.textContent = '☰';
}));

// ===== 5. 스크롤 내리면 내용이 서서히 나타나기 =====
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// ===== 6. 추천 차량 종류별로 골라보기 =====
const filterBtns = document.querySelectorAll('.filter-btn');
const cars = document.querySelectorAll('.car-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const type = btn.dataset.type;
    cars.forEach(car => {
      const match = type === 'all' || car.dataset.type.split(' ').includes(type);
      car.classList.toggle('hide', !match);
    });
  });
});

// ===== 7. 지금 영업 중인지 자동 표시 =====
// ※ 지금은 꺼둔 상태: 실제 영업시간을 확인하면 아래 숫자를 고치고,
//    index.html '찾아오시는 길' 제목 밑에 <p class="open-status"></p> 를 다시 넣으면 켜짐
function updateOpenStatus() {
  const el = document.querySelector('.open-status');
  if (!el) return;   // 표시할 자리가 없으면 아무것도 안 함
  const now = new Date();
  const day = now.getDay();               // 0=일, 6=토
  const time = now.getHours() + now.getMinutes() / 60;

  let open = false;
  if (day >= 1 && day <= 5) open = time >= 9 && time < 18;
  else if (day === 6) open = time >= 9 && time < 15;

  el.textContent = open ? '● 지금 영업 중이에요' : '● 지금은 영업시간이 아니에요';
  el.classList.toggle('open', open);
}
updateOpenStatus();
setInterval(updateOpenStatus, 60 * 1000);  // 1분마다 다시 확인
