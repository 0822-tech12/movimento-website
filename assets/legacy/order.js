(() => {
  "use strict";

  const publicQuote = document.body.hasAttribute("data-public-quote");
  const due = { key: "deadline", label: "희망일", type: "date", optional: true };
  const products = {
    books: { name: "문집·교재", fields: [
      { key: "kind", label: "책 용도", suggestions: ["문집", "교재", "활동지 모음", "회사소개서", "결과보고서", "제안서", "자료집", "카탈로그"], placeholder: "예) 문집, 결과보고서 또는 직접 입력" },
      { key: "size", label: "판형", options: ["A5", "B5", "A4", "기타·상담 후 결정"] },
      { key: "pages", label: "예상 쪽수", type: "number", unit: "쪽" },
      { key: "quantity", label: "예상 부수", type: "number", unit: "부" },
      { key: "color", label: "내지 인쇄", options: ["흑백", "컬러", "흑백·컬러 혼합", "상담 후 결정"] },
      { key: "editing", label: "편집 범위", options: ["인쇄용 파일 보유", "표지 디자인", "표지·내지 편집", "상담 후 결정"] },
      { key: "binding", label: "제본", options: ["무선 제본", "중철 제본", "스프링 제본", "상담 후 결정"] }, due
    ] },
    print: { name: "일반 인쇄물", fields: [] },
    events: { name: "행사 인쇄물", fields: [
      { key: "kind", label: "제작 품목", options: ["세로 배너", "플래카드·현수막", "포스터", "식순지", "기타 인쇄물"] },
      { key: "size", label: "규격", placeholder: "예) 600 × 1800 mm 또는 A3" },
      { key: "quantity", label: "예상 수량", type: "number", unit: "개" }, due
    ] },
    video: { name: "소개영상", fields: [
      { key: "kind", label: "영상 종류", options: ["제품 소개영상", "단체 소개영상"] },
      { key: "duration", label: "희망 길이", placeholder: "예) 1분 30초" },
      { key: "usage", label: "상영·게시할 곳", placeholder: "예) 설명회 스크린과 웹사이트" }, due
    ] },
    music: { name: "노래", fields: [
      { key: "kind", label: "노래 종류", options: ["제품 노래", "단체 노래"] },
      { key: "duration", label: "희망 길이", placeholder: "예) 2분, 30초 축약본" },
      { key: "usage", label: "사용할 곳", placeholder: "예) 단체 행사 합창, 제품 광고" }, due
    ] }
  };
  const states = { received: "견적 요청 접수", quoted: "견적 도착", ordered: "구매 확정", paid: "결제 확인", production: "제작 중", dispatched: "발송·전달" };
  const eventTypes = { banner: "세로 배너", poster: "포스터", placard: "플래카드·현수막", program: "식순지" };
  const maxEventItems = 12;
  const samples = { books: "사이의 계절", events: "여름 상영회" };
  const drafts = new Map();
  const lookupState = { id: "", token: "", record: null, message: "", busy: false, auto: false, delivery: {}, file: null, fileMessage: "" };
  const pdfLimit = 8 * 1024 * 1024;
  let screen = null;
  let healthy = null;
  let lookupEpoch = 0;
  let catalog = null;
  let loadingCatalog = null;
  const consult = "상담 후 결정";
  const labels = { recommend: "선택한 추천 조합", eventName: "행사명", design: "디자인", copy: "넣을 문구", budget: "예산", category: "상품 분류", kind: "상품", paper: "용지 재질", weight: "용지 평량", coverPaper: "표지 용지", coverWeight: "표지 평량", innerPaper: "내지 용지", innerWeight: "내지 평량", coating: "표지 코팅", finishing: "후가공", color: "인쇄 색상" };
  function loadCatalog() {
    if (!loadingCatalog) loadingCatalog = Promise.resolve().then(() => window.MovimentoCatalog.load()).then(data => {
      if (!Array.isArray(data?.groups) || !data.papers) throw new Error("인쇄 사양을 읽을 수 없습니다.");
      catalog = data;
      return data;
    }).catch(error => { loadingCatalog = null; throw error; });
    return loadingCatalog;
  }
  function listed(groupId) { return catalog?.groups.find(group => group.id === groupId); }
  function printGroups() { return (catalog?.groups || []).filter(group => group.id !== "books"); }
  function bookFor(binding) {
    const items = listed("books")?.items || [];
    return items.find(item => item.name === binding) || items.find(item => item.id === ({ "무선 제본": "perfect", "중철 제본": "saddle", "스프링 제본": "coil" })[binding]);
  }
  function selectField(key, options, allowConsult = true) {
    return { key, label: labels[key], options: [...new Set([...(options || []), ...(allowConsult ? [consult] : [])])] };
  }
  function paperFields(item, paperKey, weightKey, values, cover = false) {
    const ids = (cover ? item?.coverPaperIds : item?.paperIds) || [];
    if (!ids.length) return [];
    const paper = values[paperKey];
    const weights = (cover ? item.coverWeights : item.weights)?.[paper] ?? catalog?.papers[paper]?.weights ?? [];
    const material = selectField(paperKey, ids.map(id => ({ value: id, name: catalog.papers[id]?.name || id })));
    const weight = selectField(weightKey, weights.map(w => ({ value: String(w), name: w + " g/㎡" })));
    return [material, weight];
  }
  function additionalFields(item) {
    return (item?.fields || []).map(field => field.options ?
      { ...field, options: item.exact ? field.options : [...new Set([...field.options, consult])] } :
      { ...field, allowUnknown: field.type === "number" });
  }
  /* 문집·교재 견적: 잉크플로우 책 주문(/easy) 사양과 같은 항목·값 (2026-12-17 조사) */
  const inkBook = {
    sizes: [["A4", "210 × 297 mm"], ["A4 가로", "297 × 210 mm"], ["A5", "148 × 210 mm"], ["A5 가로", "210 × 148 mm"], ["A6", "105 × 148 mm"],
      ["B5", "182 × 257 mm"], ["B6", "128 × 182 mm"], ["신국판", "152 × 225 mm"], ["46판", "128 × 188 mm"], ["크라운판", "176 × 248 mm"],
      ["국배판", "210 × 297 mm"], ["4×6배판", "188 × 257 mm"], ["문고판", "105 × 148 mm"], ["수첩판", "88 × 128 mm"],
      ["정사각(210)", "210 × 210 mm"], ["정사각(200)", "200 × 200 mm"]].map(([value, mm]) => ({ value, name: value + " · " + mm })).concat([{ value: "직접 입력", name: "직접 입력" }]),
    bindings: ["무선제본", "날개무선", "원링", "트윈링", "중철", "미싱", "양장 (하드커버) · 500부부터"],
    edges: ["세로형 좌철", "세로형 상철", "가로형 좌철", "가로형 상철"],
    coverPapers: ["스노우 200g", "스노우 250g", "스노우 300g", "아트지 200g", "아트지 250g", "아트지 300g", "랑데뷰 240g", "아르떼 230g"],
    innerPapers: ["미색모조 80g", "미색모조 100g", "백색모조 80g", "백색모조 100g", "백색모조 120g", "백색모조 150g",
      "에스플러스 미색 80g", "에스플러스 미색 100g", "에스플러스 백색 80g", "에스플러스 백색 100g",
      "뉴플러스 미색 80g", "뉴플러스 미색 100g", "뉴플러스 백색 80g", "뉴플러스 백색 100g",
      "아트지 100g", "아트지 120g", "아트지 150g", "스노우 100g", "스노우 120g", "스노우 150g"],
    colors: ["4도 (컬러)", "1도 (흑백)"],
    coatings: ["없음", "무광", "유광", "엠보"],
    endpapers: ["없음", "앞뒤 1장씩", "앞뒤 2장씩"],
    foils: ["없음", "금박", "은박", "홀로그램박"],
    epoxies: ["없음", "에폭시 (글자만)", "에폭시 (넓은 면적)"],
    threads: ["검정", "흰색", "빨강", "주황", "노랑", "초록", "파랑", "남색", "보라"],
    rings: { "원링": ["검정", "흰색", "은색", "빨강", "주황", "노랑", "초록", "파랑", "남색", "보라"], "트윈링": ["검정", "은색철", "흰색"] },
    methods: ["가장 낮은 금액으로 자동", "토너", "인디고", "디지털 윤전", "옵셋 (500부 이상)"]
  };
  const hardcover = inkBook.bindings[6];
  /* 스프링·와이어링 제본: 하루프린팅 책 주문(order01.php) 사양 */
  const haruBook = {
    bindings: ["스프링 제본", "와이어링 제본"],
    sizes: ["A4 (210*297mm)", "B5 (182*257mm)", "A5 (148*210mm)", "B6 (128*182mm)", "A6 (105*148mm)", "신국판 (148*225mm)", "A3 (297*420mm)", "B4 (257*364mm)", "비규격 ( A4 이하 / 직접입력 )", "비규격 ( A3 이하 / 직접입력 )"],
    edges: ["일반형 좌철", "일반형 상철", "짧은쪽 좌철", "짧은쪽 상철"],
    innerColors: ["흑백 (고화질)", "컬러 (고화질)", "컬러 (저화질)"],
    coverColors: ["컬러 (고화질)", "흑백 (고화질)"],
    coatings: ["표지 코팅안함", "무광 코팅", "유광 코팅", "엠보스 코팅", "홀로그램 코팅", "벨벳 코팅 (박 가능)"],
    foils: ["박 안함", "금박 (유광)", "금박 (무광)", "은박", "홀로그램"],
    endpapers: ["면지 사용안함", "앞/뒤 1 장씩", "앞/뒤 2 장씩"],
    dividers: ["간지 사용안함", "간지 (구분)", "간지 (인쇄)"],
    wings: ["날개 사용안함", "앞/뒤 날개", "앞/뒤 날개 + 띠지"]
  };
  function haruPapers(cover) {
    const item = listed("books")?.items.find(entry => entry.id === "coil") || listed("books")?.items[0];
    const ids = (cover ? item?.coverPaperIds : item?.paperIds) || [], weights = (cover ? item?.coverWeights : item?.weights) || {};
    return ids.flatMap(id => (weights[id] || catalog?.papers[id]?.weights || []).map(w => (catalog?.papers[id]?.name || id) + " " + w + "g"));
  }
  function publicBookFields(values) {
    const base = Object.fromEntries(products.books.fields.map(field => [field.key, field]));
    const pick = (key, label, options, optional = true) => ({ key, label, options, optional });
    const binding = values.binding || "";
    const bindingChoices = [...inkBook.bindings, ...haruBook.bindings];
    if (haruBook.bindings.includes(binding)) {
      const custom = /직접입력/.test(values.size || "");
      return [
        { key: "title", label: "책 이름(품목명)", placeholder: "예) 함께한 계절 · 여름방학 특강 교재" },
        { ...base.kind, optional: true }, { ...base.quantity, label: "권수" },
        { ...base.pages, label: "쪽수 (표지 제외)" },
        pick("binding", "제본 방식", bindingChoices, false),
        pick("bindingEdge", "제본 위치", haruBook.edges),
        pick("size", "사이즈", haruBook.sizes, false),
        ...(custom ? [{ key: "customWidth", label: "가로", type: "number", unit: "mm" }, { key: "customHeight", label: "세로", type: "number", unit: "mm" }] : []),
        pick("coverPaper", "표지 종이", haruPapers(true)),
        pick("coverSides", "표지 인쇄면", ["단면 인쇄", "양면 인쇄"]),
        pick("coverColor", "표지 인쇄", haruBook.coverColors),
        pick("coating", "표지 코팅", haruBook.coatings),
        pick("innerPaper", "본문 종이", haruPapers(false)),
        pick("innerSides", "본문 인쇄면", ["양면 인쇄", "단면 인쇄"]),
        pick("color", "본문 인쇄", haruBook.innerColors),
        pick("endpapers", "면지", haruBook.endpapers),
        ...(/벨벳/.test(values.coating || "") ? [pick("foil", "박", haruBook.foils)] : []),
        pick("dividers", "간지", haruBook.dividers),
        pick("wings", "날개", haruBook.wings),
        { ...base.editing, label: "모비멘토 편집", options: ["인쇄용 파일 보유", "표지 디자인", "표지·내지 편집", consult], optional: true }, due
      ];
    }
    const matte = values.coating === "무광";
    return [
      { key: "title", label: "책 이름(품목명)", placeholder: "예) 함께한 계절 · 여름방학 특강 교재" },
      { ...base.kind, optional: true }, { ...base.quantity, label: "제작 수량" },
      { ...base.pages, label: "페이지 수 (표지 제외)" },
      pick("size", "책 크기", inkBook.sizes, false),
      ...(values.size === "직접 입력" ? [{ key: "customWidth", label: "가로", type: "number", unit: "mm" }, { key: "customHeight", label: "세로", type: "number", unit: "mm" }] : []),
      pick("binding", "제본 방식", bindingChoices, false),
      ...(binding === "날개무선" ? [{ key: "wingWidth", label: "날개 폭 (앞뒤 같게)", type: "number", unit: "mm", optional: true, placeholder: "모르면 비워 두세요" }] : []),
      ...(inkBook.rings[binding] ? [pick("ringColor", "링 색상", inkBook.rings[binding], false)] : []),
      ...(binding === "미싱" ? [pick("threadColor", "실 색상", inkBook.threads, false)] : []),
      pick("bindingEdge", "제본 방향", inkBook.edges),
      pick("coverPaper", "표지 용지", inkBook.coverPapers),
      pick("coverSides", "표지 인쇄면", ["단면", "양면"]),
      pick("coverColor", "표지 인쇄 색상", inkBook.colors),
      pick("coating", "표지 코팅 (라미네이팅)", inkBook.coatings),
      pick("innerPaper", "내지 용지", inkBook.innerPapers),
      pick("innerSides", "내지 인쇄면", ["양면", "단면"]),
      pick("color", "내지 인쇄 색상", inkBook.colors),
      ...(binding === "중철" ? [] : [pick("endpapers", "면지", inkBook.endpapers)]),
      ...(matte ? [pick("foil", "박", inkBook.foils), pick("epoxy", "에폭시", inkBook.epoxies)] : []),
      pick("printMethod", "인쇄 방식", inkBook.methods),
      { ...base.editing, label: "모비멘토 편집", options: ["인쇄용 파일 보유", "표지 디자인", "표지·내지 편집", consult], optional: true }, due
    ];
  }
  function printIssue(v) {
    const item = printGroups().find(group => group.id === v.category)?.items.find(entry => entry.id === v.kind);
    const qty = Number(v.quantity), per = item?.id === "business-card" ? Math.max(1, Number(v.designs) || 1) : 1;
    if (!item || !qty) return "";
    if (item.quantityMin && qty < item.quantityMin * per || item.quantityMax && qty > item.quantityMax * per)
      return `수량을 확인해 주세요. ${item.name}: ${item.quantityHelp?.split(" · ")[0] || "정해진 범위 안에서 주문할 수 있어요."}`;
    return "";
  }
  function bookIssue(v) {
    const qty = Number(v.quantity), pages = Number(v.pages);
    if ((v.binding === hardcover || v.printMethod === "옵셋 (500부 이상)") && qty < 500)
      return "수량을 확인해 주세요. " + (v.binding === hardcover ? "양장(하드커버)" : "옵셋 인쇄") + ": 500부부터 주문할 수 있어요.";
    if (v.binding === "미싱") {
      if (v.pages && v.pages !== "미정" && (pages < 24 || pages > 200 || pages % 4)) return "미싱제본은 24~200페이지, 4의 배수로 만들 수 있어요.";
      if (["A4 가로"].includes(v.size)) return "미싱제본은 가로형(297 × 210 mm)으로 만들 수 없어요.";
    }
    if ((v.size === "직접 입력" || /직접입력/.test(v.size || "")) && (!(Number(v.customWidth) > 0) || !(Number(v.customHeight) > 0))) return "책의 가로와 세로 크기(mm)를 입력해 주세요.";
    return "";
  }
  function fieldsFor(product, values) {
    if (product === "books") {
      if (publicQuote) return publicBookFields(values);
      const item = bookFor(values.binding);
      const base = products.books.fields.map(field => {
        if (field.key === "kind" && listed("books")) return { ...field, suggestions: [...new Set([...field.suggestions, ...listed("books").items.flatMap(book => book.uses || [])])] };
        if (field.key === "binding" && listed("books")) return { ...field, options: [...listed("books").items.map(item => item.name), consult] };
        if (field.key === "size" && item?.sizes?.length) return { ...field, options: [...new Set([...item.sizes, "기타·상담 후 결정"])] };
        return field;
      });
      const materials = [
        ...paperFields(item, "coverPaper", "coverWeight", values, true),
        ...(item?.coatings?.length ? [selectField("coating", item.coatings)] : []),
        ...paperFields(item, "innerPaper", "innerWeight", values)
      ];
      return [...base.filter(field => field.key !== "deadline"), ...materials, ...additionalFields(item), due];
    }
    if (product !== "print") return products[product].fields;
    const group = printGroups().find(group => group.id === values.category);
    const item = group?.items.find(item => item.id === values.kind);
    const fields = [selectField("category", printGroups().map(group => ({ value: group.id, name: group.name })), false)];
    if (!group) return fields;
    fields.push(selectField("kind", group.items.map(item => ({ value: item.id, name: item.name })), false));
    if (!item) return fields;
    const custom = additionalFields(item);
    const defined = new Set(custom.map(field => field.key));
    fields.push(
      { key: "quantity", label: item.quantityLabel || (item.quantityStep > 1 ? "총 인쇄 매수" : "주문 수량"), type: "number", unit: item.quantityUnit, step: item.quantityStep || 1,
        help: item.quantityHelp || (item.quantityStep > 1 ? `한 권은 ${item.quantityStep}장입니다. 예를 들어 2권은 ${item.quantityStep * 2}장을 입력해 주세요.` : "") },
      ...(item.noSize || defined.has("size") ? [] : [{ key: "size", label: "완성 규격", suggestions: [...new Set([...(item.sizes || []), consult])], placeholder: "규격을 선택하거나 직접 입력" }]),
      ...paperFields(item, "paper", "weight", values), ...paperFields(item, "coverPaper", "coverWeight", values, true),
      ...(!defined.has("color") && item.colors?.length ? [selectField("color", item.colors)] : []),
      ...(!defined.has("coating") && item.coatings?.length ? [{ ...selectField("coating", item.coatings), label: "코팅" }] : []),
      ...(!defined.has("finishing") && item.finishes?.length ? [selectField("finishing", item.finishes)] : []),
      ...custom, due
    );
    return fields;
  }
  const optionValue = option => String(typeof option === "object" ? option.value : option);
  const optionText = option => String(typeof option === "object" ? option.name : option);
  function updateSelections(d) {
    for (const field of fieldsFor(d.product, d.values)) {
      if (!field.options) continue;
      const values = field.options.map(optionValue);
      if (!values.includes(d.values[field.key])) {
        const isPrintSpec = ["paper", "weight", "coverPaper", "coverWeight", "innerPaper", "innerWeight", "coating", "finishing"].includes(field.key);
        d.values[field.key] = isPrintSpec && (!publicQuote || d.product !== "books") && values.includes(consult) ? consult : "";
      }
    }
  }

  function escape(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  }
  function money(amount) { return new Intl.NumberFormat("ko-KR").format(amount) + "원"; }
  function randomKey() {
    return Array.from(crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2, "0")).join("");
  }
  function draftFor(product, section, item) {
    const route = ["#order", product, section, item].filter(Boolean).map((part, i) => i ? encodeURIComponent(part) : part).join("/");
    if (!drafts.has(route)) {
      const draft = { route, product, section, item, initialized: false, values: {}, file: null, key: "", body: null, record: null, message: "", fileMessage: "", busy: false, uploading: false };
      if (product === "books" && section === "seasons") {
        draft.sample = samples.books;
        draft.values = { kind: "문집", binding: consult, pages: "미정" };
      }
      if (product === "events" && section === "screening") {
        draft.sample = samples.events;
        draft.items = [
          { kind: eventTypes.placard, size: "3000 × 600 mm", quantity: "1" },
          { kind: eventTypes.banner, size: "600 × 1800 mm", quantity: "1" },
          { kind: eventTypes.program, size: "A5", quantity: "50" }
        ];
      } else if (product === "events" && Object.hasOwn(eventTypes, section)) {
        draft.sample = samples.events;
        draft.values.kind = eventTypes[section];
      }
      drafts.set(route, draft);
    }
    return drafts.get(route);
  }
  function frame(main, hash, heading, description, content, model) {
    const directFile = !publicQuote && location.protocol === "file:";
    const choices = Object.entries(products).filter(([key]) => !publicQuote || !["video", "music"].includes(key));
    const switcher = model.product && !model.record ? `<nav class="mo-products" aria-label="${publicQuote ? "견적 품목 선택" : "주문 상품 선택"}">${choices.map(([key, item]) =>
      `<a href="#order/${key}" ${key === model.product ? 'aria-current="page"' : ""}>${item.name}</a>`).join("")}</nav>` : "";
    main.innerHTML = `<article class="mo-order"><div class="wrap">
      <nav class="md-crumb" aria-label="현재 위치"><a href="#home">홈</a><span aria-hidden="true">/</span><span aria-current="page">${heading}</span></nav>
      <div class="mo-layout"><div class="mo-intro"><h1>${heading}</h1><p>${description}</p>
      ${publicQuote || hash === "#orders" ? "" : '<a class="mo-textlink" href="#orders">기존 주문 조회</a>'}</div>
      <div class="mo-body">${switcher}${directFile ? `<section class="mo-panel"><h2>주문 서버에서 열기</h2>
        <p class="mo-help">이 파일은 오프라인 미리보기입니다. 주문 서버를 실행한 컴퓨터에서 아래 주소를 열면 접수와 조회를 할 수 있습니다.</p>
        <a class="mo-primary" href="http://127.0.0.1:8794/${hash}">로컬 ${hash === "#orders" ? "주문 조회" : "견적 요청"} 열기</a></section>` : content}</div></div>
    </div></article>`;
    screen = { main, shell: main.querySelector(".mo-order"), model };
    return directFile ? null : screen.shell;
  }
  function repaint(model) {
    if (!screen?.shell.isConnected || screen.model !== model) return;
    if (model === lookupState) lookup(screen.main);
    else mount(screen.main, model.product, model.section, model.item);
  }
  async function request(path, options = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch("/api/" + path, { ...options, cache: "no-store", credentials: "same-origin", referrerPolicy: "no-referrer", redirect: "error", signal: controller.signal });
      if (!response.headers.get("Content-Type")?.includes("application/json")) throw new Error("주문 서버 응답을 확인할 수 없습니다.");
      const data = await response.json();
      if (!response.ok) {
        const error = new Error(typeof data?.error === "string" ? data.error : "요청을 처리하지 못했습니다.");
        error.status = response.status;
        throw error;
      }
      return data;
    } finally { clearTimeout(timer); }
  }
  function post(path, body) {
    return request(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  }
  async function checkServer(requireSampleFeatures = false) {
    if (!healthy) {
      healthy = request("health").then(data => {
        if (data?.service !== "movimento-orders" || data.version !== 1) throw new Error("지원하지 않는 주문 서버입니다.");
        return data;
      }).catch(() => {
        throw new Error("현재 주소에서 모비멘토 주문 서버를 확인할 수 없습니다. 서버를 실행하거나 공식 주문 주소에서 다시 시도해 주세요.");
      }).finally(() => { healthy = null; });
    }
    const info = await healthy;
    if (requireSampleFeatures && info.sampleAndEventItems !== true) {
      throw new Error("견본 선택과 여러 품목 접수에는 최신 주문 서버가 필요합니다. 기존 주문 서버 창을 닫고 ‘주문사이트 시작’을 다시 실행한 뒤 이 화면에서 재시도해 주세요. 기존 주문 조회와 일반 단품 접수는 계속 이용할 수 있습니다.");
    }
  }
  function connectionNote(shell, draft) {
    if (publicQuote) return;
    const target = shell.querySelector("[data-connection]");
    if (target) checkServer(Boolean(draft?.sample || draft?.items)).then(() => {
      if (target.isConnected) target.textContent = "";
    }).catch(error => { if (target.isConnected) target.textContent = error.message; });
  }
  function errorText(error) {
    if (["TypeError", "AbortError"].includes(error.name)) return "주문 서버와의 연결을 확인해 주세요.";
    return error.message || "주문 요청을 확인할 수 없습니다.";
  }
  function fieldHTML(field, value, rowIndex) {
    const isItem = rowIndex !== undefined;
    const id = "mo-" + (isItem ? "item-" + rowIndex + "-" : "") + escape(field.key), v = escape(value);
    const attributes = `id="${id}" name="${id}" ${isItem ? "data-item-value" : "data-value"}="${escape(field.key)}" ${field.optional ? "" : "required"}`;
    if (field.key === "pages" || field.allowUnknown) {
      return `<div class="mo-fieldgroup"><label class="mo-field" for="${id}"><span>${escape(field.label)}${field.unit ? ` <small>(${escape(field.unit)})</small>` : ""}${field.optional ? " <small>선택</small>" : ""}</span>
        <input ${attributes} type="number" min="1" max="999999999" step="1" inputmode="numeric" value="${value === "미정" ? "" : v}" ${value === "미정" ? "disabled" : ""}></label>
        <label class="mo-unsure"><input type="checkbox" data-number-unknown="${escape(field.key)}" ${field.key === "pages" ? "data-pages-unknown" : ""} ${value === "미정" ? "checked" : ""}>${field.key === "pages" ? "쪽수 미정" : "미정"}</label></div>`;
    }
    const options = (field.options || []).map(option => `<option value="${escape(optionValue(option))}" ${optionValue(option) === value ? "selected" : ""}>${escape(optionText(option))}</option>`).join("");
    const input = field.options ?
      `<select ${attributes}><option value="">선택해 주세요</option>${options}</select>` :
      `<input ${attributes} type="${escape(field.type || "text")}" value="${v}" ${field.type === "number" ? `min="${Number(field.step) || 1}" max="999999999" step="${Number(field.step) || 1}" inputmode="numeric"` : 'maxlength="150"'} placeholder="${escape(field.placeholder)}" ${field.suggestions ? 'list="' + id + '-sizes"' : ""} ${field.help ? 'aria-describedby="' + id + '-hint"' : ""}>
      ${field.suggestions ? `<datalist id="${id}-sizes">${field.suggestions.map(size => `<option value="${escape(size)}"></option>`).join("")}</datalist>` : ""}`;
    return `<label class="mo-field" for="${id}"><span>${escape(field.label)}${field.unit ? ` <small>(${escape(field.unit)})</small>` : ""}${field.optional ? " <small>선택</small>" : ""}</span>${input}${field.help ? `<small id="${id}-hint">${escape(field.help)}</small>` : ""}</label>`;
  }
  /* 더하면 예뻐지는 옵션(assets/js/addons.js): 누르면 아래 사양 칸이 채워집니다. */
  function addonHTML(d) {
    const M = window.MovimentoAddons;
    return M ? M.block(M.order(d.values.binding).map(a => ({ ...a, on: M.on(d.values, a.set) }))) : "";
  }
  function toggleAddon(d, key) {
    const M = window.MovimentoAddons, a = M?.order(d.values.binding).find(entry => entry.key === key);
    if (!a) return;
    d.addonPrev ||= {};
    if (M.on(d.values, a.set)) {
      const was = d.addonPrev[key] || {};
      for (const k in a.set) {
        const back = was[k] ?? (k === "binding" ? "무선제본" : "");
        if (back) d.values[k] = back; else delete d.values[k];
      }
      if (d.values.coating !== "무광") { delete d.values.foil; delete d.values.epoxy; }
    } else {
      d.addonPrev[key] = Object.fromEntries(Object.keys(a.set).map(k => [k, d.values[k]]));
      Object.assign(d.values, a.set);
    }
  }
  function specification(d) {
    const fields = fieldsFor(d.product, d.values);
    const paperKeys = ["coverPaper", "coverWeight", "innerPaper", "innerWeight", "coating"];
    const grid = list => `<div class="mo-grid">${list.map(field => fieldHTML(field, d.values[field.key])).join("")}</div>`;
    if (d.product === "events") {
      const itemFields = fields.filter(field => field.key !== "deadline");
      const content = d.items ? d.items.map((entry, index) => `<fieldset class="mo-event-row" data-event-line="${index}">
        <legend>품목 ${index + 1}</legend>
        <div class="mo-grid">${itemFields.map(field => fieldHTML(field, entry[field.key], index)).join("")}</div>
        ${d.items.length > 1 ? `<button class="mo-link mo-remove-item" type="button" data-remove-item="${index}" aria-label="품목 ${index + 1} 삭제">이 품목 삭제</button>` : ""}
        </fieldset>`).join("") : grid(itemFields);
      return content + `<div class="mo-add-item"><button type="button" class="mo-outline" data-add-item ${d.items?.length >= maxEventItems ? "disabled" : ""}>품목 추가</button>${d.items?.length >= maxEventItems ? "<small>한 견적에 최대 12개 품목</small>" : ""}</div>` + grid([due]);
    }
    if (d.product === "books") {
      if (publicQuote) {
        const cover = ["coverPaper", "coverSides", "coverColor", "coating"];
        const inner = ["innerPaper", "innerSides", "color"];
        const extra = ["endpapers", "foil", "epoxy", "dividers", "wings", "printMethod", "editing", "deadline"];
        const group = keys => grid(fields.filter(field => keys.includes(field.key)));
        const b = d.values.binding;
        const bindingNote = b === hardcover ? "양장 기본 구성: 표지 아트지 150g 감싸기(컬러 단면·무광 코팅) · 면지 앞뒤 2장씩(백색) · 헤드밴드 · 가름끈(검정) · 본문 모조지 100g 흑백. 다른 구성은 따로 견적을 안내해 드려요."
          : b === "미싱" ? "미싱제본은 24페이지 이상, 4의 배수로 최대 200페이지까지(용지에 따라 더 적을 수 있음) 만들어요. 최대 210 × 297 mm, 가로형은 만들 수 없어요."
          : b === "중철" ? "중철 제본에는 면지를 넣지 않아요."
          : inkBook.rings[b] ? "링 제본에는 반투명 PP 커버가 포함돼요." : "";
        return grid(fields.filter(field => ![...cover, ...inner, ...extra].includes(field.key))) +
          (bindingNote ? `<p class="mo-stock-hint">${escape(bindingNote)}</p>` : "") +
          `<div data-addons>${addonHTML(d)}</div>` +
          `<details class="mo-advanced mo-stockbox" data-stock ${(d.stockOpen ?? [...cover, ...inner].some(key => d.values[key])) ? "open" : ""}>
            <summary>표지·내지 용지와 인쇄 <small>선택 · 비워 두면 상담 때 정해요</small></summary>
            <fieldset class="mo-book-stock"><legend>표지</legend>${group(cover)}</fieldset>
            <fieldset class="mo-book-stock"><legend>내지</legend>${group(inner)}</fieldset>
          </details>
          <details class="mo-advanced" data-advanced ${d.advancedOpen ? "open" : ""}>
            <summary>면지·박·후가공·인쇄 방식과 편집</summary>
            <p class="mo-help">${haruBook.bindings.includes(b) ? "박은 표지 코팅을 벨벳으로 고르면 나타나요." : "박과 에폭시는 표지 코팅을 무광으로 고르면 나타나요."}</p>${group(extra)}
          </details>`;
      }
      const first = ["kind", "binding"];
      const materials = paperKeys.map(key => fields.find(field => field.key === key)).filter(Boolean);
      const stock = materials.length ? `<div class="mo-stock"><h3>표지·내지 용지</h3>
        <p class="mo-help">모조지는 필기에 어울리고, 아트지는 광택이 있으며, 스노우지는 광택이 적습니다. 재질을 먼저 고르면 가능한 평량이 표시됩니다.</p>
        ${grid(materials)}
        <p class="mo-finish-note">평량은 종이 1㎡의 무게입니다. 같은 재질에서는 값이 클수록 대체로 두껍습니다.${materials.some(field => field.key === "coating") ? " 표지 코팅은 종이 표면에 더하는 별도 마감입니다." : ""}</p></div>` : '<p class="mo-stock-hint">제본을 고르면 해당 책에 사용할 수 있는 용지와 평량이 표시됩니다.</p>';
      const additional = additionalFields(bookFor(d.values.binding));
      const advancedKeys = new Set(additional.map(field => field.key));
      const standard = fields.filter(field => !first.includes(field.key) && !paperKeys.includes(field.key) && !advancedKeys.has(field.key));
      const sizeHint = /비규격|기타/.test(d.values.size || "") ? '<p class="mo-stock-hint">희망하는 가로 × 세로 길이(mm)를 아래 요청 사항에 적어주세요. 아직 정해지지 않았다면 상담 때 알려주세요.</p>' : "";
      const advanced = additional.length ? `<details class="mo-advanced" data-advanced ${d.advancedOpen ? "open" : ""}><summary>세부 인쇄·후가공 선택</summary><p class="mo-help">박·별색·날개 등 여러 가공을 함께 원하면 요청 사항에 적어주세요. 원고와 선택한 종이를 검토해 견적에 반영합니다.</p>${grid(additional)}</details>` : "";
      return grid(fields.filter(field => first.includes(field.key))) + stock + '<h3 class="mo-spec-title">판형·인쇄·편집</h3>' + grid(standard) + sizeHint + advanced;
    }
    const chosen = listed(d.values.category)?.items.find(item => item.id === d.values.kind);
    return grid(fields) + (d.product === "print" && chosen?.uses?.length ? `<p class="mo-stock-hint">활용 예 · ${chosen.uses.map(escape).join(" · ")}</p>` : "");
  }
  function pdfIssue(file) {
    if (file.size < 5 || file.size > pdfLimit) return "첨부 파일은 8MB 이하의 PDF로 선택해 주세요.";
    if (file.type !== "application/pdf" && !/\.pdf$/i.test(file.name)) return "PDF 파일을 선택해 주세요.";
    return "";
  }
  async function checkPdf(file) {
    if (!file) return;
    const problem = pdfIssue(file);
    if (problem) throw new Error(problem);
    if (await file.slice(0, 5).text() !== "%PDF-") throw new Error("선택한 파일의 PDF 형식을 확인해 주세요.");
  }
  function editor(d) {
    const locked = Boolean(d.body);
    const input = d.values;
    const isPublicBook = publicQuote && d.product === "books";
    const bookFlow = isPublicBook ? `<p class="mo-help mo-quick">필수 5가지(책 이름·수량·쪽수·책 크기·제본)만 채우면 됩니다. 용지·후가공은 비워 두셔도 상담 때 함께 정해 드려요.</p>` : "";
    const after = publicQuote ? afterHTML(d.product) : "";
    const specs = `<section class="mo-section"><h2>${isPublicBook ? "문집·교재 사양 선택" : "제작 사양"}</h2>${bookFlow}${samplePreview(d)}<div data-specification>${specification(d)}</div></section>`;
    const notes = `<label class="mo-field"><span>요청 사항 <small>선택</small></span><textarea data-value="note" rows="3" maxlength="2000" placeholder="작업할 때 참고할 내용이나 원고 준비 상태를 적어주세요.">${escape(input.note)}</textarea></label>`;
    if (publicQuote) return `<form class="mo-panel" data-create><div data-recommend>${recommendHTML(d)}</div>${specs}<div class="mo-section">${publicExtraHTML(d)}${notes}</div>
      <div class="mo-submit"><p class="mo-status" role="status" data-message></p>
      <button class="mo-primary" type="submit" data-review-sheet aria-haspopup="dialog">보낼 내용 확인</button>
      <p class="mo-help mo-nextnote">다음 화면에서 <b>메일 앱 열기</b>를 누르면 이 내용이 메일 본문에 담겨요. PDF를 만들거나 첨부하지 않아도 됩니다.</p>${after}</div></form>`;
    return `<form class="mo-panel" data-create>
      <fieldset class="mo-locked" ${locked || d.busy ? "disabled" : ""}>
      ${specs}
      <section class="mo-section"><h2>주문자 정보</h2><div class="mo-grid">
        <label class="mo-field"><span>이름</span><input required data-value="name" name="name" autocomplete="name" maxlength="80" value="${escape(input.name)}"></label>
        <label class="mo-field"><span>이메일</span><input type="email" required data-value="email" name="email" autocomplete="email" maxlength="254" value="${escape(input.email)}"></label></div>
        ${notes}
        <label class="mo-field"><span>참고 PDF <small>선택 · 1개 · 최대 8MB</small></span><input data-pdf type="file" accept=".pdf,application/pdf"></label>
        <div class="mo-fileinfo" aria-live="polite"><span data-filename>${d.file ? "선택한 파일 · " + escape(d.file.name) : ""}</span><button type="button" data-remove class="mo-link" ${d.file ? "" : "hidden"}>선택 해제</button></div>
      </section></fieldset>
      <div class="mo-submit"><p class="mo-status" role="status" data-message>${escape(d.message)}</p><p class="mo-status" role="status" data-connection></p>
        <button class="mo-primary" type="submit" ${d.busy ? "disabled" : ""}>${d.busy ? "접수 확인 중…" : locked ? "같은 요청으로 접수 재확인" : "견적 요청 접수"}</button></div></form>`;
  }
  /* 공개 견적에만 있는 선택 칸: 예산(모든 품목), 행사명·디자인·문구(행사 인쇄물) */
  const publicExtraKeys = ["eventName", "design", "copy", "budget"];
  function publicExtraHTML(d) {
    const v = d.values;
    const budget = `<label class="mo-field mo-budget"><span>예산 <small>선택</small></span><input data-value="budget" maxlength="60" value="${escape(v.budget)}" placeholder="예) 50만 원 안쪽, 예산 확정 전"><small>정해진 예산이 있다면 적어 주세요. 그 안에서 맞출 수 있는 사양으로 함께 제안해 드려요.</small></label>`;
    if (d.product !== "events") return budget;
    const designs = ["디자인까지 맡기기 (문구·로고만 보냄)", "인쇄용 파일이 있음", "상담 후 결정"];
    return `<div class="mo-grid">
      <label class="mo-field"><span>행사명 <small>선택</small></span><input data-value="eventName" maxlength="80" value="${escape(v.eventName)}" placeholder="예) 2027학년도 신입생 입학식"></label>
      <label class="mo-field"><span>디자인 <small>선택</small></span><select data-value="design"><option value="">선택해 주세요</option>${designs.map(option => `<option ${option === v.design ? "selected" : ""}>${escape(option)}</option>`).join("")}</select></label></div>
      <label class="mo-field"><span>플래카드·배너에 넣을 문구 <small>선택</small></span><textarea data-value="copy" rows="3" maxlength="600" placeholder="예) 2027학년도 ○○고등학교 입학을 축하합니다 (아직 정해지지 않았다면 비워 두셔도 됩니다)">${escape(v.copy)}</textarea></label>
      ${budget}`;
  }
  function afterHTML(product) {
    const steps = {
      books: [["사양 확인·견적 회신", ""], ["표지·내지 파일 준비", "원고만 있다면 편집을 맡기셔도 돼요."], ["시안 확인", ""], ["인쇄·제본 후 배송", "결제 방법은 견적과 함께 안내해요."]],
      print: [["사양 확인·견적 회신", ""], ["인쇄 파일 준비", "파일이 없으면 디자인도 함께 상담해요."], ["시안 확인", ""], ["인쇄 후 배송", "결제 방법은 견적과 함께 안내해요."]],
      events: [["품목·일정 확인, 견적 회신", "행사일에서 거꾸로 일정을 잡아 드려요."], ["문구·디자인 시안", "디자인을 맡기시면 시안을 먼저 보내 드려요."], ["시안 확인 후 인쇄", ""], ["행사 전에 받기", "받는 곳과 시간은 견적 때 정해요."]]
    }[product];
    if (!steps) return "";
    return `<aside class="mo-after" aria-label="보낸 뒤 진행 순서"><strong>보낸 뒤에는</strong>
      <ol class="mo-book-flow">${steps.map(([title, hint]) => `<li>${escape(title)}${hint ? `<small>${escape(hint)}</small>` : ""}</li>`).join("")}</ol>
      <p class="mo-help">금액과 제작 가능 여부는 보내 주신 사양을 확인한 뒤 안내합니다. 견적을 받아 보시는 데는 비용이 들지 않아요.</p></aside>`;
  }
  /* 용도별 추천 조합(절약·추천·업그레이드): 데이터는 assets/js/recommend.js */
  function recommendModel(d) {
    const R = window.MovimentoRecommend;
    if (!publicQuote || !R) return null;
    const model = R.modelFor(d.product, d.product === "print" ? d.values.kind : "");
    if (!model) return null;
    const use = model.uses.find(entry => entry.id === d.recUse) || model.uses[0];
    return { R, model, use };
  }
  function recommendHTML(d) {
    if (publicQuote && d.product === "print" && !d.values.kind) return '<p class="rc-wait">품목을 고르면 용도에 맞는 추천 조합이 여기에 나타나요.</p>';
    const found = recommendModel(d);
    if (!found) return "";
    return found.R.panel(d.product, d.product === "print" ? d.values.kind : "", { use: d.recUse, applied: d.recApplied, skip: "사양을 이미 정하셨다면 바로 작성" });
  }
  function applyRecommendation(d, use, tier) {
    const v = tier.values;
    if (d.product === "events") {
      d.items = v.items.map(entry => ({ ...entry }));
      if (d.recNote) d.values.note = (d.values.note || "").replace(d.recNote, "").replace(/\n{2,}/g, "\n").trim();
      d.recNote = v.note || "";
      if (d.recNote) d.values.note = [(d.values.note || "").trim(), d.recNote].filter(Boolean).join("\n");
    } else Object.assign(d.values, v);
    d.rec = use.label + " · " + tier.name; d.recApplied = use.id + ":" + tier.key; d.recEdited = false;
    d.stockOpen = undefined;
    if (v.endpapers || v.foil) d.advancedOpen = true;
    updateSelections(d);
  }
  function samplePreview(d) {
    if (d.guideTitle) return `<aside class="mo-sample mo-guide-note"><div><strong>추천 사양 · ${escape(d.guideTitle)}</strong><p>선택한 구성으로 시작합니다. 원고에 맞춰 아래 사양을 바꿀 수 있습니다.</p></div></aside>`;
    if (d.guideUnavailable) return '<p class="mo-stock-hint" role="status">이 추천 조합을 현재 선택할 수 없습니다. 아래에서 제작 사양을 직접 선택해 주세요.</p>';
    if (!d.sample) return "";
    const book = d.product === "books";
    const eventFiles = { screening:"event-poster-film", banner:"event-banner", poster:"event-poster-concert", program:"event-program", placard:"event-placard" };
    const file = book ? "book-anthology.webp" : (eventFiles[d.section] || "event-poster-film") + ".webp";
    const detail = book ? "견본의 천 표지와 박 가공을 원하시면 요청 사항에 적어주세요. 제작 가능 여부와 비용을 견적에서 안내합니다." :
      d.section === "screening" ? "현수막·세로 배너·식순지의 예시 구성입니다. 행사에 맞게 품목과 규격, 수량을 바꿀 수 있습니다." : "선택한 견본을 참고해 제작합니다. 함께 필요한 인쇄물도 추가할 수 있습니다.";
    return `<aside class="mo-sample"><img src="assets/img/demo/s/${file}" alt="" width="100" height="80"><div><strong>참고 견본 · ${escape(d.sample)}</strong><p>${detail}</p></div></aside>`;
  }
  function sync(form, d) {
    for (const input of form.querySelectorAll("[data-value]")) d.values[input.dataset.value] = input.value;
    if (d.items) {
      for (const row of form.querySelectorAll("[data-event-line]")) {
        const entry = d.items[Number(row.dataset.eventLine)];
        for (const input of row.querySelectorAll("[data-item-value]")) entry[input.dataset.itemValue] = input.value;
      }
    }
    for (const unknown of form.querySelectorAll("[data-number-unknown]")) {
      const key = unknown.dataset.numberUnknown;
      const number = form.querySelector('[data-value="' + CSS.escape(key) + '"]');
      number.disabled = unknown.checked;
      if (unknown.checked) d.values[key] = "미정";
    }
  }
  function payload(d) {
    const specs = {};
    for (const field of fieldsFor(d.product, d.values)) {
      if (d.items && field.key !== "deadline") continue;
      const current = (d.values[field.key] || "").trim();
      if (current) specs[field.key] = current;
    }
    if (d.items) specs.items = d.items.map(entry => ({ kind: entry.kind.trim(), size: entry.size.trim(), quantity: entry.quantity.trim() }));
    if (d.sample) specs.sample = d.sample;
    if (d.rec) specs.recommend = d.rec + (d.recEdited ? " (이후 일부 수정)" : "");
    if (publicQuote) for (const key of publicExtraKeys) { const value = (d.values[key] || "").trim(); if (value) specs[key] = value; }
    const request = { product: d.product, specs, note: (d.values.note || "").trim() };
    return publicQuote ? request : { ...request, name: d.values.name.trim(), email: d.values.email.trim(), requestKey: d.key };
  }
  function checkedRecord(data, expectedId) {
    if (!data || typeof data.id !== "string" || !data.id || !Object.hasOwn(products, data.product) || typeof data.status !== "string" || (expectedId && data.id !== expectedId)) throw new Error("주문 응답을 확인하지 못했습니다.");
    return data;
  }
  function syncReceipt(record, token) {
    for (const draft of drafts.values()) {
      if (draft.record?.id === record.id && draft.key === token) draft.record = record;
    }
  }
  async function createOrder(d) {
    if (d.busy) return;
    d.busy = true; d.message = ""; repaint(d);
    try {
      await checkServer(Boolean(d.sample || d.items));
      if (!d.body) {
        await checkPdf(d.file);
        d.key = randomKey();
        d.body = payload(d);
      }
      const data = await post("orders", d.body);
      d.record = checkedRecord(data);
    } catch (error) {
      if ([400, 413, 422].includes(error.status)) { d.body = null; d.key = ""; }
      d.message = errorText(error) + (d.body ? " 입력한 내용은 보관 중입니다. 같은 요청으로 접수를 다시 확인할 수 있습니다." : "");
    } finally { d.busy = false; repaint(d); }
    if (d.record && d.file && !d.record.file) await upload(d);
  }
  async function upload(d) {
    if (!d.file || !d.record || d.uploading) return;
    d.uploading = true; d.fileMessage = ""; repaint(d);
    try {
      await checkPdf(d.file);
      const id = d.record.id;
      // An acknowledged upload confirms this particular file, including an idempotent retry.
      d.record = checkedRecord(await request("orders/" + encodeURIComponent(id) + "/file", {
        method: "POST", headers: { "Content-Type": "application/pdf", Authorization: "Bearer " + d.key }, body: d.file
      }), id);
      if (!d.record.file) throw new Error("파일 저장을 확인하지 못했습니다.");
      d.file = null;
    } catch (error) {
      d.fileMessage = "주문은 접수되었습니다. PDF 첨부 상태를 확인하지 못했습니다. " + errorText(error);
    } finally {
      d.uploading = false; repaint(d);
    }
  }
  function credentials(record, token) {
    return `<dl class="mo-credentials"><div><dt>주문번호</dt><dd>${escape(record.id)}</dd></div><div><dt>조회키</dt><dd>${escape(token)}</dd></div></dl>`;
  }
  function receipt(d) {
    return `<section class="mo-panel"><div class="mo-section"><h2>주문 조회 정보</h2>
      <p class="mo-help">아래 두 값을 따로 보관해 주세요. 다음에 견적을 확인하고 구매를 확정할 때 필요합니다.</p>
      ${credentials(d.record, d.key)}
      <div class="mo-buttons"><button type="button" class="mo-outline" data-copy>번호·조회키 복사</button><a class="mo-primary" href="#orders" data-open-order>이 주문 조회</a></div>
      <p class="mo-status" data-copy-status role="status"></p></div>
      <div class="mo-section"><h2>요청 내역</h2>${summary(d.record)}
        ${d.uploading ? '<p class="mo-help" role="status">참고 PDF를 첨부하는 중입니다.</p>' : ""}
        ${d.fileMessage ? `<p class="mo-status" role="status">${escape(d.fileMessage)}</p><div class="mo-buttons"><button class="mo-outline" type="button" data-retry-file>PDF 첨부 재시도</button><label class="mo-field"><span>다른 PDF 선택</span><input type="file" data-choose-file accept=".pdf,application/pdf"></label></div>` : ""}
      </div><div class="mo-submit mo-buttons">${reviewButton(d.uploading)}<button type="button" class="mo-link" data-new ${d.uploading ? "disabled" : ""}>새 견적 요청 작성</button></div></section>`;
  }
  function specRows(record, sharing = false) {
    const product = products[record.product];
    const specs = record.specs || {};
    const fields = [...fieldsFor(record.product, specs)];
    const knownKeys = new Set(["items", "sample", ...fields.map(field => field.key)]);
    for (const key of Object.keys(specs)) {
      if (!knownKeys.has(key) && (!sharing || Object.hasOwn(labels, key))) fields.push({ key, label: labels[key] || key });
    }
    const eventRows = (specs.items || []).map((entry, index) => ["품목 " + (index + 1), `${entry.kind} · ${entry.size} · ${entry.quantity}개`]);
    return [["주문 상품", product.name], ["참고 견본", specs.sample], ...eventRows, ...fields.filter(field => specs[field.key]).map(field => {
      const value = specs[field.key];
      const match = field.options?.find(option => optionValue(option) === value);
      let display = match ? optionText(match) : value;
      if (field.unit && /^\d+$/.test(value)) display += field.unit;
      return [field.label, display];
    })];
  }
  function definitionList(rows, className) {
    return `<dl class="${className}">${rows.filter(row => row[1]).map(([label, value]) => `<div><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`).join("")}</dl>`;
  }
  function summary(record) {
    return definitionList([...specRows(record), ["주문자", record.name], ["이메일", record.email], ["요청 사항", record.note], ["참고 파일", record.file ? "PDF 첨부 완료" : "첨부 없음"]], "mo-summary");
  }
  /* 사양을 메일 본문에 그대로 담습니다. 한글은 주소로 바뀌면 길어져서, 길면 뒤쪽을 줄이고 전체는 '내용 복사'로 안내합니다. */
  function quoteMailDraft(record) {
    const specs = record.specs || {};
    const work = String(specs.title || specs.name || "").trim().slice(0, 40);
    const name = products[record.product]?.name || "제작";
    const subject = "[제작 견적 문의] " + name + (work ? " · " + work : "");
    const head = "견적을 요청드립니다.\n\n";
    const tail = "\n\n연락처:\n기관·회사명:\n";
    /* 한글은 주소로 바뀌면 길어지므로 '표지'·'내지' 항목은 한 줄로 묶어 짧게 만듭니다. */
    const lines = [], groups = new Map();
    for (const [label, value] of [...specRows(record, true), ["요청 사항", record.note]].filter(row => row[1])) {
      const part = /^(표지|내지)\s*(.*)$/.exec(label);
      if (part && part[2]) {
        if (!groups.has(part[1])) { groups.set(part[1], []); lines.push(groups.get(part[1])); groups.get(part[1]).label = part[1]; }
        groups.get(part[1]).push(value);
      } else lines.push(label + ": " + value);
    }
    const rows = lines.map(line => Array.isArray(line) ? line.label + ": " + line.join(" / ") : line);
    const full = head + rows.join("\n") + tail;
    const more = "\n…(길어서 일부만 담았습니다. 전체 내용은 '내용 복사'로 붙여넣어 주세요.)";
    let core = rows.join("\n"), cut = false;
    const make = () => "mailto:movi261216@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(head + core + (cut ? more : "") + tail);
    while (make().length > 2000 && core.length > 40) {
      const at = core.lastIndexOf("\n", Math.floor(core.length * .85));
      core = core.slice(0, at > 0 ? at : Math.floor(core.length * .85));
      cut = true;
    }
    return { href: make(), cut, full };
  }
  function reviewButton(busy) {
    return `<button type="button" class="mo-outline" data-review-sheet aria-haspopup="dialog" ${busy ? "disabled" : ""}>제작 사양서 인쇄·PDF</button>`;
  }
  function reviewSheet(record, includeScope) {
    if (publicQuote) return `<article class="mo-review-sheet"><header><span>모비멘토 주식회사</span><h1>견적 요청용 제작 사양서</h1>
      <p>고객 작성용 · movi261216@gmail.com으로 보내주세요.</p></header>
      <div class="mo-review-total"><div><strong>금액 안내</strong><h2>제작 사양 검토 후 확정</h2></div></div>
      <section><h2>요청한 제작 사양</h2>${definitionList([...specRows(record, true), ["요청 사항", record.note]], "mo-review-specs")}</section></article>`;
    const issued = record.status !== "received" && Number.isSafeInteger(record.quote?.amount) && record.quote.amount > 0;
    const timestamp = new Date(record.updatedAt || record.createdAt);
    const asOf = Number.isFinite(timestamp.getTime()) ? new Intl.DateTimeFormat("ko-KR", {dateStyle:"long", timeZone:"Asia/Seoul"}).format(timestamp) : "";
    const status = states[record.status] || record.status;
    const approved = ["ordered","paid","production","dispatched"].includes(record.status);
    return `<article class="mo-review-sheet"><header><span>모비멘토 주식회사</span><h1>제작 사양서</h1>
      <p>${escape(record.id)}${asOf ? " · " + escape(asOf) + " 기준" : ""}</p></header>
      <div class="mo-review-total"><div><strong>${escape(status)}</strong><h2>${issued ? (approved ? "구매 확정 금액" : "제안 견적") : "견적 금액"}</h2></div>
      <p>${issued ? money(record.quote.amount) : record.status === "received" ? "견적 발행 전" : "견적 확인 필요"}</p></div>
      ${includeScope && issued && record.quote.description ? `<section class="mo-review-scope"><h2>견적 설명</h2><p>${escape(record.quote.description)}</p></section>` : ""}
      <section><h2>요청한 제작 사양</h2>${definitionList(specRows(record, true), "mo-review-specs")}</section></article>`;
  }
  function bindReview(main, shell, record) {
    const button = shell.querySelector("[data-review-sheet]");
    const output = document.createElement("div");
    output.className = "mo-print-output";
    output.innerHTML = reviewSheet(record, false);
    main.append(output);
    const open = () => {
      const dialog = document.createElement("dialog");
      dialog.className = "mo-review-dialog";
      dialog.setAttribute("aria-label", "제작 사양서 미리보기");
      const draft = publicQuote ? quoteMailDraft(record) : null;
      dialog.innerHTML = publicQuote ? `<div class="mo-review-toolbar"><strong>보낼 내용 확인</strong>
        <div><button type="button" data-close-sheet>닫기</button><button type="button" data-send-mail>메일 앱 열기</button></div></div>
        <div class="mo-mailnote"><p><b>메일 앱 열기</b>를 누르고, 메일 앱에서 <b>보내기</b>를 누르면 끝이에요. 아래 내용이 메일 본문에 담깁니다. 메일 앱에서 보내기를 눌러야 접수됩니다.</p>
          <p class="mo-mailalt"><button type="button" data-copy-mail>내용 복사</button><button type="button" data-print-sheet>PDF로 저장 (선택)</button></p>
          <p class="mo-status" role="status" data-mail-status>${draft.cut ? "내용이 길어 메일에는 일부만 담깁니다. '내용 복사'로 전체를 붙여넣어 주세요." : ""}</p></div>
        <div class="mo-review-preview"></div>` : `<div class="mo-review-toolbar"><strong>인쇄 미리보기</strong>
        <div><button type="button" data-close-sheet>닫기</button><button type="button" data-print-sheet>인쇄·PDF 저장</button></div></div>
        ${record.status !== "received" && record.quote?.description ? '<label class="mo-review-option"><input type="checkbox" data-review-scope> 견적 설명 포함</label>' : ""}
        <div class="mo-review-preview"></div>`;
      shell.append(dialog);
      const preview = dialog.querySelector(".mo-review-preview");
      preview.innerHTML = output.innerHTML;
      const scope = dialog.querySelector("[data-review-scope]");
      if (scope) scope.onchange = () => {
        output.innerHTML = reviewSheet(record, scope.checked);
        preview.innerHTML = output.innerHTML;
      };
      dialog.querySelector("[data-close-sheet]").onclick = () => dialog.close();
      dialog.querySelector("[data-print-sheet]").onclick = () => window.print();
      if (draft) {
        const note = dialog.querySelector("[data-mail-status]");
        dialog.querySelector("[data-send-mail]").onclick = () => {
          note.textContent = draft.cut ? "메일 앱을 엽니다. 내용이 길어 일부만 담겼어요. '내용 복사'로 전체를 붙여넣어 주세요." : "메일 앱을 엽니다. 메일 앱에서 '보내기'를 눌러야 접수됩니다. 열리지 않으면 '내용 복사' 후 메일에 붙여넣어 보내 주세요.";
          location.href = draft.href;
        };
        dialog.querySelector("[data-copy-mail]").onclick = async () => {
          try { await navigator.clipboard.writeText(draft.full); note.textContent = "내용을 복사했습니다. 아직 접수된 것은 아닙니다. 평소 쓰시는 메일에 붙여넣어 movi261216@gmail.com으로 보내 주세요."; }
          catch { note.textContent = "자동 복사가 되지 않았습니다. 아래 내용을 선택해 복사해 주세요."; }
        };
      }
      dialog.addEventListener("close", () => {
        if (publicQuote) output.remove();
        else output.innerHTML = reviewSheet(record, false);
        dialog.remove();
        if (button.isConnected) button.focus();
      }, {once:true});
      dialog.showModal();
    };
    if (publicQuote) open();
    else button.onclick = open;
  }
  function prepareLookup(id, token) {
    lookupEpoch++;
    Object.assign(lookupState, { id, token, record: null, message: "", busy: false, auto: true, delivery: {}, file: null, fileMessage: "" });
  }
  function mount(main, product, section = "", item = "") {
    if (!Object.hasOwn(products, product)) product = "books";
    if (item?.includes("%")) {
      try { item = decodeURIComponent(item); } catch { item = ""; }
    }
    const d = draftFor(product, section, item);
    const needsCatalog = product === "books" || product === "print";
    if (catalog && needsCatalog && !d.initialized) {
      if (product === "books") {
        const guide = section === "guide" ? window.MovimentoBookGuide : null;
        const suggested = guide?.defaults(item, catalog);
        /* 소개 페이지에서 오는 '용도-등급' 주소(예: memorial-up)는 추천 데이터에서 바로 채웁니다. */
        const R = section === "guide" ? window.MovimentoRecommend : null;
        const picked = /^(.+?)(?:-(save|rec|up))?$/.exec(item || "");
        const useRec = R && picked ? R.find("books", "", picked[1]) : null;
        const tierRec = useRec ? R.tiers(useRec).find(t => t.key === (picked[2] || "rec")) : null;
        if (suggested) {
          Object.assign(d.values, suggested);
          d.guideTitle = guide.title(item);
          d.rec = d.guideTitle;
          d.recUse = picked ? picked[1] : item;
          d.recApplied = d.recUse + ":" + (picked?.[2] || "rec");
        } else if (tierRec) {
          Object.assign(d.values, tierRec.values);
          d.rec = useRec.label + " · " + tierRec.name;
          d.recUse = useRec.id;
          d.recApplied = useRec.id + ":" + tierRec.key;
          if (tierRec.values.endpapers || tierRec.values.foil) d.advancedOpen = true;
        } else if (section === "guide") d.guideUnavailable = true;
        const bindings = listed("books")?.items || [];
        const selected = bindings.find(entry => entry.id === (section || "perfect"));
        if (selected) d.values.binding = selected.name;
      } else {
        const group = printGroups().find(entry => entry.id === section);
        if (group) {
          d.values.category = group.id;
          d.values.kind = group.items.find(entry => entry.id === item || entry.name === item)?.id || "";
        }
      }
      d.initialized = true;
      updateSelections(d);
    }
    const pending = needsCatalog && !catalog && !d.record;
    const loading = d.catalogError ? '<section class="mo-panel"><p role="status">제작 사양을 불러오지 못했습니다.</p><button type="button" class="mo-outline" data-reload-spec>다시 불러오기</button></section>' : '<section class="mo-panel" role="status">제작 사양을 불러오는 중입니다.</section>';
    const shell = frame(main, d.route, d.record ? "견적 요청이 접수됐습니다" : products[product].name + (publicQuote ? " 견적 사양 작성" : " 견적 요청"),
      publicQuote ? "사양을 고르고 메일로 보내 주세요. PDF는 필요 없습니다. 내용을 확인하고 견적을 회신합니다."
        : d.record ? "주문 조회에서 제작 범위와 최종 견적을 확인하세요." : "원하는 사양을 알려주세요. 모비멘토가 제작 범위와 총액을 제시하면 확인 후 구매를 확정할 수 있습니다.",
      d.record ? receipt(d) : pending ? loading : editor(d), d);
    if (!shell) return;
    if (pending) {
      if (d.catalogError) {
        shell.querySelector("[data-reload-spec]").onclick = () => { d.catalogError = false; repaint(d); };
      } else {
        loadCatalog().then(() => repaint(d)).catch(() => { d.catalogError = true; repaint(d); });
      }
      return;
    }
    if (d.record) {
      bindReview(main, shell, d.record);
      shell.querySelector("[data-open-order]").onclick = () => prepareLookup(d.record.id, d.key);
      shell.querySelector("[data-copy]").onclick = async () => {
        const feedback = shell.querySelector("[data-copy-status]");
        try {
          await navigator.clipboard.writeText("모비멘토 주문번호 " + d.record.id + "\n조회키 " + d.key);
          feedback.textContent = "주문번호와 조회키를 복사했습니다.";
        } catch {
          const selection = getSelection(), range = document.createRange();
          range.selectNodeContents(shell.querySelector(".mo-credentials"));
          selection.removeAllRanges(); selection.addRange(range);
          feedback.textContent = "조회 정보를 선택했습니다. 복사 명령으로 보관해 주세요.";
        }
      };
      shell.querySelector("[data-new]").onclick = () => {
        drafts.delete(d.route);
        mount(main, product, section, item);
      };
      const retry = shell.querySelector("[data-retry-file]"), choose = shell.querySelector("[data-choose-file]");
      if (retry) retry.onclick = () => upload(d);
      if (choose) choose.onchange = () => { if (choose.files[0]) { d.file = choose.files[0]; upload(d); } };
      return;
    }
    connectionNote(shell, d);
    const form = shell.querySelector("[data-create]");
    if (product === "events") {
      form.addEventListener("click", event => {
        const button = event.target.closest("[data-add-item],[data-remove-item]");
        if (!button || d.busy || d.body) return;
        sync(form, d);
        if (!d.items) d.items = [{ kind: d.values.kind || "", size: d.values.size || "", quantity: d.values.quantity || "" }];
        let focusTarget;
        if (button.hasAttribute("data-add-item") && d.items.length < maxEventItems) {
          d.items.push({ kind: "", size: "", quantity: "" });
          focusTarget = d.items.length - 1;
        } else if (button.hasAttribute("data-remove-item") && d.items.length > 1) {
          const index = Number(button.dataset.removeItem);
          d.items.splice(index, 1);
          focusTarget = Math.min(index, d.items.length - 1);
        } else return;
        form.querySelector("[data-specification]").innerHTML = specification(d);
        connectionNote(shell, d);
        form.querySelector(`[data-event-line="${focusTarget}"] select`)?.focus();
      });
    }
    form.oninput = () => { if (!d.busy && !d.body) sync(form, d); };
    form.addEventListener("toggle", event => {
      if (event.target.matches("[data-advanced]") && event.target.isConnected) d.advancedOpen = event.target.open;
      if (event.target.matches("[data-stock]") && event.target.isConnected) d.stockOpen = event.target.open;
    }, true);
    form.onchange = event => {
      const key = event.target.dataset.value;
      const bookQuote = publicQuote && product === "books";
      const changesChoices = bookQuote ? ["size", "coating", "binding"].includes(key) :
        ["category", "binding", "coverPaper", "innerPaper", "paper", product === "print" ? "kind" : "size"].includes(key);
      if (d.busy || d.body || !needsCatalog || !changesChoices) return;
      sync(form, d);
      if (product === "print" && (key === "category" || key === "kind")) {
        const keep = new Set(["name", "email", "note", "deadline", "quantity", "category", ...publicExtraKeys, ...(key === "kind" ? ["kind"] : [])]);
        for (const saved of Object.keys(d.values)) if (!keep.has(saved)) delete d.values[saved];
      } else if (key === "binding" && !bookQuote) {
        for (const saved of ["coverPaper", "coverWeight", "innerPaper", "innerWeight", "coating"]) delete d.values[saved];
      }
      updateSelections(d);
      const active = document.activeElement === event.target;
      form.querySelector("[data-specification]").innerHTML = specification(d);
      if (active) form.querySelector('[data-value="' + key + '"]')?.focus({ preventScroll: true });
    };
    if (publicQuote) {
      const panel = () => form.querySelector("[data-recommend]");
      const repaintPanel = () => { const target = panel(); if (!target) return; const wasOpen = target.querySelector(".rc-compare")?.open; target.innerHTML = recommendHTML(d); if (wasOpen) target.querySelector(".rc-compare").open = true; };
      form.addEventListener("click", event => {
        if (event.target.closest("[data-rc-skip]")) {
          const target = form.querySelector("[data-specification]");
          const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
          target?.closest(".mo-section")?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
          target?.querySelector("input:not([type=checkbox]),select")?.focus({ preventScroll: true });
          return;
        }
        const useButton = event.target.closest("[data-rc-use]");
        const applyButton = event.target.closest("[data-rc-apply]");
        if (!useButton && !applyButton) return;
        const found = recommendModel(d);
        if (!found) return;
        if (useButton) {
          d.recUse = useButton.dataset.rcUse; d.recApplied = "";
          repaintPanel();
          panel()?.querySelector(`[data-rc-use="${CSS.escape(d.recUse)}"]`)?.focus({ preventScroll: true });
          return;
        }
        const tier = found.R.tiers(found.use).find(entry => entry.key === applyButton.dataset.rcApply);
        if (!tier) return;
        sync(form, d);
        applyRecommendation(d, found.use, tier);
        form.querySelector("[data-specification]").innerHTML = specification(d);
        const noteBox = form.querySelector('[data-value="note"]');
        if (noteBox) noteBox.value = d.values.note || "";
        repaintPanel();
        const missing = [...form.querySelectorAll("[data-value][required]:enabled,[data-item-value][required]:enabled")].filter(input => !input.value.trim())
          .map(input => input.closest("label")?.querySelector("span")?.firstChild?.textContent?.trim()).filter(Boolean);
        const done = panel()?.querySelector("[data-rc-done]");
        if (done) done.textContent = "‘" + tier.name + "’ 조합을 아래 사양에 채웠어요." + (missing.length ? " 이제 " + [...new Set(missing)].join("·") + "만 입력하면 됩니다." : " 바로 ‘보낼 내용 확인’으로 가셔도 돼요.");
        const target = form.querySelector("[data-specification]");
        const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
        target.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
      });
      form.addEventListener("click", event => {
        const button = event.target.closest("[data-addon]");
        if (!button || d.busy || d.body) return;
        const key = button.dataset.addon;
        sync(form, d);
        toggleAddon(d, key);
        updateSelections(d);
        if (d.rec) d.recEdited = true;
        if (d.recApplied) { d.recApplied = ""; repaintPanel(); }
        form.querySelector("[data-specification]").innerHTML = specification(d);
        form.querySelector('[data-addon="' + key + '"]')?.focus({ preventScroll: true });
      });
      form.addEventListener("change", event => {
        const box = form.querySelector("[data-addons]");
        if (box && event.target.dataset.value) box.innerHTML = addonHTML(d);
        if (event.target.closest("[data-recommend]")) return;
        const key = event.target.dataset.value || event.target.dataset.itemValue;
        const notSpec = ["quantity", "pages", "title", "deadline", "note", "kind", "name", "email", ...publicExtraKeys].includes(key) && !(product === "events" && key === "kind");
        if (product === "print" && key === "kind") { d.recUse = ""; d.rec = ""; d.recEdited = false; d.recApplied = ""; repaintPanel(); return; }
        if (notSpec) return;
        if (d.rec && !d.recEdited) d.recEdited = true;
        if (d.recApplied) { d.recApplied = ""; repaintPanel(); }
      });
    }
    const message = shell.querySelector("[data-message]");
    if (publicQuote) {
      form.onsubmit = event => {
        event.preventDefault();
        sync(form, d);
        const empty = [...form.querySelectorAll("[data-value][required]:enabled,[data-item-value][required]:enabled")].find(input => !input.value.trim());
        if (empty) {
          const name = empty.closest("label")?.querySelector("span")?.firstChild?.textContent?.trim();
          empty.focus(); message.textContent = (name ? "‘" + name + "’ " : "") + "항목을 입력해 주세요. 필수 항목만 채우면 됩니다."; return;
        }
        const issue = product === "books" ? bookIssue(d.values) : product === "print" ? printIssue(d.values) : "";
        if (issue) { message.textContent = issue; form.querySelector('[data-value="quantity"]')?.focus(); return; }
        message.textContent = "";
        bindReview(main, shell, payload(d));
      };
      return;
    }
    const file = shell.querySelector("[data-pdf]");
    const fileName = shell.querySelector("[data-filename]"), remove = shell.querySelector("[data-remove]");
    file.onchange = () => {
      const candidate = file.files[0];
      if (!candidate) return;
      const problem = pdfIssue(candidate);
      if (problem) { d.file = null; file.value = ""; fileName.textContent = ""; remove.hidden = true; message.textContent = problem; return; }
      d.file = candidate; fileName.textContent = "선택한 파일 · " + candidate.name; remove.hidden = false; message.textContent = "";
    };
    remove.onclick = () => { d.file = null; file.value = ""; fileName.textContent = ""; remove.hidden = true; };
    form.onsubmit = event => {
      event.preventDefault();
      if (d.busy) return;
      if (!d.body) {
        sync(form, d);
        const empty = [...form.querySelectorAll("[data-value][required]:enabled,[data-item-value][required]:enabled")].find(input => !input.value.trim());
        if (empty) { empty.focus(); message.textContent = "필수 항목을 입력해 주세요."; return; }
      }
      createOrder(d);
    };
  }
  function lookupForm(s) {
    return `<form class="mo-panel" data-find><div class="mo-section"><h2>주문 조회 정보</h2>
      <label class="mo-field"><span>주문번호</span><input name="orderId" required maxlength="80" autocomplete="off" spellcheck="false" value="${escape(s.id)}"></label>
      <label class="mo-field"><span>조회키</span><input name="token" type="password" required autocomplete="off" spellcheck="false" maxlength="128" value="${escape(s.token)}"></label></div>
      <div class="mo-submit"><p class="mo-status" role="status" data-find-status>${escape(s.message)}</p><p class="mo-status" role="status" data-connection></p>
      <button class="mo-primary" type="submit" ${s.busy ? "disabled" : ""}>${s.busy ? "조회 중…" : "주문 조회"}</button></div></form>`;
  }
  function availablePayment(payment) {
    const methods = {};
    if (typeof payment?.url === "string") {
      try { const url = new URL(payment.url); if (url.protocol === "https:" && !url.username && !url.password) methods.url = url.href; } catch {}
    }
    if (payment?.bank && payment?.account && payment?.holder) methods.transfer = `${escape(payment.bank)} · ${escape(payment.account)}<br>예금주 ${escape(payment.holder)}`;
    return methods;
  }
  function physical(product) { return ["books", "events", "print"].includes(product); }
  function deliveryFields(d) {
    const shipping = d.method === "shipping";
    return `<fieldset class="mo-delivery"><legend>수령 방법</legend><div class="mo-radios">
      <label><input name="method" type="radio" required value="shipping" ${shipping ? "checked" : ""}>배송 받기</label>
      <label><input name="method" type="radio" required value="arrange" ${d.method === "arrange" ? "checked" : ""}>별도 수령 협의</label></div>
      <fieldset class="mo-locked" data-address ${shipping ? "" : "hidden disabled"}><div class="mo-grid">
      <label class="mo-field"><span>받는 분</span><input name="recipient" required maxlength="100" autocomplete="shipping name" value="${escape(d.recipient)}"></label>
      <label class="mo-field"><span>배송 연락처</span><input name="phone" type="tel" required maxlength="35" autocomplete="shipping tel" value="${escape(d.phone)}"></label></div>
      <label class="mo-field"><span>배송 주소</span><textarea name="address" required maxlength="500" rows="2" autocomplete="shipping street-address" placeholder="도로명·건물번호와 상세주소">${escape(d.address)}</textarea></label></fieldset></fieldset>`;
  }
  function purchasePanel(r, s) {
    const q = r.quote;
    const hasQuote = Number.isSafeInteger(q?.amount) && q.amount > 0 && typeof q.description === "string" && q.description.trim();
    const eligible = r.status === "quoted" && hasQuote && Number.isInteger(r.quoteVersion) && r.quoteVersion > 0;
    const payment = r.status === "ordered" ? availablePayment(r.payment) : null;
    return `<section class="mo-panel"><div class="mo-section"><div class="mo-overview"><span>${escape(r.id)}</span><strong>${escape(states[r.status] || r.status)}</strong></div>
      ${r.status === "received" ? '<h2>견적을 준비하고 있습니다</h2><p class="mo-help">견적이 등록되면 여기에서 제작 범위와 총액을 확인할 수 있습니다.</p>' : ""}
      ${hasQuote ? `<h2>최종 견적</h2><div class="mo-amount"><strong>${money(q.amount)}</strong><span>부가세·배송비 포함</span></div><h3 class="mo-subhead">제작 범위</h3><p class="mo-scope">${escape(q.description)}</p>` : ""}
      ${r.status === "quoted" && !eligible ? '<p class="mo-help">견적 정보를 확인 중입니다. 새로 조회한 뒤 금액과 제작 범위를 확인해 주세요.</p>' : ""}
      ${eligible ? `<form data-accept>${physical(r.product) ? deliveryFields(s.delivery) : ""}<label class="mo-consent"><input type="checkbox" required ${s.busy ? "disabled" : ""}><span>제작 범위와 최종 금액 <b>${money(q.amount)}</b>을 확인했으며 이 견적으로 구매를 확정합니다.</span></label>
        <button type="submit" class="mo-primary" ${s.busy ? "disabled" : ""}>${s.busy ? "확인 중…" : "구매 확정"}</button></form>` : ""}
      ${r.delivery ? `<h3 class="mo-subhead">수령 정보</h3><p class="mo-scope">${r.delivery.method === "arrange" ? "별도 수령 협의" : `${escape(r.delivery.recipient)} · ${escape(r.delivery.phone)}<br>${escape(r.delivery.address)}`}</p>` : ""}
      ${r.status === "ordered" ? `<h3 class="mo-subhead">결제 안내</h3>${payment.url ? `<a class="mo-primary" href="${escape(payment.url)}" target="_blank" rel="noopener noreferrer">결제 페이지 열기</a>` : ""}${payment.transfer ? `<p class="mo-scope">${payment.transfer}</p>` : ""}${!payment.url && !payment.transfer ? '<p class="mo-help">구매가 확정되었습니다. 현재 등록된 결제수단이 없습니다. 안내가 등록되면 이곳에서 확인할 수 있습니다.</p>' : ""}` : ""}
      <p class="mo-status" data-result-status role="status">${escape(s.message)}</p></div>
      ${r.status === "received" ? `<div class="mo-section"><h2>참고 PDF</h2><p class="mo-help">${r.file ? "PDF가 등록되어 있습니다. 새 파일을 올리면 기존 파일을 교체합니다." : "원고나 참고자료가 준비되면 견적을 받기 전까지 PDF 한 개를 올릴 수 있습니다."}</p>
        <label class="mo-field"><span>${r.file ? "교체할 파일" : "첨부할 파일"} <small>최대 8MB</small></span><input type="file" data-later-file accept=".pdf,application/pdf" ${s.busy ? "disabled" : ""}></label>
        <p class="mo-help" data-later-name>${s.file ? "선택한 파일 · " + escape(s.file.name) : ""}</p><button class="mo-outline" type="button" data-save-file ${s.busy || !s.file ? "disabled" : ""}>${r.file ? "선택한 PDF로 교체" : "PDF 첨부"}</button>
        <p class="mo-status" data-file-status role="status">${escape(s.fileMessage)}</p></div>` : ""}
      <details class="mo-section"><summary>요청한 제작 사양</summary>${summary(r)}</details>
      <div class="mo-submit mo-buttons">${reviewButton(s.busy)}<button type="button" data-refresh class="mo-outline" ${s.busy ? "disabled" : ""}>상태 새로고침</button><button class="mo-link" type="button" data-other ${s.busy ? "disabled" : ""}>다른 주문 조회</button></div></section>`;
  }
  async function fetchRecord(s, accepting = false) {
    if (s.busy) return;
    const { id, token, record } = s;
    const epoch = lookupEpoch;
    const same = () => lookupEpoch === epoch && s.id === id && s.token === token;
    s.busy = true; s.message = ""; repaint(s);
    try {
      await checkServer();
      let data;
      if (accepting) {
        const acceptBody = { id, token, amount: record.quote.amount, quoteVersion: record.quoteVersion };
        if (physical(record.product)) acceptBody.delivery = s.delivery.method === "shipping" ? { ...s.delivery } : { method: "arrange" };
        try { data = await post("orders/accept", acceptBody); }
        catch (error) {
          // A revised quote or a lost response must be reconciled before another decision.
          data = await post("orders/lookup", { id, token });
          if (same() && data?.status === "quoted") s.message = error.status === 409 ? "견적이 변경되었습니다. 새 금액과 범위를 확인한 뒤 다시 동의해 주세요." : errorText(error) + " 현재 견적을 확인한 뒤 다시 시도해 주세요.";
        }
      } else data = await post("orders/lookup", { id, token });
      const verified = checkedRecord(data, id);
      if (same()) {
        s.record = verified;
        syncReceipt(verified, token);
        if (verified.status !== "received") { s.file = null; s.fileMessage = ""; }
      }
    } catch (error) {
      if (same()) {
        if (error.status === 404 || accepting) s.record = null;
        s.message = errorText(error) + (accepting ? " 구매 확정 여부를 다시 조회해 주세요." : "");
      }
    } finally { if (same()) { s.busy = false; repaint(s); } }
  }
  async function saveLaterFile(s) {
    if (s.busy || !s.file || s.record?.status !== "received") return;
    const { id, token, file } = s, epoch = lookupEpoch;
    s.busy = true; s.fileMessage = ""; repaint(s);
    try {
      await checkPdf(file); await checkServer();
      const data = checkedRecord(await request("orders/" + encodeURIComponent(id) + "/file", {
        method: "POST", headers: { "Content-Type": "application/pdf", Authorization: "Bearer " + token }, body: file
      }), id);
      if (!data.file) throw new Error("PDF 저장을 확인할 수 없습니다.");
      if (lookupEpoch === epoch) { s.record = data; syncReceipt(data, token); s.file = null; s.fileMessage = "PDF 등록을 확인했습니다."; }
    } catch (error) {
      if (lookupEpoch === epoch) s.fileMessage = errorText(error) + " 현재 주문 상태를 조회하거나 같은 파일로 다시 시도해 주세요.";
    } finally { if (lookupEpoch === epoch) { s.busy = false; repaint(s); } }
  }
  function lookup(main) {
    const s = lookupState;
    const shell = frame(main, "#orders", "주문 조회", "접수할 때 받은 주문번호와 조회키로 견적, 결제와 제작 상태를 확인하세요.", s.record ? purchasePanel(s.record, s) : lookupForm(s), s);
    if (!shell) return;
    if (s.record) {
      bindReview(main, shell, s.record);
      if (!catalog && !s.catalogTried && ["books", "print"].includes(s.record.product)) {
        s.catalogTried = true;
        loadCatalog().then(() => repaint(s)).catch(() => {});
      }
      shell.querySelector("[data-other]").onclick = () => {
        lookupEpoch++;
        Object.assign(s, { id: "", token: "", record: null, message: "", busy: false, auto: false, delivery: {}, file: null, fileMessage: "" }); repaint(s);
      };
      shell.querySelector("[data-refresh]").onclick = () => fetchRecord(s);
      const later = shell.querySelector("[data-later-file]");
      if (later) {
        const save = shell.querySelector("[data-save-file]");
        later.onchange = () => {
          const file = later.files[0];
          if (!file) return;
          const issue = pdfIssue(file);
          s.file = issue ? null : file; s.fileMessage = issue;
          shell.querySelector("[data-later-name]").textContent = s.file ? "선택한 파일 · " + s.file.name : "";
          shell.querySelector("[data-file-status]").textContent = issue;
          save.disabled = !s.file;
        };
        save.onclick = () => saveLaterFile(s);
      }
      const accept = shell.querySelector("[data-accept]");
      if (accept) {
        const fields = accept.elements;
        const address = accept.querySelector("[data-address]");
        function rememberDelivery() {
          if (!address) return;
          const shipping = fields.method.value === "shipping";
          s.delivery = { method: fields.method.value, recipient: fields.recipient.value.trim(), phone: fields.phone.value.trim(), address: fields.address.value.trim() };
          address.disabled = !shipping; address.hidden = !shipping;
          for (const key of ["recipient", "phone", "address"]) fields[key].setCustomValidity("");
        }
        if (s.busy) accept.querySelectorAll("input,textarea").forEach(input => input.disabled = true);
        accept.oninput = rememberDelivery;
        accept.onsubmit = event => {
          event.preventDefault();
          rememberDelivery();
          if (address && s.delivery.method === "shipping") {
            const digits = s.delivery.phone.replace(/\D/g, "");
            if (!/^[+0-9().\s-]+$/.test(s.delivery.phone) || digits.length < 7 || digits.length > 15) fields.phone.setCustomValidity("받는 분의 전화번호를 확인해 주세요.");
            if (!s.delivery.recipient) fields.recipient.setCustomValidity("받는 분의 이름을 입력해 주세요.");
            if (!s.delivery.address) fields.address.setCustomValidity("배송 주소를 입력해 주세요.");
          }
          if (accept.reportValidity()) fetchRecord(s, true);
        };
      }
      return;
    }
    connectionNote(shell);
    const form = shell.querySelector("[data-find]");
    form.elements.orderId.disabled = s.busy;
    form.elements.token.disabled = s.busy;
    form.oninput = () => { s.id = form.elements.orderId.value; s.token = form.elements.token.value; s.delivery = {}; };
    form.onsubmit = event => {
      event.preventDefault();
      s.id = form.elements.orderId.value.trim(); s.token = form.elements.token.value.trim();
      if (!s.id || !/^[a-f\d]{32,128}$/i.test(s.token)) {
        shell.querySelector("[data-find-status]").textContent = "접수 화면에서 받은 주문번호와 조회키를 그대로 입력해 주세요."; return;
      }
      fetchRecord(s);
    };
    if (s.auto) { s.auto = false; fetchRecord(s); }
  }
  window.MovimentoOrder = { mount, lookup };
})();
