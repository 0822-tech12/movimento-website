/* ─────────────────────────────────────────────
   연락처·회사 정보: 여기만 채우면 모든 페이지 하단에 반영됩니다.
   빈 값("")인 항목은 하단 표에서 숨깁니다. 실제로 쓸 수 있게 되면 값만 채우세요.
   ───────────────────────────────────────────── */
const COMPANY = {
  대표자: "강호진",
  사업자등록번호: "795-88-03985",
  주소: "인천광역시 부평구 동암산로 63-6, B층 102호(십정동)",
  전화: "010-2419-0899",
  이메일: "movi261216@gmail.com",
  카카오톡: "",
};

/* ─────────────────────────────────────────────
   지금 보여 주는 사업: 홈페이지 제작만.
   문집·교재, 인쇄, 행사, 매장, 인쇄 견적 화면은 지우지 않고 숨겨 두었습니다.
   다시 보이게 하려면 ① 아래 ONLY_WEB을 false로 ② _redirects의 '잠시 숨김' 줄 지우기
   ③ sitemap.xml·llms.txt에 주소 되살리기 ④ 글을 새로 쓴 화면(홈, 회사소개, 문의, 견본, 질문, 없는 주소)과
   채팅 답 목록(chat-faq.js)의 인쇄 쪽 내용은 숨기기 전 판(a0894a4)에서 꺼내 오기.
   ───────────────────────────────────────────── */
const ONLY_WEB = true;
window.MOVIMENTO_ONLY_WEB = ONLY_WEB;

(() => {
  const here = document.body.dataset.page;
  /* 숨겨 둔 화면이 열리면 홈페이지 안내로 보냅니다(운영에서는 _redirects가 먼저 보냅니다). */
  if (ONLY_WEB && ["books", "print", "events", "order", "store"].includes(here)) { location.replace({ store: "web#plans", order: "contact" }[here] || "./"); return; }
  /* 예전 주소(about.html 등)로 들어와도 주소창에는 확장자 없는 깨끗한 주소로 보여 줍니다. */
  if (/\.html$/.test(location.pathname) && /(^|\.)movimento\.co\.kr$/.test(location.hostname)) {
    history.replaceState(null, "", location.pathname.replace(/index\.html$/, "").replace(/\.html$/, "") + location.search + location.hash);
  }
  /* 메뉴는 손님이 찾는 말로. 셋째 칸은 좁은 화면의 펼친 메뉴에서만 보이는 한 줄 설명입니다. */
  const menu = ONLY_WEB ? [
    ["web", "상품 고르기", "세 가지를 견주어 고릅니다"], ["portfolio", "견본", "만들어 본 화면을 봅니다"], ["web#after", "연 뒤 관리", "직접, 함께, 맡기기"],
    ["faq", "자주 묻는 질문", "비용, 준비물, 진행 순서"], ["about", "회사소개", "누가 어떻게 만드는지"],
  ] : [
    ["web", "홈페이지"], ["books", "문집·교재"], ["print", "인쇄"], ["events", "행사"],
    ["portfolio", "견본"], ["about", "회사소개"],
  ];
  const links = menu.map(([id, name, hint]) =>
    `<a href="${id}"${id === here ? ' aria-current="page"' : ""}>${name}${hint ? `<small>${hint}</small>` : ""}</a>`).join("");

  /* 둘러보기(연출) ↔ 매장(매대) 스위치: 매장을 숨겨 둔 동안에는 두지 않습니다. */
  const side = ONLY_WEB ? "" : here === "store" ? "store" : ["index", "web", "books", "print", "events", "portfolio", "about"].includes(here) ? "look" : "";
  const mode = ONLY_WEB ? "" : `<div class="mode" role="group" aria-label="둘러보기와 매장 전환"${side ? ` data-on="${side}"` : ""}><a href="./" data-look${side === "look" ? ' aria-current="true"' : ""}>둘러보기</a><a href="store" data-store${side === "store" ? ' aria-current="page"' : ""}>매장</a></div>`;
  const talk = `<a class="btn" href="${here === "web" ? "#request" : "web#request"}">홈페이지 상담</a>`;

  const tv = ".0625 .125 .1875 .25 .3125 .375 .4375 .5 .5625 .625 .6875 .75 .824 .914 1 1";
  const fn = (c) => `<feFunc${c} type="table" tableValues="0 ${tv}"/>`;
  document.body.insertAdjacentHTML("afterbegin", `
    <svg width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute"><defs><filter id="wordmark-paper" color-interpolation-filters="sRGB"><feComponentTransfer>${fn("R")}${fn("G")}${fn("B")}</feComponentTransfer></filter></defs></svg>
    <a class="skip" href="#content">본문으로 건너뛰기</a>
    <header class="masthead">
      <a class="logo" href="./" aria-label="모비멘토 홈"><img src="assets/img/logo.png" width="1304" height="259" alt="Movimento 모비멘토"></a>${mode}
      <nav id="site-nav" aria-label="주 메뉴">${links}${ONLY_WEB ? "" : `<a class="nav-print" href="order#order/start"${here === "order" ? ' aria-current="page"' : ""}>인쇄·문집 견적</a>`}${talk}</nav>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav">메뉴</button>
    </header><div class="nav-veil"></div>`);

  /* 스위치를 누르면 보던 분야의 매대로 바로 갑니다. (예: 문집을 보다가 누르면 문집 매대) */
  const box = document.querySelector(".mode"), toStore = box?.querySelector("[data-store]");
  if (box) {
  const TAB = { books: "book", events: "event", web: "web", print: "promo" };
  const over = (el) => { const r = el?.getBoundingClientRect(); return !!r && r.top < innerHeight / 2 && r.bottom > innerHeight / 2; };
  const spot = () => {
    if (here === "print") return [["binding", "book"], ["cards", "office"], ["forms", "office"]].find(([id]) => over(document.getElementById(id)))?.[1] || "promo";
    if (here === "index") { // 옆으로 넘어가는 상품 카드에서는 가운데 와 있는 카드
      if (!over(document.querySelector(".reel"))) return "";
      const vol = [...document.querySelectorAll(".reel .vol")].find((v) => { const r = v.getBoundingClientRect(); return r.left < innerWidth / 2 && r.right > innerWidth / 2 && r.top < innerHeight && r.bottom > 0; });
      return vol ? TAB[vol.getAttribute("href")] || "" : "";
    }
    return TAB[here] || "";
  };
  const aim = () => { if (here !== "store") { const s = spot(); toStore.href = "store" + (s ? "#" + s : ""); } };
  ["pointerdown", "focus", "click"].forEach((ev) => toStore.addEventListener(ev, aim));
  const look = MV.keep("mv:look");
  box.addEventListener("click", (e) => {
    const a = e.target.closest("a"); if (!a || !side || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (a === toStore && side === "look") { look.save(location.pathname); }
    box.dataset.on = a === toStore ? "store" : "look"; // 다음 화면이 뜨는 동안 손잡이가 먼저 움직입니다
  });
  addEventListener("pageshow", (e) => { if (e.persisted && side) box.dataset.on = side; });
  if (side === "look") document.addEventListener("click", (e) => {
    if (e.target.closest?.('main a[href^="store#"], .lb a[href^="store#"], .gd a[href^="store"]')) look.save(location.pathname);
  });
  }

  /* 키보드 사용자: 메뉴를 건너뛰고 본문으로 (주소는 바꾸지 않습니다) */
  MV.skip(document.querySelector(".skip"));

  /* 폰·태블릿 하단 버튼: 인쇄 분야 페이지에서는 견적, 그 밖에는 홈페이지 상담 */
  const fabLink = !ONLY_WEB && ["books", "print", "events"].includes(here)
    ? `<a class="fab" href="order#order/start">인쇄·문집 견적</a>`
    : `<a class="fab" href="${here === "web" ? "#request" : "web#request"}">홈페이지 상담</a>`;
  const val = (k) => COMPANY[k] ? COMPANY[k].replace(/</g, "&lt;") : "";
  const rows = [[ONLY_WEB ? "상호" : "펴낸 곳", "모비멘토 주식회사"], ["대표자", val("대표자")], ["사업자등록번호", val("사업자등록번호")],
    ["주소", val("주소"), "주소를"], ["전화", val("전화") && `<a href="tel:${val("전화").replace(/\D/g, "")}">${val("전화")}</a>`, "전화번호를"], ["이메일", val("이메일") && `<a href="mailto:${val("이메일")}">${val("이메일")}</a>`, "이메일을"], ["카카오톡", val("카카오톡")]];
  document.body.insertAdjacentHTML("beforeend", `
    <footer class="colophon">
      <div class="colophon-in">
        <img src="assets/img/logo-white.png" alt="Movimento 모비멘토">
        <dl>${rows.filter(([, v]) => v).map(([k, v, copy]) => `<div><dt>${k}</dt><dd${copy ? ` data-copy="${copy}"` : ""}>${v}</dd></div>`).join("")}</dl>
      </div>
      <nav class="colophon-nav" aria-label="바닥 메뉴">${ONLY_WEB ? "" : `<a href="store">매장</a>`}${menu.map(([id, name]) => `<a href="${id}">${name}</a>`).join("")}<a href="web#request">홈페이지 상담</a>${ONLY_WEB ? "" : `<a href="order#order/start">인쇄·문집 견적</a><a href="faq">자주 묻는 질문</a>`}<a href="contact">문의</a><a href="notices">전자공고</a><a href="terms">이용약관</a><a href="privacy">개인정보처리방침</a></nav>
      <p>© MOVIMENTO. All rights reserved.</p>
    </footer>${["contact", "order", "store"].includes(here) ? "" : fabLink}`);

  document.querySelector(`.colophon-nav a[href="${here}"]`)?.setAttribute("aria-current", "page");

  const fab = document.querySelector(".fab");
  if (fab) {
    const foot = document.querySelector(".colophon");
    const form = document.getElementById("request");
    const finale = document.querySelector(".finale"); // 홈 마지막 장면: 같은 일을 하는 큰 버튼이 있음
    const heroActs = document.querySelector(".stage .acts"); // 홈 첫 화면: 같은 일을 하는 버튼이 지나간 뒤에 띄움(작은 폰에서 그 버튼을 가리지 않게)
    const pageBottom = (el) => { let y = el.offsetHeight; for (; el; el = el.offsetParent) y += el.offsetTop; return y; };
    const tick = () => {
      /* 상담 입력란이 화면에 보이거나 메뉴·채팅이 열려 있으면 숨깁니다. */
      const formShown = form && form.getBoundingClientRect().top < innerHeight && form.getBoundingClientRect().bottom > 0;
      const finaleShown = finale && finale.getBoundingClientRect().top < innerHeight * 0.5 && finale.getBoundingClientRect().bottom > 0;
      const past = heroActs ? scrollY > pageBottom(heroActs) - 72 : scrollY > 160;
      fab.classList.toggle("on", past && foot.getBoundingClientRect().top > innerHeight - 40 && !formShown && !finaleShown);
    };
    addEventListener("scroll", tick, { passive: true }); tick();
  }

  /* 입력 중에는(폰·태블릿) 고정 버튼이 입력칸과 초안 버튼을 가리지 않게 잠시 숨깁니다. */
  MV.typing("main input:not([type=checkbox]):not([type=radio]), main textarea, main select");

  /* 메뉴 바깥을 누르거나 창이 넓어지면 닫힙니다. */
  MV.menu({ button: document.querySelector(".nav-toggle"), veil: document.querySelector(".nav-veil") });

  /* 한꺼번에 나타나는 것들은 위에서 아래로, 왼쪽에서 오른쪽으로 차례로 (움직임 줄이기 설정에서는 바로) */
  MV.reveal(".rv");

  /* FAQ 채팅 안내 (assets/js/chat.js) */
  const faq = Object.assign(document.createElement("script"), { src: "assets/js/chat-faq.js?v=10" });
  /* 주문 안내 창(바로 견적·상황으로 찾기·차이 한눈에): 추천 조합이 있는 페이지는 HTML에서 먼저 불러옵니다 */
  if (!ONLY_WEB && !document.querySelector('script[src*="guide.js"]')) document.body.append(Object.assign(document.createElement("script"), { src: "assets/js/guide.js?v=3" }));
  /* 마감 다듬기(작은 움직임): 실패해도 나머지에 영향 없음 */
  document.body.append(Object.assign(document.createElement("script"), { src: "assets/js/refine.js?v=2" }));
  /* 구석의 손길(복사, 읽은 만큼 차는 선, 종이 출력 등): 실패해도 나머지에 영향 없음 */
  document.body.append(Object.assign(document.createElement("script"), { src: "assets/js/detail.js?v=7" }));
  faq.onload = () => document.body.append(Object.assign(document.createElement("script"), { src: "assets/js/chat.js?v=10" }));
  document.body.append(faq);
})();
