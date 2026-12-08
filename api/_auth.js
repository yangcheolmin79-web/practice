// 관리자 로그인에 쓰는 공통 기능 (파일 이름이 _로 시작해서 주소로는 열리지 않음)
// 아이디·비밀번호는 코드에 적지 않고 Vercel 설정의 "환경 변수"에 넣어둠
//   ADMIN_ID       : 관리자 아이디
//   ADMIN_PASSWORD : 관리자 비밀번호
const crypto = require('crypto');

const COOKIE_NAME = 'admin_session';
const MAX_AGE = 8 * 60 * 60; // 로그인 유지 시간: 8시간 (초 단위)

// 두 글자를 비교할 때 걸리는 시간이 항상 같게 (비밀번호 추측을 어렵게)
function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

// 로그인 증표에 도장 찍기 (비밀번호를 바꾸면 기존 로그인은 전부 풀림)
function sign(value) {
  return crypto
    .createHmac('sha256', 'session:' + (process.env.ADMIN_PASSWORD || ''))
    .update(value)
    .digest('hex');
}

function makeToken() {
  const expires = String(Date.now() + MAX_AGE * 1000);
  return expires + '.' + sign(expires);
}

function isLoggedIn(req) {
  if (!process.env.ADMIN_PASSWORD) return false;
  const match = (req.headers.cookie || '').match(/(?:^|;\s*)admin_session=([^;]+)/);
  if (!match) return false;
  const [expires, signature] = match[1].split('.');
  if (!expires || !signature) return false;
  if (!safeEqual(signature, sign(expires))) return false;
  return Number(expires) > Date.now();
}

// HttpOnly: 자바스크립트로 못 훔쳐감 / Secure: https에서만 / SameSite: 다른 사이트에서 못 씀
function cookie(value, maxAge) {
  return `${COOKIE_NAME}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
}

module.exports = { safeEqual, makeToken, isLoggedIn, cookie, MAX_AGE };
