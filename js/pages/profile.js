/* ============================================================
   profile.js — 내 정보 수정 페이지(profile.html) 동작
   이름/주소/비밀번호를 수정해 저장합니다.
   (로그인 검사는 ui/auth.js 의 guard가 먼저 처리)
   ============================================================ */

window.App = window.App || {};
App.pages = App.pages || {};

(function () {
    const store = () => App.store;

    App.ready(() => {
        const profileForm = document.getElementById('profile-edit-form');
        if (!profileForm || !store().currentUser) return; // 내정보 페이지가 아님

        // 현재 정보를 입력칸에 채움
        document.getElementById('profile-name').value = store().currentUser.name;
        document.getElementById('profile-email').value = store().currentUser.email;
        document.getElementById('profile-address').value = store().currentUser.address || '';

        profileForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const users = store().users;
            const userIdx = users.findIndex(u => u.id === store().currentUser.id);
            if (userIdx !== -1) {
                users[userIdx].name = document.getElementById('profile-name').value;
                users[userIdx].address = document.getElementById('profile-address').value;
                const newPassword = document.getElementById('profile-password').value;
                if (newPassword) users[userIdx].password = newPassword;
                store().saveUsers();
                store().currentUser = users[userIdx];
                store().saveCurrentUser();
                alert('정보가 수정되었습니다.');
                location.href = 'home.html';
            }
        });
    });
})();
