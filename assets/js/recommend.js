/* 용도별 추천 조합: 모든 품목에 '추천 · 절약 · 업그레이드' 세 가지를 같은 틀로 보여 줍니다.
   - 사양 값은 견적 화면의 선택지와 똑같은 글자만 씁니다(고르면 그대로 채워짐).
   - 금액은 쓰지 않습니다. '비용이 줄어드는 쪽 / 올라가는 쪽'으로만 말하고, 실제 금액은 사양 확인 후 개별 견적으로 안내합니다.
   - 문구는 모비멘토 기준 초안입니다. 바꾸려면 이 파일의 글만 고치면 됩니다. */
(() => {
  "use strict";

  const NAMES = { save: "절약형", rec: "추천", up: "업그레이드" };
  const T = (lead, spec, diff, values, extra = {}) => ({ lead, spec, diff, values, ...extra });

  /* ───────── 문집·교재 (견적 화면 값 그대로) ───────── */
  const BOOK_CLEAR = { coverPaper: "", coverSides: "", coverColor: "", coating: "", innerPaper: "", innerSides: "", color: "", endpapers: "", foil: "", epoxy: "", ringColor: "", threadColor: "", wingWidth: "", bindingEdge: "" };
  const book = (v) => ({ ...BOOK_CLEAR, coverSides: "단면", coverColor: "4도 (컬러)", innerSides: "양면", ...v });
  const books = { uses: [
    { id: "essay", label: "글 중심 문집", hint: "시·산문·수필",
      tiers: {
        save: T("비용을 낮추고 싶을 때", ["A5 · 무선제본", "표지 스노우 200g · 코팅 없음", "내지 백색모조 80g · 흑백"],
          "추천안보다 표지가 얇고 코팅이 없어요. 자주 꺼내 보면 표지가 쉽게 닳을 수 있고, 내지가 얇아 비침이 조금 더 보일 수 있어요. 비용 부담은 줄어드는 쪽이에요.",
          book({ kind: "문집", size: "A5", binding: "무선제본", coverPaper: "스노우 200g", coating: "없음", innerPaper: "백색모조 80g", color: "1도 (흑백)" })),
        rec: T("글이 편하게 읽히고 오래 보관되는 기본 구성", ["A5 · 무선제본", "표지 스노우 250g · 무광 코팅", "내지 미색모조 100g · 흑백"],
          "손에 들고 읽기 편한 A5에, 눈이 편한 미색 내지를 씁니다. 표지는 무광 코팅으로 보호해 오래 간직하기 좋아요.",
          book({ kind: "문집", size: "A5", binding: "무선제본", coverPaper: "스노우 250g", coating: "무광", innerPaper: "미색모조 100g", color: "1도 (흑백)" })),
        up: T("기념으로 간직하거나 선물할 때", ["A5 · 무선제본", "표지 아르떼 230g · 무광 코팅", "내지 미색모조 100g · 흑백", "면지 앞뒤 1장씩"],
          "추천안에 질감이 느껴지는 표지 용지와 면지를 더했어요. 받는 분이 책을 펼칠 때의 첫인상이 달라져요. 비용은 올라가는 쪽이에요.",
          book({ kind: "문집", size: "A5", binding: "무선제본", coverPaper: "아르떼 230g", coating: "무광", innerPaper: "미색모조 100g", color: "1도 (흑백)", endpapers: "앞뒤 1장씩" })) } },
    { id: "photo", label: "사진 중심 책", hint: "활동 사진·그림·기록",
      tiers: {
        save: T("사진을 담되 비용은 낮추고 싶을 때", ["B5 · 무선제본", "표지 스노우 250g · 코팅 없음", "내지 스노우 120g · 컬러"],
          "추천안보다 내지가 얇고 표지 코팅이 없어요. 양면에 사진이 가득하면 뒷면이 비쳐 보일 수 있고, 표지에 지문·긁힘이 더 잘 남아요. 비용은 줄어드는 쪽이에요.",
          book({ kind: "문집", size: "B5", binding: "무선제본", coverPaper: "스노우 250g", coating: "없음", innerPaper: "스노우 120g", color: "4도 (컬러)" })),
        rec: T("사진이 선명하고 표지가 오래가는 기본 구성", ["B5 · 무선제본", "표지 스노우 250g · 유광 코팅", "내지 스노우 150g · 컬러"],
          "사진 옆에 글을 놓을 수 있는 B5입니다. 유광 코팅은 표지 사진의 색을 또렷하게 보여 주고 표면을 보호해요.",
          book({ kind: "문집", size: "B5", binding: "무선제본", coverPaper: "스노우 250g", coating: "유광", innerPaper: "스노우 150g", color: "4도 (컬러)" })),
        up: T("사진집처럼 오래 두고 보여 줄 때", ["B5 · 무선제본", "표지 스노우 300g · 무광 코팅", "내지 아트지 150g · 컬러", "면지 앞뒤 1장씩"],
          "추천안보다 표지가 두껍고 차분한 무광이에요. 내지는 아트지로 사진의 선명함을 더하고, 면지로 마무리를 갖췄어요. 비용은 올라가는 쪽이에요.",
          book({ kind: "문집", size: "B5", binding: "무선제본", coverPaper: "스노우 300g", coating: "무광", innerPaper: "아트지 150g", color: "4도 (컬러)", endpapers: "앞뒤 1장씩" })) } },
    { id: "workbook", label: "필기하는 교재", hint: "수업·워크북·활동지",
      tiers: {
        save: T("수업용으로 가볍게 만들 때", ["A4 · 원링(검정)", "표지 스노우 200g · 코팅 없음", "내지 백색모조 80g · 흑백"],
          "추천안보다 표지가 얇고 코팅이 없고 내지도 얇아요. 한 학기 정도 쓰는 용도에 맞고, 여러 번 접어 쓰면 표지가 먼저 상할 수 있어요. 비용은 줄어드는 쪽이에요.",
          book({ kind: "교재", size: "A4", binding: "원링", ringColor: "검정", coverPaper: "스노우 200g", coating: "없음", innerPaper: "백색모조 80g", color: "1도 (흑백)" })),
        rec: T("펼쳐 놓고 쓰기 편하고 한 해 쓰기에 든든한 구성", ["A4 · 원링(검정)", "표지 스노우 250g · 무광 코팅", "내지 백색모조 100g · 흑백"],
          "뒤로 넘겨 펼쳐 놓고 쓰기 좋은 원링입니다. 표지는 무광 코팅으로 보호하고, 내지는 필기하기 좋은 두께로 잡았어요.",
          book({ kind: "교재", size: "A4", binding: "원링", ringColor: "검정", coverPaper: "스노우 250g", coating: "무광", innerPaper: "백색모조 100g", color: "1도 (흑백)" })),
        up: T("오래 쓰거나 많이 펼쳐 보는 교재일 때", ["A4 · 트윈링(검정)", "표지 스노우 300g · 무광 코팅", "내지 백색모조 120g · 흑백"],
          "추천안보다 표지와 내지가 두껍고, 활짝 펼쳐 놓고 보기 좋은 트윈링이에요. 필기가 많거나 악보·도면처럼 펼쳐 두는 교재에 맞아요. 비용은 올라가는 쪽이에요.",
          book({ kind: "교재", size: "A4", binding: "트윈링", ringColor: "검정", coverPaper: "스노우 300g", coating: "무광", innerPaper: "백색모조 120g", color: "1도 (흑백)" })) } },
    { id: "report", label: "보고서·자료집", hint: "기관 제출·사업 결과 정리",
      tiers: {
        save: T("내부 공유용으로 간단히", ["A4 · 무선제본", "표지 스노우 200g · 코팅 없음", "내지 백색모조 80g · 흑백"],
          "추천안보다 표지·내지가 얇고 코팅이 없어요. 내부에서 돌려 보는 용도에는 충분하지만, 제출·보관용으로는 표지가 쉽게 상할 수 있어요. 비용은 줄어드는 쪽이에요.",
          book({ kind: "결과보고서", size: "A4", binding: "무선제본", coverPaper: "스노우 200g", coating: "없음", innerPaper: "백색모조 80g", color: "1도 (흑백)" })),
        rec: T("제출하고 보관해도 단정한 기본 구성", ["A4 · 무선제본", "표지 스노우 250g · 무광 코팅", "내지 백색모조 100g · 흑백"],
          "책등이 있어 서가에 꽂아 보관하기 좋고, 무광 코팅 표지가 차분해 보여요. 도표·사진이 많다면 내지를 컬러로 바꿔 보세요.",
          book({ kind: "결과보고서", size: "A4", binding: "무선제본", coverPaper: "스노우 250g", coating: "무광", innerPaper: "백색모조 100g", color: "1도 (흑백)" })),
        up: T("대외 제출·중요한 자리에서 쓸 때", ["A4 · 무선제본", "표지 랑데뷰 240g · 무광 코팅", "내지 백색모조 120g · 컬러", "면지 앞뒤 1장씩"],
          "추천안에 질감 있는 표지 용지, 두꺼운 내지, 컬러 인쇄, 면지를 더했어요. 심사·대외 배포처럼 격이 필요한 자리에 어울려요. 수량이 500부 이상이면 양장(하드커버)도 고려해 보세요. 비용은 올라가는 쪽이에요.",
          book({ kind: "결과보고서", size: "A4", binding: "무선제본", coverPaper: "랑데뷰 240g", coating: "무광", innerPaper: "백색모조 120g", color: "4도 (컬러)", endpapers: "앞뒤 1장씩" })) } },
    { id: "memorial", label: "기념집·졸업앨범", hint: "소장·선물용",
      tiers: {
        save: T("기념은 남기되 비용은 낮추고 싶을 때", ["B5 · 무선제본", "표지 스노우 250g · 무광 코팅", "내지 스노우 120g · 컬러"],
          "추천안보다 표지가 얇고 내지도 가벼워요. 한 번 나눠 주는 기념집으로는 충분하고, 오래 소장하는 용도에는 조금 가벼운 느낌이에요. 비용은 줄어드는 쪽이에요.",
          book({ kind: "문집", size: "B5", binding: "무선제본", coverPaper: "스노우 250g", coating: "무광", innerPaper: "스노우 120g", color: "4도 (컬러)" })),
        rec: T("소장하기 좋은 두께감의 기본 구성", ["B5 · 무선제본", "표지 스노우 300g · 무광 코팅", "내지 스노우 150g · 컬러", "면지 앞뒤 1장씩"],
          "표지를 두껍게 잡고 면지를 넣어 책다운 마무리를 갖췄어요. 사진과 글을 함께 담는 기념집의 기본으로 권해요.",
          book({ kind: "문집", size: "B5", binding: "무선제본", coverPaper: "스노우 300g", coating: "무광", innerPaper: "스노우 150g", color: "4도 (컬러)", endpapers: "앞뒤 1장씩" })),
        up: T("오래 간직할 선물·소장본으로", ["B5 · 무선제본", "표지 아트지 300g · 무광 코팅 · 금박 포인트", "내지 아트지 150g · 컬러", "면지 앞뒤 2장씩"],
          "추천안에 표지 금박 포인트(제목 등, 위치는 상담)와 면지를 더했어요. 수량이 500부 이상이면 양장(하드커버)도 고려해 보세요. 비용은 올라가는 쪽이에요.",
          book({ kind: "문집", size: "B5", binding: "무선제본", coverPaper: "아트지 300g", coating: "무광", foil: "금박", innerPaper: "아트지 150g", color: "4도 (컬러)", endpapers: "앞뒤 2장씩" })) } },
    { id: "booklet", label: "소책자·프로그램북", hint: "행사 순서·안내 (쪽수 적음)",
      tiers: {
        save: T("한 번 쓰고 나눠 주는 안내용", ["A5 · 중철", "표지 스노우 200g · 코팅 없음", "내지 백색모조 80g · 흑백"],
          "추천안보다 가볍고 단순해요. 행사 당일 나눠 주는 용도에는 충분하고, 오래 두고 보기에는 표지가 얇아요. 비용은 줄어드는 쪽이에요.",
          book({ kind: "자료집", size: "A5", binding: "중철", coverPaper: "스노우 200g", coating: "없음", innerPaper: "백색모조 80g", color: "1도 (흑백)" })),
        rec: T("깔끔하게 읽히는 기본 구성", ["A5 · 중철", "표지 스노우 250g · 무광 코팅", "내지 백색모조 100g · 흑백"],
          "쪽수가 적은 안내집에 맞는 중철 제본입니다. 표지를 코팅해 들고 다녀도 덜 상해요.",
          book({ kind: "자료집", size: "A5", binding: "중철", coverPaper: "스노우 250g", coating: "무광", innerPaper: "백색모조 100g", color: "1도 (흑백)" })),
        up: T("공식 행사에서 격을 갖추고 싶을 때", ["A5 · 중철", "표지 스노우 250g · 유광 코팅", "내지 스노우 120g · 컬러"],
          "내지를 컬러로 바꿔 행사 사진·로고·약도를 살릴 수 있어요. 비용은 올라가는 쪽이에요.",
          book({ kind: "자료집", size: "A5", binding: "중철", coverPaper: "스노우 250g", coating: "유광", innerPaper: "스노우 120g", color: "4도 (컬러)" })) } }
  ] };

  /* ───────── 일반 인쇄물 (견적 화면의 품목별 선택지) ───────── */
  const sheet = (size, paper, weight, color, extra = {}) => ({ size, paper, weight, color, ...extra });
  const print = {
    flyer: { uses: [
      { id: "handout", label: "길거리·우편함 배부", hint: "많이 찍어 나눠 주는 전단",
        tiers: {
          save: T("많이 찍어서 비용을 낮추고 싶을 때", ["A5", "모조지 백색 100g", "컬러 · 단면"],
            "추천안보다 얇은 종이에 단면이에요. 한 번 보고 버려지는 배부용에는 충분하지만, 뒷면에 약도·일정을 담을 수는 없어요. 비용은 줄어드는 쪽이에요.",
            sheet("A5", "woodfree-white", "100", "컬러", { sides: "단면" })),
          rec: T("한눈에 들어오고 뒷면까지 쓰는 기본 구성", ["A5", "스노우 화이트 120g", "컬러 · 양면"],
            "표면이 매끈한 스노우지에 양면 컬러로, 앞면은 눈길을 끌고 뒷면에는 일정·약도·연락처를 담을 수 있어요.",
            sheet("A5", "snow-white", "120", "컬러", { sides: "양면" })),
          up: T("받는 사람이 간직하게 만들고 싶을 때", ["A4", "스노우 화이트 150g", "컬러 · 양면 · 무광 코팅"],
            "추천안보다 크고 두꺼우며 무광 코팅으로 고급스러운 손맛을 더했어요. 쉽게 구겨지지 않아 간직하기 좋아요. 비용은 올라가는 쪽이에요.",
            sheet("A4", "snow-white", "150", "컬러", { sides: "양면", coating: "무광 코팅" })) } },
      { id: "notice", label: "행사·모집 안내", hint: "게시·비치용 한 장",
        tiers: {
          save: T("게시판·벽에 붙이는 한시적 안내", ["A4", "스노우 화이트 100g", "컬러 · 단면"],
            "추천안보다 얇고 단면이에요. 기간 한정 게시에는 충분해요. 비용은 줄어드는 쪽이에요.",
            sheet("A4", "snow-white", "100", "컬러", { sides: "단면" })),
          rec: T("내용을 충분히 담는 기본 구성", ["A4", "스노우 화이트 150g", "컬러 · 양면"],
            "앞면에는 행사 핵심을, 뒷면에는 세부 일정·신청 방법을 담을 수 있어요. 150g이라 비치해 두어도 늘어지지 않아요.",
            sheet("A4", "snow-white", "150", "컬러", { sides: "양면" })),
          up: T("공식 행사·대외 홍보에 쓸 때", ["A4", "스노우 화이트 200g", "컬러 · 양면 · 무광 코팅"],
            "더 두껍고 코팅이 되어 있어 단정한 인상을 줘요. 비용은 올라가는 쪽이에요.",
            sheet("A4", "snow-white", "200", "컬러", { sides: "양면", coating: "무광 코팅" })) } }
    ] },
    "folded-leaflet": { uses: [
      { id: "intro", label: "기관·사업 소개", hint: "두고 가는 소개 자료",
        tiers: {
          save: T("가볍게 소개 자료를 만들 때", ["A4 · 3단 접지", "스노우 화이트 100g", "컬러 · 양면"],
            "추천안보다 종이가 얇아요. 한 번 나눠 주는 용도에는 충분하지만, 오래 보관하면 가벼운 느낌이에요. 비용은 줄어드는 쪽이에요.",
            sheet("A4", "snow-white", "100", "컬러", { fold: "3단 접지", sides: "양면" })),
          rec: T("접어도 단정한 기본 구성", ["A4 · 3단 접지", "스노우 화이트 150g", "컬러 · 양면"],
            "3단 접지에 양면 컬러라 표지·소개·연락처를 순서대로 담기 좋아요. 150g은 접었을 때 처지지 않는 두께예요.",
            sheet("A4", "snow-white", "150", "컬러", { fold: "3단 접지", sides: "양면" })),
          up: T("방문객·후원자에게 건네는 중요한 자료", ["A4 · 3단 접지", "스노우 화이트 200g", "컬러 · 양면 · 무광 코팅"],
            "더 두껍고 무광 코팅으로 차분하고 고급스러운 손맛을 줘요. 비용은 올라가는 쪽이에요.",
            sheet("A4", "snow-white", "200", "컬러", { fold: "3단 접지", sides: "양면", coating: "무광 코팅" })) } },
      { id: "program", label: "행사 프로그램 안내", hint: "행사장에서 나눠 주는 순서 안내",
        tiers: {
          save: T("당일 한 번 쓰는 안내", ["A4 · 반 접지", "스노우 화이트 100g", "컬러 · 양면"],
            "추천안보다 얇고 단순한 접지예요. 행사 당일용으로 충분해요. 비용은 줄어드는 쪽이에요.",
            sheet("A4", "snow-white", "100", "컬러", { fold: "반 접지", sides: "양면" })),
          rec: T("순서를 또렷하게 보여 주는 기본 구성", ["A4 · 3단 접지", "스노우 화이트 120g", "컬러 · 양면"],
            "3단으로 접어 프로그램·약도·후원 안내를 나눠 담기 좋아요.",
            sheet("A4", "snow-white", "120", "컬러", { fold: "3단 접지", sides: "양면" })),
          up: T("공식 행사·기념식에서 쓸 때", ["A4 · 3단 접지", "스노우 화이트 150g", "컬러 · 양면 · 무광 코팅"],
            "더 두껍고 코팅이 되어 있어 행사의 격을 높여 줘요. 비용은 올라가는 쪽이에요.",
            sheet("A4", "snow-white", "150", "컬러", { fold: "3단 접지", sides: "양면", coating: "무광 코팅" })) } }
    ] },
    "business-card": { uses: [
      { id: "work", label: "업무용 명함", hint: "일상 업무에서 건네는 명함",
        tiers: {
          save: T("부담 없이 넉넉하게 만들 때", ["90 × 50mm", "랑데뷰 화이트 210g", "단면 · 코팅 없음"],
            "추천안보다 얇은 종이에 단면이에요. 뒷면에 영문·약도를 담을 수 없고, 비용은 줄어드는 쪽이에요.",
            { size: "90mm × 50mm", paper: "랑데뷰 화이트 210g", sides: "단면 (앞면만 인쇄)", coating: "코팅 없음", foil: "선택 안 함", corner: "귀도리 없음" }),
          rec: T("첫인상과 실용을 함께 챙기는 기본 구성", ["90 × 50mm", "아르떼 화이트 230g", "양면 · 흠집방지 무광 코팅"],
            "앞면은 국문, 뒷면은 영문이나 약도로 쓰기 좋아요. 자주 꺼내 쓰는 명함이라 흠집방지 코팅을 권해요.",
            { size: "90mm × 50mm", paper: "아르떼 화이트 230g", sides: "양면 (앞·뒷면 인쇄)", coating: "흠집방지 무광 코팅", foil: "선택 안 함", corner: "귀도리 없음" }),
          up: T("대표·임원·대외 접점이 많을 때", ["90 × 50mm", "앙상블 E클래스 고백색 230g", "양면 · 흠집방지 무광 코팅 · 금박 · 귀도리"],
            "추천안에 박 포인트와 둥근 모서리를 더했어요. 처음 만나는 자리에서 기억에 남도록 마감을 갖췄어요. 비용은 올라가는 쪽이에요.",
            { size: "90mm × 50mm", paper: "앙상블 E클래스 고백색 230g", sides: "양면 (앞·뒷면 인쇄)", coating: "흠집방지 무광 코팅", foil: "금박", corner: "귀도리 (모서리 둥글게)" }) } }
    ] },
    survey: { uses: [
      { id: "collect", label: "현장 배부·회수 설문", hint: "손으로 쓰고 모으는 설문",
        tiers: {
          save: T("많이 배부하는 간단한 설문", ["A4", "뉴플러스 백색 80g", "흑백 · 양면"],
            "추천안보다 종이가 얇아요. 볼펜 자국이 뒷면에 비칠 수 있어요. 비용은 줄어드는 쪽이에요.",
            sheet("A4", "newplus-white", "80", "흑백", { sides: "양면" })),
          rec: T("쓰기 편하고 비침이 적은 기본 구성", ["A4", "뉴플러스 백색 100g", "흑백 · 양면"],
            "뒷면에도 질문을 담을 수 있고, 적을 때 종이가 비치는 느낌이 줄어요.",
            sheet("A4", "newplus-white", "100", "흑백", { sides: "양면" })),
          up: T("공식 조사·보관할 설문일 때", ["A4", "몽블랑 130g", "컬러 · 양면"],
            "더 두꺼운 종이에 로고·구분 색을 쓸 수 있어요. 비용은 올라가는 쪽이에요.",
            sheet("A4", "montblanc", "130", "컬러", { sides: "양면" })) } }
    ] },
    forms: { uses: [
      { id: "office", label: "업무 서식·신청서", hint: "계속 쓰는 양식",
        tiers: {
          save: T("내부에서 쓰는 단순 서식", ["A4", "뉴플러스 백색 80g", "흑백 · 단면"],
            "추천안보다 얇은 종이예요. 한 면만 쓰는 내부 서식에 충분해요. 비용은 줄어드는 쪽이에요.",
            sheet("A4", "newplus-white", "80", "흑백", { sides: "단면" })),
          rec: T("계속 쓰기 좋은 기본 구성", ["A4", "뉴플러스 백색 100g", "흑백 · 단면"],
            "비침이 적고 필기감이 안정적이라 신청서·기록지에 알맞아요.",
            sheet("A4", "newplus-white", "100", "흑백", { sides: "단면" })),
          up: T("외부에 내는 공식 서식", ["A4", "몽블랑 130g", "컬러 · 단면"],
            "더 두꺼운 종이에 로고·구분 색을 넣어 공식 서식다운 인상을 줘요. 비용은 올라가는 쪽이에요.",
            sheet("A4", "montblanc", "130", "컬러", { sides: "단면" })) } }
    ] },
    "six-ring": { uses: [
      { id: "gift", label: "기념품·사내 배포", hint: "로고를 넣어 나눠 주는 다이어리",
        tiers: {
          save: T("실용 위주로 많이 나눌 때", ["노트", "준비된 내지(템플릿)", "흑백 · 로고 없음"],
            "추천안보다 단순한 노트 구성이에요. 로고 박이 없어 비용은 줄어드는 쪽이에요. 표지는 아래에서 직접 골라 주세요.",
            { diaryType: "노트", inner: "준비된 내지 고르기 (템플릿 100종)", innerColor: "흑백", logo: "없음" }),
          rec: T("실용과 인상을 함께 챙기는 기본 구성", ["다이어리", "준비된 내지(템플릿)", "컬러 · 은박 로고"],
            "일정 관리까지 되는 다이어리에 은박 로고로 은은하게 브랜드를 남겨요. 표지는 아래에서 직접 골라 주세요.",
            { diaryType: "다이어리", inner: "준비된 내지 고르기 (템플릿 100종)", innerColor: "컬러", logo: "은박" }),
          up: T("임직원·귀빈 선물로 쓸 때", ["다이어리", "우리 회사 PDF 올리기", "컬러 · 금박 로고"],
            "우리 회사 내용으로 직접 만든 내지에 금박 로고를 더해요. 선물의 격이 달라져요. 비용은 올라가는 쪽이에요. 표지는 아래에서 직접 골라 주세요.",
            { diaryType: "다이어리", inner: "우리 회사 PDF 올리기", innerColor: "컬러", logo: "금박" }) } }
    ] },
    "binding-only": { uses: [
      { id: "bind", label: "이미 출력한 자료 묶기", hint: "제본만 맡기기",
        tiers: {
          save: T("가볍게 묶어 쓰는 자료", ["원링", "표지 아트지 200g · 코팅 없음"],
            "추천안보다 표지가 얇고 코팅이 없어요. 임시 자료·연습장에 알맞아요. 비용은 줄어드는 쪽이에요.",
            { binding: "원링 (1Ring · 4:1)", coverPaper: "아트지 200g", coating: "없음" }),
          rec: T("튼튼하고 펼쳐 쓰기 편한 기본 구성", ["트윈링", "표지 스노우지 250g · 무광 코팅"],
            "활짝 펼쳐지는 트윈링에 두꺼운 표지를 써서 자주 넘겨도 견뎌요.",
            { binding: "트윈링 (2Ring · 3:1)", coverPaper: "스노우지 250g", coating: "무광 코팅" }),
          up: T("보관·제출용으로 격을 높일 때", ["미싱(실제본)", "표지 랑데뷰 240g · 무광 코팅"],
            "실로 엮어 오래 보관하기 좋은 제본이에요. 쪽수 조건(24~200쪽, 4의 배수)을 확인해 주세요. 비용은 올라가는 쪽이에요.",
            { binding: "미싱 (실제본)", coverPaper: "랑데뷰 240g", coating: "무광 코팅" }) } }
    ] }
  };
  /* 설문지 3종과 서식 3종은 같은 추천을 씁니다 */
  ["corner-staple", "saddle-survey", "loose-survey"].forEach((id) => { print[id] = print.survey; });
  ["single-sheet", "pad-100", "pad-50"].forEach((id) => { print[id] = print.forms; });

  /* ───────── 행사 인쇄물: 품목 구성이 추천 단위 ───────── */
  const E = (kind, size, quantity) => ({ kind, size, quantity });
  const placard = (q = "1") => E("플래카드·현수막", "3000 × 600 mm", q);
  const banner = (q = "1") => E("세로 배너", "600 × 1800 mm", q);
  const poster = (q = "5") => E("포스터", "A3", q);
  const program = (q = "50") => E("식순지", "A5", q);
  const events = { uses: [
    { id: "school", label: "입학·졸업·축제", hint: "학교·기관 행사",
      tiers: {
        save: T("꼭 필요한 것만 준비할 때", ["가로 현수막 1", "식순지 A5"],
          "배너와 포스터 없이 현수막과 식순지만 준비해요. 행사 장소가 한눈에 알려지지만, 입구 안내와 사전 홍보는 빠져요. 비용은 줄어드는 쪽이에요.",
          { items: [placard(), program()] }),
        rec: T("행사장 안팎을 갖추는 기본 구성", ["가로 현수막 1", "세로 배너 1", "식순지 A5"],
          "무대 뒤 현수막, 입구 세로 배너, 손에 쥐는 식순지로 사람이 오는 길부터 순서 안내까지 이어져요.",
          { items: [placard(), banner(), program()] }),
        up: T("사전 홍보까지 함께할 때", ["가로 현수막 1", "세로 배너 2", "포스터 A3", "식순지 A5"],
          "추천안에 사전 홍보 포스터와 배너를 더했어요. 같은 디자인으로 맞추면 행사 전체가 통일돼 보여요. 비용은 올라가는 쪽이에요.",
          { items: [placard(), banner("2"), poster(), program()], note: "현수막·배너·포스터·식순지를 같은 디자인으로 맞추고 싶어요." }) } },
    { id: "seminar", label: "세미나·강연·음악회", hint: "외부 참석자가 오는 행사",
      tiers: {
        save: T("작은 규모로 간단히", ["세로 배너 1", "식순지 A5"],
          "현수막과 포스터 없이 배너와 식순지만 준비해요. 소규모 모임에 맞고, 먼 곳에서의 눈에 띄는 홍보는 어려워요. 비용은 줄어드는 쪽이에요.",
          { items: [banner(), program()] }),
        rec: T("안내와 홍보를 함께 챙기는 기본 구성", ["세로 배너 1", "포스터 A3", "식순지 A5"],
          "사전 홍보는 포스터로, 당일 안내는 배너와 식순지로 나눠 맡아요.",
          { items: [banner(), poster(), program()] }),
        up: T("대외 행사·초청 인사가 오실 때", ["가로 현수막 1", "세로 배너 2", "포스터 A3", "식순지 A5"],
          "무대 배경이 될 현수막까지 갖춰 행사의 격을 높여요. 문구·로고를 같은 디자인으로 맞추면 좋아요. 비용은 올라가는 쪽이에요.",
          { items: [placard(), banner("2"), poster(), program()], note: "현수막·배너·포스터·식순지를 같은 디자인으로 맞추고 싶어요." }) } },
    { id: "official", label: "기념식·공식 대외 행사", hint: "내빈이 오는 공식 자리",
      tiers: {
        save: T("규모는 작지만 공식 표시는 갖출 때", ["가로 현수막 1", "식순지 A5"],
          "행사명을 알리는 현수막과 식순지만 준비해요. 입구 안내용 배너가 빠져요. 비용은 줄어드는 쪽이에요.",
          { items: [placard(), program()] }),
        rec: T("공식 행사의 기본 구성", ["가로 현수막 1", "세로 배너 2", "식순지 A5"],
          "무대 현수막, 입구와 접수처의 배너 2개, 식순지로 공식 행사에 필요한 안내를 갖춰요.",
          { items: [placard(), banner("2"), program()] }),
        up: T("중요한 행사에서 시안까지 여유 있게", ["가로 현수막 1", "세로 배너 2", "포스터 A3", "식순지 A5", "시안 확인 여유 일정"],
          "사전 포스터를 더하고 디자인 시안을 충분히 확인할 수 있도록 일정을 넉넉히 잡아요. 희망일을 행사일보다 여유 있게 적어 주세요. 비용은 올라가는 쪽이에요.",
          { items: [placard(), banner("2"), poster(), program()], note: "공식 행사라 문구·로고 확인을 위해 시안을 충분히 보고 싶어요. 희망일을 넉넉히 잡을게요." }) } }
  ] };

  /* ───────── 홈페이지: 메뉴·운영 범위가 추천 단위 ───────── */
  const web = { uses: [
    { id: "school", label: "학교·교육기관", hint: "공지·자료·문의가 중심",
      tiers: {
        save: T("처음엔 꼭 필요한 화면만", ["기관·사업 소개", "공지·게시판", "문의·신청"],
          "자료실과 관리자 화면 없이 시작해요. 운영 담당자가 직접 고치는 일은 모비멘토와 협의해 맡기는 쪽이에요. 비용은 줄어드는 쪽이에요.",
          { type: "신규 홈페이지 제작", features: ["기관·사업 소개", "공지·게시판", "문의·신청"] }),
        rec: T("운영까지 편한 기본 구성", ["기관·사업 소개", "공지·게시판", "자료실", "문의·신청", "관리자 화면"],
          "담당자가 공지·사진·문구를 관리 화면에서 직접 고칠 수 있게 해요. 가정통신문·서식은 자료실로 모여요.",
          { type: "신규 홈페이지 제작", features: ["기관·사업 소개", "공지·게시판", "자료실", "문의·신청", "관리자 화면"], note: "오픈 후 운영: 담당자가 직접 수정하는 방식을 희망합니다." }),
        up: T("기존 사이트가 있고 자료가 많을 때", ["추천 구성 전체", "기존 자료 이전", "함께 관리(오픈 후 운영)"],
          "쓰던 게시물·자료를 새 사이트로 옮기고, 오픈 후에는 직접 수정과 모비멘토 대행을 나눠 맡아요. 이전할 양에 따라 비용이 올라가는 쪽이에요.",
          { type: "기존 사이트 개편", features: ["기관·사업 소개", "공지·게시판", "자료실", "문의·신청", "관리자 화면", "기존 자료 이전"], note: "오픈 후 운영: 직접 수정과 모비멘토 지원을 나누는 ‘함께 관리’를 희망합니다." }) } },
    { id: "company", label: "기업·단체", hint: "소개와 문의 접점이 중심",
      tiers: {
        save: T("소개와 문의만 먼저", ["기관·사업 소개", "문의·신청"],
          "소개와 문의 화면으로 시작해요. 공지와 자료는 나중에 늘려 갈 수 있어요. 비용은 줄어드는 쪽이에요.",
          { type: "신규 홈페이지 제작", features: ["기관·사업 소개", "문의·신청"] }),
        rec: T("소식을 올리고 문의를 받는 기본 구성", ["기관·사업 소개", "공지·게시판", "문의·신청", "관리자 화면"],
          "새 소식을 직접 올리고, 방문자가 연락할 길을 분명하게 둬요.",
          { type: "신규 홈페이지 제작", features: ["기관·사업 소개", "공지·게시판", "문의·신청", "관리자 화면"], note: "오픈 후 운영: 담당자가 직접 수정하는 방식을 희망합니다." }),
        up: T("자료 제공과 운영 대행까지 맡길 때", ["추천 구성 전체", "자료실", "모비멘토에 맡기기(오픈 후 운영)"],
          "카탈로그·서식 같은 자료실을 더하고, 오픈 후 수정은 요청하면 모비멘토가 정해 둔 범위 안에서 반영해요. 비용은 올라가는 쪽이에요.",
          { type: "신규 홈페이지 제작", features: ["기관·사업 소개", "공지·게시판", "자료실", "문의·신청", "관리자 화면"], note: "오픈 후 운영: 수정 요청을 모비멘토에 맡기는 방식을 희망합니다." }) } }
  ] };

  const DATA = { books, events, web, print };

  function modelFor(product, itemId) {
    if (product === "print") return DATA.print[itemId] || null;
    return DATA[product] || null;
  }
  function tiers(use) {
    return ["save", "rec", "up"].filter((key) => use.tiers[key]).map((key) => ({ key, name: NAMES[key], ...use.tiers[key] }));
  }
  function find(product, itemId, useId) {
    const model = modelFor(product, itemId);
    return model?.uses.find((use) => use.id === useId) || null;
  }

  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  /* 세 조합을 나란히: 달라지는 줄에 표시하고, 나온 용어를 풀어 줍니다(풀이는 guide.js). */
  function facetOf(line) {
    if (/^표지/.test(line)) return "표지";
    if (/^내지/.test(line)) return "내지";
    if (/제본|중철|링|미싱|양장|^(A\d|B\d)( |$)|^\d+ ?× ?\d+|명함/.test(line) && !/\d{2,3}g/.test(line)) return "크기·제본";
    if (/\d{2,3}\s?g/.test(line)) return "종이";
    if (/컬러|흑백|단면|양면|코팅|접지/.test(line)) return "인쇄·마감";
    return "더한 것";
  }
  function compareHTML(product, list) {
    let rows;
    if (product === "books" || product === "print") {
      const order = ["크기·제본", "표지", "내지", "종이", "인쇄·마감", "더한 것"];
      const per = list.map((tier) => { const m = {}; tier.spec.forEach((line) => { const f = facetOf(line); m[f] = m[f] ? m[f] + " · " + line : line; }); return m; });
      rows = order.filter((f) => per.some((m) => m[f])).map((f) => [product === "print" && f === "크기·제본" ? "크기" : f, per.map((m) => (m[f] || "—").replace(/^(표지|내지) /, ""))]);
    } else {
      const all = [...new Set(list.flatMap((tier) => tier.spec))];
      rows = all.map((line) => ["", list.map((tier) => tier.spec.includes(line) ? "✓" : "—"), line]);
    }
    const G = window.MovimentoGuide;
    const words = G ? G.explain(list.flatMap((tier) => tier.spec)) : [];
    return `<details class="rc-compare"><summary>세 가지 나란히 비교하기 <small>달라지는 곳과 용어 풀이</small></summary>
      <div class="rc-table" role="table" aria-label="조합 비교">
        <div class="rc-tr rc-th" role="row"><span role="columnheader"></span>${list.map((tier) => `<span role="columnheader" class="is-${tier.key}">${esc(tier.name)}</span>`).join("")}</div>
        ${rows.map(([facet, cells, label]) => { const diff = new Set(cells).size > 1; return `<div class="rc-tr${diff ? " is-diff" : ""}" role="row"><span role="rowheader">${esc(label || facet)}${diff ? '<i class="rc-dot" title="조합마다 달라요"></i>' : ""}</span>${cells.map((c) => `<span role="cell">${esc(c)}</span>`).join("")}</div>`; }).join("")}
      </div>
      ${words.length ? `<dl class="rc-words">${words.map(([k, say]) => `<div><dt>${esc(k)}</dt><dd>${esc(say)}</dd></div>`).join("")}</dl>` : ""}
      ${G && (product === "books" || product === "print") ? '<p class="rc-more"><button type="button" class="gd-link" data-guide="diff">크기·두께·코팅·제본을 그림으로 보기 →</button></p>' : ""}
    </details>`;
  }

  /* 견적 화면과 홈페이지 상담 화면이 같은 모양의 패널을 씁니다. state = { use, applied } */
  function panel(product, itemId, state = {}) {
    const model = modelFor(product, itemId);
    if (!model) return "";
    const use = model.uses.find((entry) => entry.id === state.use) || model.uses[0];
    const chips = model.uses.length > 1
      ? `<div class="rc-uses" role="group" aria-label="용도 고르기">${model.uses.map((entry) => `<button type="button" class="rc-use" data-rc-use="${esc(entry.id)}" aria-pressed="${entry.id === use.id}"><b>${esc(entry.label)}</b><small>${esc(entry.hint || "")}</small></button>`).join("")}</div>`
      : `<p class="rc-use-one"><b>${esc(use.label)}</b> <small>${esc(use.hint || "")}</small></p>`;
    const cards = tiers(use).map((tier) => {
      const applied = state.applied === use.id + ":" + tier.key;
      return `<article class="rc-card is-${tier.key}${applied ? " is-applied" : ""}">
        <header><span class="rc-tag">${esc(tier.name)}</span><strong>${esc(tier.lead)}</strong></header>
        ${(product === "books" || product === "print") && window.MovimentoGuide ? window.MovimentoGuide.mini(tier.spec) : ""}
        <ul class="rc-spec">${tier.spec.map((line) => `<li>${esc(line)}</li>`).join("")}</ul>
        <p class="rc-diff">${esc(tier.diff)}</p>
        <button type="button" class="${tier.key === "rec" ? "mo-primary" : "mo-outline"}" data-rc-apply="${tier.key}" ${applied ? 'aria-pressed="true"' : ""}>${applied ? "✓ 채워 두었어요" : "이 조합으로 채우기"}</button></article>`;
    }).join("");
    return `<section class="rc" aria-label="용도별 추천 조합">
      <div class="rc-head"><h2>용도에 맞는 조합부터 골라 보세요</h2><p>고르면 아래 사양이 채워지고, 하나씩 바꿀 수 있어요.</p>${state.skip ? `<button type="button" class="rc-skip" data-rc-skip>${esc(state.skip)} <span aria-hidden="true">↓</span></button>` : ""}</div>
      ${chips}<div class="rc-tiers">${cards}</div>
      ${compareHTML(product, tiers(use))}
      <p class="rc-foot">금액은 사양을 확인한 뒤 개별 견적으로 안내해요. ‘비용이 줄어드는 쪽·올라가는 쪽’은 추천안과 비교한 방향입니다.</p>
      <p class="rc-done" role="status" data-rc-done></p></section>`;
  }

  /* ───────── 소개 페이지(문집·인쇄·행사·홈페이지)의 '용도별 추천 조합' 한눈에 보기 ───────── */
  const PRINT_LABEL = { flyer: ["전단지", "order#order/print/promo/flyer"], "folded-leaflet": ["접지 리플렛", "order#order/print/promo/folded-leaflet"],
    "business-card": ["명함", "order#order/print/cards/business-card"], "corner-staple": ["설문지", "order#order/print/survey"],
    "single-sheet": ["업무 서식", "order#order/print/forms"], "six-ring": ["다이어리·노트", "order#order/print/diary/six-ring"],
    "binding-only": ["제본만 의뢰", "order#order/print/binding-only/binding-only"] };
  /* 소개 화면의 카드 → 매장 상품 */
  const SHOP = { flyer: "flyer", "folded-leaflet": "leaflet", "business-card": "card", "corner-staple": "survey", "single-sheet": "pad", "six-ring": "diary", "binding-only": "bind" };
  function landingCards(kind) {
    const rows = [];
    if (kind === "books") DATA.books.uses.forEach((use) => rows.push({ title: use.label, hint: use.hint, use, link: (tier) => `order#order/books/guide/${use.id}-${tier}`, cta: "store#" + use.id }));
    if (kind === "events") DATA.events.uses.forEach((use) => rows.push({ title: use.label, hint: use.hint, use, link: () => "order#order/events", cta: "store#set-" + use.id }));
    if (kind === "web") DATA.web.uses.forEach((use) => rows.push({ title: use.label, hint: use.hint, use, link: () => "web#request", cta: "web#request" }));
    if (kind === "print") Object.entries(PRINT_LABEL).forEach(([id, [name, href]]) => DATA.print[id].uses.forEach((use) => rows.push({ title: name + " · " + use.label, hint: use.hint, use, link: () => href, cta: "store#" + SHOP[id] })));
    return rows.map((row, i) => `<div class="box rcl"><i>${String(i + 1).padStart(2, "0")}</i><h3>${esc(row.title)}</h3><p class="rcl-hint">${esc(row.hint || "")}</p>
      <dl class="rcl-tiers">${["rec", "save", "up"].map((key) => { const t = row.use.tiers[key]; return t ? `<div class="is-${key}"><dt>${NAMES[key]}</dt><dd><b>${esc(t.lead)}</b><span>${t.spec.map(esc).join(" · ")}</span></dd></div>` : ""; }).join("")}</dl>
      <a class="rcl-go" href="${esc(row.cta)}">${kind === "web" ? "이 용도로 시작하기" : "매장에서 고르기"} →</a></div>`).join("");
  }
  /* 휴대폰에서는 카드가 길어 제목만 보이고 누르면 펼쳐집니다. 넓은 화면에서는 늘 펼쳐져 있습니다. */
  const slim = matchMedia("screen and (max-width: 760px)"); // 종이로 뽑을 때는 접지 않음
  function foldCards(grid, kind) {
    [...grid.children].forEach((card, i) => {
      const h = card.querySelector("h3"), dl = card.querySelector(".rcl-tiers"), title = h.textContent;
      dl.id = "rcl-" + kind + "-" + i;
      if (!slim.matches) { h.textContent = title; card.classList.remove("is-fold", "is-open"); return; }
      const open = card.classList.contains("is-open") || (i === 0 && !card.classList.contains("is-fold"));
      const b = Object.assign(document.createElement("button"), { type: "button", className: "rcl-t", textContent: title });
      const set = (on) => { card.classList.toggle("is-open", on); b.setAttribute("aria-expanded", on); };
      b.setAttribute("aria-controls", dl.id);
      b.addEventListener("click", () => set(!card.classList.contains("is-open")));
      h.replaceChildren(b); card.classList.add("is-fold"); set(open);
    });
  }
  function mountLanding() {
    document.querySelectorAll("[data-rc-landing]").forEach((root) => {
      const kind = root.dataset.rcLanding;
      const html = landingCards(kind);
      if (!html) return;
      const old = root.querySelector(".grid, [data-rc-landing-body]");
      const grid = Object.assign(document.createElement("div"), { className: "grid rcl-grid", innerHTML: html });
      if (old) old.replaceWith(grid); else root.append(grid);
      foldCards(grid, kind);
      slim.addEventListener("change", () => foldCards(grid, kind));
      grid.insertAdjacentHTML("afterend", `<p class="rcl-more"><button type="button" class="gd-link" data-guide="find">상황으로 필요한 것 찾기 →</button>${kind === "books" || kind === "print" ? `<button type="button" class="gd-link" data-guide="diff">종이·코팅·제본 차이를 그림으로 →</button>` : ""}</p>`);
      root.dataset.rcReady = "";
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountLanding); else mountLanding();

  window.MovimentoRecommend = { NAMES, modelFor, tiers, find, panel, data: DATA };
})();
