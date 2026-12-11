(() => {
  "use strict";

  const names = {
    software: "행정 업무 소프트웨어",
    books: "문집·교재 제작",
    events: "행사 인쇄물",
    print: "전체 인쇄 품목",
    media: "영상·음악 제작",
    about: "모비멘토 소개",
    notices: "전자공고",
  };

  function breadcrumb(page) {
    return `<nav class="md-crumb" aria-label="현재 위치"><a href="#home">홈</a><span aria-hidden="true">/</span><span aria-current="page">${names[page]}</span></nav>`;
  }

  function orderButton(page, label) {
    return `<a class="md-button" href="#order/${page}">${label}</a>`;
  }

  function orderStart() {
    const choices = [
      ["events", "행사 인쇄물", "현수막, 배너, 식순지, 포스터", "events-product.webp"],
      ["print", "홍보물·서식지", "전단, 리플렛, 설문지, 업무 서식", "print-card.webp"],
      ["video", "소개영상", "제품 시연, 학교·단체 소개", "media-product.webp"],
      ["music", "노래 제작", "제품 광고음악, 기념행사·단체 노래", "media-audio.webp"]
    ];
    return `<article class="quote-start wrap">
      <header><h1>무엇을 제작하시나요?</h1><p>만들고 싶은 품목을 골라 견적 사양을 작성하고 요청서를 PDF로 저장하세요.</p></header>
      <div class="quote-categories">
        <section class="quote-book"><img src="assets/campaign/books-feature.webp" alt="펼쳐진 학급 문집 견본" width="1536" height="1024">
          <div><h2>문집·교재</h2><nav aria-label="문집 견적 사양"><a class="button-solid" href="#order/books">문집 견적 사양 작성</a><a class="underlink" href="#books/guide">용도별 사양 고르기</a></nav></div>
        </section>
        <nav class="quote-other" aria-label="분야별 견적 요청">${choices.map(([id,name,uses,img]) =>
          `<a href="#order/${id}"><img src="assets/campaign/${img}" alt="" width="90" height="68"><span><strong>${name}</strong><small>${uses}</small></span><i aria-hidden="true">↗</i></a>`).join("")}</nav>
      </div>
      
    </article>`;
  }

  function related(pages) {
    return `<nav class="md-related" aria-label="관련 서비스">${pages.map(page =>
      `<a href="${page === "notices" ? "notices.html" : "#" + page}">${names[page]}</a>`).join("")}</nav>`;
  }

  function facts(items) {
    return `<dl class="md-facts">${items.map(([term, description]) =>
      `<div><dt>${term}</dt><dd>${description}</dd></div>`).join("")}</dl>`;
  }

  function film(page, caption) {
    return `<figure class="md-film">
      <div class="motion-frame" data-motion="${page}">
        <video id="${page}-film" muted playsinline preload="none" data-poster="assets/motion-${page}.webp" aria-hidden="true"></video>
        <button type="button" class="motion-control" aria-controls="${page}-film" aria-label="영상 재생" title="영상 재생" hidden><span class="motion-icon" aria-hidden="true"></span></button>
        <span class="motion-status" role="status"></span>
      </div>
      <figcaption>${caption} · 무음 영상</figcaption>
    </figure>`;
  }

  const demoStages = [
    {
      label: "거래", title: "거래 내역 확인",
      text: "실습 재료 구입비로 지출한 한 건을 확인합니다.",
      fields: [["거래일", "4월 8일"], ["적요", "실습 재료 구입"], ["출금액", "48,000원"]],
    },
    {
      label: "예산", title: "예산 항목 연결",
      text: "같은 지출을 어느 예산에서 집행했는지 연결합니다.",
      fields: [["거래", "실습 재료 구입"], ["예산 항목", "교육활동 재료비"], ["지출결의 금액", "48,000원"]],
    },
    {
      label: "증빙", title: "증빙 자료 확인",
      text: "거래에 연결한 영수증을 보고 결의 금액과 대조합니다.",
      fields: [["증빙 종류", "구입 영수증"], ["영수증 금액", "48,000원"], ["결의 금액과 대조", "일치"]],
    },
    {
      label: "월말 확인", title: "월말에 다시 확인",
      text: "이 지출에 예산과 증빙이 함께 연결됐는지 확인합니다.",
      fields: [["확인 대상", "4월 8일 · 실습 재료 구입"], ["예산 연결", "교육활동 재료비"], ["증빙 확인", "영수증 48,000원 일치"]],
    },
  ];

  function ledgerPreview(view) {
    const [[, date], [, subject], [, total]] = demoStages[0].fields;
    const [, budget, approved] = demoStages[1].fields;
    const [, receipt, status] = demoStages[2].fields;
    const amount = value => `<b class="ledger-number">${value.slice(0, -1)}<small>원</small></b>`;
    if (view === "match") {
      return `<div class="ledger-proof"><div class="ledger-proof-head"><strong>증빙 대조</strong><span>가상 거래</span></div>
        <div class="ledger-proof-line"><span>${approved[0]}</span>${amount(approved[1])}</div>
        <div class="ledger-proof-line"><span>${receipt[0]}</span>${amount(receipt[1])}</div>
        <div class="ledger-proof-result"><span>${subject}</span><strong><i aria-hidden="true"></i>금액 ${status[1]}</strong></div></div>`;
    }
    if (view === "tile") {
      return `<div class="ledger-ticket"><span>${date} · 출금</span>${amount(total)}<strong>${subject}</strong></div>`;
    }
    return `<div class="ledger-stack"><div class="ledger-sheet">
      <div class="ledger-cap"><strong><i aria-hidden="true"></i>거래 내역</strong><span>가상 거래</span></div>
      <div class="ledger-entry"><span>출금액</span>${amount(total)}</div>
      <div class="ledger-subject"><strong>${subject}</strong><time datetime="04-08">${date}</time></div>
      <div class="ledger-foot"><span>${budget[0]}</span><strong>${budget[1]}</strong></div>
      </div></div>`;
  }

  function mountPreviews(container) {
    container.querySelectorAll("[data-ledger]").forEach(host => {
      host.innerHTML = ledgerPreview(host.dataset.ledger);
    });
  }

  function alternateFilm(page, caption) {
    return `<details class="md-extra-film"><summary>${caption} 영상 보기</summary>${film(page, caption)}</details>`;
  }

  function demoContent(index) {
    const stage = demoStages[index];
    return `<p class="md-demo-index">업무 흐름 <span>${index + 1} / ${demoStages.length}</span></p>
      <h3>${stage.title}</h3><p class="md-demo-explain">${stage.text}</p>
      ${facts(stage.fields)}`;
  }

  function demo() {
    return `<section class="md-demo" aria-label="가상 거래로 보는 사용 흐름">
      <div class="md-demo-top"><strong>거래 한 건 따라가기</strong><span>가상 예시</span></div>
      <div class="md-stepnav" role="group" aria-label="업무 단계 선택">${demoStages.map((stage, index) =>
        `<button type="button" data-md-step="${index}" aria-pressed="${index === 0}"><span class="md-stepdot" aria-hidden="true"></span>${stage.label}</button>`).join("")}</div>
      <div class="md-demo-paper" aria-live="polite" aria-atomic="true">${demoContent(0)}</div>
      <div class="md-demo-controls"><p>이해를 돕기 위해 만든 예시 화면입니다.</p>
        <button class="md-next" data-md-next type="button">다음 단계</button></div>
    </section>`;
  }

  function software() {
    return `<article class="md-detail"><div class="wrap">
      ${breadcrumb("software")}
      <div class="md-hero md-soft-hero"><div class="md-intro"><p class="md-overline">행정 업무 소프트웨어 · 개발 중</p>
        <h1>거래 한 건을<br>월말 확인까지.</h1>
        <p class="md-lead">학교 행정 현장에서 개발 중인 시스템입니다. 가상 거래 한 건으로 예산과 영수증을 연결하는 흐름을 먼저 체험할 수 있습니다.</p>
        <div class="md-intro-actions"><a class="md-button" href="#try/software">가상 거래 체험하기</a><a class="md-text-action" href="#inquiry/software">개발 관련 문의</a></div>
      </div><div class="ledger-detail" aria-label="실습 재료 구입 가상 거래">${ledgerPreview("summary")}</div></div>
      <section class="md-section md-demo-section" aria-labelledby="software-demo-heading">
        <div class="md-section-heading"><h2 id="software-demo-heading" tabindex="-1">이 지출, 월말에 무엇을 확인해야 하지?</h2>
          <p>실습 재료비 48,000원이 어느 예산에서 나갔고 영수증과 금액이 맞는지, 담당자의 순서대로 확인해 보세요.</p></div>
        ${demo()}
      </section>
      <section class="md-section"><div class="md-section-heading"><h2>우리 업무에 맞을까요?</h2>
        <p>거래와 증빙을 여러 파일로 관리하는 학교·교육기관 담당자를 위한 도입 검토 항목입니다.</p></div>
        ${facts([
          ["현재 업무", "거래 내역을 어디에서 확인하고, 어떤 장부와 결의서에 다시 입력하는지 살펴봅니다."],
          ["사용 환경", "Windows 로컬 환경에서 개발·운영한 경험을 바탕으로, 사용할 컴퓨터와 담당 인원, 기존 자료 형식을 확인합니다."],
          ["도입 범위와 비용", "설치 환경, 초기 설정, 자료 이관, 사용 지원과 추가 개발 중 필요한 항목을 확인한 뒤 견적 범위를 정합니다."],
        ])}
      </section>
      ${alternateFilm("software", "가상 거래의 네 단계")}
      ${related(["books", "events"])}</div></article>`;
  }

  const printPages = {
    books: {
      title: "흩어진 글과 사진을<br>오래 간직할 책으로.",
      lead: "짧은 시 한 편에는 여백을 넉넉히 두고, 함께 찍은 사진 옆에는 그날의 글을 싣습니다. 흩어져 있던 원고가 어떤 책이 되는지 견본으로 살펴보세요.",
      caption: "문집·교재 제작 시안",
      question: "어떤 책을 만드시나요?",
      hint: "기관의 활동 기록집, 모임의 작품집, 수업에 쓰는 교재는 읽는 방식이 다릅니다. 원고를 모으는 중이라면 필요한 부수와 책을 나누고 싶은 날부터 알려주세요.",
      facts: [
        ["용도와 수량", "수록할 글을 모은 문집인지, 필기를 곁들이는 교재인지 알려주세요. 예상 부수와 책을 사용할 날짜도 함께 살펴봅니다."],
        ["원고와 편집", "원고 파일, 사진, 목차의 준비 상태에 따라 표지 디자인과 내지 편집이 필요한 범위를 정합니다."],
        ["표지와 내지", "사진 위주의 문집이라면 광택이 도는 아트지와 반사가 덜한 스노우지를 비교해 보세요. 글을 읽거나 필기할 내지로는 백색·미색 모조지를 고를 수 있습니다. 표지 코팅은 용지를 고른 다음에 정합니다."],
        ["판형과 제본", "예상 쪽수와 책을 펼쳐 쓸 방식에 따라 무선, 스프링, 와이어링, 중철 제본을 고릅니다."],
      ],
      process: "원고 상태와 예상 사양을 바탕으로 편집·인쇄·배송 견적을 검토합니다. 제작 가능 일정은 최종 파일 확정일과 책을 받을 날짜를 함께 놓고 협의합니다.",
      cta: "문집·교재 견적 사양 작성",
      related: ["print", "events", "media"],
    },
    events: {
      title: "행사의 안내를<br>하나의 인상으로.",
      lead: "입구에서 길을 알려 주는 배너, 무대 뒤의 플래카드, 손에 들고 보는 식순지까지. 행사장에서 어디에 놓이고 누가 읽는지에 따라 인쇄물을 구성합니다.",
      caption: "행사 인쇄물 제작 시안",
      question: "행사에 무엇이 필요한가요?",
      hint: "모든 품목이 정해지기 전이라도 행사 날짜와 장소, 참석 인원을 기준으로 필요한 구성을 검토할 수 있습니다.",
      facts: [
        ["장소와 용도", "입구에는 배너와 포스터를, 무대나 외벽에는 플래카드(현수막)를, 좌석에는 식순지를 놓을 수 있습니다. 설치 환경에 맞춰 크기와 소재를 확인합니다."],
        ["규격과 수량", "배포할 인원과 설치 위치, 게시 공간 크기를 기준으로 품목마다 필요한 규격과 수량을 정합니다."],
        ["자료와 디자인", "행사명, 로고, 프로그램 순서, 장소 안내 등 준비된 자료를 보고 시안 작업과 수정 범위를 협의합니다."],
      ],
      process: "품목별 크기, 수량, 소재, 디자인 작업과 배송 조건을 확인해 견적을 검토합니다. 행사 준비에 쓸 수 있도록 시안 확정일과 필요한 수령일을 함께 협의합니다.",
      cta: "행사 인쇄물 견적 사양 작성",
      related: ["books", "media"],
    },
  };

  function printPage(page) {
    const info = printPages[page];
    return `<article class="md-detail"><div class="wrap">${breadcrumb(page)}
      <div class="md-hero md-print-hero"><div class="md-intro">
        <p class="md-overline">인쇄·제작 <span>/</span> ${names[page]}</p>
        <h1>${info.title}</h1><p class="md-lead">${info.lead}</p>
        <div class="md-intro-actions"><a class="md-button" href="#try/${page}">${page === "books" ? "표지와 내지 펼쳐보기" : "행사 인쇄물 네 가지 보기"}</a>${page === "books" ? '<a class="md-text-action" href="#books/guide">용도별 사양 고르기</a>' : `<a class="md-text-action" href="#order/${page}">${info.cta}</a>`}</div>
      </div><figure class="md-event-image"><button type="button" class="sample-open" data-sample-open="${page === "events" ? "여름 상영회 인쇄물" : "학급 문집 『사이의 계절』"}" aria-haspopup="dialog">
        ${page === "events" ? '<img src="assets/campaign/events-product.webp" width="960" height="720" alt="같은 여름 상영회 디자인을 적용한 포스터와 식순지">' : '<img src="assets/campaign/books-editorial.webp" width="1536" height="1024" alt="『사이의 계절』의 천 표지와 학교 풍경을 실은 내지">'}
        <span class="sample-open-label">크게 보기</span></button><figcaption>${page === "events" ? "여름 상영회 · 행사 인쇄물 제작 시안" : "학급 문집 견본 『사이의 계절』"}</figcaption></figure></div>
      ${page === "books" ? window.MovimentoBookGuide.render() : ""}
      <section class="md-section"><div class="md-section-heading"><h2>${page === "books" ? "주문 전에 준비할 것" : info.question}</h2><p>${info.hint}</p></div>${facts(info.facts)}</section>
      <section class="md-quote"><div><h2>견적과 일정</h2><p>${info.process}</p></div>${orderButton(page, info.cta)}</section>
      ${alternateFilm(page, page === "events" ? "여름 상영회 인쇄물 견본" : "『사이의 계절』 표지와 내지")}
      ${related(info.related)}</div></article>`;
  }

  function media() {
    return `<article class="md-detail"><div class="wrap">${breadcrumb("media")}
      <section class="md-hero"><div class="md-intro">
        <p class="md-overline">영상·음악 제작</p><h1>보여줄 장면,<br>기억될 소리.</h1>
        <p class="md-lead">제품이 쓰이는 순간이나 단체가 함께한 시간을 영상으로 담습니다. 이름과 이야기에서 출발해 제품이나 단체를 위한 노래도 만듭니다.</p>
        <div class="md-intro-actions">${orderButton("video","소개영상 견적 사양 작성")}<a class="md-text-action" href="#order/music">노래 제작 견적 사양</a></div>
      </div>${film("studio","녹음 장면 제작 예시")}</section>
      <section class="md-section"><div class="md-section-heading"><h2>어디에 쓰시나요?</h2><p>사용할 장면과 듣는 사람을 기준으로 영상의 길이와 노래의 분위기를 정합니다.</p></div>
      <div class="md-stories">
        <div><h3><a href="#order/video">제품 소개영상</a></h3><p>제품의 특징을 사용 장면으로 보여줍니다. 상세 페이지에 넣을 짧은 영상과 전시 부스 화면에 반복 재생할 영상은 구성을 다르게 잡습니다.</p></div>
        <div><h3><a href="#order/video">단체 소개영상</a></h3><p>기관, 학교, 동아리의 활동 사진과 인터뷰를 엮어 설명회 첫 화면이나 신입 구성원 오리엔테이션에 쓸 영상을 기획합니다.</p></div>
        <div><h3><a href="#order/music">제품 노래</a></h3><p>제품 이름과 특징이 짧은 후렴에 담기도록 가사와 선율을 구성합니다. 광고나 소개영상에 쓸 길이와 반복 구간을 함께 정합니다.</p></div>
        <div><h3><a href="#order/music">단체 노래</a></h3><p>구성원이 함께 부를 팀 주제가나 기념행사 곡을 만듭니다. 단체의 이야기, 부를 사람의 음역, 현장에서 반주를 쓸지를 살핍니다.</p></div>
      </div></section>
      <section class="md-section"><div class="md-section-heading"><h2>제작 전에 나눌 이야기</h2></div>${facts([
        ["사용처와 일정","게시할 채널, 행사 날짜, 상영·재생 환경과 희망 길이를 알려주세요."],
        ["보유 자료","사용할 수 있는 로고·사진·촬영본·가사 초안과 새로 준비할 자료를 함께 살펴봅니다."],
        ["납품 범위","영상 비율과 자막, 음원 및 반주 파일, 수정 횟수와 결과물의 이용 범위를 작업 전에 정합니다."],
      ])}</section>${related(["books","events"])}</div></article>`;
  }

  function about() {
    return `<article class="md-detail"><div class="wrap">${breadcrumb("about")}
      <section class="md-about-hero"><p class="md-overline">모비멘토 소개</p>
        <h1>필요한 일이 더<br>수월하게 이루어지도록.</h1>
        <div class="md-about-lead"><p>한 권의 문집을 만들기 위해 흩어진 원고와 사진을 모으는 일. 행사장에서 사람들이 읽을 안내물을 준비하는 일.</p>
        <p>모비멘토는 이런 일을 하는 사람 곁에서, 어떤 도구가 필요하고 어떤 결과물이 손에 닿아야 하는지 살핍니다.</p></div>
        <div class="md-quote-choices"><h2>어떤 제작을 알아보고 계세요?</h2>
          <nav aria-label="분야별 제작 안내"><a href="#order/books">문집·교재</a><a href="#order/print">홍보물·서식지</a><a href="#order/events">행사 인쇄물</a><a href="#order/video">소개영상</a><a href="#order/music">노래 제작</a></nav>
        </div>
      </section>
      <section class="md-section"><div class="md-section-heading"><h2>현장에서 시작한 일</h2>${film("studio","모비멘토 스튜디오 콘셉트 필름")}</div><div class="md-stories">
        <div><h3><a href="#books">인쇄·제작</a></h3><p>문집과 교재는 읽는 사람을, 행사 인쇄물은 배포하거나 게시할 장소를 먼저 떠올립니다. 용도에 따라 원고 준비, 편집, 인쇄와 전달까지 필요한 범위를 함께 정합니다.</p></div>
        <div><h3><a href="#media">영상·음악 제작</a></h3><p>제품이나 단체 소개에 쓸 장면을 기획하고, 사람들이 함께 듣거나 따라 부를 노래를 만듭니다.</p></div>
        <div><h3><a href="#software">개발 중인 행정업무 시스템</a></h3><p>학교에서 일하며 거래, 예산, 결의서와 증빙을 연결하는 도구를 개발하고 있습니다. 가상 자료로 업무 흐름을 체험할 수 있습니다.</p></div>
      </div></section>
      <section class="md-section"><div class="md-section-heading"><h2>함께 일하는 방식</h2></div>${facts([
        ["필요한 일 듣기", "지금 어떻게 일하는지, 결과물을 누가 언제 사용할지 듣습니다."],
        ["제공 범위 정하기", "업무 흐름이나 제작 사양을 함께 보고, 맡을 일과 일정·비용의 기준을 정합니다."],
        ["결과 확인하기", "소프트웨어는 실제 사용할 업무 순서에 따라, 인쇄물은 합의한 원고·시안·사양에 따라 결과를 확인합니다."],
      ])}</section>
      ${related(["books", "events", "media", "software", "notices"])}</div></article>`;
  }

  function notices() {
    return `<article class="md-detail"><div class="wrap">${breadcrumb("notices")}
      <section class="md-notices" aria-labelledby="notice-title">
        <header><p class="md-overline">모비멘토 주식회사</p><h1 id="notice-title">전자공고</h1></header>
        <p class="md-notices-empty">현재 등록된 공고가 없습니다.</p>
      </section>
    </div></article>`;
  }

  function render(page) {
    if (page === "software") return software();
    if (page === "books" || page === "events") return printPage(page);
    if (page === "about") return about();
    if (page === "notices") return notices();
    if (page === "media") return media();
    return "";
  }

  function bind(container, page) {
    if (page === "books") window.MovimentoBookGuide.bind(container);
    if (page !== "software") return;
    const panel = container.querySelector(".md-demo");
    if (!panel || panel.dataset.mdBound) return;
    panel.dataset.mdBound = "true";
    const steps = [...panel.querySelectorAll("[data-md-step]")];
    const paper = panel.querySelector(".md-demo-paper");
    const next = panel.querySelector("[data-md-next]");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let current = 0;

    const clearDirection = event => {
      if (event.animationName === "md-step-reveal") delete paper.dataset.stepDirection;
    };
    paper.addEventListener("animationend", clearDirection);
    paper.addEventListener("animationcancel", clearDirection);
    function show(index) {
      if (index === current) return;
      if (reducedMotion.matches) delete paper.dataset.stepDirection;
      else paper.dataset.stepDirection = index > current ? "forward" : "back";
      current = index;
      steps.forEach((button, i) => button.setAttribute("aria-pressed", String(i === current)));
      paper.innerHTML = demoContent(current);
      next.innerHTML = current === demoStages.length - 1
        ? '처음부터 보기 <span aria-hidden="true">↺</span>'
        : '다음 단계';
    }

    steps.forEach((button, index) => button.addEventListener("click", () => show(index)));
    next.addEventListener("click", () => show((current + 1) % demoStages.length));
  }

  window.MovimentoDetail = { render, bind, mountPreviews, orderStart };
})();
