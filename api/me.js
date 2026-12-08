// 지금 로그인돼 있는지 확인
const { isLoggedIn } = require('./_auth');

module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!isLoggedIn(req)) {
    return res.status(401).json({ loggedIn: false });
  }
  return res.status(200).json({ loggedIn: true });
};
