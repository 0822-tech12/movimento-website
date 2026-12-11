(() => {
  "use strict";
  const main = document.getElementById("content");
  const viewer = document.querySelector(".sample-viewer");
  const sampleImage = viewer.querySelector("img");
  const sampleScale = viewer.querySelector("[data-sample-scale]");
  const sampleCanvas = viewer.querySelector(".sample-canvas");
  let focusX = .5, focusY = .5;
  function positionSample() {
    const enlarged = sampleScale.getAttribute("aria-pressed") === "true";
    sampleCanvas.scrollTo(enlarged ? sampleImage.clientWidth * focusX - sampleCanvas.clientWidth / 2 : 0,
      enlarged ? sampleImage.clientHeight * focusY - sampleCanvas.clientHeight / 2 : 0);
  }
  sampleImage.addEventListener("load", () => { if (viewer.open) positionSample(); });
  main.addEventListener("click", event => {
    const opener = event.target.closest("[data-sample-open]");
    if (!opener) return;
    const picture = opener.querySelector("img");
    viewer.querySelector("h2").textContent = opener.dataset.sampleOpen;
    sampleImage.alt = picture.alt;
    sampleImage.src = picture.currentSrc || picture.src;
    focusX = Number(opener.dataset.sampleFocusX ?? .5);
    focusY = Number(opener.dataset.sampleFocusY ?? .5);
    const startEnlarged = opener.hasAttribute("data-sample-focus-x") && matchMedia("(max-width: 600px)").matches;
    sampleScale.setAttribute("aria-pressed", String(startEnlarged));
    viewer.showModal();
    positionSample();
  });
  sampleScale.addEventListener("click", () => {
    const enlarged = sampleScale.getAttribute("aria-pressed") === "false";
    sampleScale.setAttribute("aria-pressed", String(enlarged));
    positionSample();
  });
  viewer.querySelector("[data-sample-close]").addEventListener("click", () => viewer.close());
  viewer.addEventListener("close", () => sampleImage.removeAttribute("src"));
  function dismissSample() { if (viewer.open) viewer.close(); }
  window.addEventListener("hashchange", dismissSample);
  window.addEventListener("popstate", dismissSample);
  window.MovimentoDetail.mountPreviews(main);
  const home = main.innerHTML;
  const pageTitles = {
    home: "문집·인쇄·홈페이지 제작", services: "제작 분야",
    software: "행정 업무 소프트웨어", books: "문집·교재 제작", print: "인쇄 품목", events: "행사 인쇄물",
    media: "영상·음악 제작", about: "모비멘토 소개", notices: "전자공고", inquiry: "문의서 작성", try: "제품 체험", order: "제작 견적", orders: "주문 조회"
  };
  const details = new Set(["software", "books", "events", "media", "about", "notices"]);
  let previous = "";
  let serviceFilter = "all";
  let activeFrame = null;
  let releaseFilm = () => {};
  let activeDeck = null;
  let releaseDeck = () => {};
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const positions = new Map();
  let entry = history.state?.mvPage ?? 0;
  let address = location.hash;
  let renderedHash;
  let navigation = 0;
  let transition = null;
  let reveal = null;
  let settleScroll = null;
  history.replaceState({...history.state, mvPage: entry}, "");
  history.scrollRestoration = "manual";

  function bindFilm() {
    const frame = main.querySelector("[data-motion]");
    if (frame === activeFrame) return;
    releaseFilm();
    activeFrame = frame;
    if (!frame) return;

    const video = frame.querySelector("video");
    const button = frame.querySelector(".motion-control");
    const status = frame.querySelector(".motion-status");
    const events = new AbortController();
    const options = { signal: events.signal };
    let intent = "paused";
    let inView = false;
    let pending = false;
    let attempt = 0;
    video.poster = video.dataset.poster;
    video.muted = true;
    button.hidden = false;

    function updateControl() {
      const playing = pending || !video.paused;
      const label = playing ? "영상 일시정지" : video.ended ? "영상 다시 재생" : "영상 재생";
      button.dataset.playing = String(playing);
      button.setAttribute("aria-label", label);
      button.title = label;
    }
    function pause() {
      attempt++;
      pending = false;
      video.pause();
      updateControl();
    }
    function playbackFailed() {
      if (intent === "manual") status.textContent = "재생할 수 없습니다. 재생 버튼을 눌러 다시 시도하세요.";
      intent = "paused";
      pause();
    }
    async function play() {
      if (pending || !video.paused) return;
      const id = ++attempt;
      if (!video.hasAttribute("src") || video.error) video.src = "assets/motion-" + frame.dataset.motion + ".mp4";
      status.textContent = "";
      pending = true;
      updateControl();
      try {
        await video.play();
      } catch {
        if (id === attempt) playbackFailed();
      } finally {
        if (id === attempt) {
          pending = false;
          updateControl();
        }
      }
    }
    function sync() {
      if (inView && !document.hidden && intent === "manual") play();
      else pause();
    }
    function setVisibility(visible) {
      inView = visible;
      if (!visible) intent = "paused";
      sync();
    }
    let observer;
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(([entry]) => setVisibility(entry.intersectionRatio >= .15), {threshold: [0, .15]});
      observer.observe(frame);
    } else {
      const check = () => {
        const rect = frame.getBoundingClientRect();
        setVisibility(rect.bottom > 0 && rect.top < window.innerHeight);
      };
      window.addEventListener("scroll", check, {passive: true, signal: events.signal});
      window.addEventListener("resize", check, options);
      check();
    }
    button.addEventListener("click", () => {
      if (pending || !video.paused) {
        intent = "paused";
        pause();
      } else {
        intent = "manual";
        inView = true;
        sync();
      }
    }, options);
    video.addEventListener("pause", updateControl, options);
    video.addEventListener("playing", updateControl, options);
    video.addEventListener("ended", () => { intent = "paused"; updateControl(); }, options);
    video.addEventListener("error", () => { if (video.error) playbackFailed(); }, options);
    document.addEventListener("visibilitychange", sync, options);
    releaseFilm = () => {
      observer?.disconnect();
      events.abort();
      pause();
      if (video.hasAttribute("src")) {
        video.removeAttribute("src");
        video.load();
      }
      releaseFilm = () => {};
    };
  }

  function filterServices(announce = false) {
    main.querySelector(".service-list").dataset.activeFilter = serviceFilter;
    const cards = [...main.querySelectorAll("[data-kind]")];
    for (const card of cards) card.hidden = serviceFilter === "all" ? card.dataset.kind === "software" : card.dataset.kind !== serviceFilter;
    for (const button of main.querySelectorAll("[data-filter]")) {
      const selected = button.dataset.filter === serviceFilter;
      if (button.dataset.filter === "software") button.hidden = !selected;
      button.setAttribute("aria-pressed", String(selected));
      if (selected && announce) document.getElementById("filter-status").textContent = button.textContent + " 서비스 " + cards.filter(card => !card.hidden).length + "개";
    }
  }

  function updateNavigation(page, option) {
    const section = page === "try" ? option : page;
    for (const link of document.querySelectorAll("[data-nav]")) {
      if (link.dataset.nav === section) link.setAttribute("aria-current", page === "try" ? "location" : "page");
      else link.removeAttribute("aria-current");
    }
  }

  const mast = document.querySelector(".mast");
  const menu = mast.querySelector(".menu-toggle");
  function setMenu(open) {
    mast.dataset.open = String(open);
    menu.setAttribute("aria-expanded",String(open));
    menu.setAttribute("aria-label",open ? "전체 메뉴 닫기" : "전체 메뉴 열기");
  }
  menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
  mast.addEventListener("keydown", event => {
    if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      setMenu(false); menu.focus();
    }
  });
  mast.addEventListener("focusout", event => {
    if (event.relatedTarget && !mast.contains(event.relatedTarget)) setMenu(false);
  });
  document.addEventListener("click", event => {
    if (!mast.contains(event.target) || event.target.closest("a")) setMenu(false);
  });
  matchMedia("(max-width:850px)").addEventListener("change", () => setMenu(false));

  function bindCampaigns() {
    const deck = main.querySelector(".campaign-deck");
    if (deck === activeDeck) return;
    releaseDeck();
    activeDeck = deck;
    releaseDeck = deck ? window.MovimentoCampaigns.bind(deck) : () => {};
  }

  function openPage(hash, moveFocus, scrollBehavior, savedTop) {
    const [page = "home", option, view, item] = hash.substring(1).split("/").filter(Boolean);
    const onLanding = page === "home" || page === "services";
    if (onLanding) {
      if (previous && previous !== "home" && previous !== "services") main.innerHTML = home;
      if (page === "services") serviceFilter = ["software", "print", "media"].includes(option) ? option : "all";
      else if (previous !== "home") serviceFilter = "all";
      filterServices();

    } else if (details.has(page)) {
      if (previous !== page) {
        main.innerHTML = window.MovimentoDetail.render(page);
        window.MovimentoDetail.bind(main, page);
      }
    } else if (page === "try" && ["software","books","events"].includes(option)) {
      if (renderedHash !== hash) window.MovimentoExperience.mount(main, option, view);
    } else if (page === "print") {
      if (renderedHash !== hash) window.MovimentoCatalog.mount(main);
    } else if (page === "order" && option === "start") {
      if (renderedHash !== hash) main.innerHTML = window.MovimentoDetail.orderStart();
    } else if (page === "order") {
      if (renderedHash !== hash) window.MovimentoOrder.mount(main, option || "books", view, item);
    } else if (["orders","inquiry"].includes(page)) {
      const links = { books:["#books/guide","문집 사양 비교"], events:["#try/events","행사 인쇄물 견본"],
        print:["#print","인쇄 품목 보기"], video:["#media","영상·음악 제작 보기"],
        music:["#media","영상·음악 제작 보기"], software:["#software","행정업무 시스템 안내"] };
      const [href, label] = Object.hasOwn(links, option) ? links[option] : ["#order/start","제작 분야 보기"];
      const title = page === "inquiry" ? "문의 접수 준비 중" : "온라인 견적 조회 준비 중";
      main.innerHTML = `<section class="wrap missing-page"><h1>${title}</h1>
        <p style="margin-top:12px">제작 견적 메뉴에서 사양을 선택하고 요청서를 PDF로 저장할 수 있습니다.</p>
        <p style="margin-top:20px"><a class="text-link" href="${href}">${label}</a></p></section>`;
    } else {
      main.innerHTML = '<section class="wrap missing-page"><h1>페이지를 찾을 수 없습니다.</h1><p><a class="text-link" href="#home">홈으로 돌아가기</a></p></section>';
    }
    bindFilm();
    bindCampaigns();
    setMenu(false);
    updateNavigation(page, option);
    document.title = "모비멘토 | " + (pageTitles[page] || "페이지 찾기");
    previous = page;
    renderedHash = hash;
    let anchor;
    let heading = onLanding ? main : main.querySelector("h1") || main;
    if (page === "services") {
      heading = document.getElementById("services-heading");
      anchor = document.getElementById("services");
    } else if (page === "software" && option === "demo") {
      heading = anchor = document.getElementById("software-demo-heading");
    } else if (page === "books" && option === "guide") {
      anchor = document.getElementById("book-guide");
      heading = anchor.querySelector("h2") || anchor;
    }
    if (moveFocus) {
      heading.setAttribute("tabindex", "-1");
      heading.focus({preventScroll:true});
    }
    if (savedTop !== undefined || anchor || moveFocus) {
      const align = behavior => {
        if (savedTop === undefined && anchor) anchor.scrollIntoView({behavior, block:"start"});
        else window.scrollTo({top:savedTop ?? 0, behavior});
      };
      settleScroll = scrollBehavior === "smooth" ? align : null;
      align(scrollBehavior);
    }
  }

  function navigate(hash, direction, savedTop) {
    const version = ++navigation;
    transition?.skipTransition();
    reveal?.cancel();
    settleScroll = null;
    delete document.documentElement.dataset.routeMotion;
    delete document.documentElement.dataset.steadyMast;
    const page = hash.slice(1).split("/")[0] || "home";
    const sameScreen = renderedHash === hash ||
      (["home","services"].includes(page) && ["home","services"].includes(previous)) ||
      (["software","books"].includes(page) && previous === page);
    const commit = behavior => {
      if (navigation === version) openPage(hash, true, behavior, savedTop);
    };
    if (reducedMotion.matches || sameScreen) {
      commit(reducedMotion.matches ? "instant" : "smooth");
      return;
    }
    // Lift just the new content on browsers without viewport snapshots.
    if (typeof document.startViewTransition !== "function") {
      commit("instant");
      reveal = main.animate?.([
        {transform:`translateY(${direction === "back" ? "-36px" : "48px"})`, opacity:.6},
        {transform:"none", opacity:1},
      ], {duration:400, easing:"cubic-bezier(.19,.8,.22,1)"});
      return;
    }
    document.documentElement.dataset.routeMotion = direction;
    if (window.scrollY < 1 && !savedTop && page !== "services" && hash !== "#software/demo" && hash !== "#books/guide") {
      document.documentElement.dataset.steadyMast = "";
    }
    const current = document.startViewTransition(() => commit("instant"));
    transition = current;
    current.ready.catch(() => {}); // A later navigation can skip the snapshot.
    current.finished.finally(() => {
      if (transition !== current) return;
      transition = null;
      delete document.documentElement.dataset.routeMotion;
      delete document.documentElement.dataset.steadyMast;
    });
  }

  reducedMotion.addEventListener("change", () => {
    if (!reducedMotion.matches) return;
    transition?.skipTransition();
    reveal?.cancel();
    settleScroll?.("instant");
    settleScroll = null;
  });
  window.addEventListener("scrollend", () => { settleScroll = null; });
  window.addEventListener("wheel", () => { settleScroll = null; }, {passive:true});
  window.addEventListener("touchstart", () => { settleScroll = null; }, {passive:true});

  main.addEventListener("click", event => {
    const button = event.target.closest("[data-filter]");
    if (!button) return;
    serviceFilter = button.dataset.filter;
    if (previous === "services") {
      const hash = serviceFilter === "all" ? "#services" : "#services/" + serviceFilter;
      if (location.hash !== hash) {
        history.replaceState(history.state, "", hash);
        renderedHash = address = hash;
      }
    }
    filterServices(true);
    main.querySelector(".service-list").scrollLeft = 0;
    updateNavigation(previous);
  });
  document.querySelector(".skip-content").addEventListener("click", event => {
    event.preventDefault();
    main.focus({preventScroll:true});
    main.scrollIntoView({behavior:"instant"});
  });
  document.addEventListener("click", event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
    event.preventDefault();
    if (link.hash !== location.hash) {
      positions.set(entry, window.scrollY);
      entry++;
      positions.delete(entry);
      history.pushState({...history.state, mvPage:entry}, "", link.hash);
    }
    address = location.hash;
    navigate(address, "forward");
  });
  function followHistory() {
    if (location.hash === address && history.state?.mvPage === entry) return;
    positions.set(entry, window.scrollY);
    const next = history.state?.mvPage ?? entry + 1;
    const direction = next < entry ? "back" : "forward";
    const savedTop = history.state?.mvPage != null ? positions.get(next) : undefined;
    entry = next;
    address = location.hash;
    if (history.state?.mvPage == null) history.replaceState({...history.state, mvPage:entry}, "");
    navigate(address, direction, savedTop);
  }
  window.addEventListener("popstate", followHistory);
  window.addEventListener("hashchange", followHistory);
  openPage(address, false, "instant");
})();
