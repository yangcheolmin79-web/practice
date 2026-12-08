// 로그인: 아이디·비밀번호가 맞으면 로그인 증표(쿠키)를 줌
const { safeEqual, makeToken, cookie, MAX_AGE } = require('./_auth');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: '잘못된 요청이에요.' });
  }

  const adminId = process.env.ADMIN_ID;
  const adminPw = process.env.ADMIN_PASSWORD;
  if (!adminId || !adminPw) {
    return res.status(500).json({ error: '관리자 계정이 아직 설정되지 않았어요.' });
  }

  const body = req.body || {};
  const idOk = safeEqual(body.id || '', adminId);
  const pwOk = safeEqual(body.password || '', adminPw);

  if (!(idOk && pwOk)) {
    // 틀리면 1초 기다렸다 답함 (비밀번호를 마구 넣어보는 걸 느리게)
    await new Promise(r => setTimeout(r, 1000));
    return res.status(401).json({ error: '아이디 또는 비밀번호가 틀렸어요.' });
  }

  res.setHeader('Set-Cookie', cookie(makeToken(), MAX_AGE));
  return res.status(200).json({ ok: true });
};
