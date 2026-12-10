(() => {
  "use strict";

  const profiles = {
    essay: {
      title: "글 중심 문집", choice: "시·산문", kind: "문집", binding: "perfect",
      size: "A5", color: "흑백", paper: "woodfree-cream", weight: 100,
      reason: "시나 산문처럼 글이 많은 책에는 따뜻한 미색 내지가 어울립니다. 손에 들고 읽기 편한 A5에 글의 호흡과 여백을 살려 보세요.",
      page: '<div class="bgk-page bgk-poem"><span>시 모음</span><strong>여름</strong><p>운동장 가장자리,<br>가장 늦은 잎 하나가<br>여름을 붙들고 있다.</p></div>'
    },
    photo: {
      title: "사진 중심 문집", choice: "사진·그림", kind: "문집", binding: "perfect",
      size: "B5", color: "컬러", paper: "snow-white", weight: 150,
      reason: "사진 옆에 캡션을 놓을 수 있도록 B5로 공간을 넓혔습니다. 잔잔한 광택의 스노우지에 사진과 그림을 컬러로 담는 구성입니다.",
      page: '<div class="bgk-page bgk-photo"><span>사진 기록</span><strong>쉬는 시간</strong><img src="assets/campaign/books-courtyard.webp" alt="" loading="lazy"><p>햇빛이 깃든 학교 마당.</p></div>'
    },
    workbook: {
      title: "필기용 교재", choice: "수업·필기", kind: "교재", binding: "coil",
      size: "A4", color: "흑백", paper: "woodfree-white", weight: 100,
      reason: "펼쳐 놓고 쓰는 교재에는 스프링 제본이 편합니다. A4 크기의 백색 모조지에 문제를 읽고 답을 적을 자리를 넉넉하게 둡니다.",
      page: '<div class="bgk-page bgk-workbook"><span>관찰 활동지</span><strong>나무 관찰 노트</strong><p>오늘 발견한 잎의 모양을<br>글과 그림으로 남겨 보세요.</p><div class="bgk-lines"></div></div>'
    }
  };

  function defaults(slug, catalog) {
    if (!Object.hasOwn(profiles, slug)) return null;
    const p = profiles[slug];
    const book = catalog?.groups?.find(group => group.id === "books")?.items?.find(item => item.id === p.binding);
    const paper = catalog?.papers?.[p.paper];
    const weights = book?.weights?.[p.paper] || paper?.weights;
    if (!paper?.name || !book?.name || !book.sizes?.includes(p.size) || !book.colors?.includes(p.color) ||
        !book.paperIds?.includes(p.paper) || !weights?.includes(p.weight)) return null;
    return { kind:p.kind, size:p.size, binding:book.name, color:p.color, innerPaper:p.paper,
      innerWeight:String(p.weight), editing:"상담 후 결정", pages:"미정" };
  }
  function title(slug) { return Object.hasOwn(profiles, slug) ? profiles[slug].title : ""; }

  let lastChoice = "essay";
  function render() {
    const choices = Object.entries(profiles).map(([slug, p]) =>
      `<label><input type="radio" name="book-guide-choice" value="${slug}" ${slug === lastChoice ? "checked" : ""}><span>${p.choice}</span></label>`).join("");
    return `<section class="bgk" id="book-guide" aria-labelledby="bgk-title">
      <div class="bgk-top"><h2 id="bgk-title">내 원고에 맞는 책 찾기</h2>
        <fieldset class="bgk-choices"><legend class="sr-only">원고 유형</legend>${choices}</fieldset></div>
      <div class="bgk-result" aria-live="polite" aria-atomic="true"><p role="status">책 사양을 불러오는 중입니다.</p></div>
    </section>`;
  }

  function escape(value) {
    return String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[c]);
  }
  function show(guide, catalog) {
    const slug = guide.querySelector("input:checked").value;
    const p = profiles[slug];
    const specs = defaults(slug, catalog);
    const result = guide.querySelector(".bgk-result");
    if (!specs) {
      result.innerHTML = '<p>이 구성의 용지나 제본이 변경되었습니다. <a class="bgk-text-link" href="#order/books">문집 주문서에서 사양 고르기</a></p>';
      return;
    }
    const entries = [
      ["판형 · 제본", specs.size + " · " + specs.binding],
      ["내지 용지", catalog.papers[specs.innerPaper].name + " " + specs.innerWeight + " g/㎡"],
      ["내지 인쇄", specs.color]
    ];
    result.innerHTML = `<figure class="bgk-studio" data-book-look="${slug}">${p.page}<figcaption>내지 배치 예시</figcaption></figure>
      <div class="bgk-spec"><h3>${p.title}</h3><p class="bgk-reason">${p.reason}</p>
        <dl>${entries.map(([key, value]) => `<div><dt>${key}</dt><dd>${escape(value)}</dd></div>`).join("")}</dl>
        <a class="bgk-start" href="#order/books/guide/${slug}">이 사양의 제작 안내 <span aria-hidden="true">↗</span></a>
      </div>`;
  }

  const bound = new WeakSet();
  function bind(main) {
    const guide = main.querySelector("#book-guide");
    if (!guide || bound.has(guide)) return;
    bound.add(guide);
    let catalog;
    guide.addEventListener("change", event => {
      if (event.target.name !== "book-guide-choice" || !Object.hasOwn(profiles, event.target.value)) return;
      lastChoice = event.target.value;
      if (catalog) show(guide, catalog);
    });
    async function load() {
      const area = guide.querySelector(".bgk-result");
      area.setAttribute("aria-busy", "true");
      try {
        catalog = await window.MovimentoCatalog.load();
        if (guide.isConnected) show(guide, catalog);
      } catch {
        if (!guide.isConnected) return;
        if (location.protocol === "file:") {
          area.innerHTML = '<p>로컬 주문사이트를 열면 사양을 비교할 수 있습니다. <a class="bgk-text-link" href="http://127.0.0.1:8794/#books">주문사이트에서 보기</a></p>';
        } else {
          area.innerHTML = '<p>책 사양을 불러오지 못했습니다. <button class="bgk-retry" type="button">다시 불러오기</button></p>';
          area.querySelector("button").onclick = load;
        }
      } finally { area.removeAttribute("aria-busy"); }
    }
    load();
  }
  window.MovimentoBookGuide = { render, bind, defaults, title };
})();
