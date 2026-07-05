/* ============================================================
   layout.js — 모든 페이지 공통 뼈대(헤더/푸터) 자동 생성
   - 상단 헤더(로고·검색창·카테고리 메뉴·로그인/장바구니)와
     하단 푸터를 이 파일이 만들어 페이지에 끼워 넣습니다.
   - 예전에는 같은 HTML이 모든 페이지에 복사되어 있었지만,
     이제 여기 '한 곳'만 고치면 모든 페이지에 반영됩니다.

   [페이지 쪽 약속]
   - <body class="home-page">      : 홈. 헤더가 처음엔 투명(사진 위)이었다가 스크롤하면 흰색.
   - <body class="... no-footer">  : 푸터를 넣지 않음 (테라리움처럼 전체화면 페이지)
   ============================================================ */

window.App = window.App || {};

(function () {
    const store = () => App.store;

    /* ---------- 헤더/푸터 HTML ---------- */

    // 한 줄 구성: 로고 | 카테고리 | 검색 | 장바구니·유저정보 (배치는 css/layout.css의 grid)
    const headerHTML = `
    <nav id="navbar">
        <div class="container">
            <a href="home.html" class="logo">식물집사</a>
            <!-- 카테고리 메뉴: 등록된 카테고리 데이터로 자동 생성 -->
            <ul class="nav-categories" id="nav-categories"></ul>
            <!-- 검색창: 어느 페이지에서든 검색하면 목록 페이지의 검색 결과로 연결 -->
            <form class="nav-search" onsubmit="navSearch(event)" role="search">
                <input type="search" id="nav-search-input" placeholder="식물 검색" autocomplete="off" aria-label="식물 검색">
                <button type="button" id="nav-search-clear" class="nav-search-clear" onclick="clearNavSearch()" aria-label="지우기" style="display:none;">&times;</button>
                <button type="submit" class="nav-search-go" aria-label="검색">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2"/><line x1="16.5" y1="16.5" x2="21" y2="21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
                </button>
            </form>
            <div class="nav-actions" id="nav-actions"></div>
        </div>
    </nav>`;

    const footerHTML = `
    <footer id="contact" class="site-footer">
        <div class="container">
            <div class="support-grid">
                <div class="support-item">
                    <h4>고객 센터</h4>
                    <p>전화: 1588-1234 (평일 10:00 - 18:00)</p>
                    <p>카카오톡: @plantjipsa</p>
                    <p>이메일: support@plantjipsa.com</p>
                </div>
                <div class="support-item">
                    <h4>배송 안내</h4>
                    <p>전국 택배 배송 (서울/경기 새벽배송 가능)</p>
                    <p>5만원 이상 구매 시 무료 배송</p>
                </div>
                <div class="support-item">
                    <h4>상담 정보</h4>
                    <p>생화·식물의 경우 배송 후 24시간 이내 사진 접수 시 신속한 교환/환불이 가능합니다.</p>
                </div>
            </div>
            <div class="footer-bottom">
                <h2 class="logo">식물집사</h2>
                <p>&copy; 2026 식물집사. 모든 권리 보유.</p>
            </div>
        </div>
    </footer>`;

    /* ---------- 헤더 안쪽 그리기 ---------- */

    // 상단 메뉴: 2단 구성 — '식물'(펼치면 전체 보기 + 등록된 카테고리들) + '테라리움 꾸미기'
    // 카테고리가 많아 한 줄이 잘리는 문제를 해결하기 위해 드롭다운으로 묶음
    function renderNavCategories() {
        const bar = document.getElementById('nav-categories');
        if (!bar) return;
        const catLinks = [`<li><a href="category.html">전체 보기</a></li>`]
            .concat(store().categories.map(c => `<li><a href="category.html?category=${c.id}">${c.name}</a></li>`))
            .join('');
        bar.innerHTML = `
            <li class="nav-dropdown">
                <a href="category.html">식물 <span class="material-symbols-outlined dropdown-arrow">expand_more</span></a>
                <ul class="dropdown-menu">${catLinks}</ul>
            </li>
            <li><a href="terrarium.html" class="nav-terrarium-link">테라리움 꾸미기</a></li>`;
    }

    // 우측 액션 영역: (모바일 전용 검색 버튼) + 장바구니 + (로그인 전) 로그인 버튼 / (로그인 후) 사용자 메뉴
    function updateAuthUI() {
        const navActions = document.getElementById('nav-actions');
        if (!navActions) return;
        const user = store().currentUser;

        // 검색 토글 버튼은 좁은 화면에서만 보임(CSS) — 누르면 헤더 아래로 검색창이 펼쳐짐
        let html = `<button type="button" class="nav-search-toggle" id="nav-search-toggle" aria-label="검색 열기">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2"/><line x1="16.5" y1="16.5" x2="21" y2="21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
            </button>`;
        html += `<a href="cart.html" class="nav-cart-link" aria-label="장바구니"><span class="material-symbols-outlined">shopping_cart</span><span class="cart-text"> 장바구니</span> <span id="cart-count" class="cart-count">${store().cart.length}</span></a>`;

        if (user) {
            html += `
                <div class="user-menu">
                    <span class="user-name">${user.name}님 <span class="material-symbols-outlined">expand_more</span></span>
                    <div class="user-dropdown">
                        <a href="profile.html">내 정보 수정</a>
                        <a href="orders.html">주문 내역</a>
                        ${user.isAdmin ? '<a href="admin.html">관리자 페이지</a>' : ''}
                        <hr>
                        <button id="logout-btn">로그아웃</button>
                    </div>
                </div>`;
        } else {
            html += `<button class="nav-btn btn-primary" id="login-trigger">로그인 / 가입</button>`;
        }

        navActions.innerHTML = html;

        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) logoutBtn.addEventListener('click', () => App.auth.logout());

        const loginTrigger = document.getElementById('login-trigger');
        if (loginTrigger) loginTrigger.addEventListener('click', () => App.auth.openLogin());

        // 모바일 검색 토글: 헤더 아래로 검색창 펼치기/접기
        const searchToggle = document.getElementById('nav-search-toggle');
        if (searchToggle) searchToggle.addEventListener('click', () => {
            const navbar = document.getElementById('navbar');
            navbar.classList.toggle('search-open');
            if (navbar.classList.contains('search-open')) {
                const input = document.getElementById('nav-search-input');
                if (input) input.focus();
            }
        });
    }

    // 장바구니 배지 숫자만 갱신 (nav를 다시 그리지 않고)
    function updateCartCount() {
        const el = document.getElementById('cart-count');
        if (el) el.innerText = store().cart.length;
    }

    /* ---------- 상단 검색창 ---------- */

    // 입력칸에 글자가 있을 때만 X(지우기) 버튼 표시
    function toggleSearchClear() {
        const input = document.getElementById('nav-search-input');
        const clearBtn = document.getElementById('nav-search-clear');
        if (input && clearBtn) clearBtn.style.display = input.value ? 'flex' : 'none';
    }

    // 검색 제출: 카테고리 페이지면 그 자리에서 검색, 다른 페이지면 목록 페이지로 이동(?q=)
    window.navSearch = function (e) {
        if (e) e.preventDefault();
        const input = document.getElementById('nav-search-input');
        if (!input) return;
        const term = input.value.trim();
        if (!term) { input.focus(); return; }
        if (App.pages && App.pages.category) {
            App.pages.category.search(term);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            location.href = 'category.html?q=' + encodeURIComponent(term);
        }
    };

    // 검색창의 X(지우기) 버튼
    window.clearNavSearch = function () {
        const input = document.getElementById('nav-search-input');
        if (!input) return;
        input.value = '';
        input.focus();
        toggleSearchClear();
        if (App.pages && App.pages.category) App.pages.category.search(''); // 목록 페이지면 전체 상품으로 복귀
    };

    /* ---------- 모바일 하단 탭바 ----------
       좁은 화면(≤768px)에서만 보이는 앱 스타일 이동 메뉴 (CSS로 표시/숨김).
       주문·내정보 탭은 로그인이 안 되어 있으면 로그인 창을 먼저 띄움. */

    const tabbarHTML = `
    <nav class="mobile-tabbar" id="mobile-tabbar" aria-label="모바일 메뉴">
        <a href="home.html" data-tab="home"><span class="material-symbols-outlined tab-ico">home</span><span>홈</span></a>
        <a href="category.html" data-tab="category"><span class="material-symbols-outlined tab-ico">category</span><span>카테고리</span></a>
        <a href="terrarium.html" data-tab="terrarium"><span class="material-symbols-outlined tab-ico">potted_plant</span><span>테라리움</span></a>
        <a href="orders.html" data-tab="orders" data-need-login="1"><span class="material-symbols-outlined tab-ico">inventory_2</span><span>주문</span></a>
        <a href="profile.html" data-tab="my" data-need-login="1"><span class="material-symbols-outlined tab-ico">person</span><span>내정보</span></a>
    </nav>`;

    function setupTabbar() {
        document.body.insertAdjacentHTML('beforeend', tabbarHTML);
        const bar = document.getElementById('mobile-tabbar');

        // 지금 보고 있는 페이지의 탭을 강조
        const cls = document.body.classList;
        const current = cls.contains('home-page') ? 'home'
            : cls.contains('category-page') ? 'category'
            : cls.contains('terrarium-page-body') ? 'terrarium'
            : cls.contains('orders-page') ? 'orders'
            : cls.contains('profile-page') ? 'my'
            : '';
        if (current) {
            const active = bar.querySelector(`[data-tab="${current}"]`);
            if (active) active.classList.add('active');
        }

        // 로그인이 필요한 탭: 비로그인 상태면 이동 대신 로그인 창을 띄움
        bar.addEventListener('click', (e) => {
            const link = e.target.closest('a[data-need-login]');
            if (link && !store().currentUser) {
                e.preventDefault();
                App.auth.openLogin();
            }
        });
    }

    /* ---------- 초기화 ---------- */

    App.layout = { renderNavCategories, updateAuthUI, updateCartCount, toggleSearchClear };

    App.ready(() => {
        // 1) 헤더/푸터/모바일 탭바 끼워 넣기
        document.body.insertAdjacentHTML('afterbegin', headerHTML);
        if (!document.body.classList.contains('no-footer')) {
            document.body.insertAdjacentHTML('beforeend', footerHTML);
        }
        setupTabbar();

        // 2) 헤더 안쪽 내용 그리기
        renderNavCategories();
        updateAuthUI();

        // 3) 헤더 배경: 홈은 처음에 투명(사진 위), 스크롤하면 흰색. 나머지 페이지는 항상 흰색.
        const navbar = document.getElementById('navbar');
        const isHome = document.body.classList.contains('home-page');
        function updateNavBackground() {
            if (!navbar) return;
            if (!isHome || window.scrollY > 50) navbar.classList.add('scrolled');
            else navbar.classList.remove('scrolled');
        }
        updateNavBackground();
        window.addEventListener('scroll', updateNavBackground);

        // 4) 검색창 X 버튼 토글
        const navSearchInput = document.getElementById('nav-search-input');
        if (navSearchInput) {
            navSearchInput.addEventListener('input', toggleSearchClear);
            toggleSearchClear();
        }

        // 5) 데이터 변경 알림 구독
        App.on('categories-changed', renderNavCategories);
        App.on('cart-changed', updateCartCount);
    });
})();
