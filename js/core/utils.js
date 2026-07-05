/* ============================================================
   utils.js — 여러 곳에서 함께 쓰는 작은 도구 함수 모음
   (가격 표시, 이미지 압축, 동영상 주소 변환, 페이지 번호 버튼)
   특정 페이지에 얽매이지 않는 순수 도구만 둡니다.
   ============================================================ */

window.App = window.App || {};

App.utils = {

    // 숫자 → '₩12,345' 형태 가격 문자열
    won(n) {
        return '₩' + n.toLocaleString();
    },

    // 사진 파일 → 압축된 base64 문자열.
    // 원본 사진은 수 MB라 localStorage(약 5MB) 한도를 금방 넘김 → 캔버스로 크기를 줄이고
    // JPEG로 압축한다. 긴 변 최대 1000px, 품질 0.7 정도면 화면 표시에 충분하면서
    // 용량은 수십~수백 KB로 크게 줄어든다.
    compressImage(file, maxSize = 1000, quality = 0.7) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (event) => {
                const img = new Image();
                img.onload = () => {
                    let { width, height } = img;
                    if (width > height && width > maxSize) {
                        height = Math.round(height * maxSize / width);
                        width = maxSize;
                    } else if (height > maxSize) {
                        width = Math.round(width * maxSize / height);
                        height = maxSize;
                    }
                    const canvas = document.createElement('canvas');
                    canvas.width = width;
                    canvas.height = height;
                    canvas.getContext('2d').drawImage(img, 0, 0, width, height);
                    resolve(canvas.toDataURL('image/jpeg', quality));
                };
                img.onerror = reject;
                img.src = event.target.result;
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    },

    // 이미 저장된 base64 사진을 다시 압축 (저장공간 정리/저장 실패 재시도용).
    // 외부 URL·파일경로·SVG·동영상 등은 건드리지 않고 그대로 돌려줌.
    compressDataUrl(src, maxSize = 1000, quality = 0.7) {
        return new Promise(resolve => {
            if (!src || src.indexOf('data:image') !== 0) return resolve(src);
            const img = new Image();
            img.onload = () => {
                let w = img.width, h = img.height;
                if (w > h && w > maxSize) { h = Math.round(h * maxSize / w); w = maxSize; }
                else if (h > maxSize) { w = Math.round(w * maxSize / h); h = maxSize; }
                const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
                cv.getContext('2d').drawImage(img, 0, 0, w, h);
                resolve(cv.toDataURL('image/jpeg', quality));
            };
            img.onerror = () => resolve(src); // 못 읽으면 원본 유지
            img.src = src;
        });
    },

    // 유튜브/비메오 주소는 임베드(iframe)로, 그 외 영상 주소/파일은 <video>로 변환
    videoEmbedHTML(src) {
        const yt = src.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
        if (yt) return `<div class="video-embed"><iframe src="https://www.youtube.com/embed/${yt[1]}" frameborder="0" allowfullscreen></iframe></div>`;
        const vm = src.match(/vimeo\.com\/(\d+)/);
        if (vm) return `<div class="video-embed"><iframe src="https://player.vimeo.com/video/${vm[1]}" frameborder="0" allowfullscreen></iframe></div>`;
        return `<video src="${src}" controls style="max-width:100%"></video>`;
    },

    // 페이지 번호 버튼 HTML 생성 (페이지가 1개 이하이면 표시 안 함).
    // fnName은 버튼 클릭 시 호출할 전역 함수 이름 (예: 'goHomePage', 'goAdminPage')
    buildPagination(totalPages, current, fnName) {
        if (totalPages <= 1) return '';
        let html = `<button class="page-btn" ${current === 1 ? 'disabled' : ''} onclick="${fnName}(${current - 1})">&lsaquo;</button>`;
        for (let i = 1; i <= totalPages; i++) {
            html += `<button class="page-btn ${i === current ? 'active' : ''}" onclick="${fnName}(${i})">${i}</button>`;
        }
        html += `<button class="page-btn" ${current === totalPages ? 'disabled' : ''} onclick="${fnName}(${current + 1})">&rsaquo;</button>`;
        return html;
    }
};
