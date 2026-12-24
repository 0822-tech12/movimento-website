/* 구석의 손길: 책과 인쇄를 만드는 회사답게, 잘 안 보이는 곳까지 다듬은 것들.
   하나가 실패해도 나머지와 사이트 동작에는 영향이 없도록 하나씩 따로 실행합니다. 서버로 보내는 것은 없습니다. */
(() => {
  const page = document.body.dataset.page, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const make = (tag, props, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const run = (fn) => { try { fn(); } catch (_) {} };
  const typing = () => /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "") || document.activeElement?.isContentEditable;

  /* 화면을 읽어 주는 프로그램에도 알려 주는 한 줄 */
  const live = make("div", { className: "dt-live" });
  live.setAttribute("role", "status");
  document.body.append(live);

  /* 눌린 버튼의 글자가 잠깐 바뀌었다가 돌아옴. 너비를 붙잡아 두어 옆 버튼이 밀리지 않게 함 */
  const say = (btn, text) => {
    if (btn.dataset.was) return;
    btn.dataset.was = btn.textContent;
    btn.style.minWidth = btn.offsetWidth + "px";
    btn.textContent = text; btn.classList.add("is-done");
    setTimeout(() => { btn.textContent = btn.dataset.was; delete btn.dataset.was; btn.style.minWidth = ""; btn.classList.remove("is-done"); }, 1800);
  };
  const copy = async (btn, text, what, source) => {
    if (await MV.copy(text)) {
      say(btn, "복사됨"); live.textContent = what + " 복사했습니다.";
    } else {
      if (source) getSelection().selectAllChildren(source); // 복사가 막힌 브라우저에서는 글자를 선택해 둠
      say(btn, source ? "선택됨" : "복사 안 됨"); live.textContent = source ? what + " 선택해 두었습니다. 직접 복사해 주세요." : "복사하지 못했습니다.";
    }
  };

  /* 1. 바닥: 이메일·주소를 한 번에 복사, 맨 앞 장으로 */
  run(() => {
    document.querySelectorAll(".colophon dd[data-copy]").forEach((dd) => {
      const text = dd.textContent.trim(), what = dd.dataset.copy;
      const box = make("span", {}, ...dd.childNodes);
      const b = make("button", { type: "button", className: "dt-copy", textContent: "복사" });
      b.setAttribute("aria-label", what.replace(/[을를]$/, "") + " 복사");
      b.addEventListener("click", () => copy(b, text, what, box));
      dd.append(box, " ", b);
    });
    const last = document.querySelector(".colophon > p");
    const up = make("button", { type: "button", className: "dt-up", textContent: "맨 앞 장으로 ↑" });
    up.addEventListener("click", () => { scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); document.querySelector(".masthead .logo")?.focus({ preventScroll: true }); });
    last?.append(up);
  });

  /* 2. 가름끈: 홈에 있던 책갈피를 긴 페이지에도. 읽은 만큼 내려옴 */
  run(() => {
    if (calm || ["index", "order"].includes(page) || document.querySelector(".ribbon")) return;
    const r = make("div", { className: "ribbon dt-ribbon" });
    r.setAttribute("aria-hidden", "true");
    document.body.append(r);
    const draw = () => {
      const room = document.documentElement.scrollHeight - innerHeight;
      r.hidden = room < innerHeight * 1.2;
      r.style.setProperty("--read", Math.min(1, Math.max(0, scrollY / Math.max(1, room))));
    };
    addEventListener("scroll", draw, { passive: true }); addEventListener("resize", draw); draw();
  });

  /* 3. 핀트 맞추기: 머리의 큰 표식이 색판 세 장으로 들어와 한 장으로 맞아떨어짐. 커서가 움직이면 아주 조금 어긋남 */
  run(() => {
    const hero = document.querySelector(".sub-hero");
    if (!hero || getComputedStyle(hero, "::after").display === "none") return;
    const p = make("span", { className: "dt-plates" }, make("i", {}), make("i", {}), make("i", {}));
    p.setAttribute("aria-hidden", "true");
    hero.append(p); hero.classList.add("has-plates");
    if (calm || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const set = (x, y) => { p.style.setProperty("--px", x + "px"); p.style.setProperty("--py", y + "px"); };
    hero.addEventListener("pointermove", (e) => {
      const b = hero.getBoundingClientRect();
      set(((e.clientX - b.left) / b.width - .5) * 14, ((e.clientY - b.top) / b.height - .5) * 10);
    }, { passive: true });
    hero.addEventListener("pointerleave", () => set(0, 0));
  });

  /* 4. 없는 주소: 적힌 주소와 가장 닮은 쪽을 찾아 줌 */
  run(() => {
    const spot = document.querySelector("[data-lost]");
    if (!spot) return;
    const pages = [
      ["./", "처음 화면", "home main index start top 홈 메인 처음 첫화면"],
      ["web", "홈페이지 제작", "website homepage site 홈페이지 웹 웹사이트 web-production"],
      ...(window.MOVIMENTO_ONLY_WEB ? [ // 홈페이지만 보여 주는 동안에는 숨긴 화면 대신 상품과 비용을 권합니다
        ["web#plans", "홈페이지 상품 고르기", "plan plans product products shop store 상품 매장"],
        ["web#cost", "비용 안내", "quote estimate price cost pricing order 견적 가격 비용"],
      ] : [
        ["books", "문집·교재", "book 문집 교재 책 anthology textbook"],
        ["print", "인쇄", "prints printing 인쇄 인쇄물 명함 전단 전단지 봉투 스티커 달력 메뉴판 쿠폰 flyer leaflet envelope sticker calendar menu coupon"],
        ["events", "행사", "event 행사 현수막 배너 포스터 초대장 상장 banner poster invitation award"],
        ["store", "매장", "shop store cart mall 매장 상품 상점 쇼핑 장바구니 주문함"],
        ["order", "인쇄·문집 견적", "quote estimate price 견적 주문 가격 비용"],
      ]),
      ["portfolio", "견본", "sample samples gallery works 견본 포트폴리오 작업"],
      ["about", "회사소개", "company 회사 회사소개 소개 aboutus"],
      ["faq", "자주 묻는 질문", "faqs qna question questions help 질문 도움말"],
      ["contact", "문의", "contacts contactus mail email 문의 연락처 상담"],
      ["notices", "전자공고", "notice 공고 공지"],
      ["privacy", "개인정보처리방침", "policy privacy-policy 개인정보 처리방침"],
      ["terms", "이용약관", "terms 약관 이용약관 청약철회 환불 취소"],
    ];
    const gap = (a, b) => { // 글자 몇 개를 고치면 같아지는지
      let row = Array.from({ length: b.length + 1 }, (_, i) => i);
      for (let i = 1; i <= a.length; i++) {
        const next = [i];
        for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        row = next;
      }
      return row[b.length];
    };
    let path = location.pathname;
    try { path = decodeURIComponent(path); } catch (_) {}
    const word = path.split("/").filter(Boolean).pop()?.replace(/\.(html?|php|aspx?|jsp)$/i, "").toLowerCase() || "";
    if (!word || word === "404") return;
    let best = null;
    for (const [href, name, also] of pages) for (const w of [href, ...also.split(" ")]) {
      const d = w === word ? 0 : gap(word, w), ok = d <= (w.length >= 8 ? 3 : w.length >= 5 ? 2 : w.length >= 3 ? 1 : 0);
      if (ok && (!best || d < best.d)) best = { d, href, name };
    }
    spot.append(make("p", { className: "lost-typed" }, "적힌 주소 ", make("code", { textContent: path.length > 40 ? path.slice(0, 40) + "…" : path })));
    if (best) spot.append(make("a", { className: "lost-guess", href: best.href }, make("small", { textContent: "혹시 이 쪽을 찾으셨나요?" }), make("b", { textContent: best.name + " →" })));
    spot.hidden = false;
  });

  /* 5. 자주 묻는 질문: 찾기, 주소로 들어오면 그 답이 펼쳐짐, 답 하나의 주소 복사 */
  run(() => {
    const nav = document.querySelector(".faq-nav"), all = [...document.querySelectorAll(".faq details[id]")];
    if (page !== "faq" || !nav || !all.length) return;
    const show = (move) => {
      let id = location.hash.slice(1);
      try { id = decodeURIComponent(id); } catch (_) {}
      const d = id && document.getElementById(id);
      if (!d || d.tagName !== "DETAILS") return;
      if (d.hidden) { const i = document.getElementById("faq-find"); i.value = ""; i.dispatchEvent(new Event("input")); } // 찾기에 가려진 답이면 찾기를 비움
      d.open = true;
      if (move) d.scrollIntoView({ block: "center" });
      d.classList.remove("dt-here"); void d.offsetWidth; d.classList.add("dt-here");
    };
    addEventListener("hashchange", () => show(true)); show(true);
    all.forEach((d) => {
      const b = make("button", { type: "button", className: "dt-link", textContent: "이 답 주소 복사" });
      b.addEventListener("click", () => copy(b, location.origin + location.pathname + "#" + d.id, "이 답의 주소를"));
      (d.querySelector(".faq-links") || d.querySelector(".faq-a"))?.append(b);
    });

    const norm = (s) => s.normalize("NFKC").toLowerCase().replace(/\s+/g, "");
    const texts = all.map((d) => norm(d.textContent.replace("이 답 주소 복사", "")));
    const box = make("div", { className: "dt-find", role: "search" });
    const input = make("input", { type: "search", id: "faq-find", placeholder: window.MOVIMENTO_ONLY_WEB ? "예) 비용, 예약, 도메인" : "예) 수량, 납기, 현수막", autocomplete: "off", maxLength: 40 });
    const label = make("label", { htmlFor: "faq-find", textContent: "질문에서 찾기" });
    const out = make("output", {});
    const key = make("kbd", { textContent: "/", title: "/ 키를 누르면 바로 찾기" });
    key.setAttribute("aria-hidden", "true");
    box.append(label, make("span", {}, input, key), out);
    nav.before(box);
    const secs = [...new Set(all.map((d) => d.closest("section")))];
    const empty = make("p", { className: "dt-none", hidden: true }, "찾는 말이 들어 있는 질문이 없습니다. ", make("a", { href: "contact", textContent: "문의 요청서로 물어보기 →" }));
    nav.after(empty);
    /* 고객이 쓰는 말과 답에 적힌 말이 다를 때 이어 줌 */
    const SAME = { "납기": ["걸리", "일정"], "기간": ["걸리", "일정"], "교정": ["시안"], "가격": ["견적", "비용"], "단가": ["견적", "비용"], "비용": ["견적", "가격"], "택배": ["배송"], "입금": ["결제"], "카드": ["결제"], "부수": ["수량", "소량"], "플래카드": ["현수막"], "전화번호": ["연락처"], "홈피": ["홈페이지"], "샘플": ["견본"], "예시": ["견본"], "최소": ["소량", "부터"], "몇부": ["소량", "수량"], "급해요": ["걸리"], "급한": ["걸리"], "언제": ["걸리"], "위치": ["어디에있", "어디에 있"], "찾아가": ["주소는", "방문"], "리플릿": ["리플렛"], "팜플렛": ["리플렛"], "팸플릿": ["리플렛"], "스프링노트": ["스프링"],
      "유지보수": ["관리"], "호스팅": ["서버"], "모바일": ["휴대폰"], "핸드폰": ["휴대폰"], "스마트폰": ["휴대폰"], "반응형": ["휴대폰"], "포트폴리오": ["견본"], "카톡": ["카카오톡"], "환불": ["취소", "철회"], "회원": ["로그인"], "seo": ["검색"] };
    const has = (text, w) => text.includes(w) || (SAME[w] || []).some((x) => text.includes(x));
    const filter = () => {
      const words = input.value.trim().split(/\s+/).map(norm).filter(Boolean);
      let n = 0;
      all.forEach((d, i) => { const hit = words.every((w) => has(texts[i], w)); d.hidden = !hit; if (hit) n++; });
      secs.forEach((s) => { s.hidden = !s.querySelector("details:not([hidden])"); });
      nav.hidden = words.length > 0; empty.hidden = n > 0;
      if (!n) live.textContent = "찾는 말이 들어 있는 질문이 없습니다.";
      out.value = words.length && n ? all.length + "개 가운데 " + n + "개" : "";
    };
    input.addEventListener("input", filter);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && input.value) { input.value = ""; filter(); }
      if (e.key === "Enter") { const d = all.find((x) => !x.hidden); if (input.value.trim() && d && !e.isComposing) { d.open = true; d.querySelector("summary").focus(); } }
    });
    addEventListener("keydown", (e) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || typing() || document.querySelector("dialog[open]")) return;
      e.preventDefault(); input.focus(); box.scrollIntoView({ block: "center" });
    });
  });

  /* 6. 날짜 칸: 고른 날의 요일과 남은 날수를 보여 줌 */
  run(() => {
    document.querySelectorAll('#f input[type="date"], #cform input[type="date"]').forEach((d, i) => {
      const label = d.closest("label"), name = label.firstChild.textContent.trim();
      const tip = make("small", { className: "dt-day", id: "dt-day-" + i });
      d.setAttribute("aria-label", name); d.setAttribute("aria-describedby", tip.id);
      label.append(tip);
      const tell = () => {
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d.value);
        if (!m) { tip.textContent = ""; return; }
        const day = new Date(+m[1], m[2] - 1, +m[3]), now = new Date(), left = Math.round((day - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
        tip.classList.toggle("is-past", left < 0);
        tip.textContent = left < 0 ? "이미 지난 날짜입니다. 한 번 더 확인해 주세요." : `${+m[1] === now.getFullYear() ? "" : +m[1] + "년 "}${+m[2]}월 ${+m[3]}일 ${"일월화수목금토"[day.getDay()]}요일 · ${["오늘", "내일", "모레"][left] || "오늘부터 " + left + "일 뒤"}`;
      };
      d.addEventListener("input", tell); d.form.addEventListener("input", tell); d.form.addEventListener("reset", () => setTimeout(tell)); tell();
    });
  });

  /* 7. 연락처 칸: 전화번호는 보기 좋게 띄우고, 흔한 이메일 오타는 물어봄(마음대로 고치지 않음) */
  run(() => {
    const c = document.querySelector('#cform input[name="contact"]');
    if (!c) return;
    const tip = make("button", { type: "button", className: "dt-fix", hidden: true });
    c.closest("label").after(tip);
    const put = (v) => { c.value = v; c.dispatchEvent(new Event("input", { bubbles: true })); };
    const FIX = { "gmail.con": "gmail.com", "gmail.co": "gmail.com", "gmail.cm": "gmail.com", "gmai.com": "gmail.com", "gmial.com": "gmail.com", "gamil.com": "gmail.com", "gmali.com": "gmail.com",
      "naver.con": "naver.com", "naver.co": "naver.com", "naver.cm": "naver.com", "nave.com": "naver.com", "navr.com": "naver.com", "naver.net": "naver.com",
      "hanmail.com": "hanmail.net", "hanmail.ent": "hanmail.net", "daum.com": "daum.net", "daum.ent": "daum.net", "nate.con": "nate.com" };
    c.addEventListener("change", () => {
      const v = c.value.trim(), n = v.replace(/[\s-]/g, "");
      if (/^0(?!50)\d{8,10}$/.test(n)) { // 0505 같은 번호는 자리가 달라 그대로 둠
        const m = /^(02|0\d{2})(\d{3,4})(\d{4})$/.exec(n), nice = m && m.slice(1).join("-");
        if (nice && nice !== c.value) put(nice);
      }
      const at = v.lastIndexOf("@"), good = at > 0 && FIX[v.slice(at + 1).toLowerCase()];
      tip.hidden = !good;
      if (good) { tip.dataset.to = v.slice(0, at + 1) + good; tip.textContent = "혹시 " + tip.dataset.to + " 인가요? 누르면 고쳐집니다."; live.textContent = tip.textContent; }
    });
    tip.addEventListener("click", () => { put(tip.dataset.to); tip.hidden = true; c.focus(); });
    c.addEventListener("input", () => { if (c.value !== tip.dataset.to) tip.hidden = true; });
  });

  /* 8. 양식의 복사·저장 버튼: 실제로 됐을 때만 버튼 글자도 바뀜 */
  run(() => {
    document.addEventListener("click", (e) => {
      const b = e.target instanceof Element && e.target.closest('#f [data-a="copy"], #f [data-a="save"], #cform [data-copy], #cform [data-save]');
      if (!b) return;
      setTimeout(() => { const t = b.closest("form").querySelector("output")?.value || ""; if (/복사했/.test(t)) say(b, "복사됨"); else if (/저장했/.test(t)) say(b, "저장됨"); }, 120);
    });
  });

  /* 9. 인터넷이 끊겼을 때 */
  run(() => {
    const bar = make("div", { className: "dt-net", hidden: true });
    bar.setAttribute("role", "status");
    document.body.append(bar);
    let t = 0;
    addEventListener("offline", () => {
      clearTimeout(t); bar.hidden = false; bar.classList.remove("is-on");
      bar.textContent = document.querySelector("main form, #content form") ? "인터넷 연결이 끊겼습니다. 적은 내용은 이 화면에 그대로 있습니다." : "인터넷 연결이 끊겼습니다. 보고 계신 화면은 그대로 읽으실 수 있습니다.";
    });
    addEventListener("online", () => {
      if (bar.hidden) return;
      bar.classList.add("is-on"); bar.textContent = "다시 연결되었습니다."; t = setTimeout(() => { bar.hidden = true; }, 2600);
      document.querySelectorAll("img.img-lost").forEach((i) => { i.classList.remove("img-lost"); i.src = i.src; });
    });
  });

  /* 10. 그림을 못 받았을 때: 깨진 표시 대신 종이 바탕에 설명 글 */
  run(() => {
    const lost = (i) => { if (i.closest("main") && !i.closest(".lb")) i.classList.add("img-lost"); };
    document.addEventListener("error", (e) => { if (e.target instanceof HTMLImageElement) lost(e.target); }, true);
    document.querySelectorAll("main img").forEach((i) => { if (i.complete && i.currentSrc && !i.naturalWidth) lost(i); });
  });

  /* 11. 종이로 뽑을 때: 접힌 답을 모두 펼치고, 모서리에 재단선, 끝에 어디서 언제 뽑았는지 */
  run(() => {
    if (page === "order") return; // 견적 화면은 따로 만든 인쇄 양식을 씁니다
    let shut = [], extra = [];
    addEventListener("beforeprint", () => {
      if (extra.length) return;
      shut = [...document.querySelectorAll("main details:not([open])")];
      shut.forEach((d) => { d.open = true; });
      const now = new Date(), url = location.host.replace(/^www\./, "") + location.pathname.replace(/(index)?\.html$/, "").replace(/\/$/, "");
      extra = ["tl", "tr", "bl", "br"].map((k) => make("i", { className: "dt-crop " + k }));
      const src = make("span", { className: "dt-printed", textContent: `${url} 에서 ${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일에 뽑았습니다.` });
      document.body.append(...extra); document.querySelector(".colophon > p")?.append(src); extra.push(src);
    });
    addEventListener("afterprint", () => { shut.forEach((d) => { d.open = false; }); extra.forEach((x) => x.remove()); shut = []; extra = []; });
  });

  /* 12. 개발자 도구를 연 분께 */
  run(() => console.log("%c모비멘토%c\n여기까지 열어 보셨군요, 반갑습니다.\n고칠 곳을 찾으셨다면 movi261216@gmail.com 으로 알려 주세요.", "font:700 20px sans-serif;color:#6b2a35", "color:#74676a;line-height:1.7"));
})();
