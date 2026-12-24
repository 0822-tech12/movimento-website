/* Vol.1~5 서브 페이지: 마우스 따라 기울기, 다른 권 링크, 견본 확대 */
(() => {
  const VOL = {
    web: [1, "홈페이지", "web"],
    books: [2, "문집·교재", "books"],
    print: [3, "홍보물·서식지", "print"],
    events: [4, "행사 인쇄물", "events"],
 };
  const here = document.body.dataset.page;
  const isVol = !!VOL[here];
  if (!isVol && !["portfolio", "about"].includes(here)) return; // 견본·회사소개도 같은 디자인을 씁니다

  // 마우스를 따라 견본이 살짝 움직임
  const fan = document.querySelector(".vfan");
  const hero = document.querySelector(".vhero");
  if (fan && hero && matchMedia("(hover: hover)").matches) {
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      fan.style.setProperty("--mx", ((e.clientX - r.left) / r.width - .5) * -26 + "px");
      fan.style.setProperty("--my", ((e.clientY - r.top) / r.height - .5) * -18 + "px");
    });
    hero.addEventListener("pointerleave", () => { fan.style.setProperty("--mx", "0px"); fan.style.setProperty("--my", "0px"); });
  }

  // 휴대폰: 긴 페이지에서 원하는 곳으로 바로 가는 줄 (이름은 HTML의 data-toc)
  const spots = [...document.querySelectorAll("main > section[data-toc]")];
  if (hero && spots.length > 2) {
    const nav = Object.assign(document.createElement("nav"), { className: "vtoc" });
    nav.setAttribute("aria-label", "이 페이지 바로가기");
    spots.forEach((s) => nav.append(Object.assign(document.createElement("a"), { href: "#" + s.id, textContent: s.dataset.toc })));
    hero.after(nav);
  }

  // 다른 권 보기
  const colors = { 1: "#2f5248", 2: "#6b2a35", 3: "#a85f4d", 4: "#9a7536", 5: "#4a3552" };
  const others = window.MOVIMENTO_ONLY_WEB ? [] : Object.entries(VOL).filter(([k]) => k !== here); // 홈페이지만 보여 주는 동안에는 다른 권이 없습니다
  const band = document.querySelector(".band");
  if (band && others.length) {
    band.insertAdjacentHTML("beforebegin", `
      <section class="vnext" aria-label="${isVol ? "다른 권" : "분야별 안내"}">
        <h2 class="rv"><small>${isVol ? "OTHER VOLUMES" : "ALL VOLUMES"}</small>${isVol ? "다른 권도 펼쳐 보세요" : "분야별로 자세히 보세요"}</h2>
        <div class="vnext-row${isVol ? " three" : ""}">${others.map(([, [n, name, href]]) =>
          `<a class="rv" href="${href}" style="--c:${colors[n]};background-image:url(assets/img/lux/cover-${n}-s.webp)"><small>Vol.${n}</small><b>${name}</b></a>`).join("")}</div>
      </section>`);
    document.querySelectorAll(".vnext .rv").forEach((el) => el.classList.add("in"));
  }

  // 견본 확대: 좌우 화살표·밀기로 다음 견본, 닫으면 눌렀던 그림으로 초점이 돌아감
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lb = document.createElement("div");
  lb.className = "lb"; lb.hidden = true;
  lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "견본 크게 보기");
  lb.innerHTML = `<button type="button" class="lb-x" aria-label="닫기">×</button><button type="button" class="lb-nav lb-prev" aria-label="이전 견본">‹</button><button type="button" class="lb-nav lb-next" aria-label="다음 견본">›</button><img alt=""><p></p><a class="lb-go" hidden></a>`;
  document.body.append(lb);
  const big = lb.querySelector("img"), cap = lb.querySelector("p"), closeBtn = lb.querySelector(".lb-x"), goLink = lb.querySelector(".lb-go");
  /* 견본 이름 → 매장의 같은 상품. 홈페이지는 면담이 먼저라 상담 폼으로 */
  const ORDER = [
    [/학급 문집|동아리 문집|^문집/, "store#essay"], [/활동 기록집|본문 편집/, "store#photo"], [/기념집/, "store#memorial"],
    [/교재/, "store#workbook"], [/양장/, "store#memorial/양장"], [/전단/, "store#flyer"], [/리플렛/, "store#leaflet"], [/설문/, "store#survey"],
    [/홍보물 세트/, "store#promo"], [/포스터/, "store#poster"], [/배너/, "store#banner"], [/플래카드/, "store#placard"], [/식순지/, "store#program"],
    [/행사 현장/, "store#set-official"], [/홈페이지|배움터|학교|기업|문화센터|매장|관리자/, "web#request"],
  ];
  const nameOf = (img) => (img?.closest("figure")?.querySelector("figcaption")?.firstChild?.textContent || "").trim();
  const toShop = (name) => ORDER.find(([m]) => m.test(name))?.[1];
  const sayGo = (href) => (/^store/.test(href) ? "매장에서 고르기 →" : "상담하기 →");
  /* 홈페이지 상담으로 갈 때는 본 견본 이름을 탭 임시 저장으로 넘깁니다(주소에 싣지 않음, 받으면 바로 지움). */
  const hand = (href, name) => {
    if (!/web#request$/.test(href)) return;
    MV.keep("mv:from").save({ sample: name });
    if (document.getElementById("cform")) setTimeout(() => dispatchEvent(new Event("mv:from")), 0);
  };
  const visible = () => [...document.querySelectorAll(".samples .gal figure:not([hidden]) img")];
  let list = [], cur = 0, opener = null, timer = 0;

  const paint = (i) => {
    const img = list[i];
    big.src = img.currentSrc || img.src;
    big.alt = img.alt;
    const name = nameOf(img);
    cap.textContent = (list.length > 1 ? `${i + 1} / ${list.length}` : "") + (name ? `${list.length > 1 ? "  ·  " : ""}${name}` : "");
    lb.querySelector(".lb-prev").hidden = lb.querySelector(".lb-next").hidden = list.length < 2;
    const hit = toShop(name);
    goLink.hidden = !hit;
    if (hit) { goLink.href = hit; goLink.textContent = sayGo(hit); }
  };
  const go = (step) => {
    if (lb.hidden || list.length < 2) return;
    cur = (cur + step + list.length) % list.length;
    if (calm) { paint(cur); return; }
    lb.classList.add("swap");
    clearTimeout(timer);
    timer = setTimeout(() => { paint(cur); big.onload = big.onerror = () => { lb.classList.remove("swap"); big.onload = big.onerror = null; }; if (big.complete) lb.classList.remove("swap"); }, 170);
  };
  const open = (img) => {
    list = visible(); cur = Math.max(0, list.indexOf(img)); opener = img;
    clearTimeout(timer);
    lb.classList.remove("out", "swap");
    paint(cur);
    lb.hidden = false;
    document.documentElement.classList.add("lb-open");
    closeBtn.focus({ preventScroll: true });
  };
  const close = () => {
    if (lb.hidden) return;
    const done = () => {
      lb.hidden = true; lb.classList.remove("out", "swap");
      document.documentElement.classList.remove("lb-open");
      if (opener) opener.focus({ preventScroll: true });
    };
    if (calm) { done(); return; }
    lb.classList.add("out");
    setTimeout(done, 200);
  };
  lb.addEventListener("click", (e) => {
    const nav = e.target.closest(".lb-nav");
    if (nav) { e.stopPropagation(); go(nav.classList.contains("lb-next") ? 1 : -1); return; }
    const goA = e.target.closest(".lb-go");
    if (goA) {
      hand(goA.getAttribute("href"), nameOf(list[cur]));
      document.documentElement.classList.remove("lb-open");
      if (document.getElementById("cform")) { opener = null; close(); } // 같은 화면의 요청서로 갈 때는 확대 창을 닫습니다(초점은 요청서가 가져갑니다)
      return;
    }
    close();
  });
  addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
    else if (e.key === "Tab") { // 확대 창 안에서만 초점이 돌게
      const items = [...lb.querySelectorAll("button:not([hidden]), a:not([hidden])")];
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  let sx = null;
  lb.addEventListener("pointerdown", (e) => { sx = e.clientX; });
  lb.addEventListener("pointerup", (e) => {
    if (sx !== null && Math.abs(e.clientX - sx) > 60) { go(e.clientX < sx ? 1 : -1); e.stopPropagation(); lb.dataset.swiped = "1"; setTimeout(() => delete lb.dataset.swiped, 50); }
    sx = null;
  });
  lb.addEventListener("click", (e) => { if (lb.dataset.swiped) e.stopImmediatePropagation(); }, true);

  document.querySelectorAll(".samples .gal img").forEach((img) => {
    const name = nameOf(img), href = toShop(name);
    if (href) {
      const a = Object.assign(document.createElement("a"), { className: "gal-go", href, textContent: sayGo(href) });
      a.setAttribute("aria-label", name + " " + sayGo(href).replace(" →", ""));
      a.addEventListener("click", () => hand(href, name));
      img.closest("figure").querySelector("figcaption").append(a);
    }
    img.tabIndex = 0;
    img.addEventListener("click", () => open(img));
    img.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), open(img)));
  });
})();
