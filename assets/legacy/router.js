/* 제작 견적·인쇄 품목·문집 사양 찾기를 한 페이지(order)에서 주소의 # 로 전환합니다.
   기능 코드(order.js, print-directory.js, book-guide.js)는 기존 사이트 것을 그대로 씁니다. */
(() => {
  "use strict";
  const main = document.getElementById("content");
  const names = { start: "제작 견적", order: "제작 견적", print: "인쇄 품목", guide: "문집 사양 찾기" };
  // 기존 화면 안의 링크가 가리키던 곳을 새 사이트의 페이지로 연결합니다.
  const away = { home: "./", services: "./", books: "books", events: "events", about: "about",
    notices: "notices", media: "./", software: "./", try: null, inquiry: "contact", orders: "contact" };
  const tryTo = { books: "books#samples", events: "events#samples" };

  function startView() {
    const cards = [
      ["#order/events", "행사 인쇄물", "현수막, 배너, 식순지, 포스터", "event-poster-film", "#9a7536"],
      ["#order/print", "홍보물·서식지", "전단, 리플렛, 설문지, 업무 서식", "print-leaflet", "#a85f4d"],
      ["web#request", "홈페이지 제작", "신규 제작, 개편, 유지관리 · 상담 요청서로 시작", "web-school", "#2f5248"],
    ];
    return `<article class="qs">
      <header class="qs-head"><small>Quote</small><h1>무엇을<br>제작하시나요?</h1>
        <p>만들 것을 골라 주세요. 용도에 맞는 추천 조합부터 보여 드립니다. 메일로 바로 보내면 되고, PDF는 필요 없습니다. 여러 가지라면 <a class="underlink" href="store">매장에서 한 번에 담으세요.</a></p></header>
      <div class="qs-grid" id="qs-print">
        <section class="qs-card is-book" style="--vc:#6b2a35"><img src="assets/img/demo/book-anthology.webp" alt="문집 견본 이미지" width="1400" height="1400">
          <div><strong>문집·교재</strong><small>원고 편집부터 제본까지. 용도에 맞는 판형·용지·제본을 골라 견적 사양을 작성합니다.</small>
            <div class="qs-links"><a class="button-solid" href="#order/books">문집 견적 사양 작성</a><a class="underlink" href="#books/guide">용도별 사양 고르기</a></div></div></section>
        ${cards.map(([href, name, uses, img, vc]) => `<a class="qs-card" href="${href}" style="--vc:${vc}"><img src="assets/img/demo/s/${img}.webp" alt="" width="112" height="112"><span><strong>${name}</strong><small>${uses}</small></span><i aria-hidden="true">↗</i></a>`).join("")}
        <a class="qs-card" href="#print" style="--vc:#4a3552"><img src="assets/img/demo/s/print-set.webp" alt="" width="112" height="112"><span><strong>전체 인쇄 품목</strong><small>용지·규격·제본 사양 목록</small></span><i aria-hidden="true">↗</i></a>
      </div>
      <div class="qs-find"><div><strong>무엇이 필요한지 잘 모르겠어요</strong><small>준비하는 일을 고르면 보통 함께 준비하는 것과 추천 조합을 알려 드려요. 종이·코팅·제본 차이도 그림으로 볼 수 있어요.</small></div><button type="button" class="button-solid" data-guide="find">상황으로 찾기</button><button type="button" class="underlink" data-guide="diff">차이 한눈에 보기</button></div>
      <p class="qs-note">인쇄물·문집은 보내 주신 사양을 확인한 뒤 견적을 안내합니다. 홈페이지는 상담으로 범위를 정한 뒤 견적을 안내합니다.</p>
    </article>`;
  }

  function open() {
    const [page = "order", option, view, item] = location.hash.slice(1).split("/").filter(Boolean);
    const isGuide = page === "books" && option === "guide";
    if (!isGuide && Object.hasOwn(away, page)) {
      if (page === "try") location.replace(tryTo[option] || "portfolio");
      else location.replace(away[page]);
      return;
    }
    let key = "start";
    if (page === "print") { main.innerHTML = ""; window.MovimentoCatalog.mount(main); key = "print"; }
    else if (page === "books" && option === "guide") {
      main.innerHTML = `<div class="wrap"><nav class="md-crumb" aria-label="현재 위치"><a href="#order/start">제작 견적</a><span aria-hidden="true">/</span><span aria-current="page">문집 사양 찾기</span></nav>${window.MovimentoBookGuide.render()}</div>`;
      window.MovimentoBookGuide.bind(main); key = "guide";
    } else if (page === "order" && option && option !== "start") { window.MovimentoOrder.mount(main, option, view, item); key = "order"; }
    else {
      main.innerHTML = startView();
      main.querySelector("[data-go]")?.addEventListener("click", (e) => {
        const to = document.getElementById(e.currentTarget.dataset.go);
        if (to) { to.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); to.setAttribute("tabindex", "-1"); to.focus({ preventScroll: true }); }
      });
    }
    document.title = (names[key] || "제작 견적") + " | 모비멘토";
    window.scrollTo({ top: 0, behavior: "instant" });
    const h = main.querySelector("h1, h2");
    if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
  }
  addEventListener("hashchange", open);
  open();
})();
