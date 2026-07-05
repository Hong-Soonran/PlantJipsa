# 식물집사 (plantjipsa) — AI 에이전트 작업 안내

이 파일은 AI 에이전트가 작업 전에 읽는 프로젝트 지침입니다.
사용자는 **프로그래밍/웹디자인 비전문가**입니다. 설명은 쉬운 한국어로, 전문용어는 풀어서 말하세요.

---

## 프로젝트 한 줄 요약
순수 HTML/CSS/JS로 만든 식물·꽃 쇼핑몰 데모(브랜드: **식물집사**). 서버·빌드 과정 없음. 데이터는 브라우저 `localStorage`에 저장.

## 기술 스택
- HTML5, CSS3, 바닐라 JavaScript (프레임워크·라이브러리·빌드도구 **없음**)
- 패키지 매니저, `node_modules`, 컴파일 단계 없음 → 파일을 바로 열어 확인
- **ES 모듈(import/export) 사용 금지** — `file://`로 직접 여는 환경이라 동작하지 않음. 일반 `<script>` 순차 로드 방식 유지.

## 파일 지도 (2026-07-05 리팩토링 후)
| 경로 | 역할 |
|------|------|
| `home.html` | 홈 = 시작 페이지 (히어로 + 베스트/신상 쇼케이스 + 소개, body class=`home-page`) |
| `category.html` | 카테고리 상품 목록 (?category=id / ?q=검색어, 12개씩 페이지, body class=`category-page`) |
| `index.html` | **안내판**: home.html로 자동 이동만 함(옛 ?category/?q는 category.html로 전달). 내용 추가 금지 |
| `product.html` | 상품 상세 (body class=`product-page`) |
| `cart.html` | 장바구니 |
| `orders.html` | 주문 내역 (body class=`orders-page`, 로그인 회원 전용) |
| `profile.html` | 회원 정보 수정 (body class=`profile-page`, 로그인 회원 전용) |
| `admin.html` | 관리자 (body class=`admin-page`, 관리자 전용) |
| `terrarium.html` | 가상 테라리움 꾸미기 (body class=`terrarium-page-body no-footer`) |
| `css/main.css` | HTML이 링크하는 유일한 CSS. 아래 파일들을 `@import`로 묶음 |
| `css/base.css` | 색상 변수(:root)·글꼴·리셋·공통 버튼/폼/배지·keyframes |
| `css/layout.css` | 헤더(nav)·푸터·로그인 모달 스타일 |
| `css/components.css` | 상품 카드·격자·필터·페이지네이션·비디오 임베드 |
| `css/pages/*.css` | 페이지별 전용 스타일 (home/product/cart/orders/profile/admin/terrarium) |
| `js/core/seed.js` | 기본 데이터만 (SEED VERSION, 기본 상품 FLOWERS, 기본 카테고리, 테스트 계정) |
| `js/core/store.js` | `App.store` 데이터 로드/마이그레이션/저장 + `App.ready/guard/on/emit` + `App.PRODUCTS_PER_PAGE`(12) |
| `js/core/utils.js` | `App.utils`: won(가격), compressImage, compressDataUrl, videoEmbedHTML, buildPagination |
| `js/core/products.js` | 전역 상품 동작: togglePause/togglePublish/deleteProduct(±FromDetail)/compactStorage + shrinkProductImages |
| `js/ui/layout.js` | **헤더/푸터 HTML을 생성해 주입**. 상단 메뉴(renderNavCategories)·로그인영역(updateAuthUI)·장바구니 배지·검색창(navSearch) |
| `js/ui/auth.js` | **로그인/가입/인증 모달 HTML 주입** + 접근 가드(App.guard) + login/signup/verify/logout + DEV 빠른 로그인 |
| `js/ui/catalog.js` | `App.catalog.productCardHTML` — 상품 카드 1장 (home/category 페이지만 로드) |
| `js/pages/home.js` | 홈 쇼케이스(베스트=주문수량 집계, 신상=id 내림차순) |
| `js/pages/category.js` | 카테고리 목록/검색 결과/필터/페이지네이션(goCategoryPage), App.pages.category.search |
| `js/pages/product.js` | 상세: 갤러리/옵션/수량/구매·찜·문의, 관리자 버튼줄, draft 미리보기 |
| `js/pages/cart.js` | 장바구니 표/금액(5만원↑ 무료배송, 미만 3천원)/placeOrder |
| `js/pages/orders.js` | 주문 내역 카드 |
| `js/pages/profile.js` | 내 정보 수정 폼 |
| `js/pages/admin/*.js` | admin(사이드바 전환)/products(목록·작성뷰·저장 재시도)/editor(리치에디터)/categories(DnD 포함)/users |
| `js/pages/terrarium.js` | 테라리움 시뮬레이션 (App.store와 독립) |
| `assets/` | 이미지 (hero/rose/tulip.png, `assets/plants/`에 식물 일러스트) |
| `docs/` | 사람이 읽는 한글 설명 문서. **docs/15-모듈-구조.md = 코드 지도(기능→파일 표)** |
| `_backups/` | 리팩토링 이전 코드 등 백업. 수정 금지, 참조용 |

## 중요한 구조적 사실
- **공통 헤더/푸터/로그인모달은 HTML에 없음.** `js/ui/layout.js`(헤더·푸터)와 `js/ui/auth.js`(모달)가 DOMContentLoaded 시 생성·주입. 메뉴/푸터/모달 수정은 이 두 파일만 고치면 전 페이지 반영. HTML에 다시 복사해 넣지 말 것.
- **헤더는 `position: fixed` + 데스크톱 한 줄 구성**(로고 | '식물' 드롭다운+테라리움 | 검색 | 장바구니·유저). 메뉴는 **2단 구조**: '식물'에 마우스를 올리면 전체 보기+카테고리들이 드롭다운(.nav-dropdown/.dropdown-menu, hover+focus-within)으로 펼쳐짐. `.nav-categories`에 overflow 숨김 금지(드롭다운 잘림). 홈 투명 상태(`#navbar:not(.scrolled)`)에선 메뉴 글자에 흰 테두리(text-shadow 아웃라인)가 붙고 스크롤로 흰 배경이 깔리면 자동 제거됨. **헤더 스타일 선택자는 `#navbar`로 한정** — 모바일 탭바도 `<nav>`라 태그 선택자를 쓰면 탭바가 깨짐(실제 사고 사례). **본문 시작 여백은 base.css의 `--header-offset` 변수 하나로 관리**(page-container/product-page/terrarium이 공유, 모바일 미디어쿼리에서 재정의).
- **모바일(≤768px, docs/16 구현 완료)**: 상단은 컴팩트 헤더(로고+🔍검색토글+장바구니, 카테고리·유저메뉴 숨김), 하단은 고정 탭바 `.mobile-tabbar`(홈/카테고리/테라리움/주문/내정보, layout.js가 주입·현재 페이지 강조·비로그인 시 주문/내정보는 로그인창). 검색토글은 `#navbar.search-open`으로 펼침. 상품 상세에선 탭바 대신 `.buy-actions`가 하단 고정 구매바(찜|장바구니|구매, 선물·문의 버튼은 숨김)로 변신. 장바구니 표는 `td[data-label]`(cart.js가 부여)로 카드형 변환. 로그인 모달은 하단 시트. 상품 갤러리는 터치 스와이프 지원(product.js). 모바일 body에 탭바 높이만큼 padding-bottom 있음.
- **홈과 카테고리 목록은 별개 페이지**: home.html(쇼케이스)과 category.html(목록·검색). 상단 메뉴 카테고리는 `category.html?category=id`로 링크됨. 검색은 category 페이지에선 제자리(App.pages.category.search), 다른 페이지에선 `category.html?q=`로 이동(layout.js navSearch).
- **스크립트 로드 순서 고정**: seed → store → utils → products(core) → layout → auth → (home/category 페이지는 catalog) → 페이지 전용. 모든 HTML 하단에 동일하게 있음. 순서를 바꾸면 안 됨.
- 모든 모듈은 전역 `App` 네임스페이스 사용. 페이지 초기화는 `App.ready(fn)`(스크립트 순서대로 실행), 접근 제한은 `App.guard(fn)`(false 반환 시 초기화 중단; auth.js에 위치).
- **모듈 간 갱신 신호**: `App.emit/on` — `products-changed`(관리자 목록·상세 재렌더), `product-deleted`(편집중 상품 삭제 정리), `categories-changed`(상단메뉴·폼 select), `cart-changed`(헤더 배지). 직접 다른 페이지 함수를 호출하지 말고 이 신호를 쓸 것.
- HTML 버튼 onclick 문자열에서 부르는 함수들은 `window.*` 전역으로 유지됨: goCategoryPage, goAdminPage, setGalleryIndex, removeFromCart, placeOrder, togglePause, togglePublish, deleteProduct, deleteProductFromDetail, compactStorage, editProduct, renameCategory, deleteCategory, deleteUser, navSearch, clearNavSearch, login/signup/verify/resendCode.
- 관리자 페이지(`admin.html`)는 **좌측 메뉴(`.admin-nav-item`) + 우측 섹션(`.admin-section`) 탭 구조**. `data-section` ↔ `id="section-..."` 매칭(active 토글은 admin/admin.js). 섹션: products(목록뷰↔작성뷰), categories, users.
- 카테고리는 **데이터(localStorage `categories`)** 로 관리. 항목 구조 `{ id, name }` — `id`는 상품 category 필드·URL `?category=`에서 쓰는 내부 식별자(**변경 금지**), name만 표시용. 삭제해도 상품은 보존되고 '기타'로 표시(getCategoryName). 화면 3곳(상단 메뉴, 홈 필터, 등록폼 select)은 자동 생성이므로 하드코딩 금지.
- 카테고리 순서변경은 드래그 앤 드롭(`.cat-drag-handle`, 행 `.cat-item[data-index]`). 이벤트는 목록 컨테이너에 1회 위임(admin/categories.js).
- 상품 선택 필드: `group`(세부 분류 표시용), `options`(`[{name, add}]` 판매 옵션), `paused`(보이지만 구매 불가), `draft`(손님에게 아예 안 보임; **신규 등록은 draft:true로 저장**, 관리자는 상세 미리보기 가능). 모두 없을 수 있음(폴백 처리됨).
- 상품 설명 두 필드: `desc`(목록 카드용 80자 평문 자동요약), `detail`(상세 본문 **HTML**, 리치 에디터로 작성, 상세페이지에서 innerHTML 렌더). 관리자만 작성하는 데모라 XSS 허용(docs/14).
- 작성/수정 뷰에서는 `document.body`에 `editing-product` 클래스가 붙어 좌측 메뉴가 숨겨짐. `editorDirty`로 저장 안 된 이탈 시 확인창(beforeunload 포함). 상세→수정 진입은 `admin.html?edit=<id>`.
- 저장 실패(localStorage 약 5MB 초과) 시 admin/products.js가 사진을 단계적으로 재압축해 자동 재시도. 관련 도구는 utils.compressDataUrl / core/products.shrinkProductImages.
- 페이지네이션 HTML은 utils.buildPagination 공용(카테고리 목록 `goCategoryPage` / 관리자 `goAdminPage`). 로그인 후 이동·가드 리다이렉트 목적지는 `home.html`.
- 데이터 키: `users`, `currentUser`, `flowers`, `categories`, `cart`, `orders`, `wishlist`, `flowersSeedVersion`(기본 카탈로그 버전; 새 기본 상품 추가 시 seed.js의 VERSION을 올리면 기존 사용자에게 1회 병합). 구조는 docs/12 참고. **localStorage 키/구조를 바꾸면 기존 사용자 데이터가 깨지므로 신중히.**
- CSS는 페이지 전용 클래스로 분리되어 전 파일이 함께 로드됨. 새 페이지 CSS는 `css/pages/`에 만들고 `css/main.css`에 @import 한 줄 추가.
- **아이콘은 이모지 금지, 구글 Material Symbols 사용**: `<span class="material-symbols-outlined">아이콘이름</span>` (base.css에서 @import·크기 조정, 채운 하트 등은 `.msi-fill` 추가). 폰트 미로드 시 아이콘 이름 글자가 보이는 것이 정상 폴백. 사용 중: home/category/potted_plant/inventory_2/person(탭바), shopping_cart/expand_more(헤더), redeem/favorite/chat(상세), cleaning_services/add/arrow_back/image/upload/movie(관리자), drag_indicator(카테고리), auto_awesome/photo_camera(테라리움).
- 과거 사고 이력: 예전 단일 style.css가 병합 사고로 일부 유실(주문내역·keyframes·테라리움). 리팩토링 때 복구/재작성 완료. 원본은 `_backups/`에 있음.

## 작업 시 규칙
- **바이브 코딩(Vibe Coding) 및 자동 커밋/푸쉬**: 사용자는 코딩 및 HTML 구성 전문가가 아니므로, AI가 주도적으로 코드를 수정하고 개선하는 '바이브 코딩' 방식으로 진행하세요. 코드 변경 시 사용자에게 별도 허락을 구하지 않고 즉시 해당 버전을 커밋(commit)하고 원격 저장소에 푸쉬(push)하여 협업 프로세스를 자동화하세요. (커밋 메시지는 변경 사항을 요약하여 한국어로 작성)
- 가능하면 **주변 코드 스타일 유지**(파일 상단 설명 주석 블록 + 한국어 주석). 새 라이브러리/빌드도구를 함부로 도입하지 말 것. 도입이 필요하면 먼저 쉬운 말로 이유를 설명하고 동의를 구할 것.
- 변경 후에는 **무엇을, 왜 바꿨는지** 비전문가도 이해하도록 한국어로 요약.
- 큰 변경 전에는 `_backups/날짜-설명/` 폴더로 백업을 먼저 만들고 되돌리는 방법을 안내.
- 문서 동기화: 구조가 바뀌면 docs/02(폴더), docs/15(모듈 지도)와 이 파일의 파일 지도를 함께 갱신.

## 확인(테스트) 방법
- 정적 사이트이므로 브라우저로 `home.html`을 열어 확인(이 PC에는 python/node가 없음). AI 자동 검증은 `.claude/launch.json`의 PowerShell 정적 서버(`flowerworld`, 포트 8000)를 preview로 띄워서 가능 — 단, 사이트가 alert/confirm을 많이 쓰므로 클릭 전에 preview_eval로 무음 처리할 것.
- 테스트 계정: 관리자 `admin@flower.com`/`admin`, 일반 `user@example.com`/`user` (로그인 모달의 '⚡ 관리자 빠른 로그인' 임시 버튼도 있음 — 배포 전 auth.js의 DEV 블록 삭제).
- 데이터 초기화: 콘솔에서 `localStorage.clear(); location.reload();`

## 알려진 한계 (자세히는 docs/14)
서버/DB 없음, 결제 미구현, 관리자 페이지 접근제어는 클라이언트 검사뿐, 비밀번호 평문 저장, 이메일 인증은 시뮬레이션.
