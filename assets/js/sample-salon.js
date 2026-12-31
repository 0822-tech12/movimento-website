/* 미용실 예약 견본: 가장 빠른 빈 시간 → 네 걸음 예약 → 내 예약(바꾸기·취소) → 사장님 화면(하루 예약표·전화 예약·가격 고치기).
   아무것도 보내거나 저장하지 않습니다. 때는 모두 한국 시각이고, 날짜는 날수(1970년 1월 1일 = 0)로, 시각은 분(오전 10시 = 600)으로 셉니다. */
(() => {
  const OPEN = 600, CLOSE = 1200, SLOT = 30, DAYS = 14; // 여는 때, 닫는 때, 예약을 받는 간격, 며칠 앞까지
  const LEAD = 60, LATE = 30, DEPOSIT = 10000;          // 시작 1시간 전까지 예약, 30분 전까지 바꾸기와 취소
  const MENU = {
    cut: { name: "커트", min: 40, say: "샴푸와 드라이까지" },
    color: { name: "염색", min: 90, say: "전체 한 가지 색" },
    perm: { name: "펌", min: 120, say: "커트까지" },
    care: { name: "클리닉", min: 60, say: "상한 머리 손질" },
  };
  const STAFF = { jiwoo: { name: "지우", say: "짧은 머리와 펌을 주로 합니다" }, harin: { name: "하린", say: "염색과 긴 머리를 주로 합니다" } };
  const PEOPLE = Object.keys(STAFF), ME = "김견본", WEEK = "일월화수목금토";

  const $ = (s, el = document) => el.querySelector(s);
  const guest = $("[data-guest]"), owner = $("[data-owner]"), sw = $("[data-sw]"), book = $("#book"), step = $("[data-step]"), line = $("[data-line]");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  /* 지금 상태. 새로 고치면 처음으로 돌아갑니다. */
  const S = {
    view: "guest", at: "svc", y: 0, quick: "cut", pick: {}, show: 0, note: "", user: "",
    price: { cut: 25000, color: 80000, perm: 110000, care: 50000 }, undo: [], said: "", fresh: [],
    booked: [], no: 0, done: null, gone: null, move: null, to: null, asking: 0, news: [], badge: "", oday: 0, whole: false, drop: 0,
  };

  /* ── 때와 글 ── */
  const clock = () => { const t = Date.now() + 9 * 36e5; return { day: Math.floor(t / 864e5), min: Math.floor((t % 864e5) / 6e4) }; };
  let T = clock();
  const parts = (day) => { const d = new Date(day * 864e5); return { m: d.getUTCMonth() + 1, d: d.getUTCDate(), w: d.getUTCDay() }; };
  const closed = (day) => parts(day).w === 1;
  const days = () => Array.from({ length: DAYS }, (_, i) => T.day + i);
  const until = (day, min) => (day - T.day) * 1440 + min - T.min; // 지금부터 몇 분 남았나
  const near = (day) => ["오늘", "내일", "모레"][day - T.day] || "";
  const half = (min) => (min < 720 ? "오전" : "오후");
  const hm = (min) => `${((Math.floor(min / 60) + 11) % 12) + 1}:${String(min % 60).padStart(2, "0")}`;
  const time = (min) => `${half(min)} ${hm(min)}`;
  const date = (day) => { const p = parts(day); return `${p.m}월 ${p.d}일 ${WEEK[p.w]}요일`; };
  const when = (day, min) => { const p = parts(day); return `${near(day) || `${p.m}월 ${p.d}일`} ${time(min)}`; };
  const long = (n) => [n >= 60 && `${Math.floor(n / 60)}시간`, n % 60 && `${n % 60}분`].filter(Boolean).join(" ");
  const won = (n) => `${n.toLocaleString("ko-KR")}원`;
  const sum = (L, f) => L.reduce((n, x) => n + f(x), 0);

  /* ── 자리 ── */
  /* 먼저 차 있던 예약(가상). 날짜와 담당만으로 정해져서 다시 열어도 같습니다. lead 는 며칠 전에 잡힌 예약인지: 먼 날일수록 덜 차 보입니다. */
  const dice = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const SURNAMES = "김이박최정강조윤장임한오서신권황안송류홍", made = new Map();
  const preset = (day, who) => {
    const key = day + who;
    if (made.has(key)) return made.get(key);
    const r = dice(day * 2 + PEOPLE.indexOf(who)), list = [], rest = who === "jiwoo" ? 780 : 840, empty = parts(day).w % 6 ? 0.58 : 0.42; // 점심은 번갈아, 주말은 더 바쁘게
    for (let t = OPEN; t < CLOSE; ) {
      if (t === rest) { list.push({ rest: true, start: t, min: 60, lead: DAYS }); t += 60; continue; }
      const end = t < rest ? rest : CLOSE, skip = r() < empty, x = r(), lead = r() * DAYS, name = `${SURNAMES[Math.floor(r() * SURNAMES.length)]}○○`;
      const want = x < 0.58 ? "cut" : x < 0.76 ? "color" : x < 0.88 ? "care" : "perm", svc = t + MENU[want].min <= end ? want : "cut", { min } = MENU[svc];
      if (skip || t + min > end) { t += SLOT; continue; }
      list.push({ svc, name, start: t, min, lead });
      t += Math.ceil(min / SLOT) * SLOT;
    }
    made.set(key, list);
    return list;
  };
  const hit = (a, b) => a.start < b.start + b.min && b.start < a.start + a.min;
  const busy = (day, who, but) => {
    const own = S.booked.filter((b) => b.day === day && b.who === who && b !== but);
    return [...preset(day, who).filter((b) => b.lead >= day - T.day && !own.some((o) => hit(o, b))), ...own].sort((a, b) => a.start - b.start);
  };
  const can = (day, who, start, min, but) => !closed(day) && start >= OPEN && start + min <= CLOSE && until(day, start) >= LEAD && !busy(day, who, but).some((b) => hit(b, { start, min }));
  /* 그날의 시각마다 맡을 수 있는 사람. 상관없음이면 그날 덜 바쁜 사람부터. 아무도 없으면 빈 글자. */
  const slots = (day, who, min, but) => {
    const order = who === "any" ? [...PEOPLE].sort((a, b) => sum(busy(day, a), (x) => x.min) - sum(busy(day, b), (x) => x.min)) : [who], list = [];
    for (let t = OPEN; t + min <= CLOSE; t += SLOT) list.push({ t, who: order.find((w) => can(day, w, t, min, but)) || "" });
    return list;
  };
  const left = (day, who, svc, but) => slots(day, who, MENU[svc].min, but).filter((s) => s.who).length;
  const soonest = (svc, who = "any") => { for (const day of days()) { const s = slots(day, who, MENU[svc].min).find((x) => x.who); if (s) return { day, start: s.t, who: s.who }; } return null; };

  /* ── 가게에서 지금 벌어지는 일 ── */
  const isOpen = () => !closed(T.day) && T.min >= OPEN && T.min < CLOSE;
  const doing = (who) => busy(T.day, who).find((b) => b.start <= T.min && T.min < b.start + b.min);
  const shop = () => {
    if (!isOpen()) return closed(T.day) ? "오늘은 쉬는 날입니다" : T.min < OPEN ? "아직 문 열기 전입니다" : "오늘 영업은 끝났습니다";
    const say = PEOPLE.map((w) => { const b = doing(w), { name } = STAFF[w]; return `${name}${MV.josa(name, "은", "는")} ${b ? (b.rest ? "점심 먹는 중" : `${MENU[b.svc].name} 중`) : "잠시 비었습니다"}`; });
    return PEOPLE.some(doing) ? say.sort((a, b) => a.endsWith("다") - b.endsWith("다")).join(", ") + (say[1].endsWith("다") ? "" : "입니다") : "두 사람 다 잠시 비었습니다";
  };
  const meanwhile = (b) => {
    if (!isOpen()) return "문 닫은 시간에";
    const who = [b.who, ...PEOPLE].find((w) => doing(w) && !doing(w).rest);
    return who ? `${STAFF[who].name}${MV.josa(STAFF[who].name, "이", "가")} ${MENU[doing(who).svc].name}하는 동안` : PEOPLE.some(doing) ? "점심 먹는 동안" : "전화를 받지 않아도";
  };

  /* ── 그리기 ── */
  /* 달라진 것이 있을 때만 다시 그리고, 누르던 단추에 초점이 남게 합니다. */
  const drawn = new WeakMap();
  const paint = (el, html) => {
    if (drawn.get(el) === html) return;
    drawn.set(el, html);
    const k = el.contains(document.activeElement) ? document.activeElement.dataset.k : "";
    el.innerHTML = html;
    if (k) focus($(`[data-k="${k}"]`, el));
  };
  const focus = (el) => (typeof el === "string" ? $(el) : el)?.focus({ preventScroll: true });
  const btn = (act, text, cls = "", more = "") => `<button type="button" class="${cls}" data-do="${act}" data-k="${act}"${more}>${text}</button>`;
  const ask = (title, more = "") => `<div class="sl-q"><h2 id="sl-q" tabindex="-1">${title}</h2>${more && `<p>${more}</p>`}${S.note && `<p class="sl-note" role="alert">${S.note}</p>`}</div>`;

  const drawSoon = () => {
    const q = soonest(S.quick), m = MENU[S.quick], [a, b] = [T.day, T.day + 1].map((d) => left(d, "any", S.quick));
    const html = q
      ? `<p class="sl-k">가장 빠른 빈 시간</p><h2 id="sl-soon"><span>${near(q.day) || date(q.day)} ${half(q.start)}</span> <b class="sl-num">${hm(q.start)}</b></h2>
         <p class="sl-with"><b>${STAFF[q.who].name}</b> ${m.name} ${long(m.min)}, ${won(S.price[S.quick])}</p>`
      : `<p class="sl-k">2주 안에는</p><h2 id="sl-soon"><span>${m.name} 자리가 없습니다</span></h2><p class="sl-with">전화로 물어봐 주세요.</p>`;
    const box = $("[data-soon]"), count = (n, d) => (closed(d) ? `${near(d)}은 쉼` : `${near(d)} ${n ? `${n}자리` : "마감"}`);
    paint(box, html);
    $("[data-tabs]").querySelectorAll("button").forEach((t) => t.setAttribute("aria-pressed", t.dataset.do === `quick:${S.quick}`));
    $('[data-do="take"]').hidden = !q;
    $('[data-do="other"]').innerHTML = `<u>다른 시간 보기</u> <span>${count(a, T.day)}, ${count(b, T.day + 1)}</span>`;
  };

  const drawLine = () => {
    const p = S.pick, on = !["my", "move"].includes(S.at);
    line.hidden = !on;
    if (!on) return;
    const day = p.start != null && parts(p.day), cells = [
      ["svc", "시술", p.svc && MENU[p.svc].name, true],
      ["who", "담당", p.who && (p.staff || p.who !== "any" ? STAFF[p.staff || p.who].name : "상관없음"), p.svc],
      ["when", "시간", day && `${["오늘", "내일"][p.day - T.day] || `${day.d}일`} ${hm(p.start)}`, p.svc && p.who],
      ["pay", "값", p.svc && won(S.price[p.svc]), p.start != null],
    ];
    paint(line, cells.map(([at, name, v, ok]) => `<li><button type="button" data-do="back:${at}" data-k="line-${at}"${at === S.at ? ' aria-current="step"' : ""}${ok ? "" : " disabled"}><span>${name}</span><b>${v || (at === S.at ? "고르는 중" : "")}</b></button></li>`).join(""));
  };

  /* 달력과 시각. 예약할 때도, 시간을 바꿀 때도 씁니다. */
  const picker = (svc, who, but) => {
    const { min } = MENU[svc], end = T.day + DAYS - 1, cells = [];
    if (S.show < T.day || !left(S.show, who, svc, but)) S.show = days().find((d) => left(d, who, svc, but)) || T.day;
    for (let d = T.day - parts(T.day).w; d <= end + 6 - parts(end).w; d++) {
      if (d < T.day || d > end) { cells.push("<i></i>"); continue; }
      const p = parts(d), n = left(d, who, svc, but);
      cells.push(`<button type="button" data-do="day:${d}" data-k="day${d}" aria-pressed="${d === S.show}" aria-label="${date(d)}, ${closed(d) ? "쉬는 날" : n ? `${n}자리 남음` : "마감"}"${n ? "" : " disabled"}><small>${["오늘", "내일"][d - T.day] || (p.d === 1 ? `${p.m}월` : "")}</small><b>${p.d}</b><small>${closed(d) ? "쉼" : !n ? "마감" : n > 5 ? "여유" : `${n}자리`}</small></button>`);
    }
    const list = slots(S.show, who, min, but).filter((x) => until(S.show, x.t) >= LEAD), on = but ? S.to : S.pick.start != null && S.pick;
    const row = (name, L) => (L.length ? `<h4>${name}</h4><div class="sl-times">${L.map(({ t, who: w }) => {
      const was = but && but.day === S.show && but.start === t;
      return `<button type="button" data-do="at:${t}" data-k="at${t}" aria-pressed="${!!on && on.day === S.show && on.start === t}" aria-label="${time(t)}${was ? ", 지금 예약한 시간" : w ? "" : ", 안 됨"}"${w && !was ? "" : " disabled"}${was ? ' class="is-was"' : ""}>${hm(t)}</button>`;
    }).join("")}</div>` : "");
    return `<div class="sl-pick"><div role="group" aria-label="날짜"><div class="sl-week" aria-hidden="true">${[...WEEK].map((w) => `<span>${w}</span>`).join("")}</div><div class="sl-days">${cells.join("")}</div></div>
      <div class="sl-clock" role="group" aria-label="${date(S.show)} 시각"><h3>${date(S.show)}</h3>${row("오전", list.filter((x) => x.t < 720))}${row("오후", list.filter((x) => x.t >= 720))}</div></div>`;
  };
  const logins = () => `<div class="sl-in">${["카카오", "네이버", "구글"].map((n) => btn(`login:${n}`, `${n}로 시작`, "sl-btn2")).join("")}</div><p class="sl-small">견본이라 누르면 바로 시작됩니다. 아무것도 적지 않습니다.</p>`;

  const STEPS = {
    svc: () => `${ask("어떤 머리를 하실까요?", "적힌 값이 전부입니다. 머리가 길어도 더 받지 않습니다.")}<ul class="sl-rows">${Object.entries(MENU).map(([id, m]) => `<li class="${S.fresh.includes(id) ? "is-fresh" : ""}">${btn(`svc:${id}`, `<b>${m.name}</b><span>${long(m.min)}. ${m.say}</span><em>${won(S.price[id])}</em>`, "", ` aria-pressed="${S.pick.svc === id}"`)}</li>`).join("")}</ul>`,
    who: () => {
      const { svc } = S.pick, first = (who) => { const q = soonest(svc, who); return q ? `${when(q.day, q.start)}부터` : "2주 안에 자리 없음"; };
      return `${ask("누구에게 맡기실까요?", "처음부터 끝까지 한 사람이 합니다.")}<ul class="sl-rows">${[...PEOPLE.map((w) => [w, STAFF[w].name, STAFF[w].say]), ["any", "상관없음", "먼저 비는 사람이 맡습니다"]].map(([id, name, say]) => `<li>${btn(`who:${id}`, `<b>${name}</b><span>${say}</span><em>${first(id)}</em>`, "", ` aria-pressed="${S.pick.who === id}"${soonest(svc, id) ? "" : " disabled"}`)}</li>`).join("")}</ul>`;
    },
    when: () => { const { svc, who } = S.pick, m = MENU[svc]; return `${ask("언제가 편하세요?", `${who === "any" ? "지우와 하린 가운데 비는 사람이 맡습니다. " : `${STAFF[who].name} 시간입니다. `}줄 그은 시간은 찼거나, ${m.name} ${long(m.min)}이 들어가지 않는 때입니다.`)}${picker(svc, who)}`; },
    pay: () => {
      const p = S.pick, m = MENU[p.svc], price = S.price[p.svc];
      return `${ask("이대로 예약할까요?", "시작 30분 전까지 바꾸거나 취소하면 예약금을 모두 돌려드립니다.")}<div class="sl-pay">
        <p class="sl-big">${date(p.day)}<br>${time(p.start)}부터 ${hm(p.start + m.min)}까지,<br>${STAFF[p.staff].name}에게 ${m.name}</p>
        <dl><div><dt>값</dt><dd>${won(price)}</dd></div><div><dt>지금 낼 예약금</dt><dd>${won(DEPOSIT)}</dd></div><div><dt>가게에서 낼 돈</dt><dd>${won(price - DEPOSIT)}</dd></div></dl>
        ${S.user ? `<p role="status"><b>${ME} 님</b> ${S.user}로 시작했습니다.</p>${btn("pay", `예약금 ${won(DEPOSIT)} 결제`, "sl-btn")}<p class="sl-small">견본이라 실제로 결제되지 않습니다.</p>` : logins()}</div>`;
    },
    my: () => {
      if (!S.user) return `${ask("내 예약", "잡아 둔 예약과 지난 예약을 여기서 봅니다.")}<div>${logins()}</div>`;
      const mine = S.booked.filter((b) => b.mine).sort((a, b) => (b === S.done) - (a === S.done) || a.day - b.day || a.start - b.start); // 방금 잡은 것부터, 그다음은 가까운 날부터
      const old = T.day - 56 - (closed(T.day) ? 1 : 0), g = S.gone, p = parts(old);
      return `${ask(S.done ? (S.done.was ? "시간을 바꿨습니다" : "예약됐습니다") : g ? "취소했습니다" : mine.length ? "내 예약" : "잡아 둔 예약이 없습니다", g ? `${when(g.day, g.start)} ${MENU[g.svc].name}. 예약금 ${won(DEPOSIT)}을 돌려드렸습니다.` : S.done ? `${ME} 님께 카카오톡으로도 알려 드립니다. 견본이라 실제로 보내지는 않습니다.` : `${ME} 님, ${S.user}로 시작했습니다.`)}<div class="sl-mine">
        ${mine.map((b) => ticket(b)).join("")}${S.news.length && (S.done || g) ? peek() : ""}
        <div class="sl-old"><h3>지난 예약</h3><p>${p.m}월 ${p.d}일 ${WEEK[p.w]}요일, 하린에게 커트</p>${btn("again", "<u>똑같이 다시 예약</u>", "sl-link")}</div>
        ${btn("new", mine.length ? "하나 더 예약하기" : "새로 예약하기", "sl-btn2")}</div>`;
    },
    move: () => {
      const b = S.move;
      return `${ask("언제로 바꿀까요?", `지금은 ${when(b.day, b.start)}, ${STAFF[b.who].name}에게 ${MENU[b.svc].name}입니다. ${STAFF[b.who].name} 시간만 보입니다.`)}<div>${picker(b.svc, b.who, b)}
        <div class="sl-to" data-to>${S.to ? `<p><s>${when(b.day, b.start)}</s> <b>${when(S.to.day, S.to.start)}</b></p>${btn("set", "이 시간으로 바꾸기", "sl-btn")}` : ""}${btn("my", "<u>그대로 두기</u>", "sl-link")}</div></div>`;
    },
  };
  const ticket = (b) => {
    const late = until(b.day, b.start) < LATE;
    return `<article class="sl-tk"><h3><span>${near(b.day) || date(b.day)} ${half(b.start)}</span> <b class="sl-num">${hm(b.start)}</b></h3>
      <p>${date(b.day)}, ${STAFF[b.who].name}에게 ${MENU[b.svc].name} ${long(b.min)}.<br>예약금 ${won(DEPOSIT)}을 냈습니다. 가게에서 ${won(b.price - DEPOSIT)}을 내시면 됩니다.</p>
      ${S.asking === b.id ? `<div class="sl-sure"><p>이 예약을 취소할까요? 예약금 ${won(DEPOSIT)}은 바로 돌려드립니다.</p>${btn(`drop:${b.id}`, "네, 취소합니다", "sl-btn")}${btn("keep", "<u>그대로 두기</u>", "sl-link")}</div>`
        : late ? `<p class="sl-small">시작 30분 전이 지났습니다. 바꾸려면 전화해 주세요.</p>` : `<div class="sl-two">${btn(`move:${b.id}`, "시간 바꾸기", "sl-btn2")}${btn(`cancel:${b.id}`, "예약 취소", "sl-btn2")}</div>`}</article>`;
  };
  const peek = () => {
    const n = S.news[0];
    return `<aside class="sl-peek"><p><b>같은 시각, 가게에서는</b> ${n.type === "new" ? `${n.how} 이 예약이 들어왔습니다.` : n.type === "moved" ? "바뀐 시간이 예약표에 바로 옮겨졌습니다." : "빈자리가 된 시간에 다시 예약을 받습니다."}</p>${btn("owner", "사장님 화면에서 보기", "sl-btn")}</aside>`;
  };

  const drawStep = () => {
    /* 고르는 사이에 찬 시간은 고른 것에서 뺍니다. */
    const p = S.pick, b = S.move, { to } = S;
    if (S.at === "when" && p.start != null && !can(p.day, p.staff, p.start, MENU[p.svc].min)) p.start = p.staff = null;
    if (S.at === "move" && to && !can(to.day, b.who, to.start, b.min, b)) S.to = null;
    drawLine();
    paint(step, STEPS[S.at]());
    step.dataset.step = S.at;
    const n = S.booked.filter((b) => b.mine).length;
    $("[data-count]").textContent = n ? ` ${n}` : "";
  };

  /* ── 사장님 화면 ── */
  const NEWS = { new: ["방금 들어온 예약", "새 예약"], moved: ["시간이 바뀐 예약", "바뀜"], gone: ["취소된 예약", "취소"] };
  const drawNews = () => {
    $("[data-clock]").textContent = `${date(T.day)} ${time(T.min)}`;
    const [n] = S.news, same = n && S.news.filter((x) => x.type === n.type);
    paint($("[data-news]"), n
      ? `<h2 id="sl-o-t" tabindex="-1">${NEWS[n.type][0]} ${same.length}건</h2><ul>${same.map((x) => `<li><b>${x.type === "moved" ? `<s>${x.was}</s> ` : ""}${when(x.b.day, x.b.start)}</b> ${STAFF[x.b.who].name}, ${x.b.name} 님 ${MENU[x.b.svc].name}</li>`).join("")}</ul>
         <p>${n.type === "new" ? `${n.how} 홈페이지가 예약금 ${won(DEPOSIT)}까지 받았습니다. 휴대폰에는 카카오톡으로 알립니다.` : n.type === "moved" ? "손님이 직접 바꿨습니다. 비운 시간은 다시 예약을 받습니다." : `예약금 ${won(DEPOSIT)}을 돌려드렸습니다. 이 시간은 다시 예약을 받습니다.`}</p>
         <div class="sl-o-acts">${btn(`look:${n.b.id}`, "예약표에서 보기")}${btn("ok", "확인했습니다")}</div>`
      : `<h2 id="sl-o-t" tabindex="-1">${shop()}</h2><p>아직 새 예약이 없습니다. 들어오면 여기에 바로 뜹니다.</p><div class="sl-o-acts">${btn("try", "손님 예약 하나 받아 보기")}</div>`);
  };
  const drawDay = () => {
    const day = S.oday, today = day === T.day, off = closed(day);
    const L = Object.fromEntries(PEOPLE.map((w) => [w, busy(day, w)])), all = PEOPLE.flatMap((w) => L[w]).filter((b) => !b.rest);
    /* 오늘을 볼 때는 지난 시간을 접어 지금부터 보여 줍니다. 접는 자리에 예약이 걸치면 그 예약부터 보이게 더 앞에서 접습니다. */
    let from = today && !off && !S.whole ? Math.max(OPEN, Math.min(CLOSE - 240, Math.floor((T.min - 30) / 60) * 60)) : OPEN;
    for (let b; (b = all.find((x) => x.start < from && x.start + x.min > from)); ) from = Math.floor(b.start / 60) * 60;
    const at = (start, min) => `style="--s:${start - from};--d:${min}"`;
    const block = (b) => {
      const past = until(day, b.start + b.min) <= 0, now = !past && until(day, b.start) <= 0, span = `${hm(b.start)}–${hm(b.start + b.min)}`;
      if (b.rest) return `<li class="sl-rest" ${at(b.start, b.min)}>점심</li>`;
      if (b.phone) return `<li class="sl-b is-phone" ${at(b.start, b.min)}>${btn(`off:${b.id}`, `<b>전화 예약</b><span>${span} <u>빼기</u></span>`)}</li>`;
      return `<li class="sl-b${b.mine ? " is-mine" : ""}${b.id && b.id === S.drop ? " is-drop" : ""}${past ? " is-past" : now ? " is-now" : ""}" ${at(b.start, b.min)}${b.mine ? ` id="bk-${b.id}" tabindex="-1"` : ""}><b>${b.name}${b.mine ? " <i>새 예약</i>" : now ? " <i>하는 중</i>" : ""}</b><span>${MENU[b.svc].name} ${span}</span></li>`;
    };
    /* 빈칸: 커트 하나(40분)라도 들어가면 전화로 받은 예약을 넣을 수 있습니다. */
    const holes = (w) => {
      let t = today ? Math.max(OPEN, Math.ceil(T.min / 10) * 10) : OPEN; const out = [];
      for (const b of [...L[w], { start: CLOSE, min: 0 }]) {
        const back = S.news.some((n) => n.type === "gone" && n.b.day === day && n.b.who === w && hit(n.b, { start: t, min: b.start - t })); // 방금 취소된 자리
        if (b.start - t >= MENU.cut.min) out.push(`<li class="sl-hole${back ? " is-back" : ""}" ${at(t, b.start - t)}><button type="button" data-do="phone:${w}.${t}.${b.start}" data-k="hole-${w}${t}" aria-label="${STAFF[w].name}, ${time(t)}부터 ${hm(b.start)}까지 비었음. 전화 예약 넣기"><span>${back ? "<b>방금 비었습니다</b>" : ""}+ 전화 예약</span></button></li>`);
        t = Math.max(t, b.start + b.min);
      }
      return out.join("");
    };
    const empty = Object.fromEntries(PEOPLE.map((w) => [w, off ? "" : holes(w)])), phone = PEOPLE.some((w) => empty[w]), hours = [];
    /* '지금' 글자가 놓일 자리의 시각은 비워 둡니다. */
    for (let h = from; h < CLOSE; h += 60) if (!(today && isOpen() && T.min >= h && T.min < h + 39)) hours.push(`<li style="--s:${h - from}">${((h / 60 + 11) % 12) + 1}시</li>`);
    const gone = all.filter((b) => until(day, b.start + b.min) <= 0 && b.start + b.min <= from).length;
    paint($("[data-day]"), `<div class="sl-day-h"><h3 id="sl-day-t">${date(day)}</h3><p>${off ? "쉬는 날" : `예약 ${all.length}건`}</p></div>
      <div class="sl-strip" role="group" aria-label="날짜">${days().map((d) => { const p = parts(d), n = sum(PEOPLE, (w) => busy(d, w).filter((b) => !b.rest).length), hot = PEOPLE.some((w) => busy(d, w).some((b) => b.mine)); return `<button type="button" data-do="show:${d}" data-k="show${d}" aria-pressed="${d === day}" class="${hot ? "is-hot" : ""}" aria-label="${date(d)}, ${closed(d) ? "쉬는 날" : `예약 ${n}건`}${hot ? ", 새 예약 있음" : ""}"${closed(d) ? " disabled" : ""}><small>${near(d) && d - T.day < 1 ? "오늘" : WEEK[p.w]}</small><b>${p.d}</b><small>${closed(d) ? "쉼" : `${n}건`}</small></button>`; }).join("")}</div>
      ${off ? `<p class="sl-off">월요일은 쉬는 날입니다.</p>` : `<div class="sl-led"><p class="sl-led-h" aria-hidden="true"><span></span>${PEOPLE.map((w) => `<b>${STAFF[w].name}</b>`).join("")}</p>
      ${from > OPEN ? btn("whole", `앞 시간 펼치기${gone ? ` <span>끝난 예약 ${gone}건</span>` : ""}`, "sl-fold") : ""}
      <div class="sl-led-b" style="--h:${CLOSE - from}"><ul class="sl-hours" aria-hidden="true">${hours.join("")}</ul>${PEOPLE.map((w) => `<ul class="sl-col" aria-label="${STAFF[w].name} 예약">${L[w].filter((b) => b.start >= from).map(block).join("")}${empty[w]}</ul>`).join("")}
      ${today && isOpen() ? `<p class="sl-now${T.min - from < 18 ? " is-top" : ""}" style="--s:${T.min - from}" aria-hidden="true"><span>지금</span></p>` : ""}</div></div>`}
      <p class="sl-small">${phone ? "빈칸을 누르면 전화로 받은 예약이 들어가고, 손님 화면에서도 그 시간이 닫힙니다. " : ""}쉬는 날과 예약 규칙은 가게에 맞춰 정합니다.</p>`);
  };
  const drawPrice = () => paint($("[data-price]"), `<h3 id="sl-price-t">가격 고치기</h3><p>저장하면 손님 화면의 가격이 바로 바뀝니다. 글과 사진도 이렇게 직접 바꿉니다.</p>
    <form data-form novalidate>${Object.entries(MENU).map(([id, m]) => `<div><label for="pr-${id}">${m.name}</label>${btn(`less:${id}`, "−", "", ` aria-label="${m.name} 천 원 내리기"`)}<input id="pr-${id}" name="${id}" inputmode="numeric" autocomplete="off" maxlength="9" value="${S.price[id].toLocaleString("ko-KR")}">${btn(`more:${id}`, "+", "", ` aria-label="${m.name} 천 원 올리기"`)}</div>`).join("")}
    <button class="sl-btn" type="submit" data-k="save">저장</button></form>
    <p class="sl-said" role="status" data-said>${S.said}</p>
    <div class="sl-o-two">${S.undo.length ? btn("undo", "되돌리기", "sl-btn2") : ""}${S.fresh.length ? btn("see", "손님 화면에서 보기", "sl-btn2") : ""}</div>`);

  const drawSwitch = () => {
    sw.querySelectorAll("[data-do]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.do === S.view));
    const b = $("[data-badge]");
    b.textContent = S.badge; b.classList.toggle("is-on", !!S.badge);
    $("[data-hint]").textContent = S.view === "owner" ? "손님이 예약하거나 바꾸면 여기에 바로 보입니다" : S.badge ? "사장님 화면에 방금 들어온 소식이 있습니다" : "손님이 예약하면 사장님 화면에 바로 들어옵니다";
  };
  const drawOwner = () => { drawNews(); drawDay(); S.drop = 0; };

  /* ── 오가기. 휴대폰의 '뒤로'가 이 화면을 떠나지 않고 앞 걸음으로 가게 합니다. ── */
  const land = (el, smooth) => el.scrollIntoView({ block: "start", behavior: smooth && !calm.matches ? "smooth" : "instant" });
  const mark = (how) => history[how === "swap" ? "replaceState" : "pushState"]({ view: S.view, at: S.at }, "");
  const safe = (at) => { const p = S.pick; return ["my", "svc"].includes(at) ? at : at === "move" ? (S.move ? at : "my") : !p.svc ? "svc" : at === "who" ? at : !p.who ? "who" : at === "when" ? at : p.start == null ? "when" : at; };
  const next = () => { const p = S.pick; return !p.svc ? "svc" : !p.who ? "who" : p.start == null ? "when" : "pay"; };
  const go = (at, how = "push") => {
    const same = at === S.at;
    S.at = at;
    if (how === "swap" || (how && !same)) mark(how);
    drawStep();
    step.classList.remove("is-in"); void step.offsetWidth; step.classList.add("is-in");
    land(book, true);
    focus("#sl-q");
  };
  const turn = (view, how = "push") => {
    if (view === S.view) return;
    if (view === "owner") {
      const [n] = S.news, open = days().find((d) => !closed(d) && until(d, CLOSE) > 0);
      S.y = scrollY; S.badge = ""; S.whole = false; S.oday = n ? n.b.day : open;
    }
    S.view = view;
    guest.hidden = view !== "guest"; owner.hidden = view !== "owner";
    if (how) mark(how);
    drawSwitch();
    if (view === "owner") { drawOwner(); land(owner); } else { drawSoon(); drawStep(); scrollTo({ top: S.y, behavior: "instant" }); }
    if (!sw.contains(document.activeElement)) focus(view === "owner" ? "#sl-o-t" : "#sl-q");
  };
  addEventListener("popstate", (e) => {
    const to = e.state || { view: "guest", at: "svc" }, at = safe(to.at);
    if (e.state && to.view === S.view && at === S.at) return history.back(); // 예약이 끝나 비어 버린 걸음은 건너뜁니다
    clean();
    if (to.view !== S.view) { S.at = at; turn(to.view, ""); }
    else if (e.state) { go(at, ""); if (at !== to.at) setTimeout(() => land(book)); } // 비어 버린 걸음이면 자리도 처음부터
    else { S.at = at; drawStep(); focus('[data-do="take"]'); } // 맨 처음으로 돌아왔으면 첫 화면에 그대로
  });

  /* ── 예약과 소식 ── */
  const clean = () => { S.note = ""; S.asking = 0; S.done = null; S.gone = null; };
  const find = (id) => S.booked.find((b) => b.id === +id);
  const tell = (type, b, was = "") => { S.news = [{ type, b, was, how: meanwhile(b) }, ...S.news.filter((n) => n.b !== b)]; S.badge = S.view === "owner" ? "" : NEWS[type][1]; S.drop = b.id; drawSwitch(); };
  const reserve = (svc, { day, start, who }) => {
    const b = { id: ++S.no, mine: true, name: ME, svc, who, day, start, min: MENU[svc].min, price: S.price[svc] };
    S.booked.push(b);
    tell("new", b);
    return b;
  };
  /* 시술이나 담당을 바꾸면, 골라 둔 시간이 아직 되는지 다시 봅니다. */
  const settle = () => {
    const p = S.pick;
    if (p.start == null) return true;
    const s = slots(p.day, p.who, MENU[p.svc].min).find((x) => x.t === p.start);
    if (s?.who) { p.staff = s.who; return true; }
    S.note = `${when(p.day, p.start)}에는 ${MENU[p.svc].name} ${long(MENU[p.svc].min)}이 들어가지 않습니다. 다른 시간을 골라 주세요.`;
    S.show = p.day; p.start = p.staff = null;
    return false;
  };

  const DO = {
    guest: () => turn("guest"), owner: () => turn("owner"), to: (id) => land($(`#${id}`), true),
    /* 첫 화면 */
    quick(id) { S.quick = id; drawSoon(); },
    take() { const q = soonest(S.quick); clean(); S.pick = { svc: S.quick, who: q.who, staff: q.who, day: q.day, start: q.start }; go("pay"); },
    other() { clean(); S.pick = { svc: S.quick, who: "any" }; S.show = 0; go("when"); },
    /* 네 걸음 */
    svc(id) { clean(); S.fresh = []; S.pick.svc = id; settle(); go(next()); },
    who(id) { clean(); S.pick.who = id; S.pick.staff = id === "any" ? null : id; settle(); go(next()); },
    day(d) { S.show = +d; drawStep(); },
    at(t) {
      if (S.at === "move") { S.to = { day: S.show, start: +t }; drawStep(); $("[data-to]").scrollIntoView({ block: "nearest", behavior: calm.matches ? "instant" : "smooth" }); return; }
      const p = S.pick; S.note = ""; p.day = S.show; p.start = +t; settle(); go(next());
    },
    back(at) { clean(); if (at === "when" && S.pick.day) S.show = S.pick.day; go(at); },
    login(via) { S.user = via; drawStep(); focus($('[data-do="pay"]', step) || "#sl-q"); },
    pay() {
      const p = S.pick;
      if (!can(p.day, p.staff, p.start, MENU[p.svc].min)) { // 그사이 찼거나 지났으면. 상관없음은 다른 사람이 비었으면 그 사람으로
        const ok = settle();
        S.note = ok ? `그사이 담당이 ${STAFF[p.staff].name}${MV.josa(STAFF[p.staff].name, "으로", "로")} 바뀌었습니다. 보시고 다시 눌러 주세요.` : "고르신 시간이 그사이 찼거나 지났습니다. 다른 시간을 골라 주세요.";
        return go(ok ? "pay" : "when", ok ? "" : "push");
      }
      clean(); S.done = reserve(p.svc, { ...p, who: p.staff }); S.pick = {}; S.show = 0;
      go("my", "swap"); drawSoon();
    },
    /* 내 예약 */
    my() { clean(); S.move = S.to = null; go("my"); },
    new() { clean(); S.pick = {}; S.show = 0; go("svc"); },
    again() { clean(); S.pick = { svc: "cut", who: "harin", staff: "harin" }; S.show = 0; go("when"); },
    move(id) { clean(); S.move = find(id); S.to = null; S.show = S.move.day; go("move"); },
    set() {
      const b = S.move, was = when(b.day, b.start);
      if (!can(S.to.day, b.who, S.to.start, b.min, b)) { S.to = null; S.note = "그사이 때가 지났습니다. 다른 시간을 골라 주세요."; return drawStep(); }
      Object.assign(b, S.to, { was }); clean(); S.move = S.to = null; S.done = b; tell("moved", b, was);
      go("my", "swap"); drawSoon();
    },
    cancel(id) { S.asking = +id; S.done = null; drawStep(); focus(`[data-do="drop:${id}"]`); },
    keep() { const id = S.asking; S.asking = 0; drawStep(); focus(`[data-do="cancel:${id}"]`); },
    drop(id) { const b = find(id); clean(); S.booked = S.booked.filter((x) => x !== b); S.gone = b; tell("gone", b); go("my", ""); drawSoon(); },
    /* 사장님 화면 */
    try() { const q = soonest("cut"); if (!q) return; S.user ||= "카카오"; const b = reserve("cut", q); S.oday = b.day; S.whole = false; drawOwner(); focus("#sl-o-t"); },
    look(id) { const b = find(id), n = S.news[0].b; S.oday = n.day; drawDay(); const el = b ? $(`#bk-${id}`) : $(".sl-led"); el.scrollIntoView({ block: "center", behavior: calm.matches ? "instant" : "smooth" }); if (b) { el.classList.add("is-look"); focus(el); } },
    ok() { S.news = []; drawNews(); focus("#sl-o-t"); },
    show(d) { S.oday = +d; S.whole = false; drawDay(); },
    whole() { S.whole = true; drawDay(); focus('.sl-strip [aria-pressed="true"]'); },
    phone(v, el, e) {
      const [who, a, z] = v.split("."), box = el.getBoundingClientRect(), y = e.detail ? (e.clientY - box.top) / box.height : 0; // 누른 자리의 시각에 넣습니다
      const start = Math.min(Math.floor((+a + y * (z - a)) / 10) * 10, z - MENU.cut.min);
      const b = { id: ++S.no, phone: true, svc: "cut", who, day: S.oday, start, min: MENU.cut.min };
      S.booked.push(b); drawDay(); focus(`[data-do="off:${b.id}"]`);
      SAMPLE.say(`${STAFF[who].name} ${time(start)}, 전화 예약을 넣었습니다. 손님 화면에서도 닫혔습니다.`);
    },
    off(id) {
      const b = find(id); S.booked = S.booked.filter((x) => x !== b); drawDay();
      const back = [...owner.querySelectorAll(".sl-hole button")].find((h) => { const [who, a, z] = h.dataset.do.slice(6).split("."); return who === b.who && +a <= b.start && b.start < +z; });
      focus(back);
      SAMPLE.say(`${STAFF[b.who].name} ${time(b.start)}, 다시 예약을 받습니다.`);
    },
    less: (id) => bump(id, -1000), more: (id) => bump(id, 1000),
    undo() { const was = S.undo.pop(), ids = Object.keys(was); Object.assign(S.price, was); S.fresh = ids; S.said = `${ids.map((id) => `${MENU[id].name} ${won(was[id])}`).join(", ")}으로 되돌렸습니다.`; drawPrice(); focus('[data-do="see"]'); },
    see() { turn("guest"); S.pick = {}; clean(); S.at = "svc"; mark("swap"); drawStep(); land(book); focus("#sl-q"); },
  };

  const number = (v) => (/^\d+$/.test(v = v.replace(/[\s,원]/g, "")) ? +v : NaN);
  const bump = (id, by) => { const el = $(`#pr-${id}`), n = number(el.value); el.value = Math.min(990000, Math.max(DEPOSIT, (Number.isNaN(n) ? S.price[id] : n) + by)).toLocaleString("ko-KR"); };
  owner.addEventListener("submit", (e) => {
    e.preventDefault();
    const was = {}, now = {}; let bad = null;
    for (const id of Object.keys(MENU)) {
      const el = e.target.elements[id], n = number(el.value), ok = n >= DEPOSIT && n <= 990000;
      el.setAttribute("aria-invalid", !ok);
      if (!ok) bad ||= el; else if (n !== S.price[id]) { was[id] = S.price[id]; now[id] = n; }
    }
    if (bad) { $("[data-said]").textContent = `${MENU[bad.name].name} 가격은 예약금 ${won(DEPOSIT)}부터 990,000원까지 숫자로 적어 주세요. 아직 바뀐 것은 없습니다.`; bad.focus(); return; }
    const ids = Object.keys(now);
    if (!ids.length) { $("[data-said]").textContent = "바뀐 가격이 없습니다. 더하기나 빼기를 눌러 보세요."; return; }
    S.undo.push(was); Object.assign(S.price, now); S.fresh = ids;
    S.said = `${ids.map((id) => `${MENU[id].name} ${won(was[id])}에서 ${won(now[id])}`).join(", ")}으로 바꿨습니다. 손님 화면도 바뀌었습니다.`;
    drawPrice();
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-do]");
    if (!b) return;
    e.preventDefault();
    T = clock();
    const [act, v] = b.dataset.do.split(":");
    DO[act](v, b, e);
  });

  /* 시계가 바뀌면 지난 시간을 닫고 '지금' 줄을 옮깁니다. */
  const tick = () => {
    const n = clock();
    if (n.day === T.day && n.min === T.min) return;
    T = n;
    if (S.view === "owner") { S.oday = Math.max(S.oday, T.day); drawOwner(); } else { drawSoon(); if (["who", "when", "move", "my"].includes(S.at)) drawStep(); }
  };
  setInterval(tick, 5000);
  document.addEventListener("visibilitychange", () => document.hidden || tick());

  /* 모비멘토 칸이 보이면 화면 바꾸는 단추를 치웁니다. */
  new IntersectionObserver(([e]) => sw.classList.toggle("is-away", e.isIntersecting), { rootMargin: "0px 0px -56px" }).observe($(".se"));

  history.replaceState(null, "");
  for (const el of [sw, $("[data-tabs]"), $("[data-acts]")]) el.hidden = false;
  S.oday = T.day;
  drawSoon(); drawStep(); drawPrice(); drawSwitch();
})();
