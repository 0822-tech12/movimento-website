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

(() => {
  const here = document.body.dataset.page;
  /* 예전 주소(about.html 등)로 들어와도 주소창에는 확장자 없는 깨끗한 주소로 보여 줍니다. */
  if (/\.html$/.test(location.pathname) && /(^|\.)movimento\.co\.kr$/.test(location.hostname)) {
    history.replaceState(null, "", location.pathname.replace(/index\.html$/, "").replace(/\.html$/, "") + location.search + location.hash);
  }
  const menu = [
    ["web", "홈페이지"], ["books", "문집·교재"], ["print", "인쇄"], ["events", "행사"],
    ["portfolio", "견본"], ["about", "회사소개"],
  ];
  const links = menu.map(([id, name]) =>
    `<a href="${id}"${id === here ? ' aria-current="page"' : ""}>${name}</a>`).join("");

  /* 둘러보기(연출) ↔ 매장(매대) 스위치 */
  const side = here === "store" ? "store" : ["index", "web", "books", "print", "events", "portfolio", "about"].includes(here) ? "look" : "";
  const mode = `<div class="mode" role="group" aria-label="둘러보기와 매장 전환"${side ? ` data-on="${side}"` : ""}><a href="./" data-look${side === "look" ? ' aria-current="true"' : ""}>둘러보기</a><a href="store" data-store${side === "store" ? ' aria-current="page"' : ""}>매장</a></div>`;

  const tv = ".0625 .125 .1875 .25 .3125 .375 .4375 .5 .5625 .625 .6875 .75 .824 .914 1 1";
  const fn = (c) => `<feFunc${c} type="table" tableValues="0 ${tv}"/>`;
  document.body.insertAdjacentHTML("afterbegin", `
    <svg width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute"><defs><filter id="wordmark-paper" color-interpolation-filters="sRGB"><feComponentTransfer>${fn("R")}${fn("G")}${fn("B")}</feComponentTransfer></filter></defs></svg>
    <a class="skip" href="#content">본문으로 건너뛰기</a>
    <header class="masthead">
      <a class="logo" href="./" aria-label="모비멘토 홈"><img src="assets/img/logo.png" width="1304" height="259" alt="Movimento 모비멘토"></a>${mode}
      <nav id="site-nav" aria-label="주 메뉴">${links}<a class="nav-print" href="order#order/start"${here === "order" ? ' aria-current="page"' : ""}>인쇄·문집 견적</a><a class="btn" href="${here === "web" ? "#request" : "web#request"}">홈페이지 상담</a></nav>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav">메뉴</button>
    </header><div class="nav-veil"></div>`);

  /* 스위치를 누르면 보던 분야의 매대로 바로 갑니다. (예: 문집을 보다가 누르면 문집 매대) */
  const box = document.querySelector(".mode"), toStore = box.querySelector("[data-store]");
  const TAB = { books: "book", events: "event", web: "web", print: "promo" };
  const over = (el) => { const r = el?.getBoundingClientRect(); return !!r && r.top < innerHeight / 2 && r.bottom > innerHeight / 2; };
  const spot = () => {
    if (here === "print") return [["binding", "book"], ["cards", "office"], ["forms", "office"]].find(([id]) => over(document.getElementById(id)))?.[1] || "promo";
    if (here === "index") { // 옆으로 넘어가는 '네 권의 작업실'에서는 가운데 와 있는 권
      if (!over(document.querySelector(".reel"))) return "";
      const vol = [...document.querySelectorAll(".reel .vol")].find((v) => { const r = v.getBoundingClientRect(); return r.left < innerWidth / 2 && r.right > innerWidth / 2 && r.top < innerHeight && r.bottom > 0; });
      return vol ? TAB[vol.getAttribute("href")] || "" : "";
    }
    return TAB[here] || "";
  };
  const aim = () => { if (here !== "store") { const s = spot(); toStore.href = "store" + (s ? "#" + s : ""); } };
  ["pointerdown", "focus", "click"].forEach((ev) => toStore.addEventListener(ev, aim));
  box.addEventListener("click", (e) => {
    const a = e.target.closest("a"); if (!a || !side || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (a === toStore && side === "look") { try { sessionStorage.setItem("mv:look", location.pathname); } catch (_) {} }
    box.dataset.on = a === toStore ? "store" : "look"; // 다음 화면이 뜨는 동안 손잡이가 먼저 움직입니다
  });
  addEventListener("pageshow", (e) => { if (e.persisted && side) box.dataset.on = side; });
  if (side === "look") document.addEventListener("click", (e) => {
    if (e.target.closest?.('main a[href^="store#"], .lb a[href^="store#"], .gd a[href^="store"]')) { try { sessionStorage.setItem("mv:look", location.pathname); } catch (_) {} }
  });

  /* 키보드 사용자: 메뉴를 건너뛰고 본문으로 (주소는 바꾸지 않습니다) */
  document.querySelector(".skip").addEventListener("click", (e) => {
    const m = document.querySelector("main");
    e.preventDefault();
    if (m) { m.tabIndex = -1; m.focus({ preventScroll: true }); m.scrollIntoView({ block: "start" }); }
  });

  /* 폰·태블릿 하단 버튼: 인쇄 분야 페이지에서는 견적, 그 밖에는 홈페이지 상담 */
  const fabLink = ["books", "print", "events"].includes(here)
    ? `<a class="fab" href="order#order/start">인쇄·문집 견적</a>`
    : `<a class="fab" href="${here === "web" ? "#request" : "web#request"}">홈페이지 상담</a>`;
  const val = (k) => COMPANY[k] ? COMPANY[k].replace(/</g, "&lt;") : "";
  const rows = [["펴낸 곳", "모비멘토 주식회사"], ["대표자", val("대표자")], ["사업자등록번호", val("사업자등록번호")],
    ["주소", val("주소"), "주소를"], ["전화", val("전화") && `<a href="tel:${val("전화").replace(/\D/g, "")}">${val("전화")}</a>`, "전화번호를"], ["이메일", val("이메일") && `<a href="mailto:${val("이메일")}">${val("이메일")}</a>`, "이메일을"], ["카카오톡", val("카카오톡")]];
  document.body.insertAdjacentHTML("beforeend", `
    <footer class="colophon">
      <div class="colophon-in">
        <img src="assets/img/logo-white.png" alt="Movimento 모비멘토">
        <dl>${rows.filter(([, v]) => v).map(([k, v, copy]) => `<div><dt>${k}</dt><dd${copy ? ` data-copy="${copy}"` : ""}>${v}</dd></div>`).join("")}</dl>
      </div>
      <nav class="colophon-nav" aria-label="바닥 메뉴"><a href="store">매장</a>${menu.map(([id, name]) => `<a href="${id}">${name}</a>`).join("")}<a href="web#request">홈페이지 상담</a><a href="order#order/start">인쇄·문집 견적</a><a href="faq">자주 묻는 질문</a><a href="contact">문의</a><a href="notices">전자공고</a><a href="terms">이용약관</a><a href="privacy">개인정보처리방침</a></nav>
      <p>© MOVIMENTO. All rights reserved.</p>
    </footer>${["contact", "order", "store"].includes(here) ? "" : fabLink}`);

  document.querySelector(`.colophon-nav a[href="${here}"]`)?.setAttribute("aria-current", "page");

  const fab = document.querySelector(".fab");
  if (fab) {
    const foot = document.querySelector(".colophon");
    const form = document.getElementById("request");
    const finale = document.querySelector(".finale"); // 홈 마지막 장면: 같은 일을 하는 큰 버튼이 있음
    const tick = () => {
      /* 상담 입력란이 화면에 보이거나 메뉴·채팅이 열려 있으면 숨깁니다. */
      const formShown = form && form.getBoundingClientRect().top < innerHeight && form.getBoundingClientRect().bottom > 0;
      const finaleShown = finale && finale.getBoundingClientRect().top < innerHeight * 0.5 && finale.getBoundingClientRect().bottom > 0;
      fab.classList.toggle("on", scrollY > 160 && foot.getBoundingClientRect().top > innerHeight - 40 && !formShown && !finaleShown);
    };
    addEventListener("scroll", tick, { passive: true }); tick();
  }

  /* 입력 중에는(폰·태블릿) 고정 버튼이 입력칸과 초안 버튼을 가리지 않게 잠시 숨깁니다. */
  const typing = (e) => { const t = e.target; return t && t.matches && t.matches("main input:not([type=checkbox]):not([type=radio]), main textarea, main select"); };
  document.addEventListener("focusin", (e) => { if (typing(e)) document.body.classList.add("is-typing"); });
  document.addEventListener("focusout", (e) => { if (typing(e)) document.body.classList.remove("is-typing"); });

  const toggle = document.querySelector(".nav-toggle");
  const set = (on) => {
    document.body.classList.toggle("nav-open", on);
    toggle.setAttribute("aria-expanded", on);
    toggle.textContent = on ? "닫기" : "메뉴";
  };
  toggle.addEventListener("click", () => set(!document.body.classList.contains("nav-open")));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && document.body.classList.contains("nav-open")) { set(false); toggle.focus(); } });
  /* 메뉴 바깥을 누르거나 창이 넓어지면 닫힙니다. */
  document.querySelector(".nav-veil").addEventListener("click", () => set(false));
  matchMedia("(min-width: 1181px)").addEventListener("change", (e) => e.matches && set(false));

  /* 한꺼번에 나타나는 것들은 위에서 아래로, 왼쪽에서 오른쪽으로 차례로 (움직임 줄이기 설정에서는 바로) */
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const seen = !("IntersectionObserver" in window) ? null : new IntersectionObserver((list) => list.filter((e) => e.isIntersecting)
    .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
    .forEach((e, i) => {
      seen.unobserve(e.target);
      if (i && !calm) {
        const d = Math.min(i, 6) * 70;
        e.target.style.transitionDelay = d + "ms";
        setTimeout(() => e.target.style.removeProperty("transition-delay"), d + 1600);
      }
      e.target.classList.add("in");
    }), { rootMargin: "0px 0px -6% 0px" });
  document.querySelectorAll(".rv").forEach((el) => (seen ? seen.observe(el) : el.classList.add("in")));
  /* 안전장치: 화면 효과가 동작하지 않아도 내용이 투명하게 남지 않도록, 이미 화면에 닿았어야 할 것은 잠시 뒤 보이게 합니다.
     (화면 아래쪽의 것까지 한꺼번에 보이게 하면 스크롤할 때의 나타나는 효과가 사라지므로 아래쪽은 그대로 둡니다.) */
  setTimeout(() => document.querySelectorAll(".rv:not(.in)").forEach((el) => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add("in"); }), 4000);

  /* FAQ 채팅 안내 (assets/js/chat.js) */
  const faq = Object.assign(document.createElement("script"), { src: "assets/js/chat-faq.js?v=9" });
  /* 주문 안내 창(바로 견적·상황으로 찾기·차이 한눈에): 추천 조합이 있는 페이지는 HTML에서 먼저 불러옵니다 */
  if (!document.querySelector('script[src*="guide.js"]')) document.body.append(Object.assign(document.createElement("script"), { src: "assets/js/guide.js?v=3" }));
  /* 마감 다듬기(작은 움직임): 실패해도 나머지에 영향 없음 */
  document.body.append(Object.assign(document.createElement("script"), { src: "assets/js/refine.js?v=2" }));
  /* 구석의 손길(복사, 가름끈, 종이 출력 등): 실패해도 나머지에 영향 없음 */
  document.body.append(Object.assign(document.createElement("script"), { src: "assets/js/detail.js?v=4" }));
  faq.onload = () => document.body.append(Object.assign(document.createElement("script"), { src: "assets/js/chat.js?v=8" }));
  document.body.append(faq);
})();
