(() => {
  "use strict";

  const profiles = {
    essay: {
      title: "글 중심 문집", choice: "시·산문", kind: "문집", binding: "무선제본",
      size: "A5", color: "1도 (흑백)", paper: "미색모조 100g",
      reason: "시나 산문처럼 글이 많은 책에는 따뜻한 미색 내지가 어울립니다. 손에 들고 읽기 편한 A5에 글의 호흡과 여백을 살려 보세요.",
      page: '<div class="bgk-page bgk-poem"><span>시 모음</span><strong>여름</strong><p>운동장 가장자리,<br>가장 늦은 잎 하나가<br>여름을 붙들고 있다.</p></div>'
    },
    photo: {
      title: "사진 중심 문집", choice: "사진·그림", kind: "문집", binding: "무선제본",
      size: "B5", color: "4도 (컬러)", paper: "스노우 150g",
      reason: "사진 옆에 캡션을 놓을 수 있도록 B5로 공간을 넓혔습니다. 잔잔한 광택의 스노우지에 사진과 그림을 컬러로 담는 구성입니다.",
      page: '<div class="bgk-page bgk-photo"><span>사진 기록</span><strong>쉬는 시간</strong><img src="assets/img/demo/s/scene-books.webp" alt="" loading="lazy"><p>햇빛이 깃든 학교 마당.</p></div>'
    },
    workbook: {
      title: "필기용 교재", choice: "수업·필기", kind: "교재", binding: "원링",
      size: "A4", color: "1도 (흑백)", paper: "백색모조 100g",
      reason: "펼쳐 놓고 쓰는 교재에는 링 제본(원링)이 편합니다. A4 크기의 백색 모조지에 문제를 읽고 답을 적을 자리를 넉넉하게 둡니다.",
      page: '<div class="bgk-page bgk-workbook"><span>관찰 활동지</span><strong>나무 관찰 노트</strong><p>오늘 발견한 잎의 모양을<br>글과 그림으로 남겨 보세요.</p><div class="bgk-lines"></div></div>'
    }
  };

  /* 잉크플로우 책 주문 사양 값 그대로 */
  /* 주소의 끝에 -save / -rec / -up 이 붙으면 절약·추천·업그레이드 조합(assets/js/recommend.js)을 씁니다 */
  const tierNames = { save: "절약형", rec: "추천", up: "업그레이드" };
  function parse(slug) {
    const m = /^(.+)-(save|rec|up)$/.exec(slug || "");
    return m ? { base: m[1], tier: m[2] } : { base: slug, tier: "" };
  }
  function defaults(slug) {
    const { base, tier } = parse(slug);
    if (!Object.hasOwn(profiles, base)) return null;
    const p = profiles[base];
    const set = tier && window.MovimentoRecommend?.find("books", "", base)?.tiers[tier];
    if (set) return { ...set.values, editing:"상담 후 결정", pages:"미정" };
    return { kind:p.kind, size:p.size, binding:p.binding, color:p.color, innerPaper:p.paper, editing:"상담 후 결정", pages:"미정" };
  }
  function title(slug) {
    const { base, tier } = parse(slug);
    return Object.hasOwn(profiles, base) ? profiles[base].title + (tier ? " · " + tierNames[tier] : "") : "";
  }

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
  function tierLinks(slug) {
    const use = window.MovimentoRecommend?.find("books", "", slug);
    if (!use) return `<a class="bgk-start" href="#order/books/guide/${slug}">이 구성으로 견적 사양 작성 <span aria-hidden="true">↗</span></a>`;
    const cards = window.MovimentoRecommend.tiers(use).map(t =>
      `<a class="bgk-tier is-${t.key}" href="#order/books/guide/${slug}-${t.key}"><span class="bgk-tag">${tierNames[t.key]}</span><b>${escape(t.lead)}</b><small>${t.spec.map(escape).join(" · ")}</small><i>${t.key === "save" ? "비용은 줄어드는 쪽" : t.key === "up" ? "비용은 올라가는 쪽" : "이 정도는 권해요"}</i></a>`).join("");
    return `<div class="bgk-tiers" role="group" aria-label="비용과 용도에 맞춰 고르기"><p>어느 쪽으로 시작할까요? 고르면 견적 사양에 채워지고, 하나씩 바꿀 수 있어요.</p>${cards}</div>`;
  }  function show(guide, catalog) {
    const slug = guide.querySelector("input:checked").value;
    const p = profiles[slug];
    const specs = defaults(slug, catalog);
    const result = guide.querySelector(".bgk-result");
    if (!specs) {
      result.innerHTML = '<p>이 구성의 용지나 제본이 변경되었습니다. <a class="bgk-text-link" href="#order/books">문집 견적 사양 고르기</a></p>';
      return;
    }
    const entries = [
      ["판형 · 제본", specs.size + " · " + specs.binding],
      ["내지 용지", specs.innerPaper],
      ["내지 인쇄", specs.color]
    ];
    result.innerHTML = `<figure class="bgk-studio" data-book-look="${slug}">${p.page}<figcaption>내지 배치 예시</figcaption></figure>
      <div class="bgk-spec"><h3>${p.title}</h3><p class="bgk-reason">${p.reason}</p>
        <dl>${entries.map(([key, value]) => `<div><dt>${key}</dt><dd>${escape(value)}</dd></div>`).join("")}</dl>
        ${tierLinks(slug)}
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
          area.innerHTML = '<p>제작 사양을 불러오지 못했습니다. 인터넷 연결을 확인한 뒤 새로고침해 주세요.</p>';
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

