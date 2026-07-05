/* ============================================================
   store.js — 데이터 창고 + 모듈 실행 순서 관리
   - 브라우저 localStorage에서 데이터(회원/상품/카테고리/장바구니/주문)를
     읽어와 App.store 에 담고, 저장 함수들을 제공합니다.
   - 다른 모듈이 쓰는 App.ready / App.guard / App.on / App.emit 도 여기서 정의합니다.

   [로드 순서] seed.js 다음, 다른 모든 파일보다 먼저 읽혀야 합니다.
   ============================================================ */

window.App = window.App || {};

/* ---------- 모듈 실행 순서 관리 ----------
   각 모듈은 App.ready(함수)로 "페이지가 준비되면 실행할 일"을 등록합니다.
   등록한 순서(= HTML의 <script> 순서)대로 실행되므로 순서가 꼬이지 않습니다.
   App.guard(함수)는 그보다 먼저 실행되는 '접근 검사'로,
   false를 반환하면 (예: 관리자가 아닌데 관리자 페이지 접근) 나머지 실행을 멈춥니다. */
(function () {
    const readyFns = [];
    const guardFns = [];
    App.ready = function (fn) { readyFns.push(fn); };
    App.guard = function (fn) { guardFns.push(fn); };

    document.addEventListener('DOMContentLoaded', () => {
        for (const g of guardFns) {
            if (g() === false) return; // 접근 불가 → 페이지 초기화 중단 (리다이렉트 진행 중)
        }
        readyFns.forEach(fn => fn());
    });
})();

/* ---------- 간단한 알림(이벤트) 훅 ----------
   데이터가 바뀐 모듈이 App.emit('이름')을 부르면,
   App.on('이름', 함수)으로 구독한 화면들이 다시 그려집니다.
   사용 중인 이름: 'products-changed', 'product-deleted',
                  'categories-changed', 'cart-changed' */
(function () {
    const listeners = {};
    App.on = function (name, fn) { (listeners[name] = listeners[name] || []).push(fn); };
    App.emit = function (name, payload) { (listeners[name] || []).forEach(fn => fn(payload)); };
})();

/* ---------- 공통 상수 / URL 파라미터 ---------- */
App.PRODUCTS_PER_PAGE = 12; // 목록 한 페이지에 보여줄 상품 수 (홈/관리자 공통)
App.params = new URLSearchParams(window.location.search);

/* ---------- 데이터 로드 & 저장 ---------- */
(function () {
    const store = App.store = {};

    // --- 로그인/장바구니/주문/찜 ---
    store.currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
    store.cart = JSON.parse(localStorage.getItem('cart')) || [];
    store.orders = JSON.parse(localStorage.getItem('orders')) || [];
    store.wishlist = JSON.parse(localStorage.getItem('wishlist')) || []; // 찜한 상품 id 목록

    // --- 회원 (없으면 기본 테스트 계정으로 시작) ---
    store.users = JSON.parse(localStorage.getItem('users')) || App.seed.USERS.slice();
    localStorage.setItem('users', JSON.stringify(store.users));

    // --- 상품 (없으면 기본 카탈로그, 있으면 형식 보정 후 새 기본 상품만 1회 병합) ---
    let flowers = JSON.parse(localStorage.getItem('flowers'));
    if (!flowers) {
        flowers = App.seed.FLOWERS.slice();
        localStorage.setItem('flowers', JSON.stringify(flowers));
        localStorage.setItem('flowersSeedVersion', String(App.seed.VERSION));
    } else {
        // 예전 형식(image → images) 보정
        flowers = flowers.map(f => {
            if (f.image && !f.images) { f.images = [f.image]; delete f.image; }
            return f;
        });
        // 새로 추가된 기본 상품을 기존 사용자에게도 1회만 합쳐줌 (사용자가 등록/삭제한 상품은 보존)
        const storedVersion = parseInt(localStorage.getItem('flowersSeedVersion') || '1', 10);
        if (storedVersion < App.seed.VERSION) {
            // 기본 상품들의 이미지와 상세 설명을 새 버전 정보로 강제 업데이트
            flowers = flowers.map(f => {
                const defaultVer = App.seed.FLOWERS.find(d => d.id === f.id);
                if (defaultVer) {
                    f.images = defaultVer.images;
                    f.desc = defaultVer.desc;
                    f.detail = defaultVer.detail;
                }
                return f;
            });
            const existingIds = new Set(flowers.map(f => f.id));
            App.seed.FLOWERS.forEach(p => { if (!existingIds.has(p.id)) flowers.push(p); });
            localStorage.setItem('flowers', JSON.stringify(flowers));
            localStorage.setItem('flowersSeedVersion', String(App.seed.VERSION));
        }
    }
    store.flowers = flowers;

    // --- 카테고리 (없으면 기본 목록으로 시작) ---
    store.categories = JSON.parse(localStorage.getItem('categories'));
    if (!store.categories) {
        store.categories = App.seed.CATEGORIES.slice();
        localStorage.setItem('categories', JSON.stringify(store.categories));
    }

    /* --- 저장 함수들 --- */
    store.saveUsers = function () { localStorage.setItem('users', JSON.stringify(store.users)); };
    store.saveCart = function () { localStorage.setItem('cart', JSON.stringify(store.cart)); };
    store.saveOrders = function () { localStorage.setItem('orders', JSON.stringify(store.orders)); };
    store.saveWishlist = function () { localStorage.setItem('wishlist', JSON.stringify(store.wishlist)); };
    store.saveCategories = function () { localStorage.setItem('categories', JSON.stringify(store.categories)); };
    store.saveCurrentUser = function () {
        if (store.currentUser) localStorage.setItem('currentUser', JSON.stringify(store.currentUser));
        else localStorage.removeItem('currentUser');
    };

    // 상품 저장은 사진(base64) 때문에 용량 초과로 실패할 수 있어 성공 여부를 돌려줌.
    // 실패(false) 시 호출한 쪽에서 사진을 줄여 재시도합니다. (core/products.js 참고)
    store.saveFlowers = function () {
        try {
            localStorage.setItem('flowers', JSON.stringify(store.flowers));
            return true;
        } catch (err) {
            console.error('상품 저장 실패:', err);
            return false;
        }
    };

    /* --- 자주 쓰는 조회 도우미 --- */
    // 카테고리 내부 id → 화면 표시 이름 (삭제된 카테고리면 '기타')
    store.getCategoryName = function (catId) {
        const found = store.categories.find(c => c.id === catId);
        return found ? found.name : '기타';
    };
})();
