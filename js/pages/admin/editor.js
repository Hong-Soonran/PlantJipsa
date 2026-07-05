/* ============================================================
   editor.js — 관리자 페이지: 상세 설명 리치 에디터
   게시판 글쓰기처럼 굵게/기울임 + 이미지·동영상 삽입을 지원합니다.
   입력 영역은 #flower-detail-editor (contenteditable).
   저장할 때 innerHTML을 상품의 detail 필드로 쓰는 쪽은 products.js.
   ============================================================ */

window.App = window.App || {};
App.pages = App.pages || {};

(function () {

    function setupRichEditor() {
        const editor = document.getElementById('flower-detail-editor');
        if (!editor || editor.dataset.bound) return;
        editor.dataset.bound = '1';

        // 커서 위치(선택 영역)를 기억해 두었다가 삽입 시 복원 (버튼/파일창을 거치면 선택이 풀리기 때문)
        let savedRange = null;
        const saveSel = () => {
            const s = window.getSelection();
            if (s.rangeCount && editor.contains(s.anchorNode)) savedRange = s.getRangeAt(0);
        };
        editor.addEventListener('keyup', saveSel);
        editor.addEventListener('mouseup', saveSel);
        editor.addEventListener('blur', saveSel);

        const insertHTML = (html) => {
            editor.focus();
            const s = window.getSelection();
            if (savedRange) { s.removeAllRanges(); s.addRange(savedRange); }
            document.execCommand('insertHTML', false, html);
            saveSel();
        };

        // 볼드/기울임 (mousedown 기본동작 막아 선택 유지)
        document.querySelectorAll('.editor-toolbar [data-cmd]').forEach(btn => {
            btn.addEventListener('mousedown', (e) => e.preventDefault());
            btn.addEventListener('click', () => {
                editor.focus();
                if (savedRange) { const s = window.getSelection(); s.removeAllRanges(); s.addRange(savedRange); }
                document.execCommand(btn.dataset.cmd, false, null);
                saveSel();
            });
        });

        const imgInput = document.getElementById('ed-img-input');
        const vidInput = document.getElementById('ed-vid-input');

        const onBtn = (id, fn) => { const b = document.getElementById(id); if (b) b.addEventListener('click', fn); };

        // 이미지: URL 입력 또는 파일 업로드(압축 후 삽입)
        onBtn('ed-img-url', () => {
            const url = prompt('이미지 주소(URL)를 입력하세요.');
            if (url && url.trim()) insertHTML(`<img src="${url.trim()}" style="max-width:100%">`);
        });
        onBtn('ed-img-file', () => imgInput && imgInput.click());
        if (imgInput) imgInput.addEventListener('change', async (e) => {
            const file = e.target.files[0]; if (!file) return;
            // 본문 이미지도 갤러리 사진과 동일하게 캔버스로 압축(원본은 수 MB라 저장 한도 초과의 주원인)
            try {
                const dataUrl = await App.utils.compressImage(file);
                insertHTML(`<img src="${dataUrl}" style="max-width:100%">`);
            } catch (err) {
                console.error('본문 이미지 처리 실패:', err);
                alert('이미지를 불러오지 못했습니다: ' + (file.name || ''));
            }
            imgInput.value = '';
        });

        // 동영상: URL(유튜브 권장) 또는 작은 파일만 업로드 허용
        onBtn('ed-vid-url', () => {
            const url = prompt('동영상 주소(URL)를 입력하세요. (유튜브 주소 권장)');
            if (url && url.trim()) insertHTML(App.utils.videoEmbedHTML(url.trim()));
        });
        onBtn('ed-vid-file', () => vidInput && vidInput.click());
        if (vidInput) vidInput.addEventListener('change', (e) => {
            const file = e.target.files[0]; if (!file) return;
            vidInput.value = '';
            // 동영상 파일은 base64로 저장하면 용량이 매우 커서 브라우저 저장 한도(약 5MB)를 넘기기 쉬움.
            // 3MB를 넘으면 저장이 거의 실패하므로 아예 막고 URL(유튜브 등) 사용을 안내한다.
            if (file.size > 3 * 1024 * 1024) {
                alert('동영상 파일이 너무 큽니다(3MB 초과).\n파일을 직접 올리면 브라우저 저장공간 한도를 넘어 저장이 안 됩니다.\n유튜브 등에 올린 뒤 "동영상 URL"로 주소를 넣어 주세요.');
                return;
            }
            const reader = new FileReader();
            reader.onload = (ev) => insertHTML(`<video src="${ev.target.result}" controls style="max-width:100%"></video>`);
            reader.readAsDataURL(file);
        });
    }

    App.ready(() => {
        setupRichEditor(); // 에디터가 없는 페이지에서는 아무 것도 안 함
    });
})();
