/* ============================================================
   orders.js — 주문 내역 페이지(orders.html) 동작
   로그인한 회원의 주문만 최신순으로 보여줍니다.
   (로그인 검사는 ui/auth.js 의 guard가 먼저 처리)
   ============================================================ */

window.App = window.App || {};
App.pages = App.pages || {};

(function () {
    const store = () => App.store;

    function renderOrders() {
        const orderList = document.getElementById('order-list');
        if (!orderList) return;
        const myOrders = store().orders.filter(o => o.userId === store().currentUser.id).reverse(); // 최신순

        const emptyBox = document.getElementById('empty-orders');
        if (myOrders.length === 0) {
            orderList.innerHTML = '';
            if (emptyBox) emptyBox.style.display = 'block';
            return;
        }
        if (emptyBox) emptyBox.style.display = 'none';

        orderList.innerHTML = myOrders.map(order => `
            <div class="order-card">
                <div class="order-card-head">
                    <div>
                        <span class="order-date">${order.date}</span>
                        <span class="order-id">주문번호 #${order.id}</span>
                    </div>
                    <span class="status-badge status-verified">${order.status}</span>
                </div>
                <div class="order-items">
                    ${order.items.map(item => `
                        <div class="order-item">
                            <img src="${item.image}" alt="${item.name}" onerror="this.src='https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&q=80&w=200'">
                            <div class="order-item-info">
                                <p class="order-item-name">${item.name}</p>
                                <p class="order-item-meta">옵션 ${item.option} · 수량 ${item.quantity}개</p>
                            </div>
                            <span class="order-item-price">${App.utils.won(item.price * item.quantity)}</span>
                        </div>
                    `).join('')}
                </div>
                <div class="order-card-foot">
                    <span>배송비 ${order.shipping === 0 ? '무료' : App.utils.won(order.shipping)}</span>
                    <span class="order-total">총 ${App.utils.won(order.total)}</span>
                </div>
            </div>
        `).join('');
    }

    App.ready(() => {
        if (!document.getElementById('order-list')) return; // 주문내역 페이지가 아님
        renderOrders();
    });
})();
