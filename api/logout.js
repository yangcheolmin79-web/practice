// 로그아웃: 로그인 증표(쿠키)를 지움
const { cookie } = require('./_auth');

module.exports = (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: '잘못된 요청이에요.' });
  }
  res.setHeader('Set-Cookie', cookie('', 0));
  return res.status(200).json({ ok: true });
};
