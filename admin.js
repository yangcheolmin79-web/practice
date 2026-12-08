// ===== 로그인 페이지 =====
const loginForm = document.getElementById('login-form');

if (loginForm) {
  const errorBox = document.querySelector('.login-error');
  const submitBtn = loginForm.querySelector('.login-btn');
  const pwInput = document.getElementById('admin-pw');

  // 이미 로그인돼 있으면 바로 관리자 페이지로
  fetch('/api/me').then(r => { if (r.ok) location.href = 'admin.html'; }).catch(() => {});

  // 비밀번호 보기/숨기기
  document.querySelector('.pw-toggle').addEventListener('click', e => {
    const show = pwInput.type === 'password';
    pwInput.type = show ? 'text' : 'password';
    e.target.textContent = show ? '숨기기' : '보기';
  });

  loginForm.addEventListener('submit', async e => {
    e.preventDefault();
    errorBox.textContent = '';
    submitBtn.disabled = true;
    submitBtn.textContent = '확인 중...';

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: document.getElementById('admin-id').value.trim(),
          password: pwInput.value,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        location.href = 'admin.html';
        return;
      }
      errorBox.textContent = data.error || '로그인에 실패했어요.';
      pwInput.value = '';
      pwInput.focus();
    } catch {
      errorBox.textContent = '서버에 연결할 수 없어요. 잠시 후 다시 해주세요.';
    }
    submitBtn.disabled = false;
    submitBtn.textContent = '로그인';
  });
}

// ===== 관리자 페이지 =====
const adminMain = document.querySelector('.admin-main');

if (adminMain) {
  // 로그인 안 돼 있으면 로그인 페이지로 돌려보냄
  fetch('/api/me')
    .then(r => { if (r.ok) adminMain.hidden = false; else location.replace('login.html'); })
    .catch(() => location.replace('login.html'));

  document.querySelector('.logout-btn').addEventListener('click', async () => {
    await fetch('/api/logout', { method: 'POST' }).catch(() => {});
    location.replace('login.html');
  });
}
