// ===== ⚙️ 설정: 담당자 정보, 데이터 백업·초기화 =====
App.programs.push({
  id: 'settings', icon: '⚙️', name: '설정', group: '기타',
  desc: '문자에 들어갈 담당자 정보와 시연 데이터 관리',

  render(el) {
    const S = Store.data;
    el.innerHTML = `
      ${pageHead('⚙️', '설정', '여기서 바꾼 정보는 안내 문자·견적서에 자동으로 들어가요')}
      <div class="grid-2">
        <section class="panel">
          <h3 class="panel-title">내 정보</h3>
          <form class="form-grid" data-form>
            <label class="field full"><span>담당자 이름</span><input name="staff" value="${esc(S.settings.staff)}"></label>
            <label class="field full"><span>대리점 이름</span><input name="shop" value="${esc(S.settings.shop)}"></label>
            <label class="field full"><span>대리점 전화</span><input name="phone" value="${esc(S.settings.phone)}"></label>
            <div class="full"><button class="btn primary">저장</button></div>
          </form>
        </section>

        <section class="panel">
          <h3 class="panel-title">시연 데이터</h3>
          <p class="panel-text">이 화면의 고객·일정·재고는 <strong>지금 쓰는 브라우저에만</strong> 저장돼요. 다른 컴퓨터나 휴대폰에서는 처음 예시 데이터로 보여요.</p>
          <div class="btn-row vertical">
            <button class="btn ghost" data-export>💾 데이터 백업 파일로 저장</button>
            <button class="btn ghost danger" data-reset>↺ 처음 예시 데이터로 되돌리기</button>
          </div>
          <p class="fine">되돌리기를 하면 내가 추가·수정한 내용이 모두 사라져요.</p>
        </section>
      </div>`;

    el.querySelector('[data-form]').addEventListener('submit', e => {
      e.preventDefault();
      Object.assign(S.settings, Object.fromEntries(new FormData(e.target).entries()));
      Store.save(); App.refresh(); toast('저장했어요');
    });
    el.querySelector('[data-export]').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `업무시연-백업-${D.today()}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
    });
    el.querySelector('[data-reset]').addEventListener('click', () => {
      if (!confirm('추가·수정한 내용이 모두 지워지고 처음 예시 데이터로 돌아가요. 계속할까요?')) return;
      Store.reset(); App.refresh(); toast('처음 상태로 되돌렸어요');
    });
  },
});
