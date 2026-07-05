/* ============================================================
   category.js — 카테고리 목록 페이지(category.html) 동작
   - category.html?category=succulent  → 그 카테고리 상품만 12개씩
   - category.html                     → 전체 상품
   - category.html?q=검색어             → 검색 결과
   홈(home.html)과는 별개의 독립 페이지입니다.
   ============================================================ */

window.App = window.App || {};
App.pages = App.pages || {};

(function () {
    const store = () => App.store;

    let page = 1;                 // 현재 페이지 번호
    let filter = 'all';           // 현재 카테고리 필터
    let searchTerm = '';          // 검색어 (비어 있으면 검색하지 않음)

    /* ---------- 상품 목록 (12개씩 페이지) ---------- */
    function renderList(newFilter, newPage) {
        const grid = document.getElementById('product-grid');
        if (!grid) return;
        // 필터가 새로 지정되면 그 값으로 바꾸고 1페이지로, 페이지만 지정되면 페이지 이동
        if (newFilter !== undefined) { filter = newFilter || 'all'; page = 1; }
        if (newPage !== undefined) page = newPage;

        // 손님에게 보이는 목록이므로 비공개(draft) 상품은 제외하고,
        // 검색어가 있으면 이름·설명·세부분류·카테고리명에서 찾음
        const term = searchTerm.trim().toLowerCase();
        const items = store().flowers.filter(f => {
            if (f.draft) return false;
            if (filter !== 'all' && f.category !== filter) return false;
            if (term) {
                const haystack = `${f.name} ${f.desc || ''} ${f.group || ''} ${store().getCategoryName(f.category)}`.toLowerCase();
                if (!haystack.includes(term)) return false;
            }
            return true;
        });

        // 목록 제목과 브라우저 탭 제목
        const title = term
            ? `'${searchTerm}' 검색 결과 (${items.length}개)`
            : (filter === 'all' ? '전체 상품' : store().getCategoryName(filter));
        const shopTitle = document.getElementById('shop-title');
        if (shopTitle) shopTitle.innerText = title;
        document.title = `식물집사 | ${term ? '검색 결과' : title}`;

        if (items.length === 0) {
            const emptyMsg = term ? `'${searchTerm}'에 대한 검색 결과가 없습니다.` : '해당 카테고리에 등록된 상품이 없습니다.';
            grid.innerHTML = `<p style="grid-column: 1 / -1; text-align: center; color: var(--text-light); padding: 3rem;">${emptyMsg}</p>`;
            renderPagination(0);
            return;
        }

        const totalPages = Math.ceil(items.length / App.PRODUCTS_PER_PAGE);
        if (page > totalPages) page = totalPages;
        if (page < 1) page = 1;
        const start = (page - 1) * App.PRODUCTS_PER_PAGE;
        grid.innerHTML = items.slice(start, start + App.PRODUCTS_PER_PAGE).map(App.catalog.productCardHTML).join('');

        renderPagination(totalPages);
    }

    function renderPagination(totalPages) {
        const el = document.getElementById('category-pagination');
        if (!el) return;
        el.innerHTML = App.utils.buildPagination(totalPages, page, 'goCategoryPage');
    }

    // 페이지 번호 버튼이 onclick="goCategoryPage(2)" 형태로 부르는 전역 함수
    window.goCategoryPage = function (p) {
        renderList(undefined, p);
        const shop = document.getElementById('shop');
        if (shop) {
            const navH = (document.getElementById('navbar') || {}).offsetHeight || 160;
            window.scrollTo({ top: shop.offsetTop - navH - 10, behavior: 'smooth' });
        }
    };

    /* ---------- 카테고리 필터 버튼 줄 ---------- */
    function renderFilter() {
        const box = document.getElementById('category-filter');
        if (!box) return;
        const buttons = [`<button class="filter-btn ${filter === 'all' ? 'active' : ''}" data-category="all">전체</button>`]
            .concat(store().categories.map(c => `<button class="filter-btn ${filter === c.id ? 'active' : ''}" data-category="${c.id}">${c.name}</button>`));
        box.innerHTML = buttons.join('');
    }

    /* ---------- 검색 (상단 검색창 → layout.js가 호출) ---------- */
    function applySearch(term) {
        searchTerm = (term || '').trim();
        // 검색 시에는 카테고리 제한 없이 전체에서 찾음, 검색어를 지우면 전체 상품으로
        renderList('all');
        renderFilter();
    }

    /* ---------- 초기화 ---------- */
    App.ready(() => {
        if (!document.body.classList.contains('category-page')) return; // 카테고리 페이지가 아님

        // 상단 검색창(layout.js)이 이 페이지에서 새로고침 없이 검색하도록 등록
        App.pages.category = { search: applySearch };

        // URL 파라미터로 시작 상태 결정: ?q=검색어 / ?category=분류 / 없으면 전체
        const qParam = App.params.get('q');
        const catParam = App.params.get('category');
        if (qParam) {
            const input = document.getElementById('nav-search-input');
            if (input) input.value = qParam;
            App.layout.toggleSearchClear();
            searchTerm = qParam;
            renderList('all');
        } else {
            renderList(catParam || 'all');
        }
        renderFilter();

        // 필터 버튼 클릭
        const box = document.getElementById('category-filter');
        if (box) {
            box.addEventListener('click', (e) => {
                const btn = e.target.closest('.filter-btn');
                if (!btn) return;
                // 카테고리를 직접 고르면 검색 상태는 해제 (검색어 입력칸도 비움)
                searchTerm = '';
                const si = document.getElementById('nav-search-input');
                if (si) si.value = '';
                App.layout.toggleSearchClear();
                renderList(btn.dataset.category);
                renderFilter();
            });
        }
    });
})();
