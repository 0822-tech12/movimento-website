(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  reducedMotion.addEventListener("change", event => {
    if (!event.matches) return;
    document.querySelectorAll('.wb-print-art > [data-sheet="leaving"]').forEach(sheet => sheet.remove());
    document.querySelectorAll(".wb-print-art > [data-entering]").forEach(sheet => delete sheet.dataset.entering);
  });

  const titles = {
    software: {
      name: "행정 업무 소프트웨어", question: "이 지출의 영수증은 어디 있지?",
      intro: "실습 재료비로 48,000원이 나갔습니다. 구입 영수증을 연결해 두 금액이 맞는지 확인해 보세요.",
      next: "4단계 전체 데모 보기", href: "#software/demo", inquiry: "도입 문의",
    },
    books: {
      name: "문집·교재", question: "『사이의 계절』을 펼쳐보세요.",
      intro: "한 권의 문집에 시와 그림, 짧은 산문과 사진을 담았습니다. 표지와 두 가지 내지 시안을 넘겨보세요.",
      next: "이 견본으로 견적 사양 작성", href: "#order/books/seasons", secondary: "제작 사양 보기", secondaryHref: "#books",
    },
    events: {
      name: "행사 인쇄물", question: "여름 상영회, 어떤 모습으로 만날까요?",
      intro: "같은 상영회의 디자인이 입구의 세로 배너, 벽의 포스터, 손에 쥐는 식순지, 멀리서 읽는 플래카드에 어떻게 담기는지 살펴보세요.",
      next: "이 행사 구성으로 견적 사양 작성", href: "#order/events/screening", secondary: "행사 제작 품목 보기", secondaryHref: "#events",
    },
  };

  const printSamples = {
    cover: {
      label: "표지", note: "문집 『사이의 계절』", alt: "짙은 잉크블루 천 표지에 두 줄로 놓인 금박 제목 『사이의 계절』. 작은 해와 가느다란 능선이 아래에 놓여 있다.",
      file: "books-cover.webp",
    },
    spread: {
      label: "시·그림", note: "시 「여름」",
      alt: "창가에서 펼쳐 든 『사이의 계절』. 왼쪽에는 금빛 해와 운동장 삽화가, 오른쪽에는 시 「여름」이 실려 있다. “운동장 가장자리, 가장 늦은 잎 하나가 여름을 붙들고 있다.”",
      file: "books-summer-reading.jpg", focus: [.69, .58],
      lines: ["운동장 가장자리,", "가장 늦은 잎 하나가", "여름을 붙들고 있다."],
    },
    essay: {
      label: "글·사진", note: "산문 「쉬는 시간」", alt: "짧은 산문 「쉬는 시간」과 나뭇잎 그림자가 드리운 학교 마당 사진을 담은 편집 시안.",
      art: `<div class="wb-object wb-spread wb-essay-spread">
        <div class="wb-essay-text"><small>사이의 계절</small><strong>쉬는 시간</strong><p>마당에 앉아 분필로 잎 그림자를 따라 그렸다.</p><p>마지막 잎을 그리자 첫 잎은 벌써 선 밖에 있었다.</p></div>
        <figure class="wb-essay-photo"><img src="assets/campaign/books-courtyard.webp" alt="햇빛이 깃든 학교 마당의 나뭇잎 그림자" decoding="async"></figure></div>`,
    },
    banner: {
      label: "세로 배너", note: "입구에 세우는 스탠드형 배너",
      alt: "은색 받침 위 남색 배너에 여름 상영회 행사명과 푸른 수면이 인쇄되어 있다.",
      file: "events-sample-banner.webp",
    },
    poster: {
      label: "포스터", note: "벽에 붙이는 상영회 포스터",
      alt: "미색 종이에 남색 한글 제목과 노란 원을 배치하고 아래쪽에 푸른 수면을 인쇄한 포스터.",
      file: "events-sample-poster.webp",
    },
    program: {
      label: "식순지", note: "영화 다음 순서는 ‘감상 나눔’",
      alt: "펼친 식순지 왼쪽에는 표지가, 오른쪽에는 문 열기, 영화 상영, 감상 나눔 순서가 적혀 있다.",
      file: "events-sample-program.webp",
    },
    placard: {
      label: "플래카드", note: "모서리를 고정하는 가로형 플래카드",
      alt: "푸른 수면 위에 여름 상영회 제목을 가로로 배치한 긴 플래카드. 네 모서리의 금속 구멍으로 고정했다.",
      file: "events-sample-placard.webp",
    },
  };

  function finance(panel) {
    panel.innerHTML = `<div class="wb-stage wb-evidence"><div class="wb-finance">
      <div class="wb-transfer"><small>4월 8일 · 지출</small><strong>48,000<span>원</span></strong><b>실습 재료 구입</b></div>
      <i class="wb-connector" aria-hidden="true"></i><div class="wb-receipt"><small>구입 영수증</small><b>48,000원</b><i class="wb-barcode" aria-hidden="true"></i></div>
      </div><span class="wb-result" role="status" aria-live="polite">증빙 미연결</span></div>
      <div class="wb-tools"><span>가상 거래 체험</span><button type="button" data-wb-action="link">영수증 연결하기</button></div>`;
    const button = panel.querySelector("[data-wb-action]");
    const result = panel.querySelector(".wb-result");
    panel.dataset.linked = "false";
    button.addEventListener("click", () => {
      const linked = panel.dataset.linked !== "true";
      panel.dataset.linked = String(linked);
      result.textContent = linked ? "연결 완료 · 금액 일치" : "증빙 미연결";
      button.textContent = linked ? "다시 해보기" : "영수증 연결하기";
    });
  }

  function printPreview(panel, key, initialView) {
    const views = key === "books" ? ["cover", "spread", "essay"] : ["banner", "poster", "program", "placard"];
    panel.innerHTML = `<div class="wb-stage wb-print"><div class="wb-print-art" role="group" id="print-specimen"></div></div>
      <div class="wb-tools"><span class="wb-view-note" role="status"></span>
        <div class="wb-switch" role="group" aria-label="볼 시안 선택">${views.map(view =>
          `<button type="button" data-wb-view="${view}" aria-controls="print-specimen">${printSamples[view].label}</button>`).join("")}</div>
      </div>${key === "books" ? `<blockquote class="wb-reading" hidden>
        <cite>수록 시 「여름」</cite><p>${printSamples.spread.lines.join("<br>")}</p>
      </blockquote>` : ""}`;
    const art = panel.querySelector(".wb-print-art");
    const note = panel.querySelector(".wb-view-note");
    const reading = panel.querySelector(".wb-reading");
    const buttons = [...panel.querySelectorAll("[data-wb-view]")];
    function show(view, direction) {
      const previous = panel.dataset.view;
      if (previous === view) return;
      const sample = printSamples[view];
      const outgoing = art.querySelector('[data-sheet="current"]');
      art.querySelector('[data-sheet="leaving"]')?.remove();
      const animate = outgoing && !reducedMotion.matches;
      if (animate) {
        // Preserve the frame that was visible if the reader reverses mid-turn.
        const frame = getComputedStyle(outgoing);
        outgoing.style.setProperty("--exit-opacity", frame.opacity);
        outgoing.style.setProperty("--exit-translate", frame.translate);
        outgoing.style.setProperty("--exit-rotate", frame.rotate);
        delete outgoing.dataset.entering;
        outgoing.dataset.sheet = "leaving";
        outgoing.setAttribute("aria-hidden", "true");
        outgoing.inert = true;
        const discard = event => {
          if (event.animationName === "mx-sheet-exit") outgoing.remove();
        };
        outgoing.addEventListener("animationend", discard);
        outgoing.addEventListener("animationcancel", discard);
      } else {
        art.replaceChildren();
      }
      art.dataset.direction = direction || (views.indexOf(view) > views.indexOf(previous) ? "forward" : "back");
      if (sample.file) {
        const title = key === "events" ? "여름 상영회" : "사이의 계절";
        art.insertAdjacentHTML("beforeend", `<button type="button" class="sample-open wb-print-photo" data-sample-open="${title} · ${sample.label}" aria-haspopup="dialog">
          <img src="assets/campaign/${sample.file}" alt="${sample.alt}" width="1536" height="1152"><span class="sample-open-label">크게 보기</span></button>`);
      } else {
        art.insertAdjacentHTML("beforeend", sample.art);
      }
      const incoming = art.lastElementChild;
      if (sample.focus) {
        incoming.dataset.sampleFocusX = sample.focus[0];
        incoming.dataset.sampleFocusY = sample.focus[1];
      }
      incoming.dataset.sheet = "current";
      if (animate) {
        incoming.dataset.entering = "";
        const settle = event => {
          if (event.animationName === "mx-sheet-enter") delete incoming.dataset.entering;
        };
        incoming.addEventListener("animationend", settle);
        incoming.addEventListener("animationcancel", settle);
      }
      panel.dataset.view = view;
      art.setAttribute("aria-label", sample.alt);
      note.textContent = sample.note;
      if (reading) reading.hidden = view !== "spread";
      buttons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.wbView === view)));
    }
    buttons.forEach((button, index) => {
      button.addEventListener("click", () => show(button.dataset.wbView));
      button.addEventListener("keydown", event => {
        if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
        const next = {ArrowLeft: (index + views.length - 1) % views.length, ArrowRight: (index + 1) % views.length, Home: 0, End: views.length - 1}[event.key];
        if (next === undefined) return;
        event.preventDefault();
        buttons[next].focus();
        show(views[next], {ArrowRight: "forward", ArrowLeft: "back"}[event.key]);
      });
    });
    show(views.includes(initialView) ? initialView : views[0]);
  }

  function mount(main, key, initialView) {
    if (!Object.hasOwn(titles, key)) key = "software";
    const entry = titles[key];
    const related = key === "books" ? ["events","software"] : Object.keys(titles).filter(id => id !== key);
    main.innerHTML = `<article class="mx-page"><div class="wrap">
      <nav class="md-crumb" aria-label="현재 위치"><a href="#home">홈</a><span aria-hidden="true">/</span><a href="#${key}">${entry.name}</a><span aria-hidden="true">/</span><span aria-current="page">체험</span></nav>
      <section class="mx-layout">
        <div class="mx-copy"><h1>${entry.question}</h1><p>${entry.intro}</p></div>
        <div class="mx-specimen" id="workbench-panel" data-bench="${key}"></div>
        <div class="mx-actions"><a class="mx-primary" href="${entry.href}">${entry.next} <span aria-hidden="true">→</span></a><a href="${entry.secondaryHref || "#inquiry/" + key}">${entry.secondary || entry.inquiry}</a></div>
      </section>
      <nav class="mx-more" aria-label="다른 체험"><strong>다른 체험</strong>${related.map(id => `<a href="#try/${id}">${titles[id].name}${id === "software" ? " (개발 중)" : ""} <span aria-hidden="true">↗</span></a>`).join("")}</nav>
    </div></article>`;
    const panel = main.querySelector(".mx-specimen");
    if (key === "software") finance(panel);
    else printPreview(panel, key, initialView);
  }

  window.MovimentoExperience = { mount };
})();
