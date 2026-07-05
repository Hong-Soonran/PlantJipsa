/* ============================================================
   auth.js — 로그인 / 회원가입 / 이메일 인증 / 접근 제한
   - 로그인·회원가입 모달(팝업)의 HTML을 이 파일이 만들어 넣습니다.
     (예전에는 모든 페이지에 복사되어 있어서 한 번 고치면 7군데를 고쳐야 했음)
   - 관리자/회원 전용 페이지 접근 검사(guard)도 여기서 합니다.
   - 이메일 인증은 시뮬레이션입니다(실제 메일이 가지 않고 alert로 코드 표시).
   ============================================================ */

window.App = window.App || {};

(function () {
    const store = () => App.store;

    let tempSignupUser = null;   // 인증 대기 중인 가입 정보
    let verificationCode = '';   // 발송(시뮬레이션)된 인증코드

    /* ---------- 접근 제한 (페이지 초기화 전에 실행됨) ---------- */
    // 관리자 페이지는 관리자만, 내정보/주문내역 페이지는 로그인한 회원만 접근 가능
    App.guard(() => {
        const user = store().currentUser;
        if (document.body.classList.contains('admin-page') && (!user || !user.isAdmin)) {
            alert('관리자만 접근할 수 있는 페이지입니다.');
            location.href = 'home.html';
            return false;
        }
        if ((document.body.classList.contains('profile-page') || document.body.classList.contains('orders-page')) && !user) {
            alert('로그인이 필요한 페이지입니다.');
            location.href = 'home.html';
            return false;
        }
        return true;
    });

    /* ---------- 모달 HTML ---------- */
    const modalHTML = `
    <div class="modal-overlay" id="auth-modal">
        <div class="modal-content">
            <button id="modal-close" class="close-btn">&times;</button>
            <div id="auth-tabs" class="auth-tabs">
                <button class="auth-tab active" data-target="login-form-container">로그인</button>
                <button class="auth-tab" data-target="signup-form-container">회원가입</button>
            </div>

            <div id="login-form-container" class="auth-step active">
                <h3>다시 오신 것을 환영해요</h3>
                <p>식물집사에 로그인하여 더 많은 혜택을 누리세요.</p>
                <form id="login-form" class="auth-form">
                    <div class="form-group">
                        <label>이메일</label>
                        <input type="email" id="login-email" placeholder="example@email.com" required>
                    </div>
                    <div class="form-group">
                        <label>비밀번호</label>
                        <input type="password" id="login-password" placeholder="••••••••" required>
                    </div>
                    <button type="submit" class="nav-btn btn-primary" style="width: 100%;">로그인</button>
                </form>
            </div>

            <div id="signup-form-container" class="auth-step">
                <h3>회원가입</h3>
                <p>회원가입을 통해 식물집사의 회원이 되어보세요.</p>
                <form id="signup-form" class="auth-form">
                    <div class="form-group">
                        <label>이름</label>
                        <input type="text" id="signup-name" placeholder="홍길동" required>
                    </div>
                    <div class="form-group">
                        <label>이메일</label>
                        <input type="email" id="signup-email" placeholder="example@email.com" required>
                    </div>
                    <div class="form-group">
                        <label>비밀번호</label>
                        <input type="password" id="signup-password" placeholder="8자 이상 입력" required>
                    </div>
                    <div class="form-group">
                        <label>주소</label>
                        <input type="text" id="signup-address" placeholder="배송지 주소를 입력하세요">
                    </div>
                    <button type="submit" class="nav-btn btn-primary" style="width: 100%;">회원가입</button>
                </form>
            </div>

            <div id="verify-form-container" class="auth-step">
                <h3>이메일 인증</h3>
                <p id="verify-msg">이메일로 전송된 6자리 인증번호를 입력해 주세요.</p>
                <form id="verify-form" class="auth-form">
                    <div class="form-group">
                        <label>인증번호</label>
                        <input type="text" id="verify-code" placeholder="123456" maxlength="6" style="letter-spacing: 0.5rem; text-align: center; font-size: 1.5rem;">
                    </div>
                    <button type="submit" class="nav-btn btn-primary" style="width: 100%;">인증 완료</button>
                    <p style="text-align: center; margin-top: 1rem; font-size: 0.8rem; color: var(--text-light);">코드를 받지 못하셨나요? <a href="#" onclick="resendCode(); return false;" style="color: var(--primary);">다시 보내기</a></p>
                </form>
            </div>
        </div>
    </div>`;

    /* ---------- 모달 열기/닫기, 단계 전환 ---------- */

    function showAuthStep(stepId) {
        document.querySelectorAll('.auth-step').forEach(step => step.classList.remove('active'));
        const target = document.getElementById(stepId);
        if (target) target.classList.add('active');

        document.querySelectorAll('.auth-tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.target === stepId);
        });
    }

    function openLogin() {
        const authModal = document.getElementById('auth-modal');
        if (!authModal) return;
        showAuthStep('login-form-container');
        authModal.style.display = 'flex';
    }

    function closeModal() {
        const authModal = document.getElementById('auth-modal');
        if (authModal) authModal.style.display = 'none';
    }

    function logout() {
        store().currentUser = null;
        store().saveCurrentUser();
        window.location.href = 'home.html';
    }

    App.auth = { openLogin, closeModal, showAuthStep, logout };

    /* ---------- 회원가입 / 인증 / 로그인 ---------- */

    window.signup = function () {
        const name = document.getElementById('signup-name').value;
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;
        const address = document.getElementById('signup-address').value;

        if (!name || !email || !password) { alert('필수 정보를 모두 입력해주세요.'); return; }
        if (store().users.find(u => u.email === email)) { alert('이미 가입된 이메일입니다.'); return; }

        verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
        tempSignupUser = {
            id: Date.now(),
            name, email, password, address,
            isAdmin: false,
            isVerified: false,
            joinedAt: new Date().toISOString().split('T')[0]
        };

        alert(`[시뮬레이션] ${email}로 인증코드가 발송되었습니다: ${verificationCode}`);
        showAuthStep('verify-form-container');
    };

    window.verify = function () {
        const inputCode = document.getElementById('verify-code').value;
        if (inputCode === verificationCode) {
            tempSignupUser.isVerified = true;
            store().users.push(tempSignupUser);
            store().saveUsers();
            store().currentUser = tempSignupUser;
            store().saveCurrentUser();
            alert('인증이 완료되었습니다! 환영합니다.');
            closeModal();
            App.layout.updateAuthUI();
            tempSignupUser = null;
        } else { alert('인증번호가 일치하지 않습니다.'); }
    };

    window.resendCode = function () {
        if (!tempSignupUser) { alert('먼저 회원가입 정보를 입력해 주세요.'); return; }
        verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
        alert(`[시뮬레이션] 인증코드가 재발송되었습니다: ${verificationCode}`);
    };

    window.login = function () {
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const user = store().users.find(u => u.email === email && u.password === password);

        if (user) {
            if (!user.isVerified) { alert('이메일 인증이 완료되지 않은 계정입니다.'); return; }
            store().currentUser = user;
            store().saveCurrentUser();
            closeModal();
            location.reload(); // 로그인 상태로 화면 전체를 새로 그림
        } else { alert('이메일 또는 비밀번호가 일치하지 않습니다.'); }
    };

    /* ---------- 초기화 ---------- */

    App.ready(() => {
        // 1) 모달을 페이지에 끼워 넣기
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        const authModal = document.getElementById('auth-modal');

        // 2) 탭/닫기/바깥 클릭 닫기
        document.querySelectorAll('.auth-tab').forEach(tab =>
            tab.addEventListener('click', () => showAuthStep(tab.dataset.target)));

        document.getElementById('modal-close').addEventListener('click', closeModal);
        authModal.addEventListener('click', (e) => { if (e.target === authModal) closeModal(); });

        // 3) 폼 제출
        document.getElementById('login-form').addEventListener('submit', (e) => { e.preventDefault(); window.login(); });
        document.getElementById('signup-form').addEventListener('submit', (e) => { e.preventDefault(); window.signup(); });
        document.getElementById('verify-form').addEventListener('submit', (e) => { e.preventDefault(); window.verify(); });

        // ===================================================================
        // DEV ONLY · 임시 관리자 빠른 로그인 버튼
        // 개발/구성 중 매번 로그인하기 번거로워 추가한 임시 기능입니다.
        // ※ 실제 서비스 배포 전, 이 주석부터 'END DEV ONLY'까지 블록을 통째로 삭제하세요.
        // ===================================================================
        (function setupDevAdminLogin() {
            const loginContainer = document.getElementById('login-form-container');
            if (!loginContainer) return;

            const devBtn = document.createElement('button');
            devBtn.type = 'button';
            devBtn.textContent = '관리자 빠른 로그인 (임시)';
            devBtn.className = 'nav-btn btn-outline';
            devBtn.style.cssText = 'width:100%; margin-top:0.8rem; border:1px dashed var(--primary, #e07a5f); color:var(--primary, #e07a5f);';
            devBtn.addEventListener('click', () => {
                document.getElementById('login-email').value = 'admin@flower.com';
                document.getElementById('login-password').value = 'admin';
                window.login();
            });

            const devNote = document.createElement('p');
            devNote.textContent = '개발용 임시 버튼 · 배포 전 제거';
            devNote.style.cssText = 'margin-top:0.5rem; font-size:0.75rem; color:#999; text-align:center;';

            const form = loginContainer.querySelector('#login-form');
            (form || loginContainer).appendChild(devBtn);
            (form || loginContainer).appendChild(devNote);
        })();
        // ===================== END DEV ONLY ============================
    });
})();
