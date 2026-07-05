/* ============================================================
   admin.js — 관리자 페이지(admin.html) 공통: 좌측 메뉴 전환
   좌측 메뉴(.admin-nav-item)를 누르면 data-section 값과 맞는
   우측 섹션(#section-...)만 .active로 보여줍니다.
   섹션: products(상품) / categories(카테고리) / users(회원)
   ============================================================ */

window.App = window.App || {};
App.pages = App.pages || {};

(function () {
    App.ready(() => {
        if (!document.body.classList.contains('admin-page')) return;

        document.querySelectorAll('.admin-nav-item').forEach(item => {
            item.addEventListener('click', () => {
                const section = item.dataset.section;
                document.querySelectorAll('.admin-nav-item').forEach(i => i.classList.toggle('active', i === item));
                document.querySelectorAll('.admin-section').forEach(s => s.classList.toggle('active', s.id === 'section-' + section));
            });
        });
    });
})();
