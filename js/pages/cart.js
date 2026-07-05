/* ============================================================
   cart.js — 장바구니 페이지(cart.html) 동작
   (담은 상품 표, 금액 계산, 주문하기)
   배송비 규칙: 5만원 이상 무료, 미만 3,000원
   ============================================================ */

window.App = window.App || {};
App.pages = App.pages || {};

(function () {
    const store = () => App.store;

    function renderCart() {
        const cartItemsContainer = document.getElementById('cart-items');
        if (!cartItemsContainer) return;
        const cart = store().cart;

        if (cart.length === 0) {
            const content = document.getElementById('cart-content'); if (content) content.style.display = 'none';
            const empty = document.getElementById('empty-cart'); if (empty) empty.style.display = 'block';
            return;
        }
        // data-label: 좁은 화면에서 표가 카드로 바뀔 때 각 값 앞에 붙는 이름표 (css/pages/cart.css)
        cartItemsContainer.innerHTML = cart.map(item => `
            <tr>
                <td class="cart-col-product"><div class="cart-item-info"><img src="${item.image}"><div><p style="font-weight: 600;">${item.name}</p></div></div></td>
                <td data-label="옵션">${item.option}</td><td data-label="수량">${item.quantity}</td><td data-label="소계">${App.utils.won(item.price * item.quantity)}</td>
                <td class="cart-col-actions"><button class="nav-btn btn-outline" onclick="removeFromCart(${item.cartId})">삭제</button></td>
            </tr>
        `).join('');
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const shipping = subtotal >= 50000 ? 0 : 3000;
        document.getElementById('subtotal').innerText = App.utils.won(subtotal);
        document.getElementById('shipping-fee').innerText = shipping === 0 ? '무료' : App.utils.won(shipping);
        document.getElementById('total-amount').innerText = App.utils.won(subtotal + shipping);
    }

    // 표의 삭제 버튼이 onclick="removeFromCart(...)" 형태로 부르는 전역 함수
    window.removeFromCart = function (cartId) {
        store().cart = store().cart.filter(item => item.cartId !== cartId);
        store().saveCart();
        renderCart();
        App.emit('cart-changed'); // 헤더의 장바구니 숫자 갱신
    };

    // 주문하기: 로그인 확인 → 주문 기록 저장 → 장바구니 비움 → 주문내역으로 이동
    window.placeOrder = function () {
        if (!store().currentUser) {
            alert('주문하려면 로그인이 필요합니다.');
            App.auth.openLogin();
            return;
        }
        if (store().cart.length === 0) { alert('장바구니가 비어 있습니다.'); return; }

        const subtotal = store().cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const shipping = subtotal >= 50000 ? 0 : 3000;
        const order = {
            id: Date.now(),
            userId: store().currentUser.id,
            items: store().cart,
            subtotal,
            shipping,
            total: subtotal + shipping,
            date: new Date().toISOString().split('T')[0],
            status: '결제완료'
        };
        store().orders.push(order);
        store().saveOrders();

        store().cart = [];
        store().saveCart();

        alert('주문이 완료되었습니다! 주문 내역에서 확인하실 수 있습니다.');
        location.href = 'orders.html';
    };

    App.ready(() => {
        if (!document.getElementById('cart-items')) return; // 장바구니 페이지가 아님

        renderCart();

        const checkoutBtn = document.getElementById('checkout-btn');
        if (checkoutBtn) checkoutBtn.addEventListener('click', window.placeOrder);
    });
})();
