(() => {
  "use strict";
  let catalogRequest;

  const eventGroup = {
    id: "events", name: "행사 인쇄물",
    items: [
      {id:"placard", name:"가로 현수막 · 플래카드", uses:["플랜카드","플랭카드","플레카드","가로 배너","무대 현수막","행사 현수막"]},
      {id:"banner", name:"세로 배너", uses:["입간판","입구 배너","행사 배너","롤업 배너","스탠딩 배너","X배너"]},
      {id:"poster", name:"포스터", uses:["벽보","행사 안내 포스터"]},
      {id:"program", name:"식순지", uses:["식순표","순서지","행사 순서","프로그램 안내지"]},
      {id:"screening", name:"행사 인쇄물 세트", uses:["상영회","행사 세트","행사 패키지","한 벌"]}
    ]
  };
  // 매장에서 견본을 보며 고르는 품목. id는 매장(store.js)의 상품 id와 같습니다.
  const storeGroup = {
    id: "store", name: "매장에서 고르는 인쇄물",
    items: [
      {id:"envelope", name:"봉투", uses:["대봉투","소봉투","서류봉투","편지봉투"]},
      {id:"sticker", name:"스티커", uses:["라벨","스티카","포장"]},
      {id:"coupon", name:"쿠폰·적립 카드", uses:["할인권","교환권","도장"]},
      {id:"menu", name:"메뉴판", uses:["차림표","가격표","카페","식당"]},
      {id:"calendar", name:"달력", uses:["캘린더","탁상달력","벽걸이"]},
      {id:"invite", name:"초대장", uses:["초청장","모시는 글"]},
      {id:"award", name:"상장·감사장", uses:["표창장","수료증","임명장","위촉장"]}
    ]
  };
  const groupNotes = {
    books: "문집, 교재, 보고서처럼 여러 장을 엮어 읽는 책.",
    promo: "한눈에 보이는 전단부터 펼쳐 읽는 행사 안내까지.",
    survey: "한 장씩 배부하거나 여러 장을 묶어서 회수하는 설문지.",
    forms: "한 장씩 쓰는 양식과 필요한 만큼 뜯어 쓰는 업무 서식.",
    cards: "개인 명함부터 회사·매장 명함까지.",
    diary: "로고를 새긴 6공 다이어리·노트·플래너. 2부부터.",
    "binding-only": "이미 인쇄한 종이를 한 권으로 묶어 드려요.",
    events: "행사장에 걸고, 세우고, 나누어 줄 인쇄물을 고르세요.",
    store: "견본을 보며 고르고, 여러 가지를 담아 한 번에 견적을 요청하세요."
  };
  const itemNotes = {
    perfect: "책등이 있는 문집과 교재",
    wing: "표지 앞뒤에 날개를 접어 넣은 책",
    "one-ring": "뒤로 넘겨 쓰는 연습장과 워크북",
    "twin-ring": "활짝 펼쳐 놓고 보는 교재와 악보",
    coil: "뒤로 넘겨 쓰는 연습장과 보고서",
    wire: "펼쳐 놓고 보는 발표 자료",
    saddle: "장수가 적은 소책자와 프로그램북",
    sewn: "실로 엮어 튼튼하고 활짝 펼쳐지는 책",
    hardcover: "단단한 하드커버 소장본 · 500부부터",
    "business-card": "종이·코팅·박까지 고르는 명함",
    "six-ring": "표지 42종 · 내지 템플릿 100종",
    "binding-only": "원링·트윈링·미싱(실제본)",
    flyer: "행사·모집 소식을 담은 한 장",
    "folded-leaflet": "여러 면에 순서대로 안내를 담는 리플릿",
    "corner-staple": "모서리를 고정한 여러 장의 질문지",
    "saddle-survey": "가운데를 묶어 넘기는 질문지",
    "loose-survey": "철하지 않고 배부하는 질문지",
    "single-sheet": "낱장으로 배부하는 신청서와 기록지",
    "pad-100": "100매씩 묶어 한 장씩 뜯는 양식",
    "pad-50": "50매씩 묶어 한 장씩 뜯는 양식",
    placard: "무대 뒤나 건물 외벽에 가로로 걸 때",
    banner: "입구에서 행사 장소를 안내할 때",
    poster: "게시판과 벽면에 행사 소식을 붙일 때",
    program: "참석자에게 행사 순서를 나눠 줄 때",
    screening: "현수막과 세로 배너, 식순지를 함께 준비할 때",
    envelope: "소봉투와 대봉투 · 10매부터",
    sticker: "포장에 붙이는 원형·사각형 · 1장부터",
    coupon: "지갑에 들어가는 크기 · 절취선 가능",
    menu: "한 장이나 접는 모양, 코팅까지",
    calendar: "보낸 사진으로 만드는 벽걸이·탁상",
    invite: "내빈과 손님을 한 분씩 모실 때",
    award: "받는 분 이름을 넣어 드릴 때"
  };

  function load() {
    if (!catalogRequest) {
      catalogRequest = fetch("assets/legacy/print-catalog.json", {cache:"no-cache", credentials:"same-origin"})
        .then(response => {
          if (!response.ok) throw new Error("인쇄 품목을 불러오지 못했습니다.");
          return response.json();
        }).then(data => {
          if (!Array.isArray(data.groups) || !data.papers) throw new Error("인쇄 사양을 확인할 수 없습니다.");
          return data;
        }).catch(error => { catalogRequest = null; throw error; });
    }
    return catalogRequest;
  }
  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  function orderHref(group, item) {
    if (group === "store") return "store#" + encodeURIComponent(item);
    if (group === "events") return "#order/events/" + encodeURIComponent(item);
    return group === "books" ? "#order/books/" + encodeURIComponent(item)
      : "#order/print/" + encodeURIComponent(group) + "/" + encodeURIComponent(item);
  }
  function addGroup(list, group, items) {
    const section = element("section", "pc-group");
    const intro = element("div", "pc-intro");
    intro.append(element("h2", "", group.name), element("p", "", groupNotes[group.id]));
    const products = element("ul", "pc-items");
    for (const item of items) {
      const entry = element("li");
      const link = element("a");
      link.href = orderHref(group.id, item.id);
      const copy = element("div");
      copy.append(element("strong", "", item.name));
      if (itemNotes[item.id]) copy.append(element("span", "", itemNotes[item.id]));
      link.append(copy);
      entry.append(link);
      products.append(entry);
    }
    section.append(intro, products);
    list.append(section);
  }
  async function mount(main) {
    main.innerHTML = `<article class="pc-directory wrap">
      <nav class="md-crumb" aria-label="현재 위치"><a href="#home">홈</a><span aria-hidden="true">/</span><span aria-current="page">인쇄 품목</span></nav>
      <header class="pc-head"><div><h1>어떤 인쇄물이<br>필요하세요?</h1><p>문집, 명함, 봉투, 리플릿, 행사 현수막까지.<br>필요한 품목을 골라 제작 사양을 정해 보세요.</p></div>
        <img src="assets/img/demo/print-set.webp" width="1536" height="1024" alt="전단, 접지 리플릿, 서식 등 다양한 인쇄 품목 견본"></header>
      <div class="pc-find" hidden><div><label for="pc-filter">품목·용도 찾기</label>
        <input id="pc-filter" type="search" autocomplete="off" placeholder="문집, 현수막, 식순지 등"></div>
        <span data-pc-count role="status"></span></div>
      <div class="pc-groups" data-pc-groups aria-busy="true"><p role="status">인쇄 품목을 불러오는 중입니다.</p></div>
      <aside class="pc-paper"><div><h2>문집에 어울리는 종이는?</h2><p>글을 오래 읽을 책인지, 사진과 그림을 보여줄 책인지 먼저 정해 보세요. 주문서에서 표지와 내지의 용지·평량을 따로 고를 수 있습니다.</p></div><a class="underlink" href="#order/books">문집 용지 선택하기</a></aside>
    </article>`;
    const list = main.querySelector("[data-pc-groups]");
    if (location.protocol === "file:") {
      list.innerHTML = '<p>품목별 사양은 주문사이트에서 확인할 수 있습니다. 같은 폴더의 ‘주문사이트 시작.cmd’를 실행해 주세요.</p><a class="underlink" href="http://127.0.0.1:8794/#print">로컬 인쇄 품목 열기</a>';
      list.setAttribute("aria-busy", "false");
      return;
    }
    try {
      const catalog = await load();
      if (!list.isConnected) return;
      const find = main.querySelector(".pc-find");
      const input = find.querySelector("input");
      const count = find.querySelector("[data-pc-count]");
      const normalize = value => value.normalize("NFKC").toLowerCase().replace(/[\s·()\-]/g, "");
      const groups = [...catalog.groups, eventGroup, storeGroup];
      function filter() {
        const words = input.value.trim().split(/\s+/).map(normalize).filter(Boolean);
        const query = words.join("");
        let total = 0;
        list.replaceChildren();
        for (const group of groups) {
          const items = group.items.filter(item => {
            const terms = [group.name, item.name, itemNotes[item.id], ...(item.uses || [])]
              .filter(term => typeof term === "string").map(normalize);
            return terms.some(term => term.includes(query)) ||
              words.every(word => terms.some(term => term.includes(word)));
          });
          if (items.length) addGroup(list, group, items);
          total += items.length;
        }
        count.textContent = (query ? "검색 결과 " : "전체 ") + total + "개";
        if (!total) {
          list.append(element("p", "", "일치하는 품목이 없습니다."));
          const reset = element("button", "pc-retry", "전체 품목 보기");
          reset.type = "button";
          reset.onclick = () => { input.value = ""; filter(); input.focus(); };
          list.append(reset);
        }
      }
      find.hidden = false;
      input.oninput = filter;
      filter();
    } catch {
      if (!list.isConnected) return;
      list.innerHTML = '<p role="status">인쇄 품목을 불러오지 못했습니다.</p><button class="pc-retry" type="button">다시 불러오기</button>';
      list.querySelector("button").onclick = () => mount(main);
    } finally {
      list.setAttribute("aria-busy", "false");
    }
  }
  window.MovimentoCatalog = {load, mount};
})();
