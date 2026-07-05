/* ============================================================
   catalog.js — 상품 카드 1장의 HTML (공용 부품)
   홈 쇼케이스(home.js)와 카테고리 목록(category.js)이 함께 씁니다.
   카드 디자인(구성)을 바꾸려면 이 파일 하나만 고치면 됩니다.
   (모양/색은 css/components.css 의 .product-card 참고)
   ============================================================ */

window.App = window.App || {};

App.catalog = {

    // 상품 1개 → 카드 HTML (클릭하면 상세 페이지로 이동)
    productCardHTML(flower) {
        return `
            <div class="product-card ${flower.paused ? 'is-paused' : ''}" onclick="location.href='product.html?id=${flower.id}'">
                <div class="product-image">
                    ${flower.paused ? '<span class="card-pause-badge">판매중지</span>' : ''}
                    <img src="${flower.images[0]}" alt="${flower.name}" onerror="this.src='https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&q=80&w=500'">
                </div>
                <div class="product-info">
                    <h3>${flower.name}</h3>
                    <p class="product-price">${App.utils.won(flower.price)}</p>
                    <p class="product-desc">${flower.desc || ''}</p>
                    <button class="nav-btn btn-outline" style="width: 100%;">자세히 보기</button>
                </div>
            </div>`;
    }
};
