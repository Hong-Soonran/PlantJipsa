/* ============================================================
   users.js — 관리자 페이지: 회원 관리 섹션
   가입된 회원 목록 표시와 삭제를 담당합니다.
   ============================================================ */

window.App = window.App || {};
App.pages = App.pages || {};

(function () {
    const store = () => App.store;

    function renderAdminUserList() {
        const adminUserList = document.getElementById('admin-user-list');
        if (!adminUserList) return;
        adminUserList.innerHTML = store().users.map(user => `
            <tr>
                <td>${user.name}</td><td>${user.email}</td><td>${user.address || '-'}</td>
                <td><span class="status-badge ${user.isVerified ? 'status-verified' : 'status-pending'}">${user.isVerified ? '인증완료' : '대기'}</span></td>
                <td>${user.joinedAt}</td>
                <td><button class="nav-btn btn-outline" style="padding: 4px 8px; font-size: 0.8rem;" onclick="deleteUser(${user.id})">삭제</button></td>
            </tr>
        `).join('');
    }

    // 표의 삭제 버튼이 부르는 전역 함수
    window.deleteUser = function (id) {
        if (id === store().currentUser.id) { alert('본인은 삭제할 수 없습니다.'); return; }
        if (confirm('회원을 삭제하시겠습니까?')) {
            store().users = store().users.filter(u => u.id !== id);
            store().saveUsers();
            renderAdminUserList();
        }
    };

    App.ready(() => {
        if (!document.getElementById('admin-user-list')) return; // 관리자 페이지가 아님
        renderAdminUserList();
    });
})();
