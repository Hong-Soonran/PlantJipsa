/* ============================================================
   home.js — 홈 화면(home.html) 동작
   베스트셀러 + 신상품 쇼케이스만 담당합니다.
   카테고리별 목록/검색 결과는 별도 페이지(category.html)의
   js/pages/category.js 가 담당합니다.
   ============================================================ */

window.App = window.App || {};
App.pages = App.pages || {};

(function () {
    const store = () => App.store;

    // 주문 내역으로 판매수량을 합산해 많이 팔린 순으로 n개 (판매중지·비공개 제외)
    function getBestSellers(n) {
        const sold = {};
        store().orders.forEach(o => (o.items || []).forEach(it => { sold[it.id] = (sold[it.id] || 0) + (it.quantity || 0); }));
        return store().flowers.filter(f => !f.paused && !f.draft)
            .slice()
            .sort((a, b) => (sold[b.id] || 0) - (sold[a.id] || 0))
            .slice(0, n);
    }

    // 최근 등록 순(신규 상품은 Date.now() id라 id가 큼)으로 n개 (판매중지·비공개 제외)
    function getNewArrivals(n) {
        return store().flowers.filter(f => !f.paused && !f.draft).slice().sort((a, b) => b.id - a.id).slice(0, n);
    }

    function renderHomeShowcase() {
        const featured = document.getElementById('featured-grid');
        const fresh = document.getElementById('new-grid');
        if (!featured && !fresh) return;
        const empty = '<p style="grid-column:1/-1;text-align:center;color:var(--text-light);padding:3rem;">표시할 상품이 없습니다.</p>';
        const card = App.catalog.productCardHTML;
        if (featured) { const b = getBestSellers(8); featured.innerHTML = b.length ? b.map(card).join('') : empty; }
        if (fresh) { const n = getNewArrivals(8); fresh.innerHTML = n.length ? n.map(card).join('') : empty; }
    }

    App.ready(() => {
        if (!document.getElementById('featured-grid')) return; // 홈 화면이 아님
        renderHomeShowcase();
    });
})();
