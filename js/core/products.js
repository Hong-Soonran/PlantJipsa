/* ============================================================
   products.js — 상품 상태 변경 공통 동작
   (공개↔비공개, 판매 일시중지↔재개, 삭제, 저장공간 정리)

   관리자 목록과 상품 상세페이지 '양쪽'에서 쓰는 동작이라 core에 둡니다.
   상태가 바뀌면 App.emit('products-changed')를 보내고,
   각 화면(관리자 목록, 상세페이지)이 알아서 다시 그립니다.

   버튼의 onclick="togglePause(1)" 같은 HTML 문자열에서 부르기 때문에
   window 전역 함수로 등록합니다.
   ============================================================ */

window.App = window.App || {};

(function () {
    const store = () => App.store;   // 항상 최신 데이터 창고를 참조
    const utils = () => App.utils;

    // 한 상품의 갤러리 사진과 본문(HTML) 속 이미지를 주어진 크기/품질로 다시 압축한다.
    // (저장 실패 시 자동 재압축, '저장공간 정리' 양쪽에서 공용으로 사용)
    async function shrinkProductImages(f, maxSize, quality) {
        if (Array.isArray(f.images)) {
            for (let i = 0; i < f.images.length; i++) {
                f.images[i] = await utils().compressDataUrl(f.images[i], maxSize, quality);
            }
        }
        // 상세 설명 본문(HTML) 안에 박힌 이미지도 압축
        if (f.detail && f.detail.indexOf('data:image') !== -1) {
            const div = document.createElement('div');
            div.innerHTML = f.detail;
            for (const im of div.querySelectorAll('img')) {
                const s = im.getAttribute('src') || '';
                if (s.indexOf('data:image') === 0) {
                    im.setAttribute('src', await utils().compressDataUrl(s, maxSize, quality));
                }
            }
            f.detail = div.innerHTML;
        }
    }

    App.products = { shrinkProductImages };

    // --- 판매 일시중지 ↔ 재개 토글 (관리자 목록 / 상품 상세페이지 어디서 눌러도 동작) ---
    window.togglePause = function (id) {
        const f = store().flowers.find(x => x.id === id);
        if (!f) return;
        f.paused = !f.paused;
        if (!store().saveFlowers()) {
            f.paused = !f.paused; // 저장 실패 시 원래대로 되돌림
            alert('저장 공간이 부족해 상태를 바꾸지 못했습니다.');
            return;
        }
        App.emit('products-changed');
    };

    // --- 비공개(임시저장) ↔ 공개 토글. 비공개면 손님 화면(홈/카테고리/상세)에 보이지 않음 ---
    window.togglePublish = function (id) {
        const f = store().flowers.find(x => x.id === id);
        if (!f) return;
        f.draft = !f.draft;
        if (!store().saveFlowers()) {
            f.draft = !f.draft; // 저장 실패 시 원래대로
            alert('저장 공간이 부족해 상태를 바꾸지 못했습니다.');
            return;
        }
        App.emit('products-changed');
    };

    // --- 삭제 (관리자 목록에서) ---
    window.deleteProduct = function (id) {
        if (confirm('정말 삭제하시겠습니까?')) {
            store().flowers = store().flowers.filter(f => f.id !== id);
            store().saveFlowers();
            App.emit('product-deleted', id); // 작성/수정 중이던 상품이면 관리자 화면이 정리함
            App.emit('products-changed');
        }
    };

    // --- 삭제 (상품 상세페이지에서, 삭제 후 홈으로 이동) ---
    window.deleteProductFromDetail = function (id) {
        if (!confirm('이 상품을 삭제하시겠습니까? 되돌릴 수 없습니다.')) return;
        store().flowers = store().flowers.filter(f => f.id !== id);
        store().saveFlowers();
        alert('상품이 삭제되었습니다.');
        location.href = 'home.html';
    };

    // --- '저장공간 정리' 버튼: 모든 상품의 갤러리/본문 이미지를 한 번에 압축해 다시 저장 ---
    window.compactStorage = async function () {
        if (!confirm('이미 저장된 상품 사진들을 한 번에 압축해 저장공간을 확보합니다.\n사진은 화면 표시용 크기로 약간 작아질 수 있어요. 진행할까요?')) return;
        const before = (localStorage.getItem('flowers') || '').length;
        for (const f of store().flowers) await shrinkProductImages(f, 1000, 0.7);
        if (!store().saveFlowers()) {
            alert('정리했지만 여전히 저장공간이 부족합니다.\n상품 수가 매우 많거나, 본문에 동영상 파일이 들어 있을 수 있어요.\n상품 몇 개를 삭제하거나 동영상을 URL(유튜브 등)로 바꿔 주세요.');
            return;
        }
        const freedKB = Math.round((before - (localStorage.getItem('flowers') || '').length) / 1024);
        alert('저장공간 정리 완료!\n약 ' + (freedKB > 0 ? freedKB : 0) + 'KB를 확보했습니다.\n이제 상품을 다시 저장해 보세요.');
        App.emit('products-changed');
    };
})();
