/* ============================================================
   products.js — 관리자 페이지: 상품 관리 섹션
   - 목록 뷰(#product-list-view) ↔ 작성/수정 뷰(#product-editor-view) 전환
   - 새 상품 등록(처음엔 비공개 저장) / 기존 상품 수정
   - 사진 업로드(자동 압축), 판매 옵션 입력 행
   - 저장 실패(용량 초과) 시 사진을 자동으로 더 줄여 재시도
   - 상세페이지의 '수정' 버튼(admin.html?edit=ID)으로 바로 진입

   상세 설명(리치 에디터) 자체는 editor.js 담당.
   공개/일시중지/삭제 동작은 core/products.js 담당.
   ============================================================ */

window.App = window.App || {};
App.pages = App.pages || {};

(function () {
    const store = () => App.store;

    let adminPage = 1;               // 목록 현재 페이지
    let editingId = null;            // '수정' 모드에서 편집 중인 상품 id (null이면 신규 등록)
    let uploadedBase64Images = [];   // 업로드(압축)된 사진들
    let editorDirty = false;         // 저장 안 된 변경이 있는지 (실수로 나갈 때 확인용)

    /* ---------- 상품 목록 뷰 ---------- */

    function renderAdminList() {
        const adminProductList = document.getElementById('admin-product-list');
        if (!adminProductList) return;
        const flowers = store().flowers;
        const totalPages = Math.ceil(flowers.length / App.PRODUCTS_PER_PAGE) || 1;
        if (adminPage > totalPages) adminPage = totalPages;
        if (adminPage < 1) adminPage = 1;
        const start = (adminPage - 1) * App.PRODUCTS_PER_PAGE;
        const pageItems = flowers.slice(start, start + App.PRODUCTS_PER_PAGE);

        adminProductList.innerHTML = pageItems.map(flower => `
            <div class="admin-list-item ${flower.paused ? 'is-paused' : ''} ${flower.draft ? 'is-draft' : ''}">
                <div style="display: flex; gap: 1rem; align-items: center;">
                    <img src="${flower.images[0]}" style="width: 40px; height: 40px; border-radius: 5px; object-fit: cover;">
                    <div><p style="font-weight: 600;">${flower.name}${flower.draft ? ' <span class="status-badge status-draft">비공개</span>' : ''}${flower.paused ? ' <span class="status-badge status-paused">판매중지</span>' : ''}</p><p style="font-size: 0.8rem; color: var(--text-light);">${App.utils.won(flower.price)}</p></div>
                </div>
                <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                    <button class="nav-btn ${flower.draft ? 'btn-primary' : 'btn-outline'}" style="padding: 6px 12px; font-size: 0.85rem;" onclick="togglePublish(${flower.id})">${flower.draft ? '공개하기' : '비공개로'}</button>
                    <button class="nav-btn btn-outline" style="padding: 6px 12px; font-size: 0.85rem;" onclick="togglePause(${flower.id})">${flower.paused ? '판매 재개' : '판매 일시중지'}</button>
                    <button class="nav-btn btn-outline" style="padding: 6px 12px; font-size: 0.85rem;" onclick="editProduct(${flower.id})">수정</button>
                    <button class="nav-btn btn-outline" style="padding: 6px 12px; font-size: 0.85rem;" onclick="deleteProduct(${flower.id})">삭제</button>
                </div>
            </div>
        `).join('');

        const pgEl = document.getElementById('admin-pagination');
        if (pgEl) pgEl.innerHTML = App.utils.buildPagination(totalPages, adminPage, 'goAdminPage');
    }

    // 페이지 번호 버튼이 부르는 전역 함수
    window.goAdminPage = function (p) { adminPage = p; renderAdminList(); };

    /* ---------- 목록 ↔ 작성/수정 뷰 전환 ---------- */

    function showProductEditor() {
        const listView = document.getElementById('product-list-view');
        const editorView = document.getElementById('product-editor-view');
        if (listView) listView.style.display = 'none';
        if (editorView) { editorView.style.display = 'block'; editorView.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
        document.body.classList.add('editing-product'); // 작성 중에는 좌측 메뉴를 숨김 (admin.css)
        editorDirty = false; // 막 진입(프로그램적 값 채움은 input 이벤트가 안 나므로 변경 아님)
    }

    function showProductList() {
        const listView = document.getElementById('product-list-view');
        const editorView = document.getElementById('product-editor-view');
        if (editorView) editorView.style.display = 'none';
        if (listView) listView.style.display = 'block';
        document.body.classList.remove('editing-product');
        editorDirty = false;
    }

    /* ---------- 폼 초기화 / 수정 모드 진입 ---------- */

    function resetFlowerForm() {
        const addFlowerForm = document.getElementById('add-flower-form');
        editingId = null;
        if (addFlowerForm) addFlowerForm.reset();
        const imagePreview = document.getElementById('image-preview-container');
        if (imagePreview) imagePreview.innerHTML = '';
        uploadedBase64Images = [];
        const optContainer = document.getElementById('option-rows');
        if (optContainer) optContainer.innerHTML = '';
        // contenteditable은 form.reset()으로 안 지워지므로 직접 비움
        const detailEditor = document.getElementById('flower-detail-editor');
        if (detailEditor) detailEditor.innerHTML = '';
        const formTitle = document.getElementById('admin-form-title');
        if (formTitle) formTitle.innerText = '새 상품 등록';
        if (addFlowerForm) {
            const submitBtn = addFlowerForm.querySelector('button[type="submit"]');
            if (submitBtn) submitBtn.innerText = '판매글 게시하기';
        }
    }

    // '수정' 버튼이 부르는 전역 함수: 작성 뷰에 기존 값 채우기
    window.editProduct = function (id) {
        const flower = store().flowers.find(f => f.id === id);
        const addFlowerForm = document.getElementById('add-flower-form');
        if (!flower || !addFlowerForm) return;
        editingId = id;
        document.getElementById('flower-name').value = flower.name;
        document.getElementById('flower-category').value = flower.category;
        const groupInput = document.getElementById('flower-group');
        if (groupInput) groupInput.value = flower.group || '';
        document.getElementById('flower-price').value = flower.price;
        // 상세 설명 에디터에 기존 내용(HTML)을 불러옴 (없으면 예전 평문 desc로 대체)
        const detailEditor = document.getElementById('flower-detail-editor');
        if (detailEditor) detailEditor.innerHTML = flower.detail || (flower.desc ? `<p>${flower.desc}</p>` : '');

        // 이 상품의 옵션들을 입력 행으로 다시 만들어 채움
        const optContainer = document.getElementById('option-rows');
        if (optContainer) {
            optContainer.innerHTML = '';
            (flower.options || []).forEach(o => addOptionRow(o.name, o.add));
        }

        // 기존 이미지를 그대로 유지 (새로 선택하지 않으면 이 값이 저장됨)
        uploadedBase64Images = flower.images.slice();
        const imagePreview = document.getElementById('image-preview-container');
        if (imagePreview) imagePreview.innerHTML = flower.images.map(src => `<img src="${src}" class="preview-thumb">`).join('');

        const formTitle = document.getElementById('admin-form-title');
        if (formTitle) formTitle.innerText = '상품 수정';
        const submitBtn = addFlowerForm.querySelector('button[type="submit"]');
        if (submitBtn) submitBtn.innerText = '수정 내용 저장';

        showProductEditor();
    };

    /* ---------- 판매 옵션 입력 행 ---------- */

    // 옵션 입력 행 하나 추가 (옵션 이름 + 추가금액)
    function addOptionRow(name = '', add = '') {
        const container = document.getElementById('option-rows');
        if (!container) return;
        const row = document.createElement('div');
        row.className = 'option-row';
        row.innerHTML = `
            <input type="text" class="opt-name" placeholder="옵션 이름 (예: Large)">
            <input type="number" class="opt-add" placeholder="추가금액(원)" min="0">
            <button type="button" class="nav-btn btn-outline opt-remove">삭제</button>`;
        row.querySelector('.opt-name').value = name;
        row.querySelector('.opt-add').value = (add === undefined || add === null) ? '' : add;
        container.appendChild(row);
    }

    // 입력된 옵션들을 [{name, add}] 배열로 모음 (이름이 빈 행은 무시)
    function collectOptions() {
        const opts = [];
        document.querySelectorAll('#option-rows .option-row').forEach(r => {
            const nm = r.querySelector('.opt-name').value.trim();
            const ad = parseInt(r.querySelector('.opt-add').value) || 0;
            if (nm) opts.push({ name: nm, add: ad });
        });
        return opts;
    }

    /* ---------- 카테고리 select (등록 폼) ---------- */
    function renderCategoryOptions() {
        const select = document.getElementById('flower-category');
        if (!select) return;
        const prev = select.value;
        select.innerHTML = store().categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
        if (prev) select.value = prev;
    }

    /* ---------- 초기화 ---------- */

    App.ready(() => {
        const addFlowerForm = document.getElementById('add-flower-form');
        if (!addFlowerForm) return; // 관리자 페이지가 아님

        renderAdminList();
        renderCategoryOptions();

        // 데이터 변경 알림 구독
        App.on('products-changed', renderAdminList);
        App.on('categories-changed', renderCategoryOptions);
        App.on('product-deleted', (id) => {
            // 편집 중이던 상품이 (목록에서) 삭제되면 작성 뷰를 닫고 목록으로
            if (editingId === id) { resetFlowerForm(); showProductList(); }
        });

        // --- 사진 업로드: 고른 사진들을 압축해 미리보기로 표시 ---
        const imageInput = document.getElementById('flower-images-input');
        const imagePreview = document.getElementById('image-preview-container');
        if (imageInput) {
            imageInput.addEventListener('change', async (e) => {
                const files = Array.from(e.target.files);
                uploadedBase64Images = [];
                imagePreview.innerHTML = '';
                // 압축은 비동기라 순서 보장을 위해 for...of로 한 장씩 처리
                for (const file of files) {
                    try {
                        const dataUrl = await App.utils.compressImage(file);
                        uploadedBase64Images.push(dataUrl);
                        const img = document.createElement('img');
                        img.src = dataUrl; img.className = 'preview-thumb';
                        imagePreview.appendChild(img);
                    } catch (err) {
                        console.error('이미지 처리 실패:', err);
                        alert('이미지 한 장을 불러오지 못했습니다: ' + (file.name || ''));
                    }
                }
            });
        }

        // --- 폼 제출: 신규 등록(비공개로 저장) 또는 수정 저장 ---
        addFlowerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (uploadedBase64Images.length === 0) { alert('이미지를 선택해 주세요.'); return; }
            const groupVal = (document.getElementById('flower-group') || {}).value;
            // 상세 설명 에디터: 본문은 HTML(detail), 목록 카드용 짧은 요약(desc)은 글자만 추출해 자동 생성
            const detailEditor = document.getElementById('flower-detail-editor');
            const detailHtml = detailEditor ? detailEditor.innerHTML.trim() : '';
            const plainText = detailEditor ? detailEditor.textContent.replace(/\s+/g, ' ').trim() : '';
            const data = {
                name: document.getElementById('flower-name').value,
                category: document.getElementById('flower-category').value,
                group: groupVal && groupVal.trim() ? groupVal.trim() : undefined,
                price: parseInt(document.getElementById('flower-price').value),
                images: uploadedBase64Images,
                desc: plainText.slice(0, 80),
                detail: detailHtml,
                options: collectOptions()
            };
            const wasEditing = !!editingId;
            // 저장이 실패하면 메모리 상태를 되돌리기 위해 변경 전 목록을 백업한다.
            // 아래 자동 재압축이 기존 상품의 이미지까지 바꿀 수 있어, 얕은 복사(slice)로는
            // 못 되돌리므로 깊은 복사로 백업한다.
            const backup = JSON.parse(JSON.stringify(store().flowers));
            let savedId;
            if (editingId) {
                // 수정 모드: 기존 상품 정보를 덮어쓰기 (draft 등 기존 필드는 유지)
                const idx = store().flowers.findIndex(f => f.id === editingId);
                if (idx !== -1) { store().flowers[idx] = { ...store().flowers[idx], ...data }; savedId = editingId; }
            } else {
                // 신규 등록: 우선 비공개(draft)로 저장 → 나중에 '공개하기'로 손님에게 공개
                savedId = Date.now();
                store().flowers.unshift({ id: savedId, ...data, draft: true });
            }
            // 1차 저장을 시도한다. localStorage 용량(약 5MB)을 넘겨 실패하면,
            // 방금 저장한 상품의 사진을 화면 표시에 지장 없는 선에서 점점 더 줄여 자동 재시도한다.
            let saved = store().saveFlowers();
            if (!saved) {
                const target = store().flowers.find(f => f.id === savedId);
                for (const [mx, q] of [[800, 0.6], [640, 0.55], [480, 0.5]]) {
                    if (target) await App.products.shrinkProductImages(target, mx, q);
                    if (store().saveFlowers()) { saved = true; break; }
                }
                // 그래도 부족하면 기존 상품들 사진까지 한 번에 줄여 마지막으로 시도
                if (!saved) {
                    for (const f of store().flowers) await App.products.shrinkProductImages(f, 800, 0.6);
                    saved = store().saveFlowers();
                }
            }
            if (!saved) {
                store().flowers = backup; // 저장 실패: 메모리도 원래대로 되돌림
                alert('사진을 자동으로 줄여 봤지만 저장공간이 부족합니다.\n사진 개수를 줄이거나, 본문에 넣은 동영상을 URL(유튜브 등)로 바꾼 뒤 다시 시도해 주세요.\n관리자 목록의 "저장공간 정리"도 도움이 됩니다.');
                return;
            }
            editorDirty = false; // 저장했으므로 이탈 경고 해제
            alert(wasEditing ? '상품이 수정되었습니다.' : '비공개로 저장되었습니다. 목록에서 "공개하기"를 누르면 손님에게 보입니다.');
            resetFlowerForm();
            if (!wasEditing) adminPage = 1; // 새 상품은 맨 앞에 추가되므로 1페이지로
            showProductList();
            renderAdminList();
        });

        // --- 뷰 전환/옵션/정리 버튼들 ---
        const newProductBtn = document.getElementById('new-product-btn');
        if (newProductBtn) newProductBtn.addEventListener('click', () => { resetFlowerForm(); showProductEditor(); });

        const backToListBtn = document.getElementById('back-to-list-btn');
        if (backToListBtn) backToListBtn.addEventListener('click', () => {
            if (editorDirty && !confirm('작성 중인 내용이 저장되지 않았습니다. 정말 목록으로 돌아갈까요?')) return;
            resetFlowerForm(); showProductList();
        });

        const addOptionBtn = document.getElementById('add-option-btn');
        if (addOptionBtn) addOptionBtn.addEventListener('click', () => { addOptionRow(); editorDirty = true; });

        const optionRowsContainer = document.getElementById('option-rows');
        if (optionRowsContainer) optionRowsContainer.addEventListener('click', (e) => {
            if (e.target.closest('.opt-remove')) { e.target.closest('.option-row').remove(); editorDirty = true; }
        });

        const compactBtn = document.getElementById('compact-storage-btn');
        if (compactBtn) compactBtn.addEventListener('click', window.compactStorage);

        // --- 저장 안 된 변경 추적 (실수 이탈 방지) ---
        addFlowerForm.addEventListener('input', () => { editorDirty = true; });
        const detailEditorForDirty = document.getElementById('flower-detail-editor');
        if (detailEditorForDirty) detailEditorForDirty.addEventListener('input', () => { editorDirty = true; });

        // 뒤로가기/새로고침/창 닫기/주소 이동 시, 저장 안 된 변경이 있으면 브라우저가 확인창을 띄움
        window.addEventListener('beforeunload', (e) => {
            if (editorDirty) { e.preventDefault(); e.returnValue = ''; }
        });

        // --- 상세페이지 '수정' 버튼으로 넘어온 경우(admin.html?edit=ID): 바로 작성/수정 뷰로 ---
        const editParam = parseInt(App.params.get('edit'));
        if (editParam) window.editProduct(editParam);
    });
})();
