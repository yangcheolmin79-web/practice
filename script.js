// 자바스크립트가 켜졌다는 표시 (서서히 나타나기 효과에 사용)
document.documentElement.classList.add('js');

// 컴퓨터 설정에서 "움직임 줄이기"를 켠 사람에게는 애니메이션을 최소로
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ===== 1. 메인 문구 타자 치는 효과 =====
const typing = document.querySelector('.typing');
if (typing && !calm) {
  const words = typing.dataset.words.split('|');
  let w = 0, c = words[0].length, deleting = true;

  function type() {
    const word = words[w];
    c += deleting ? -1 : 1;
    typing.textContent = word.slice(0, c);

    let delay = deleting ? 60 : 140;
    if (!deleting && c === word.length) { delay = 2200; deleting = true; }   // 다 쓰면 잠깐 멈춤
    else if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; delay = 400; }
    setTimeout(type, delay);
  }
  setTimeout(type, 2200);   // 처음엔 첫 문구가 보이는 상태에서 시작
}

// ===== 2. 스크롤할 때: 메뉴 그림자, 맨 위로 버튼, 위쪽 진행 막대, 현재 메뉴 강조 =====
const header = document.querySelector('.header');
const topBtn = document.querySelector('.top-btn');
const progressBar = document.querySelector('.progress-bar');
const navLinks = document.querySelectorAll('.nav a[href^="#"]');
const sections = document.querySelectorAll('section[id]');

function onScroll() {
  const y = window.scrollY;
  header.classList.toggle('scrolled', y > 50);
  topBtn.classList.toggle('show', y > 400);

  // 페이지를 얼마나 내려왔는지 위쪽 빨간 막대로 표시
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progressBar.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';

  let current = '';
  sections.forEach(sec => { if (y >= sec.offsetTop - 120) current = sec.id; });
  navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current));
}

// 스크롤할 때마다 바로 계산하지 않고, 화면 그릴 때 한 번만 (버벅임 방지)
let ticking = false;
window.addEventListener('scroll', () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => { onScroll(); ticking = false; });
});
onScroll();

topBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
});

// ===== 3. 모바일 메뉴 열고 닫기 =====
const menuBtn = document.querySelector('.menu-btn');
const nav = document.querySelector('.nav');
function closeMenu() { nav.classList.remove('open'); menuBtn.textContent = '☰'; }
menuBtn.addEventListener('click', () => {
  nav.classList.toggle('open');
  menuBtn.textContent = nav.classList.contains('open') ? '✕' : '☰';
});
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));

// ===== 4. 스크롤 내리면 내용이 서서히 나타나기 (카드는 하나씩 살짝 시간차) =====
document.querySelectorAll('.reveal').forEach(group => {
  [...group.children].forEach((child, i) => { child.style.transitionDelay = (i * 0.08) + 's'; });
});

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => {
  if (calm) el.classList.add('visible');
  else revealObserver.observe(el);
});

// ===== 5. 추천 차량 종류별로 골라보기 =====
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

// ===== 6. 차량 카드 누르면 상세 창 열기 =====
// 차량 설명은 여기서 고치면 됨
const carInfo = {
  '쏘렌토': {
    type: '중형 SUV',
    points: ['아이 있는 가족의 첫 SUV로 인기', '넉넉한 짐 공간, 장거리 여행에 편안', '5인승·6인승·7인승 중에서 고를 수 있어요'],
  },
  '스포티지': {
    type: '준중형 SUV',
    points: ['출퇴근과 주말 나들이 둘 다 무난', '도심에서 다루기 편한 크기', '처음 SUV를 사는 분께 추천'],
  },
  '카니발': {
    type: '대형 RV (다인승)',
    points: ['식구가 많거나 단체 이동이 잦은 분께', '슬라이딩 도어로 타고 내리기 편함', '캠핑·차박 등 넓은 공간이 필요할 때'],
  },
  'EV3': {
    type: '소형 전기 SUV',
    points: ['기름값 부담을 줄이고 싶은 분께', '집·회사에 충전할 곳이 있으면 더 편리', '전기차 보조금은 지역·시기별로 달라 상담 때 안내'],
  },
};

const modal = document.querySelector('.modal');
const modalBox = modal.querySelector('.modal-box');
let lastFocused = null;

function openModal(name) {
  const info = carInfo[name];
  if (!info) return;
  modal.querySelector('#modal-title').textContent = name;
  modal.querySelector('.modal-type').textContent = info.type;
  const list = modal.querySelector('.modal-points');
  list.innerHTML = '';
  info.points.forEach(p => {
    const li = document.createElement('li');
    li.textContent = p;
    list.appendChild(li);
  });
  lastFocused = document.activeElement;
  modal.hidden = false;
  requestAnimationFrame(() => modal.classList.add('open'));
  document.body.style.overflow = 'hidden';   // 뒤 화면 스크롤 막기
  modal.querySelector('.modal-close').focus();
}

function closeModal() {
  modal.classList.remove('open');
  document.body.style.overflow = '';
  setTimeout(() => { modal.hidden = true; }, calm ? 0 : 200);
  if (lastFocused) lastFocused.focus();
}

cars.forEach(car => {
  const name = car.querySelector('h3').textContent;
  car.addEventListener('click', () => openModal(name));
  car.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(name); }
  });
});
modal.querySelector('.modal-close').addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (!modalBox.contains(e.target)) closeModal(); });  // 바깥 누르면 닫기
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

// ===== 7. 서비스 항목 누르면 설명 펼치기 (한 번에 하나만) =====
const serviceItems = document.querySelectorAll('.service-list li');
serviceItems.forEach(item => {
  const q = item.querySelector('.service-q');
  const a = item.querySelector('.service-a');
  q.setAttribute('aria-expanded', 'false');

  q.addEventListener('click', () => {
    const willOpen = !item.classList.contains('open');
    serviceItems.forEach(other => {
      other.classList.remove('open');
      other.querySelector('.service-a').style.maxHeight = null;
      other.querySelector('.service-q').setAttribute('aria-expanded', 'false');
    });
    if (willOpen) {
      item.classList.add('open');
      a.style.maxHeight = a.scrollHeight + 'px';
      q.setAttribute('aria-expanded', 'true');
    }
  });
});

// ===== 8. 작은 알림 띄우기 (예: "복사했어요") =====
const toast = document.querySelector('.toast');
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
}

// ===== 9. 주소 복사 버튼 =====
document.querySelectorAll('.copy-btn').forEach(btn => {
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
      showToast('주소를 복사했어요');
    } catch {
      showToast('복사가 안 됐어요. 주소를 직접 선택해 주세요');
    }
  });
});

// ===== 10. 지도는 화면에 보일 때 불러오기 (처음 열 때 빠르게) =====
const mapBox = document.querySelector('.map-box[data-map-src]');
if (mapBox) {
  const loadMap = () => {
    const iframe = document.createElement('iframe');
    iframe.src = mapBox.dataset.mapSrc;
    iframe.title = '영광제일대리점 위치 지도';
    iframe.loading = 'lazy';
    iframe.referrerPolicy = 'no-referrer-when-downgrade';
    iframe.addEventListener('load', () => mapBox.classList.add('loaded'));
    mapBox.appendChild(iframe);
  };
  const mapObserver = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) { loadMap(); mapObserver.disconnect(); }
  }, { rootMargin: '300px' });
  mapObserver.observe(mapBox);
}

// ===== 11. 아래 저작권 연도 자동으로 올해로 =====
const yearEl = document.querySelector('.year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ===== 12. 지금 영업 중인지 자동 표시 =====
// ※ 지금은 꺼둔 상태: 실제 영업시간을 확인하면 아래 숫자를 고치고,
//    index.html '찾아오시는 길' 제목 밑에 <p class="open-status"></p> 를 다시 넣으면 켜짐
function updateOpenStatus() {
  const el = document.querySelector('.open-status');
  if (!el) return;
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
setInterval(updateOpenStatus, 60 * 1000);
