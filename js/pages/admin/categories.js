/* ============================================================
   categories.js — 관리자 페이지: 카테고리 관리 섹션
   추가 / 이름 수정 / 삭제 / 드래그 앤 드롭 순서 변경.
   변경되면 App.emit('categories-changed')를 보내
   상단 메뉴(layout.js)와 상품 등록 폼의 select(products.js)가 함께 갱신됩니다.

   [주의] 카테고리 id는 상품의 category 필드·URL(?category=)에서 쓰는
   내부 식별자이므로 바꾸지 않습니다. 화면 이름(name)만 수정합니다.
   ============================================================ */

window.App = window.App || {};
App.pages = App.pages || {};

(function () {
    const store = () => App.store;

    /* ---------- 목록 그리기 ---------- */
    function renderCategoryAdmin() {
        const list = document.getElementById('admin-category-list');
        if (!list) return;
        if (store().categories.length === 0) {
            list.innerHTML = '<p style="color: var(--text-light); padding: 1rem;">등록된 카테고리가 없습니다. 위에서 추가해 주세요.</p>';
            return;
        }
        list.innerHTML = store().categories.map((cat, idx) => {
            const count = store().flowers.filter(f => f.category === cat.id).length;
            return `
            <div class="admin-list-item cat-item" data-index="${idx}">
                <div style="display: flex; gap: 0.8rem; align-items: center;">
                    <span class="cat-drag-handle material-symbols-outlined" draggable="true" title="끌어서 순서 변경">drag_indicator</span>
                    <div>
                        <p style="font-weight: 600;">${cat.name}</p>
                        <p style="font-size: 0.8rem; color: var(--text-light);">상품 ${count}개</p>
                    </div>
                </div>
                <div style="display: flex; gap: 0.5rem;">
                    <button class="nav-btn btn-outline" style="padding: 6px 12px; font-size: 0.85rem;" onclick="renameCategory('${cat.id}')">이름 수정</button>
                    <button class="nav-btn btn-outline" style="padding: 6px 12px; font-size: 0.85rem;" onclick="deleteCategory('${cat.id}')">삭제</button>
                </div>
            </div>`;
        }).join('');
        setupCategoryDnD();
    }

    /* ---------- 드래그 앤 드롭 순서 변경 ----------
       행은 매번 다시 그려지므로, 이벤트는 목록 컨테이너에 '한 번만' 위임해 붙임
       (행의 data-index로 위치 파악) */
    let catDragSrc = null; // 드래그 시작한 카테고리의 현재 index

    function setupCategoryDnD() {
        const list = document.getElementById('admin-category-list');
        if (!list || list.dataset.dndBound) return;
        list.dataset.dndBound = '1';

        list.addEventListener('dragstart', (e) => {
            const handle = e.target.closest('.cat-drag-handle');
            if (!handle) { e.preventDefault(); return; } // 손잡이가 아니면 드래그 금지
            const item = handle.closest('.cat-item');
            catDragSrc = parseInt(item.dataset.index);
            item.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', String(catDragSrc)); // 일부 브라우저 호환용
            e.dataTransfer.setDragImage(item, 20, 20); // 손잡이 대신 행 전체를 끌리는 모양으로
        });

        list.addEventListener('dragover', (e) => {
            e.preventDefault(); // drop 허용
            e.dataTransfer.dropEffect = 'move';
            const item = e.target.closest('.cat-item');
            list.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
            if (item) item.classList.add('drag-over');
        });

        list.addEventListener('drop', (e) => {
            e.preventDefault();
            const item = e.target.closest('.cat-item');
            if (!item || catDragSrc === null) return;
            const targetIdx = parseInt(item.dataset.index);
            if (targetIdx !== catDragSrc) {
                const [moved] = store().categories.splice(catDragSrc, 1);
                store().categories.splice(targetIdx, 0, moved);
                store().saveCategories();
                App.emit('categories-changed');
            }
            catDragSrc = null;
            renderCategoryAdmin();
        });

        list.addEventListener('dragend', () => {
            catDragSrc = null;
            list.querySelectorAll('.dragging, .drag-over').forEach(el => el.classList.remove('dragging', 'drag-over'));
        });
    }

    /* ---------- 이름 수정 / 삭제 (버튼 onclick 전역 함수) ---------- */

    window.renameCategory = function (id) {
        const cat = store().categories.find(c => c.id === id);
        if (!cat) return;
        const input = prompt('카테고리 이름을 입력하세요.', cat.name);
        if (input === null) return; // 취소
        const name = input.trim();
        if (!name) { alert('이름을 입력해 주세요.'); return; }
        if (store().categories.some(c => c.id !== id && c.name === name)) { alert('이미 같은 이름의 카테고리가 있습니다.'); return; }
        cat.name = name;
        store().saveCategories();
        renderCategoryAdmin();
        App.emit('categories-changed');
    };

    window.deleteCategory = function (id) {
        const cat = store().categories.find(c => c.id === id);
        if (!cat) return;
        const count = store().flowers.filter(f => f.category === id).length;
        let msg = `'${cat.name}' 카테고리를 삭제하시겠습니까?`;
        if (count > 0) msg += `\n\n이 카테고리의 상품 ${count}개는 삭제되지 않지만, 분류가 '기타'로 표시됩니다.\n필요하면 먼저 상품을 다른 카테고리로 옮기거나 삭제해 주세요.`;
        if (!confirm(msg)) return;
        store().categories = store().categories.filter(c => c.id !== id);
        store().saveCategories();
        renderCategoryAdmin();
        App.emit('categories-changed');
    };

    /* ---------- 초기화 ---------- */
    App.ready(() => {
        if (!document.getElementById('admin-category-list')) return; // 관리자 페이지가 아님

        renderCategoryAdmin();

        // 새 카테고리 추가 폼
        const addCategoryForm = document.getElementById('add-category-form');
        if (addCategoryForm) {
            addCategoryForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const input = document.getElementById('new-category-name');
                const name = input.value.trim();
                if (!name) { alert('카테고리 이름을 입력해 주세요.'); return; }
                if (store().categories.some(c => c.name === name)) { alert('이미 같은 이름의 카테고리가 있습니다.'); return; }
                // 내부 식별자는 자동 생성(이름은 한글이라 충돌·표시 문제를 피하기 위해 고유 값 사용)
                store().categories.push({ id: 'cat-' + Date.now(), name });
                store().saveCategories();
                input.value = '';
                renderCategoryAdmin();
                App.emit('categories-changed');
            });
        }
    });
})();
