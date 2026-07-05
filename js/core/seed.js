/* ============================================================
   seed.js — 기본(시드) 데이터 모음
   처음 방문한 브라우저에 심어줄 기본 상품/카테고리/계정 데이터만 있습니다.
   동작 코드는 없으므로, 기본 상품을 추가/수정하려면 이 파일만 고치면 됩니다.

   ※ 새 기본 상품을 추가했다면 VERSION 숫자를 1 올리세요.
      (이미 사이트를 써 본 브라우저에도 새 상품이 1회 합쳐집니다)
   ============================================================ */

window.App = window.App || {};

App.seed = {
    VERSION: 3,

    // 기본 회원 (테스트 계정)
    USERS: [
        { id: 1, name: '관리자', email: 'admin@flower.com', password: 'admin', address: '서울시 강남구', isAdmin: true, isVerified: true, joinedAt: '2026-01-01' },
        { id: 2, name: '테스트유저', email: 'user@example.com', password: 'user', address: '부산시 해운대구', isAdmin: false, isVerified: true, joinedAt: '2026-05-10' }
    ],

    // 기본 카테고리. 각 항목: { id: '내부 식별자(상품·URL에서 사용, 변경 금지)', name: '화면에 보이는 이름' }
    CATEGORIES: [
        { id: 'flower', name: '꽃다발' },
        { id: 'succulent', name: '다육이' },
        { id: 'geranium', name: '제라늄' },
        { id: 'rare', name: '희귀관엽' },
        { id: 'indoor', name: '실내공기정화' }
    ],

    // 기본 상품 카탈로그
    FLOWERS: [
        {
            id: 1,
            name: "핑크 로즈 부케",
            category: "flower",
            price: 45000,
            images: ["assets/rose.png"],
            desc: "우아한 핑크 로즈와 유칼립투스가 조화를 이룬 시그니처 부케입니다.",
            detail: "사랑스러운 핑크 톤의 장미를 메인으로, 싱그러운 유칼립투스 잎을 곁들여 완성한 식물집사의 베스트셀러 부케입니다."
        },
        {
            id: 2,
            name: "화이트 튤립 베이스",
            category: "flower",
            price: 38000,
            images: ["assets/tulip.png"],
            desc: "순수한 화이트 튤립의 싱그러움을 느낄 수 있는 유리 병꽂이 세트입니다.",
            detail: "몽글몽글한 화이트 튤립 10송이와 전용 유리 화병이 세트로 구성되어 있습니다."
        },
        {
            id: 3,
            name: "미니 다육이 세트",
            category: "succulent",
            price: 25000,
            images: ["https://images.unsplash.com/photo-1509423350716-97f9360b4e09?auto=format&fit=crop&q=80&w=500"],
            desc: "관리가 쉬운 3종 미니 다육이 세트입니다.",
            detail: "초보자도 쉽게 키울 수 있는 생명력 강한 다육이 3종을 토분에 담아 드립니다."
        },
        {
            id: 4,
            name: "희귀 몬스테라 알보",
            category: "rare",
            price: 150000,
            images: ["https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&q=80&w=500"],
            desc: "아름다운 무늬가 돋보이는 희귀 관엽 식물입니다.",
            detail: "화려한 화이트 무늬가 특징인 몬스테라 보르시지아나 알보 바리에가타입니다."
        },

        // ----- 희귀관엽 · 몬스테라 -----
        { id: 101, name: "알보 몬스테라", category: "rare", group: "몬스테라", price: 250000, images: ["assets/plants/monstera-albo.png"], desc: "새하얀 무늬가 매력적인 최고 인기 희귀종.", detail: "잎마다 다른 화이트 무늬가 들어가는 몬스테라 알보입니다. 무늬가 많을수록 가치가 높으며, 밝은 간접광에서 무늬가 더 선명해집니다." },
        { id: 102, name: "무늬 몬스테라", category: "rare", group: "몬스테라", price: 90000, images: ["assets/plants/monstera-variegata.png"], desc: "연둣빛 무늬가 은은하게 퍼진 무늬 몬스테라.", detail: "초보자도 비교적 키우기 쉬운 무늬 몬스테라입니다. 잎이 커지면서 특유의 갈라짐과 무늬가 함께 발달합니다." },
        { id: 103, name: "옐로 몬스테라", category: "rare", group: "몬스테라", price: 180000, images: ["assets/plants/monstera-yellow.png"], desc: "샛노란 무늬가 포인트인 희귀 옐로 몬스테라.", detail: "선명한 노란 무늬가 들어가는 희귀 품종으로, 강한 직사광은 피하고 밝은 간접광에서 관리하면 색이 오래 유지됩니다." },
        { id: 104, name: "몬스테라 델리시오사", category: "rare", group: "몬스테라", price: 35000, images: ["assets/plants/monstera-green.png"], desc: "튼튼하고 키우기 쉬운 기본 몬스테라.", detail: "공기정화 효과가 좋고 생장이 빠른 기본 몬스테라입니다. 입문용으로 가장 추천드리는 관엽식물입니다." },

        // ----- 희귀관엽 · 고무나무 -----
        { id: 105, name: "루비 고무나무", category: "rare", group: "고무나무", price: 30000, images: ["assets/plants/rubber-ruby.png"], desc: "붉은빛 잎이 화사한 루비 고무나무.", detail: "새잎이 분홍빛으로 올라와 점차 진한 루비색으로 물드는 고무나무입니다. 햇빛이 충분할수록 색이 진해집니다." },
        { id: 106, name: "수채화 고무나무", category: "rare", group: "고무나무", price: 45000, images: ["assets/plants/rubber-watercolor.png"], desc: "물감을 풀어놓은 듯한 무늬의 고무나무.", detail: "크림빛과 분홍빛이 수채화처럼 번지는 무늬가 특징입니다. 잎마다 색 조합이 달라 하나뿐인 개성을 가집니다." },
        { id: 107, name: "무늬 벤자민", category: "rare", group: "고무나무", price: 28000, images: ["https://images.unsplash.com/photo-1598880940375-62157d83024f?auto=format&fit=crop&q=80&w=500"], desc: "잎 가장자리 크림 무늬가 산뜻한 벤자민.", detail: "가는 잎에 크림색 테두리가 들어가 시원한 느낌을 주는 무늬 벤자민입니다. 통풍이 잘 되는 밝은 곳을 좋아합니다." },

        // ----- 희귀관엽 · 베고니아 -----
        { id: 108, name: "블루글라스 베고니아", category: "rare", group: "베고니아", price: 22000, images: ["https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?auto=format&fit=crop&q=80&w=500"], desc: "푸른 유리알처럼 빛나는 잎의 베고니아.", detail: "빛의 각도에 따라 잎이 푸른빛으로 반짝이는 관엽 베고니아입니다. 높은 습도를 좋아합니다." },
        { id: 109, name: "소요카제 베고니아", category: "rare", group: "베고니아", price: 25000, images: ["https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&q=80&w=500"], desc: "부드러운 잎 라인이 우아한 베고니아.", detail: "잔잔한 바람이라는 이름처럼 잎선이 부드러운 품종입니다. 직사광을 피한 밝은 곳에서 잘 자랍니다." },
        { id: 110, name: "핑크밍스 베고니아", category: "rare", group: "베고니아", price: 23000, images: ["https://images.unsplash.com/photo-1512428813824-7b9e29f2f135?auto=format&fit=crop&q=80&w=500"], desc: "분홍빛 반점이 사랑스러운 베고니아.", detail: "짙은 잎 위에 분홍 반점이 박힌 듯한 무늬가 매력적인 품종입니다. 과습에 주의해 주세요." },
        { id: 111, name: "맛소니아 베고니아", category: "rare", group: "베고니아", price: 26000, images: ["https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&q=80&w=500"], desc: "잎 중앙 십자 무늬가 독특한 베고니아.", detail: "철십자(Iron Cross) 무늬로 잘 알려진 개성 강한 베고니아입니다. 두툼한 잎이 특징입니다." },
        { id: 112, name: "렉스 베고니아", category: "rare", group: "베고니아", price: 20000, images: ["https://images.unsplash.com/photo-1557090495-fc9312e77b28?auto=format&fit=crop&q=80&w=500"], desc: "화려한 색감과 무늬의 대표 관엽 베고니아.", detail: "잎 색과 무늬 변화가 풍부한 렉스 베고니아입니다. 인테리어 포인트 식물로 인기가 많습니다." },
        { id: 113, name: "보슬이 베고니아", category: "rare", group: "베고니아", price: 24000, images: ["https://images.unsplash.com/photo-1463936575829-25148e1db1b8?auto=format&fit=crop&q=80&w=500"], desc: "잔털이 보송한 질감의 베고니아.", detail: "잎 표면에 부드러운 잔털이 있어 보송한 질감을 주는 품종입니다. 잎에 물이 직접 닿지 않게 관리합니다." },
        { id: 114, name: "핑크 서프라이즈 베고니아", category: "rare", group: "베고니아", price: 27000, images: ["https://images.unsplash.com/photo-1497250681960-ef046c08a56e?auto=format&fit=crop&q=80&w=500"], desc: "분홍 물결무늬가 깜짝 매력인 베고니아.", detail: "잎 전체에 분홍빛이 번지듯 퍼지는 화사한 품종입니다. 밝은 간접광에서 색이 더 선명해집니다." },

        // ----- 다육 -----
        { id: 115, name: "습지야", category: "succulent", group: "다육", price: 15000, images: ["https://images.unsplash.com/photo-1520302630591-fd1c66ed11ef?auto=format&fit=crop&q=80&w=500"], desc: "도톰한 잎이 귀여운 기본 다육.", detail: "관리가 쉬워 입문용으로 좋은 다육식물입니다. 햇빛을 충분히 받으면 잎 끝이 발그레 물듭니다." },
        { id: 116, name: "방울복랑금", category: "succulent", group: "다육", price: 35000, images: ["https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&q=80&w=500"], desc: "방울방울 무늬(금)가 들어간 인기 다육.", detail: "노란빛 무늬(금)가 들어간 방울복랑입니다. 무늬 다육은 일반종보다 생장이 느리지만 그만큼 귀합니다." },
        { id: 117, name: "소인제금", category: "succulent", group: "다육", price: 18000, images: ["https://images.unsplash.com/photo-1509423350716-97f9360b4e09?auto=format&fit=crop&q=80&w=500"], desc: "연노랑 무늬가 화사한 소인제금.", detail: "밝은 무늬가 매력적인 소인제 무늬종입니다. 통풍과 햇빛이 좋아야 색과 형태가 예쁘게 유지됩니다." },
        { id: 118, name: "덴섬", category: "succulent", group: "다육", price: 16000, images: ["https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&q=80&w=500"], desc: "푸른빛이 도는 청량한 다육.", detail: "은은한 청록빛 잎이 시원한 인상을 주는 다육입니다. 물을 적게, 햇빛을 많이 주는 것이 핵심입니다." },
        { id: 119, name: "에보니금", category: "succulent", group: "다육", price: 40000, images: ["https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&q=80&w=500"], desc: "검붉은 잎 끝이 시크한 에보니 무늬종.", detail: "잎 끝이 진한 흑적색으로 물드는 에보니에 무늬(금)가 더해진 고급 품종입니다. 강광에서 색이 깊어집니다." },
        { id: 120, name: "알스토니 적화", category: "succulent", group: "다육", price: 17000, images: ["https://images.unsplash.com/photo-1509423350716-97f9360b4e09?auto=format&fit=crop&q=80&w=500"], desc: "붉은 꽃이 피는 알스토니(적화).", detail: "가을·겨울 사이 붉은 꽃을 피우는 알스토니 적화입니다. 휴면기 물 관리에 주의해 주세요." },
        { id: 121, name: "알스토니 백화", category: "succulent", group: "다육", price: 17000, images: ["https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&q=80&w=500"], desc: "흰 꽃이 피는 알스토니(백화).", detail: "맑은 흰 꽃을 피우는 알스토니 백화입니다. 적화와 나란히 두면 색 대비가 아름답습니다." }
    ]
};
