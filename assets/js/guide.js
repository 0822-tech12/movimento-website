/* 주문 안내 창: 어느 페이지에서든 열립니다.
   ① 바로 견적: 만들 것이 정해진 고객은 한 번에 견적 화면으로
   ② 상황으로 찾기: 무엇이 필요한지 모르는 고객에게 '보통 이렇게 준비해요'를 보여 줌
   ③ 차이 한눈에: 크기·종이 두께·종이 종류·코팅·제본·인쇄의 차이를 그림으로
   그림은 이해를 돕는 예시입니다(실제 사진 아님). 금액은 쓰지 않습니다. */
(() => {
  "use strict";
  if (window.MovimentoGuide) return;
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ───────── 차이 설명 자료 ───────── */
  const SIZES = [
    { k: "명함", w: 90, h: 50, say: "지갑에 들어가는 크기" },
    { k: "A6", w: 105, h: 148, say: "엽서 크기" },
    { k: "A5", w: 148, h: 210, say: "손에 드는 책·수첩 크기" },
    { k: "B5", w: 182, h: 257, say: "공책·교재에 많은 크기" },
    { k: "A4", w: 210, h: 297, say: "복사용지 크기" },
    { k: "A3", w: 297, h: 420, say: "A4 두 장을 붙인 크기" },
  ];
  function feel(g) {
    if (g <= 80) return "일반 복사지 정도";
    if (g <= 105) return "복사지보다 조금 도톰";
    if (g <= 130) return "전단지 정도";
    if (g <= 170) return "리플렛처럼 탄탄";
    if (g <= 220) return "얇은 카드 정도";
    if (g <= 270) return "엽서·명함처럼 빳빳";
    return "두꺼운 카드처럼 단단";
  }
  const PAPERS = [
    { k: "백색모조", m: /백색모조|모조지 백색|woodfree-white/, cls: "p-wf", say: "하얀 무코팅 종이예요. 연필·볼펜 필기가 잘 되고, 복사지와 비슷한 느낌이에요." },
    { k: "미색모조", m: /미색모조|모조지 미색/, cls: "p-ivory", say: "아이보리빛 무코팅 종이예요. 눈부심이 적어 글을 오래 읽기 편해요." },
    { k: "스노우", m: /스노우/, cls: "p-snow", say: "매끈하고 광택이 적은 코팅지예요. 사진과 글이 두루 무난하고 차분해 보여요." },
    { k: "아트지", m: /아트지/, cls: "p-art", say: "광택이 있는 코팅지예요. 사진 색이 또렷하고 선명하게 살아나요." },
    { k: "아르떼", m: /아르떼/, cls: "p-arte", say: "은은한 결이 느껴지는 고급 무코팅 종이예요. 손에 닿는 느낌이 부드러워요." },
    { k: "랑데뷰", m: /랑데뷰/, cls: "p-rdv", say: "하얗고 매끄러운 고급 무코팅 종이예요. 인쇄가 단정하고 격 있어 보여요." },
    { k: "앙상블", m: /앙상블/, cls: "p-rdv", say: "아주 하얗고 고른 고급 무코팅 종이예요. 글씨와 로고가 또렷하게 찍혀요." },
  ];
  const COATS = [
    { k: "유광 코팅", m: /유광/, cls: "c-gloss", say: "반짝이고 색이 또렷해요. 빛을 받으면 반사가 있어요." },
    { k: "무광 코팅", m: /무광/, cls: "c-matte", say: "번들거림 없이 차분해요. 지문이 덜 보이고 손에 부드러워요." },
    { k: "코팅 없음", m: /코팅 없음|^없음$/, cls: "c-none", say: "종이 질감 그대로예요. 대신 긁힘·오염에는 약해요." },
  ];
  const BINDS = [
    { k: "무선제본", m: /무선/, svg: "perfect", say: "책등이 있는 일반 책 모양이에요. 서가에 꽂아 보관하기 좋고, 완전히 평평하게 펼쳐지지는 않아요." },
    { k: "중철", m: /중철/, svg: "saddle", say: "가운데를 철심으로 박아요. 쪽수가 적은 안내집·프로그램북에 맞아요." },
    { k: "원링·스프링", m: /원링|스프링/, svg: "ring", say: "링으로 묶어 뒤로 완전히 넘겨 펼칠 수 있어요. 필기하는 교재에 좋아요." },
    { k: "트윈링·와이어링", m: /트윈링|와이어/, svg: "twin", say: "두 가닥 링이라 튼튼하고, 활짝 평평하게 펼쳐 둘 수 있어요." },
    { k: "미싱", m: /미싱/, svg: "sewn", say: "실로 꿰매 튼튼하고 활짝 펼쳐져요. 24~200쪽(4의 배수)으로 만들어요." },
    { k: "양장", m: /양장|하드커버/, svg: "hard", say: "단단한 하드커버예요. 오래 소장하는 책에 어울리고 500부부터 만들어요." },
  ];
  const EXTRAS = [
    { k: "면지", m: /면지/, say: "표지를 넘기면 나오는 색지 한 장이에요. 책다운 마무리를 더해요." },
    { k: "금박", m: /금박|박 포인트/, say: "제목 같은 일부에 반짝이는 금색을 눌러 찍어요. 격을 높여 줘요." },
    { k: "흑백·컬러", m: /흑백|컬러/, say: "흑백(1도)은 글 위주에, 컬러(4도)는 사진·도표가 많을 때 맞아요." },
    { k: "단면·양면", m: /단면|양면/, say: "양면이면 뒷면에 일정·약도·연락처까지 담을 수 있어요." },
    { k: "귀도리", m: /귀도리/, say: "모서리를 둥글게 깎아요. 부드러운 인상을 주고 모서리가 덜 닳아요." },
    { k: "접지", m: /접지/, say: "한 장을 접어 면을 나눠요. 3단 접지는 소개·순서를 차례로 담기 좋아요." },
  ];
  const BIND_SVG = {
    perfect: '<rect x="10" y="8" width="44" height="56" rx="2" class="g-cover"/><rect x="10" y="8" width="7" height="56" class="g-spine"/>',
    saddle: '<path d="M8 12h24v50H8zM32 12h24v50H32z" class="g-cover"/><path d="M32 22v6M32 46v6" class="g-metal"/>',
    ring: '<rect x="14" y="8" width="42" height="56" rx="2" class="g-cover"/>' + [14, 24, 34, 44, 54].map((y) => `<ellipse cx="14" cy="${y}" rx="5" ry="3.2" class="g-ring"/>`).join(""),
    twin: '<rect x="14" y="8" width="42" height="56" rx="2" class="g-cover"/>' + [12, 18, 24, 30, 36, 42, 48, 54, 60].map((y) => `<ellipse cx="14" cy="${y}" rx="4" ry="2.2" class="g-ring"/>`).join(""),
    sewn: '<rect x="10" y="8" width="44" height="56" rx="2" class="g-cover"/><path d="M17 14v44" class="g-thread"/>',
    hard: '<rect x="8" y="6" width="48" height="60" rx="3" class="g-hard"/><rect x="8" y="6" width="8" height="60" rx="2" class="g-spine"/>',
  };
  const bindIcon = (k) => `<svg viewBox="0 0 64 72" aria-hidden="true" class="g-bind">${BIND_SVG[k]}</svg>`;

  /* 추천 카드 안의 작은 그림: 크기 · 종이 두께 · 코팅 (사양 글에서 읽어 냄) */
  function mini(lines) {
    const text = lines.join(" / ");
    const size = SIZES.find((s) => new RegExp("(^|[^A-Z])" + s.k + "([^0-9]|$)").test(text)) || (/90 ?× ?50/.test(text) ? SIZES[0] : null);
    const weights = [];
    lines.forEach((line) => {
      const g = /(\d{2,3})\s?g/.exec(line);
      if (!g) return;
      const who = /^표지/.test(line) ? "표지" : /^내지/.test(line) ? "내지" : "종이";
      weights.push({ who, g: Number(g[1]) });
    });
    const coat = /유광/.test(text) ? COATS[0] : /무광/.test(text) ? COATS[1] : /코팅 없음/.test(text) ? COATS[2] : null;
    if (!size && !weights.length && !coat) return "";
    const max = 420;
    const sizeHTML = size ? `<span class="g-size" title="${esc(size.say)}"><i style="--w:${(size.w / max * 34).toFixed(1)}px;--h:${(size.h / max * 34).toFixed(1)}px"></i><b>${esc(size.k)}</b></span>` : "";
    const wHTML = weights.map((w) => `<span class="g-thick"><b>${w.who} ${w.g}g</b><i style="--p:${Math.min(100, w.g / 3.2).toFixed(0)}%"></i><small>${esc(feel(w.g))}</small></span>`).join("");
    const cHTML = coat ? `<span class="g-coat"><i class="${coat.cls}"></i><small>${esc(coat.k)}</small></span>` : "";
    return `<div class="g-mini" aria-label="그림으로 본 사양">${sizeHTML}${cHTML}${wHTML}</div>`;
  }
  /* 세 조합에 나온 말 가운데 풀이가 있는 것만 골라 설명 */
  function explain(lines) {
    const text = lines.join(" ");
    const out = [];
    for (const list of [PAPERS, COATS, BINDS, EXTRAS]) for (const e of list) if (e.m.test(text)) out.push([e.k, e.say]);
    return out;
  }

  function diffView() {
    const max = 420;
    const k = 116 / max; /* 모두 같은 비율: A3 세로 420mm = 116px */
    const sizes = SIZES.map((s) => `<li><span class="g-sz" style="--w:${(s.w * k).toFixed(1)}px;--h:${(s.h * k).toFixed(1)}px"><i></i></span><b>${s.k}</b><small>${s.w} × ${s.h} mm · ${esc(s.say)}</small></li>`).join("");
    const weights = [80, 100, 120, 150, 200, 250, 300].map((g) => `<li><b>${g}g</b><span class="g-bar"><i style="--p:${(g / 3.2).toFixed(0)}%"></i></span><small>${esc(feel(g))}</small></li>`).join("");
    const card = (cls, k, say, extra = "") => `<li><span class="g-swatch ${cls}">${extra}</span><b>${esc(k)}</b><small>${esc(say)}</small></li>`;
    return `<div class="g-diff">
      <section><h3>크기</h3><p class="g-lead">같은 비율로 줄여 놓았어요. 손에 들 책은 A5, 사진이 많으면 B5, 자료·교재는 A4가 많아요.</p><ul class="g-sizes">${sizes}</ul></section>
      <section><h3>종이 두께 <small>(g, 평량)</small></h3><p class="g-lead">숫자가 클수록 두껍고 빳빳해요. 내지는 80~120g, 표지는 200~300g이 많아요.</p><ul class="g-weights">${weights}</ul></section>
      <section><h3>종이 종류</h3><ul class="g-cards">${PAPERS.map((p) => card(p.cls, p.k, p.say)).join("")}</ul></section>
      <section><h3>표지 코팅</h3><ul class="g-cards">${COATS.map((c) => card("g-photo " + c.cls, c.k, c.say, "<i></i>")).join("")}</ul></section>
      <section><h3>제본</h3><ul class="g-cards g-binds">${BINDS.map((b) => `<li>${bindIcon(b.svg)}<b>${esc(b.k)}</b><small>${esc(b.say)}</small></li>`).join("")}</ul></section>
      <section><h3>더하면 달라지는 것</h3><ul class="g-plain">${EXTRAS.map((e) => `<li><b>${esc(e.k)}</b> ${esc(e.say)}</li>`).join("")}</ul></section>
      <p class="g-note">그림은 이해를 돕기 위한 예시예요. 실제 색과 질감은 종이와 화면에 따라 달라요. 고르기 어려우면 비워 두고 보내셔도 상담 때 함께 정해요.</p>
    </div>`;
  }

  /* ───────── 상황으로 찾기 ───────── */
  const B = (use, tier = "rec") => `order#order/books/guide/${use}-${tier}`;
  const P = (group, item) => `order#order/print/${group}${item ? "/" + item : ""}`;
  const EV = "order#order/events", WEB = "web#request";
  const SITUATIONS = [
    { id: "ceremony", to: "#kit-grad", label: "입학식·졸업식", hint: "학교·기관 행사", items: [
      ["무대 플래카드", "행사 이름이 사진마다 함께 남아요.", "기본", EV],
      ["식순지", "참석자가 순서를 따라오기 쉬워요.", "기본", EV],
      ["입구 세로 배너", "처음 오는 분이 길을 헤매지 않아요.", "있으면 좋아요", EV],
      ["상장·감사장", "이름을 넣어 한 장씩 준비해요.", "있으면 좋아요", "store#award"],
      ["졸업 기념집", "사진과 글을 한 권으로 오래 간직해요.", "있으면 좋아요", B("memorial")]] },
    { id: "anthology", to: "#kit-essay", label: "학급·동아리 문집", hint: "글·그림·사진 모음", items: [
      ["글 중심 문집", "시·산문이 편하게 읽히는 구성부터 시작해요.", "기본", B("essay")],
      ["사진이 많다면", "사진이 선명한 종이와 판형으로 바꿔요.", "고르기", B("photo")],
      ["표지 디자인·편집 맡기기", "원고만 있어도 견적서 '편집' 칸에서 고르면 돼요.", "있으면 좋아요", "order#order/books"]] },
    { id: "festival", to: "#kit-show", label: "축제·공연·전시 홍보", hint: "사람을 모아야 할 때", items: [
      ["포스터", "게시판·입구에 붙여 멀리서도 알아보게 해요.", "기본", EV],
      ["전단지", "손에 쥐여 주면 일정·약도까지 전할 수 있어요.", "있으면 좋아요", P("promo", "flyer")],
      ["세로 배너", "행사장 입구를 표시해요.", "있으면 좋아요", EV],
      ["프로그램북", "순서·출연자 소개를 한 권에 담아요.", "있으면 좋아요", B("booklet")]] },
    { id: "seminar", to: "#kit-seminar", label: "세미나·강연·워크숍", hint: "외부 참석자가 오는 자리", items: [
      ["현수막", "행사 이름과 주최를 분명히 보여 줘요.", "기본", EV],
      ["자료집", "발표 내용을 정리해 나눠 드려요.", "기본", B("report")],
      ["만족도 설문지", "끝나고 의견을 받아 다음 행사에 써요.", "있으면 좋아요", P("survey", "corner-staple")]] },
    { id: "company", to: "", label: "회사·기관 소개", hint: "처음 만나는 사람에게", items: [
      ["홈페이지", "검색으로 찾아온 사람이 언제든 확인해요.", "기본", WEB],
      ["접지 리플렛", "만난 자리에서 건네고 두고 갈 수 있어요.", "기본", P("promo", "folded-leaflet")],
      ["명함", "연락처를 확실히 남겨요.", "있으면 좋아요", P("cards", "business-card")]] },
    { id: "startup", to: "#kit-open", label: "새로 사업을 시작", hint: "처음 준비할 것", items: [
      ["명함", "첫 만남에서 바로 필요해요.", "기본", P("cards", "business-card")],
      ["홈페이지", "믿고 연락할 수 있는 근거가 돼요.", "기본", WEB],
      ["오픈 전단지", "가까운 곳에 처음 알리기 좋아요.", "있으면 좋아요", P("promo", "flyer")],
      ["쿠폰·적립 카드", "다시 올 이유를 건네요.", "있으면 좋아요", "store#coupon"]] },
    { id: "class", to: "", label: "수업 자료", hint: "교재·활동지", items: [
      ["필기하는 교재", "펼쳐 놓고 쓰기 편한 링 제본부터 권해요.", "기본", B("workbook")],
      ["낱장 활동지", "수업마다 한 장씩 나눠 줄 때 맞아요.", "있으면 좋아요", P("forms", "single-sheet")],
      ["떡제본 학습지", "한 장씩 뜯어 쓰는 묶음이에요.", "있으면 좋아요", P("forms", "pad-50")]] },
    { id: "report", to: "#kit-result", label: "사업 결과 제출", hint: "보고서·자료집", items: [
      ["결과보고서", "제출하고 보관해도 단정한 구성부터 시작해요.", "기본", B("report")],
      ["대외 제출용이라면", "질감 있는 표지·컬러로 격을 높여요.", "고르기", B("report", "up")],
      ["사업 소개 리플렛", "성과를 한 장으로 요약해 나눠요.", "있으면 좋아요", P("promo", "folded-leaflet")]] },
    { id: "survey", to: "#promo", label: "설문·신청 받기", hint: "의견·참가 신청", items: [
      ["설문지", "종이로 받으면 현장에서 바로 걷을 수 있어요.", "기본", P("survey")],
      ["홈페이지 신청 기능", "온라인으로 받으면 집계가 쉬워요.", "있으면 좋아요", WEB]] },
    { id: "office", to: "#office", label: "업무용 서식·다이어리", hint: "반복해서 쓰는 것", items: [
      ["낱장 서식", "신청서·확인서처럼 한 장으로 쓰는 서식이에요.", "기본", P("forms", "single-sheet")],
      ["떡제본 서식", "100매·50매로 묶어 한 장씩 뜯어 써요.", "있으면 좋아요", P("forms", "pad-100")],
      ["봉투", "보내는 서류에 기관 이름을 담아요.", "있으면 좋아요", "store#envelope"],
      ["6공 다이어리·플래너", "기관 이름을 넣은 업무 수첩이에요.", "있으면 좋아요", P("diary", "six-ring")]] },
  ];
  const QUICK = [
    ["매장 전체 보기", "여러 가지를 한 번에 담기", "store"],
    ["문집·교재", "원고를 책으로", "order#order/books"],
    ["졸업앨범·기념집", "소장·선물용 책", B("memorial")],
    ["전단지·리플렛", "홍보·소개 자료", P("promo")],
    ["명함", "연락처 한 장", P("cards", "business-card")],
    ["설문지·서식", "현장에서 쓰는 종이", P("survey")],
    ["플래카드·배너·포스터", "행사 인쇄물", EV],
    ["홈페이지", "신규·개편·관리", WEB],
  ];

  /* ───────── 창 ───────── */
  let dlg = null;
  function build() {
    dlg = document.createElement("dialog");
    dlg.className = "gd";
    dlg.setAttribute("aria-label", "주문 안내");
    dlg.innerHTML = `<div class="gd-in">
      <header class="gd-head"><h2>무엇을 도와드릴까요?</h2><button type="button" class="gd-x" data-gd-close aria-label="닫기">×</button>
        <div class="gd-tabs" role="tablist">
          <button type="button" role="tab" data-gd-tab="go">바로 견적</button>
          <button type="button" role="tab" data-gd-tab="find">무엇이 필요할까요?</button>
          <button type="button" role="tab" data-gd-tab="diff">차이 한눈에</button>
        </div></header>
      <div class="gd-body">
        <section data-gd-pane="go" role="tabpanel">
          <p class="gd-lead">만들 것이 정해졌다면 고르세요. 용도에 맞는 추천 조합부터 보여 드려요.</p>
          <ul class="gd-quick">${QUICK.map(([n, s, h]) => `<li><a href="${h}"><b>${esc(n)}</b><small>${esc(s)}</small><i aria-hidden="true">→</i></a></li>`).join("")}</ul>
          <p class="gd-more">잘 모르겠다면 <button type="button" class="gd-link" data-gd-tab="find">상황으로 찾기</button>부터 해 보세요. 글로 묻고 싶다면 <a href="contact">문의 요청서</a>에 적어 주세요.</p>
        </section>
        <section data-gd-pane="find" role="tabpanel" hidden>
          <p class="gd-lead">어떤 일을 준비하고 계세요? 고르면 보통 함께 준비하는 것을 알려 드려요.</p>
          <div class="gd-sits" role="group" aria-label="상황 고르기">${SITUATIONS.map((s) => `<button type="button" data-gd-sit="${s.id}" aria-pressed="false"><b>${esc(s.label)}</b><small>${esc(s.hint)}</small></button>`).join("")}</div>
          <div class="gd-result" data-gd-result aria-live="polite"></div>
        </section>
        <section data-gd-pane="diff" role="tabpanel" hidden>${diffView()}</section>
      </div></div>`;
    document.body.append(dlg);
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg || e.target.closest("[data-gd-close]")) { close(); return; }
      const tab = e.target.closest("[data-gd-tab]");
      if (tab) { show(tab.dataset.gdTab); return; }
      const sit = e.target.closest("[data-gd-sit]");
      if (sit) { pick(sit.dataset.gdSit); return; }
      const a = e.target.closest("a[href]");
      if (a) close(true);
    });
    dlg.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
  }
  function show(tab) {
    dlg.querySelectorAll("[data-gd-pane]").forEach((p) => { p.hidden = p.dataset.gdPane !== tab; });
    dlg.querySelectorAll(".gd-tabs [data-gd-tab]").forEach((b) => b.setAttribute("aria-selected", b.dataset.gdTab === tab));
    dlg.querySelector(".gd-body").scrollTop = 0;
  }
  function pick(id) {
    const s = SITUATIONS.find((x) => x.id === id);
    if (!s) return;
    dlg.querySelectorAll("[data-gd-sit]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.gdSit === id));
    const box = dlg.querySelector("[data-gd-result]");
    box.innerHTML = `<h3>${esc(s.label)}에는 보통 이렇게 준비해요</h3>
      <ol class="gd-items">${s.items.map(([n, why, need, href]) => `<li><span class="gd-need${need === "기본" ? " is-core" : ""}">${esc(need)}</span><b>${esc(n)}</b><small>${esc(why)}</small><a href="${href}">추천 조합 보기 →</a></li>`).join("")}</ol>
      <a class="btn" href="store${s.to}" style="margin-top:16px">${s.to.startsWith("#kit") ? "필요한 것만 한 번에 담기" : "매장에서 골라 담기"} →</a>`;
    box.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" });
  }
  let opener = null;
  function open(tab = "go", sit) {
    if (!dlg) build();
    opener = document.activeElement;
    show(tab);
    if (sit) pick(sit);
    document.documentElement.classList.add("gd-open");
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
    dlg.querySelector(`.gd-tabs [data-gd-tab="${tab}"]`)?.focus({ preventScroll: true });
  }
  function close(leaving) {
    if (!dlg?.open) return;
    const done = () => { dlg.classList.remove("out"); dlg.close(); document.documentElement.classList.remove("gd-open"); if (!leaving) opener?.focus?.({ preventScroll: true }); };
    if (calm() || leaving) { done(); return; }
    dlg.classList.add("out"); setTimeout(done, 180);
  }

  /* 여는 곳: 하단 버튼, 머리말의 '인쇄·문집 견적', [data-guide] 가 붙은 모든 버튼 */
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-guide], .fab, .masthead .nav-print");
    if (!t || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (t.matches(".fab") && !t.hasAttribute("data-guide") && ["web", "demo"].includes(document.body.dataset.page)) return; // 홈페이지 페이지의 하단 버튼은 상담 폼으로
    e.preventDefault();
    if (document.body.classList.contains("nav-open")) document.querySelector(".nav-toggle")?.click();
    open(t.dataset.guide || "go", t.dataset.guideSit);
  });
  const fab = document.querySelector(".fab");
  if (fab && !["web", "demo"].includes(document.body.dataset.page)) { fab.textContent = "견적·주문 안내"; fab.setAttribute("aria-haspopup", "dialog"); }

  /* 상황 단추 묶음을 페이지 안에 놓을 자리: <div data-situations></div> */
  document.querySelectorAll("[data-situations]").forEach((box) => {
    box.innerHTML = `<div class="gd-sits is-inline">${SITUATIONS.map((s) => `<button type="button" data-guide="find" data-guide-sit="${s.id}"><b>${esc(s.label)}</b><small>${esc(s.hint)}</small></button>`).join("")}</div>
      <p class="gd-inline-more"><button type="button" class="gd-link" data-guide="diff">종이·코팅·제본 차이를 그림으로 보기 →</button></p>`;
  });

  window.MovimentoGuide = { open, mini, explain, feel };
})();
