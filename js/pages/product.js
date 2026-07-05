/* ============================================================
   product.js — 상품 상세 페이지(product.html) 동작
   - URL의 ?id= 로 상품을 찾아 갤러리/옵션/수량/구매 버튼을 그림
   - 비공개(draft) 상품은 관리자 미리보기만 가능
   - 관리자로 로그인하면 상단에 수정/공개/일시중지/삭제 버튼 줄 표시
   ============================================================ */

window.App = window.App || {};
App.pages = App.pages || {};

(function () {
    const store = () => App.store;

    const productId = parseInt(App.params.get('id'));
    let currentImgIndex = 0;

    /* ---------- 상세 화면 그리기 ---------- */
    function renderProductDetail() {
        const productLayout = document.getElementById('product-layout');
        if (!productLayout || !productId) return;
        const product = store().flowers.find(f => f.id === productId);
        if (!product) {
            productLayout.innerHTML = '<div style="text-align: center; width: 100%; padding: 5rem;">상품을 찾을 수 없습니다.</div>';
            return;
        }
        const isAdmin = store().currentUser && store().currentUser.isAdmin;

        // 비공개(draft) 상품은 관리자 미리보기만 가능, 일반 손님에게는 숨김
        if (product.draft && !isAdmin) {
            productLayout.innerHTML = '<div style="text-align: center; width: 100%; padding: 5rem;">비공개 상품입니다.</div>';
            const dt = document.getElementById('detail-text'); if (dt) dt.innerText = '';
            document.title = '식물집사';
            return;
        }

        const thumbHtml = product.images.map((img, idx) => `<img src="${img}" class="thumb-img ${idx === 0 ? 'active' : ''}" data-index="${idx}" onclick="setGalleryIndex(${idx})">`).join('');
        const imagesHtml = product.images.map(img => `<img src="${img}" alt="${product.name}" draggable="false" onerror="this.src='https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&q=80&w=800'">`).join('');
        const arrowsHtml = product.images.length > 1 ? `<button class="nav-arrow prev" id="gallery-prev">&lsaquo;</button><button class="nav-arrow next" id="gallery-next">&rsaquo;</button>` : '';

        // 이 상품에 등록된 옵션으로 선택지 생성 (옵션이 없으면 선택칸 자체를 숨김)
        const opts = product.options || [];
        const optionGroupHtml = opts.length ? `
                <div class="option-group"><label>상품 옵션</label>
                    <select id="product-option">
                        ${opts.map(o => `<option value="${o.name}" data-add="${o.add || 0}">${o.name}${o.add ? ` (+${o.add.toLocaleString()}원)` : ''}</option>`).join('')}
                    </select>
                </div>` : '';

        // 판매 일시중지 상품은 구매 버튼을 비활성화하고 안내 문구를 보여줌
        const buyHtml = product.paused
            ? `<button class="nav-btn btn-disabled" id="add-to-cart-btn" disabled style="width: 100%; padding: 1.2rem; font-size: 1.1rem;">판매 일시중지</button>
               <p class="pause-note">현재 판매가 일시중지된 상품입니다. 곧 다시 만나보실 수 있어요.</p>`
            : `<div class="buy-actions">
                    <div class="buy-row-primary">
                        <button class="nav-btn buy-gift" id="gift-btn"><span class="material-symbols-outlined">redeem</span> 선물하기</button>
                        <button class="nav-btn btn-buy" id="buy-now-btn">구매하기</button>
                    </div>
                    <div class="buy-row-secondary">
                        <button class="nav-btn btn-ghost" id="wish-btn"><span class="material-symbols-outlined">favorite</span> 찜하기</button>
                        <button class="nav-btn btn-ghost" id="inquiry-btn"><span class="material-symbols-outlined">chat</span> 문의</button>
                        <button class="nav-btn btn-ghost" id="add-to-cart-btn"><span class="material-symbols-outlined">shopping_cart</span> 장바구니</button>
                    </div>
               </div>`;
        const pausedBadge = product.paused ? ' <span class="status-badge status-paused">판매중지</span>' : '';

        // 관리자로 로그인한 경우, 상세페이지에서 바로 수정/공개/일시중지/삭제 할 수 있는 버튼 줄
        const adminBar = isAdmin ? `
                <div class="product-admin-actions">
                    <span class="admin-tag">관리자 메뉴${product.draft ? ' · 비공개(미리보기)' : ''}</span>
                    <button class="nav-btn btn-outline" onclick="location.href='admin.html?edit=${product.id}'">수정</button>
                    <button class="nav-btn ${product.draft ? 'btn-primary' : 'btn-outline'}" onclick="togglePublish(${product.id})">${product.draft ? '공개하기' : '비공개로'}</button>
                    <button class="nav-btn btn-outline" onclick="togglePause(${product.id})">${product.paused ? '판매 재개' : '판매 일시중지'}</button>
                    <button class="nav-btn btn-outline" onclick="deleteProductFromDetail(${product.id})">삭제</button>
                </div>` : '';

        productLayout.innerHTML = `
            <div class="product-gallery">
                <div class="gallery-main-container" id="gallery-container">
                    ${arrowsHtml}
                    <div class="gallery-slider-track" id="gallery-track">
                        ${imagesHtml}
                    </div>
                </div>
                <div class="gallery-thumbnails">${thumbHtml}</div>
            </div>
            <div class="product-details">
                ${adminBar}
                <span class="category-tag">${product.group ? product.group + ' · ' : ''}${store().getCategoryName(product.category)}</span>${pausedBadge}
                <h1>${product.name}</h1>
                <p class="price">${App.utils.won(product.price)}</p>
                ${optionGroupHtml}
                <div class="option-group"><label>수량 선택</label><div class="quantity-control"><button class="qty-btn" id="qty-minus">-</button><span class="qty-val" id="qty-val">1</span><button class="qty-btn" id="qty-plus">+</button></div></div>
                <div class="total-price-box"><span>총 합계 금액</span><span class="total-val" id="total-price">${App.utils.won(product.price)}</span></div>
                ${buyHtml}
            </div>
        `;
        setupProductLogic(product);
        setupGalleryInteraction();

        // '상품 정보' 탭에 상세 설명 표시.
        // detail은 에디터로 작성한 HTML(서식·이미지·동영상)이라 innerHTML로,
        // 없으면 평문 desc를 innerText로 안전하게 표시.
        const detailText = document.getElementById('detail-text');
        if (detailText) {
            if (product.detail) detailText.innerHTML = product.detail;
            else detailText.innerText = product.desc || '상세 설명이 준비 중입니다.';
        }
        document.title = `식물집사 | ${product.name}`;
    }

    /* ---------- 사진 갤러리 ---------- */

    // 썸네일이 onclick="setGalleryIndex(2)" 형태로 부르는 전역 함수
    window.setGalleryIndex = function (idx) {
        const product = store().flowers.find(f => f.id === productId);
        if (!product) return;
        currentImgIndex = (idx + product.images.length) % product.images.length;
        const track = document.getElementById('gallery-track');
        if (track) { track.style.transition = 'transform 0.5s ease'; track.style.transform = `translateX(-${currentImgIndex * 100}%)`; }
        document.querySelectorAll('.thumb-img').forEach((t, i) => t.classList.toggle('active', i === currentImgIndex));
    };

    function setupGalleryInteraction() {
        const prevBtn = document.getElementById('gallery-prev');
        const nextBtn = document.getElementById('gallery-next');
        if (prevBtn) prevBtn.addEventListener('click', () => setGalleryIndex(currentImgIndex - 1));
        if (nextBtn) nextBtn.addEventListener('click', () => setGalleryIndex(currentImgIndex + 1));

        // 모바일: 사진을 손가락으로 좌우로 쓸어넘기면 다음/이전 사진으로
        const container = document.getElementById('gallery-container');
        if (container) {
            let touchStartX = null;
            container.addEventListener('touchstart', (e) => {
                touchStartX = e.touches[0].clientX;
            }, { passive: true });
            container.addEventListener('touchend', (e) => {
                if (touchStartX === null) return;
                const dx = e.changedTouches[0].clientX - touchStartX;
                if (Math.abs(dx) > 40) setGalleryIndex(currentImgIndex + (dx < 0 ? 1 : -1));
                touchStartX = null;
            }, { passive: true });
        }
    }

    /* ---------- 옵션/수량/구매 버튼 ---------- */
    function setupProductLogic(product) {
        const qtyVal = document.getElementById('qty-val');
        const totalPriceDisplay = document.getElementById('total-price');
        const productOption = document.getElementById('product-option'); // 옵션이 없는 상품이면 null
        let count = 1;

        function currentExtra() {
            if (!productOption) return 0;
            return parseInt(productOption.options[productOption.selectedIndex].dataset.add) || 0;
        }
        function updateTotalPrice() {
            totalPriceDisplay.innerText = App.utils.won((product.price + currentExtra()) * count);
        }
        document.getElementById('qty-plus').addEventListener('click', () => { count++; qtyVal.innerText = count; updateTotalPrice(); });
        document.getElementById('qty-minus').addEventListener('click', () => { if (count > 1) { count--; qtyVal.innerText = count; updateTotalPrice(); } });
        if (productOption) productOption.addEventListener('change', updateTotalPrice);
        updateTotalPrice(); // 처음 선택된 옵션을 합계에 바로 반영

        // 판매 일시중지 상품은 구매 계열 버튼이 없으므로(담기 버튼만 disabled) 여기서 종료
        if (product.paused) return;

        // 현재 선택(옵션·수량)을 장바구니에 담는 공통 동작
        function addCurrentToCart() {
            const optName = productOption ? productOption.value : '기본';
            store().cart.push({ cartId: Date.now(), id: product.id, name: product.name, price: product.price + currentExtra(), option: optName, quantity: count, image: product.images[0] });
            store().saveCart();
            App.emit('cart-changed'); // 헤더의 장바구니 숫자 갱신
        }

        // 장바구니: 담고 안내만 (현재 페이지 유지)
        const addBtn = document.getElementById('add-to-cart-btn');
        if (addBtn) addBtn.addEventListener('click', () => { addCurrentToCart(); alert('장바구니에 담겼습니다!'); });

        // 구매하기: 담고 장바구니(주문) 페이지로 이동
        const buyBtn = document.getElementById('buy-now-btn');
        if (buyBtn) buyBtn.addEventListener('click', () => { addCurrentToCart(); location.href = 'cart.html'; });

        // 선물하기: 데모에서는 일반 주문과 동일하게 장바구니로 이동 (안내 후)
        const giftBtn = document.getElementById('gift-btn');
        if (giftBtn) giftBtn.addEventListener('click', () => { addCurrentToCart(); alert('선물하기는 데모에서 일반 주문과 동일하게 진행됩니다. 장바구니에서 주문을 완료해 주세요.'); location.href = 'cart.html'; });

        // 찜하기: 위시리스트에 토글 저장 (localStorage 'wishlist')
        const wishBtn = document.getElementById('wish-btn');
        if (wishBtn) {
            updateWishUI(wishBtn, product.id);
            wishBtn.addEventListener('click', () => { toggleWishlist(product.id); updateWishUI(wishBtn, product.id); });
        }

        // 문의: 고객센터 이메일로 연결 (제목에 상품명 자동 입력)
        const inqBtn = document.getElementById('inquiry-btn');
        if (inqBtn) inqBtn.addEventListener('click', () => {
            location.href = `mailto:support@plantjipsa.com?subject=${encodeURIComponent('[상품문의] ' + product.name)}&body=${encodeURIComponent('문의 내용을 적어주세요.\n\n상품명: ' + product.name)}`;
        });
    }

    /* ---------- 찜하기(위시리스트) ---------- */
    function toggleWishlist(id) {
        if (store().wishlist.includes(id)) store().wishlist = store().wishlist.filter(x => x !== id);
        else store().wishlist.push(id);
        store().saveWishlist();
    }
    function updateWishUI(btn, id) {
        const on = store().wishlist.includes(id);
        btn.classList.toggle('active', on);
        // 찜 완료 상태면 속이 채워진 하트(msi-fill), 아니면 빈 하트
        btn.innerHTML = on
            ? '<span class="material-symbols-outlined msi-fill">favorite</span> 찜 완료'
            : '<span class="material-symbols-outlined">favorite</span> 찜하기';
    }

    /* ---------- 초기화 ---------- */
    App.ready(() => {
        if (!document.getElementById('product-layout')) return; // 상세 페이지가 아님

        renderProductDetail();

        // 상품 정보 / 배송 정보 탭 전환
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const target = btn.dataset.tab;
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b === btn));
                document.querySelectorAll('.tab-pane').forEach(p => p.classList.toggle('active', p.id === target));
            });
        });

        // 관리자 버튼(공개/일시중지 등)으로 상태가 바뀌면 화면을 다시 그림
        App.on('products-changed', renderProductDetail);
    });
})();
