/* 빵집 견본(한 페이지 홈페이지): 한국 시각으로 지금 열었는지, 다음 빵이 언제인지 계산해 화면에 적습니다. 시각은 모두 '분'으로 셉니다(오전 7시 = 420).
   빵의 이름·나오는 시각·설명은 HTML 에만 있고, 여는 시간은 아래 hours() 한 곳에만 있습니다. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const FIRST = 420, LAST = 1200, SAT = 900, OVEN = 45, NEAR = 74; // 선반의 처음과 끝, 토요일 닫는 시각, 굽는 시간, '지금' 표에 가려지는 거리
  const hours = (day) => (day === 1 ? null : [FIRST, day === 6 ? SAT : LAST]); // 0 일요일 … 6 토요일. 월요일은 쉽니다
  const now = () => { const k = new Date(Date.now() + 9 * 36e5); return { day: k.getUTCDay(), m: k.getUTCHours() * 60 + k.getUTCMinutes(), date: (n) => new Date(k.getTime() + n * 864e5) }; };

  /* 말로 바꾸기 */
  const clock = (m) => { const h = Math.floor(m / 60), r = m % 60; return `${h < 12 ? "오전" : h === 12 ? "낮" : "오후"} ${h % 12 || 12}시${r ? ` ${r}분` : ""}`; };
  const later = (n) => [n >= 60 && `${Math.floor(n / 60)}시간`, n % 60 && `${n % 60}분`].filter(Boolean).join(" ") + " 뒤";
  const list = (L) => L.map((b) => b.name).join(", ");
  const put = (el, html) => { if (el && el.innerHTML !== html) el.innerHTML = html; };

  const breads = $$("[data-day] li").map((el) => ({ el, btn: $("button", el), at: +el.dataset.at, name: $("b", el).textContent, about: el.dataset.say, state: $(".bk-state", el) }));

  /* 지금 이야기할 하루: 오늘 문을 닫았거나 쉬는 날이면 다음에 여는 날 */
  const plan = () => {
    const n = now();
    for (let i = 0; ; i++) {
      const day = (n.day + i) % 7, h = hours(day);
      if (h && (i || n.m < h[1])) return { ...n, i, on: day, open: !i && n.m >= h[0], close: h[1], when: i > 1 ? `모레 ${"일월화수목금토"[day]}요일` : i ? "내일" : "오늘", bake: breads.filter((b) => b.at < h[1]) };
    }
  };

  /* 첫 화면, 알림 줄, 전화 단추 */
  const head = (p) => {
    const left = p.close - p.m, next = p.bake.find((b) => p.i || b.at > p.m), last = p.open && left <= 60;
    const sat = { 0: `이번 토요일(${p.date(6).getUTCDate()}일)`, 5: "내일(토요일)", 6: "오늘(토요일)" }[p.day] || "이번 주 토요일";
    put($("[data-sat]"), sat);
    put($("[data-note]"), `${sat}은 ${clock(SAT)}에 ${p.day === 6 && p.m >= SAT ? "닫았습니다" : "닫습니다"}`);
    $("[data-now]").classList.toggle("is-open", p.open);
    put($("[data-now]"), p.open
      ? `<b>지금 열려 있습니다</b> <span>${last ? `<em>${later(left)}</em>, ` : ""}${clock(p.close)}에 닫습니다</span>`
      : `<b>${p.day === 1 ? "오늘은 쉬는 날입니다" : "지금은 닫혀 있습니다"}</b> <span>${p.when} ${clock(FIRST)}에 엽니다</span>`);
    put($("[data-next-k]"), next ? (p.open ? "다음 빵" : "첫 빵") : last ? "남은 빵" : "오늘 빵");
    put($("[data-next]"), next ? `${p.i ? p.when + " " : ""}${clock(next.at)} ${next.name}${p.i ? "" : `, <em>${later(next.at - p.m)}</em>`}` : last ? "지금 20% 싸게 드립니다" : "모두 나왔습니다");
    const call = $("[data-call-bar]"), from = `${["", "내일 "][p.i] ?? "모레 "}7시부터`;
    put($("span", call), p.open ? "전화하기" : from);
    call.setAttribute("aria-label", p.open ? "전화하기" : `전화는 ${from}`);
    put($("[data-bye]"), !p.open ? `${p.when} 아침 7시에<br>문을 엽니다` : left <= 30 ? "오늘은 곧<br>문을 닫습니다" : "지금 오시면<br>열려 있습니다");
  };
  /* 하루 선반. pick 이 비어 있으면 지금, 숫자면 손님이 고른 시각 */
  const form = $("[data-form]"), f = form.elements, day = $("[data-day]"), mark = $("[data-mark]"), shut = $("[data-shut]"), wall = $("#today"), wide = matchMedia("(min-width: 720px)"), calm = matchMedia("(prefers-reduced-motion: reduce)");
  let pick = null, P = plan(), run = 0, last = 0;
  const halt = () => { cancelAnimationFrame(run); clearTimeout(last); };
  const at = () => pick ?? (P.i ? 0 : P.m);
  const paint = (talk = true) => {
    const T = at(), live = pick === null, t = Math.min(Math.max(T, FIRST), P.close), out = P.bake.filter((b) => b.at <= T), next = P.bake.find((b) => b.at > T);
    wall.style.setProperty("--t", (t - FIRST) / (LAST - FIRST));
    wall.style.setProperty("--shut", (P.close - FIRST) / (LAST - FIRST));
    wall.style.setProperty("--late", P.close < LAST ? 1 : 0);
    const just = !live && breads.find((b) => b.at === T);
    for (const b of breads) {
      const off = b.at >= P.close, wait = b.at - T, done = !off && wait <= 0;
      b.el.style.setProperty("--b", off ? 0 : done ? 1 : Math.max(0, 1 - wait / OVEN) * .82);
      b.el.classList.toggle("is-out", done); b.el.classList.toggle("is-off", off); b.el.classList.toggle("is-hot", b === just || (live && P.open && done && wait > -15)); b.btn.disabled = off; b.el.classList.toggle("is-next", b === next); b.el.classList.toggle("is-near", Math.abs(b.at - t) < NEAR);
      put(b.state, b === just ? b.about : off ? `${P.i > 1 ? "이날" : P.when}은 굽지 않습니다` : done ? (live && wait > -15 ? "방금 나왔습니다" : "나왔습니다") : live && P.i ? "" : wait <= OVEN ? `굽는 중${live ? `, ${later(wait)}` : ""}` : b !== next ? "아직입니다" : live ? later(wait) : "다음 빵입니다");
    }
    put($("span", shut), clock(P.close));
    shut.classList.toggle("is-near", P.close - t < NEAR);
    const m = Math.round(t), h = Math.floor(m / 60);
    put($("span", mark), `<small>${live ? (P.open ? "지금" : "여는 시각") : clock(m).split(" ")[0]}</small> <b>${h % 12 || 12}:${String(m % 60).padStart(2, "0")}</b>`);
    mark.setAttribute("aria-valuemax", P.close - 10); mark.setAttribute("aria-valuenow", m); mark.setAttribute("aria-valuetext", clock(m));
    mark.setAttribute("aria-orientation", wide.matches ? "horizontal" : "vertical");
    $$("[data-go]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.go) === String(pick ?? "now")));
    if (!talk) return;
    put($("[data-title]"), `${P.when.replace("모레 ", "")}${P.i > 1 ? "에" : ""} 나오는 빵`);
    const say = $("[data-say-now]"), all = out.length === P.bake.length;
    say.setAttribute("aria-live", live ? "off" : "polite");
    const n = ["", "", "두", "세", "네", "다섯"][out.length], ga = (w) => MV.josa(w, "이", "가"), sale = T >= P.close - 60;
    put(say, (live && !P.open ? [P.day === 1 ? "오늘은 쉬는 날입니다." : P.i ? "지금은 문을 닫았습니다." : "아직 문을 열기 전입니다.", `첫 빵은 ${P.i ? P.when + " " : ""}${clock(next.at)} <b>${next.name}</b>${P.i ? "입니다." : `, <em>${later(next.at - T)}</em>`}`]
      : just ? [`${clock(T)}에 <b>${just.name}</b>${ga(just.name)} 나옵니다.`, out.length > 3 ? `다른 ${out.length > 4 ? "네" : "세"} 가지는 먼저 나와 있습니다.` : out.length > 1 ? `${list(out.slice(0, -1))}${MV.josa(out.at(-2).name, "은", "는")} 먼저 나와 있습니다.` : "하루의 첫 빵입니다."]
      : next ? [live ? `지금 ${out.length > 2 ? `빵 <b>${n} 가지</b>가` : `<b>${list(out)}</b>${ga(out.at(-1).name)}`} 나와 있습니다.` : `${clock(m)}까지 ${n ? `<b>${n} 가지</b>가` : `<b>${out[0].name}</b>${ga(out[0].name)}`} 나옵니다.`, `다음은 ${clock(next.at)} <b>${next.name}</b>${live ? `, <em>${later(next.at - T)}</em>` : "입니다."}`]
      : [live ? "오늘 빵은 <b>모두 나왔습니다.</b>" : `${clock(m)}까지 빵이 <b>모두 나옵니다.</b>`, sale ? `남은 빵은 ${live ? "지금 " : ""}20% 싸게 드립니다.` : `${clock(P.close)}에 닫습니다.`]).map((s) => `<span>${s}</span>`).join(""));
    put($("[data-sale]"), `${clock(P.close - 60)}부터 남은 빵은 20% 싸게 드립니다.`);
    const late = $("[data-late-go]"), lt = P.close === LAST ? 1110 : P.close - 30;
    late.dataset.go = lt; put(late, P.close === LAST ? "저녁 6시 반" : "오후 2시 반");
  };

  /* 고른 시각까지 빵이 차례로 구워지며 움직입니다 */
  const go = (to) => {
    halt();
    const from = Math.min(Math.max(at(), FIRST - OVEN), P.close), end = to === null ? (P.i ? 0 : P.m) : to, s = performance.now(), ms = calm.matches ? 0 : Math.min(1100, 420 + Math.abs(end - from) * 1.2);
    const step = (x) => {
      const k = ms ? Math.min(1, Math.max(0, (x - s) / ms)) : 1;
      if (k === 1) { halt(); pick = to; paint(); return; }
      pick = from + (Math.max(end, FIRST - OVEN) - from) * (1 - (1 - k) ** 3); paint(false); run = requestAnimationFrame(step);
    };
    step(s);
    if (ms) last = setTimeout(() => step(s + ms), ms + 300); // 화면이 늦게 그려져도 고른 시각에서 끝나게
  };
  const keep = (m) => Math.min(P.close - 10, Math.max(FIRST, Math.round(m / 10) * 10)); // 10분씩, 여는 동안만
  const drag = (e) => {
    const r = $("[data-rail]").getBoundingClientRect(), c = getComputedStyle(day), a = parseFloat(c.paddingLeft), z = parseFloat(c.paddingRight);
    const k = wide.matches ? (e.clientX - r.left - a) / (r.width - a - z) : (e.clientY - r.top) / r.height;
    halt(); pick = keep(FIRST + k * (LAST - FIRST)); paint();
  };
  mark.addEventListener("pointerdown", (e) => { mark.setPointerCapture(e.pointerId); mark.dataset.hold = 1; });
  mark.addEventListener("pointermove", (e) => { if (mark.dataset.hold) drag(e); });
  for (const x of ["pointerup", "pointercancel"]) mark.addEventListener(x, () => { delete mark.dataset.hold; });
  mark.addEventListener("keydown", (e) => {
    const by = { ArrowRight: 10, ArrowDown: 10, ArrowLeft: -10, ArrowUp: -10, PageDown: 60, PageUp: -60, Home: -999, End: 999 }[e.key];
    if (!by) return;
    e.preventDefault(); halt();
    pick = keep(Math.max(at(), FIRST) + by); paint();
  });
  $$("[data-go]").forEach((b) => b.addEventListener("click", () => go(b.dataset.go === "now" ? null : +b.dataset.go)));
  breads.forEach((b) => b.btn.addEventListener("click", () => { go(b.at); f.bread.value = b.name; fill(); }));

  /* 긴 상호도 잘리지 않게: 첫 줄에서는 들어갈 때까지 글자를 줄이고, 약도에서는 '베이커리' 같은 끝말 앞에서 두 줄로 나눕니다 */
  const brand = $(".bk-name"), sign = $("[data-map] [data-name]"), word = sign.textContent;
  for (let s = parseFloat(getComputedStyle(brand).fontSize); s > 15 && brand.firstElementChild.scrollWidth > brand.firstElementChild.clientWidth; s--) brand.style.fontSize = `${s}px`;
  if (sign.getComputedTextLength() > 186) {
    const tail = word.search(/(베이커리|과자점|제과점|제과|빵집|공방|카페)$/), at = tail > 0 ? tail : word.lastIndexOf(" ") > 0 ? word.lastIndexOf(" ") : Math.ceil(word.length / 2);
    const lines = [word.slice(0, at), word.slice(at)].map((s, i) => { const t = document.createElementNS(sign.namespaceURI, "tspan"); t.textContent = s.trim(); t.setAttribute("x", 526); t.setAttribute("y", 287 + i * 34); return t; });
    sign.replaceChildren(...lines);
    const over = Math.max(...lines.map((l) => l.getComputedTextLength())) / 200;
    if (over > 1) sign.style.fontSize = `${parseFloat(getComputedStyle(sign).fontSize) / over}px`;
  }
  /* 약도: 고른 길이 그려집니다 */
  const map = $("[data-map]");
  $$("[data-ways] button").forEach((b, _, L) => b.addEventListener("click", () => { L.forEach((x) => x.setAttribute("aria-pressed", x === b)); map.dataset.map = b.dataset.way; }));

  /* 맡아 두기: 고른 빵이 나오는 시각과 여는 날에 맞춰 날과 시각의 칸을 채웁니다 */
  const mail = $("[data-mail]");
  const slots = () => {
    const n = now(), b = breads.find((x) => x.name === f.bread.value), L = [];
    for (let i = 0; L.length < 4; i++) {
      const d = (n.day + i) % 7, h = hours(d), T = [];
      if (!h || b.at >= h[1]) continue;
      for (let m = Math.max(h[0], b.at); m <= h[1] - 30; m += 60) if (i || m >= n.m + 30) T.push(m);
      if (T.length) L.push({ i, T, name: i > 1 ? `${"일월화수목금토"[d]}요일` : i ? "내일" : "오늘", full: `${n.date(i).getUTCMonth() + 1}월 ${n.date(i).getUTCDate()}일 ${"일월화수목금토"[d]}요일` });
    }
    return L;
  };
  let S = slots();
  const fill = () => {
    const d0 = f.day.value, t0 = +f.time.value; S = slots();
    f.day.replaceChildren(...S.map((s) => new Option(s.name, s.name)));
    f.day.value = S.some((s) => s.name === d0) ? d0 : (S.find((s) => s.i) || S[0]).name;
    const T = S.find((s) => s.name === f.day.value).T;
    f.time.replaceChildren(...T.map((m) => new Option(clock(m), m)));
    f.time.value = T.includes(t0) ? t0 : T.find((m) => m >= (t0 || 600)) ?? T[T.length - 1];
  };
  form.addEventListener("change", () => { fill(); mail.hidden = true; });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!f.tel.value.trim()) { SAMPLE.say("연락처가 있어야 가게에서 답을 드릴 수 있습니다."); f.tel.focus(); return; }
    const s = S.find((x) => x.name === f.day.value), line = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
    mail.replaceChildren(line("small", "진짜 홈페이지에서는 사장님 메일로 이렇게 갑니다."), line("b", `맡아 두기: ${f.bread.value} ${f.many.value}`), line("p", `${s.full} ${clock(+f.time.value)}에 찾으러 오십니다.`), line("p", `연락처 ${f.tel.value.trim()}`));
    mail.hidden = false; mail.focus({ preventScroll: true }); mail.scrollIntoView({ block: "nearest", behavior: calm.matches ? "auto" : "smooth" });
  });
  MV.typing(".bk-line input");

  /* 시계: 10초마다 다시 봅니다. 시각을 골라 보는 중이면 선반은 그대로 둡니다 */
  const tick = () => { const was = P; P = plan(); if (P.on !== was.on) pick = null; head(P); if (pick === null) paint(); if (!form.contains(document.activeElement)) fill(); };
  mark.hidden = $("[data-when]").hidden = false;
  tick();
  setInterval(tick, 1e4);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) tick(); });
  wide.addEventListener("change", () => paint());
})();
