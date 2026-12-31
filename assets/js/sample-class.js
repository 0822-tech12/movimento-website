/* 학원 견본(sample-class.html): 시간표 찾기, 상담 신청, 원장님 문의함. 어디로도 보내지 않고, 새로 고치면 처음으로 돌아갑니다.
   날짜는 모두 한국 시각의 오늘에서 계산합니다. 시간표의 원본은 HTML 의 data-l 목록입니다. */
(() => {
  const root = document.querySelector(".c"), ORG = SAMPLE.org || "우리 학원";
  const $ = (s, p = root) => p.querySelector(s), $$ = (s, p = root) => [...p.querySelectorAll(s)];
  const el = (tag, cls, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids); return n; };
  const link = (href, cls, ...kids) => Object.assign(el("a", cls, ...kids), { href });
  const put = (name, key, text) => $$(`[data-${name}="${key}"]`).forEach((n) => { n.textContent = text; });
  const lines = (s, ...texts) => $(s).replaceChildren(...texts.flatMap((t) => [el("span", "c-ib", t), " "])); // 문장마다 한 덩어리로(줄이 모자라면 문장째 내려감)
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 날짜: 한국은 서머타임이 없어 9시간을 더해 UTC 로 읽습니다 ---------- */
  const DAY = 864e5, W = "일월화수목금토";
  const now = () => new Date(Date.now() + 9 * 36e5), today = () => new Date(Math.floor(now() / DAY) * DAY);
  const add = (d, n) => new Date(+d + n * DAY), wd = (d) => d.getUTCDay(), date = (y, m, d) => new Date(Date.UTC(y, m - 1, d));
  const md = (d) => `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일`, long = (d) => `${md(d)} ${W[wd(d)]}요일`;
  const mins = (d) => d.getUTCHours() * 60 + d.getUTCMinutes();
  const clock = (m) => `${(Math.floor(m / 60) + 11) % 12 + 1}:${String(m % 60).padStart(2, "0")}`, noon = (m) => (m < 720 ? "오전 " : "오후 ") + clock(m);
  /* 쉬는 날: 공휴일과 대체공휴일. 설·추석·부처님오신날은 브라우저에 들어 있는 한국 음력 달력(dangi)으로 찾습니다. */
  const SOLAR = { "1/1": "신정", "3/1": "삼일절", "5/1": "노동절", "5/5": "어린이날", "6/6": "현충일", "7/17": "제헌절", "8/15": "광복절", "10/3": "개천절", "10/9": "한글날", "12/25": "성탄절" };
  const LUNAR = { "1/1": "설날", "1/2": "설 연휴", "4/8": "부처님오신날", "8/14": "추석 연휴", "8/15": "추석", "8/16": "추석 연휴" };
  const moon = new Intl.DateTimeFormat("en-u-ca-dangi", { timeZone: "UTC", month: "numeric", day: "numeric" }), hasMoon = moon.resolvedOptions().calendar === "dangi";
  const holidays = (d) => [SOLAR[`${d.getUTCMonth() + 1}/${d.getUTCDate()}`], hasMoon && (LUNAR[moon.format(d)] || (moon.format(add(d, 1)) === "1/1" && "설 연휴"))].filter(Boolean);
  const owed = (d) => holidays(d).filter((n, i) => !/신정|현충일/.test(n) && (!wd(d) || (wd(d) === 6 ? !/설|추석/.test(n) : i))).length; // 주말이나 다른 공휴일과 겹쳐 미뤄질 수
  const found = new Map(), rest = (d) => { // 쉬는 날이면 그 이름, 아니면 ""
    if (!found.has(+d)) {
      let name = holidays(d)[0] || "", n = 0;
      if (!name && wd(d) % 6) { for (let x = add(d, -1); holidays(x).length || !(wd(x) % 6); x = add(x, -1)) n += owed(x); if (n) name = "대체공휴일"; }
      found.set(+d, name);
    }
    return found.get(+d);
  };
  const works = (d) => wd(d) % 6 > 0 && !rest(d);
  const near = (d, n) => { do d = add(d, n); while (!works(d) && (n = Math.sign(n))); return d; }; // n일 뒤(음수면 앞)부터 찾은 첫 수업일
  const monday = (d) => add(d, (8 - wd(d)) % 7);
  const T = today(), WEEK = wd(T) % 6 ? add(T, 1 - wd(T)) : monday(T); // 토·일요일에는 다음 주를 보여 줍니다

  /* ---------- 시간표 ---------- */
  const lessons = $$("[data-l]").map((li) => {
    const [grade, subject, year, at, min, left] = li.dataset.l.split(" "), [h, m] = at.split(":");
    return { li, grade, subject, year, day: +li.closest("[data-d]").dataset.d, from: h * 60 + +m, to: h * 60 + +m + +min, left: +left, id: grade + year + subject };
  });
  const klass = (l) => lessons.filter((x) => x.id === l.id); // 같은 반(일주일에 두 번 오는 반도 있음)
  const soon = (list) => { // 지금부터 가장 먼저 시작하는 수업
    for (let i = 0; i < 40; i++) {
      const d = add(today(), i), l = works(d) && list.filter((x) => x.day === wd(d) && (i || x.from > mins(now()))).sort((a, b) => a.from - b.from)[0];
      if (l) return { l, day: ["오늘", "내일"][i] || long(d) };
    }
  };
  const head = (d) => {
    const x = add(WEEK, d - 1), is = +x === +T, off = rest(x);
    return el("div", "c-dh" + (is ? " is-today" : "") + (off ? " is-rest" : ""), el("b", "", W[d]), el("span", "", off ? "쉬는 날" : is ? "오늘" : String(x.getUTCDate())));
  };
  const face = (n, l) => {
    n.classList.add("c-l"); n.classList.toggle("is-full", !l.left);
    n.append(el("b", "", l.subject), el("span", "c-t", clock(l.from)), el("span", "c-y", l.year), el("span", "c-n", l.left ? l.left + "자리" : "마감"));
    n.setAttribute("aria-label", `${W[l.day]}요일 ${noon(l.from)} ${l.grade} ${l.year} ${l.subject}, ${l.left ? l.left + "자리 남음" : "마감"}`);
    return n;
  };
  const free = (list) => { // '반 6개 중 5개에 자리가 있습니다.'
    const all = new Set(list.map((l) => l.id)).size, ok = new Set(list.filter((l) => l.left).map((l) => l.id)).size;
    return !ok ? "지금은 자리가 없습니다." : ok === all ? `반 ${all}개 모두 자리가 있습니다.` : `반 ${all}개 중 ${ok}개에 자리가 있습니다.`;
  };
  let grade = "초등", subject = "", picked = null, touched = false; // touched: 신청서를 손님이 고쳤는지

  /* 첫 화면: 학년만 누르면 이번 주 수업 */
  const second = (l) => l.from + (l.grade === "초등" && l.day === 3 ? 40 : 0) >= (l.grade === "초등" ? 1030 : 1200); // 그날의 둘째 시간(초등 수요일은 40분 이름)
  function drawWeek() {
    const mine = lessons.filter((l) => l.grade === grade);
    $("[data-home-week]").replaceChildren(...[1, 2, 3, 4, 5].map((d) => {
      const col = el("li", "", head(d));
      if (rest(add(WEEK, d - 1))) col.className = "is-rest";
      mine.filter((l) => l.day === d).forEach((l) => {
        const a = face(link("#timetable", ""), l);
        a.style.gridRow = second(l) ? 3 : 2;
        a.addEventListener("click", () => { subject = ""; pick(l); });
        col.append(a);
      });
      return col;
    }));
    $("[data-home-sum]").textContent = `${grade} ${free(mine)}`;
  }

  /* 시간표 화면: 학년 × 과목. 칸의 자리와 길이가 실제 시각과 맞습니다. */
  const grid = $("[data-grid]"), axis = el("div", "c-axis");
  axis.setAttribute("aria-hidden", "true"); grid.prepend(axis);
  $$(".c-day h2").forEach((h, i) => h.replaceChildren(head(i + 1)));
  $$(".c-day").forEach((s, i) => s.classList.toggle("is-rest", !!rest(add(WEEK, i))));
  lessons.forEach((l) => {
    l.btn = face(Object.assign(document.createElement("button"), { type: "button" }), l);
    l.btn.addEventListener("click", () => pick(l));
    l.li.style.cssText = `--at:${l.from};--min:${l.to - l.from}`;
    l.li.replaceChildren(l.btn);
  });
  function drawGrid() {
    const mine = lessons.filter((l) => l.grade === grade), on = mine.filter((l) => !subject || l.subject === subject);
    const from = Math.floor(Math.min(...mine.map((l) => l.from)) / 60), to = Math.ceil(Math.max(...mine.map((l) => l.to)) / 60);
    grid.style.cssText = `--from:${from * 60};--hours:${to - from}`;
    axis.replaceChildren(...Array.from({ length: to - from + 1 }, (_, i) => { const s = el("span", "", `${from + i - 12}시`); s.style.setProperty("--at", (from + i) * 60); return s; }));
    lessons.forEach((l) => l.li.classList.toggle("is-off", !on.includes(l)));
    $$("[data-subs] button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.sub === subject));
    $("[data-sum]").textContent = `${subject ? `${grade} ${subject}` : grade} ${free(on)}`;
    if (!on.includes(picked)) choose((soon(on.filter((l) => l.left)) || soon(on)).l);
  }
  /* 고른 수업: 같은 반이 오는 요일이 함께 켜지고, 아래 띠에 자리와 다음 수업 날짜가 나옵니다. */
  function choose(l) {
    picked = l;
    const all = klass(l), one = all.every((x) => x.from === l.from);
    lessons.forEach((x) => x.btn.setAttribute("aria-pressed", x.id === l.id));
    l.name = `${l.grade} ${l.year} ${l.subject}`;
    l.when = one ? `${all.map((x) => W[x.day]).join("·")} ${noon(l.from)}–${clock(l.to)}` : all.map((x) => `${W[x.day]} ${noon(x.from)}`).join(", ");
    put("p", "name", l.name); put("p", "when", l.when);
    put("p", "seat", l.left ? `${l.left}자리 남음` : "자리 없음"); put("p", "next", `다음 수업 ${soon(all).day}`);
    $$(".c-seat i").forEach((i, n) => i.classList.toggle("is-free", n >= 8 - l.left));
    $("[data-apply]").textContent = l.left ? "이 수업으로 상담 신청" : "자리 나면 듣기로 신청";
  }
  function pick(l) { grade = l.grade; choose(l); setGrade(l.grade); }
  function setGrade(g) {
    grade = g; root.dataset.g = g;
    $$("[data-tabs] button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.g === g));
    drawWeek(); drawGrid();
    if (!touched) f.grade.value = g === "초등" ? "초등 3·4학년" : "중등 1학년";
  }
  $$("[data-tabs] button").forEach((b) => b.addEventListener("click", () => setGrade(b.dataset.g)));
  $$("[data-subs] button").forEach((b) => b.addEventListener("click", () => { subject = b.dataset.sub; drawGrid(); }));

  /* ---------- 방학 특강: 다가오는 방학의 월요일부터 ---------- */
  const sp = [0, 1].flatMap((n) => { const y = T.getUTCFullYear() + n; return [["겨울방학", date(y, 1, 11), 4], ["봄방학", date(y, 2, 15), 2], ["여름방학", date(y, 7, 24), 3]]; })
    .map(([name, d, weeks]) => ({ name, start: monday(d), weeks })).find((s) => s.start >= T);
  const spDays = Array.from({ length: sp.weeks * 5 }, (_, i) => add(sp.start, Math.floor(i / 5) * 7 + (i % 5)));
  put("sp", "strip", ` · ${md(sp.start)} 개강`);
  put("sp", "title", `${sp.name} 특강은 ${long(sp.start)}에 시작합니다.`);
  put("sp", "weeks", `${sp.weeks}주`);
  put("sp", "when", `${sp.name} 특강은 ${long(sp.start)}부터 ${long(spDays.at(-1))}까지, ${sp.weeks}주 동안 합니다.`);
  $("[data-quilt]").append(...[1, 2, 3, 4, 5].map((d) => el("span", "", W[d])), ...spDays.map((d, i) => {
    const first = !i || d.getUTCDate() < spDays[i - 1].getUTCDate(); // 첫날과 달이 바뀌는 날에는 달도 적습니다
    return el("i", rest(d) ? "is-off" : i % 5 % 2 ? "is-m" : "", el("b", "", first ? `${d.getUTCMonth() + 1}/${d.getUTCDate()}` : String(d.getUTCDate())), el("em", "", rest(d) ? "휴강" : i < 5 ? (i % 2 ? "중등" : "초등") : i === spDays.length - 1 ? "종강" : ""));
  }));

  /* ---------- 공지 ---------- */
  const notes = $$(".c-notes details");
  notes.forEach((n) => { $("time", n).textContent = md(near(T, -n.dataset.ago)); });
  put("title", "table", `${add(T, 7).getUTCMonth() + 1}월 시간표를 올렸습니다`);
  let off = add(T, 1); while (!rest(off) || !(wd(off) % 6)) off = add(off, 1);
  lines("[data-today]", `오늘은 ${rest(T) ? rest(T) + MV.josa(rest(T), "이라", "라") + " 쉽니다" : works(T) ? "수업이 있습니다" : "수업이 없는 요일입니다"}.`, `다음 쉬는 날은 ${long(off)}(${rest(off)})입니다.`);
  $("[data-news]").append(...notes.slice(0, 3).map((n) => el("li", "", link("#" + n.id, "", $("time", n).cloneNode(true), $("b", n).cloneNode(true)))));

  /* ---------- 상담 신청 ---------- */
  const form = $(".c-form"), ask = $("[data-ask]"), done = $("[data-done]"), goBtn = $(".c-go");
  const call = near(T, 1), wishes = []; // 전화드리는 날은 다음 수업일, 상담은 그다음 수업일부터 닷새
  while (wishes.length < 5) wishes.push(near(wishes.at(-1) || call, 1));
  $("[data-dates]").replaceChildren(...wishes.map((d, i) => {
    const box = Object.assign(document.createElement("input"), { type: "radio", name: "wish", value: i, defaultChecked: !i });
    return el("label", "", box, el("span", "", el("b", "", `${d.getUTCMonth() + 1}/${d.getUTCDate()}`), W[wd(d)] + "요일"));
  }));
  const f = form.elements, isSp = () => f.type.value === "방학 특강";
  const line = () => { // 고른 날에 맞춰 '오늘 신청하시면'이 바뀝니다
    const visit = wishes[f.wish.value], mon = monday(add(visit, 1));
    put("when", "call", long(call)); put("when", "visit", long(visit)); put("when", "first", long(isSp() && sp.start > visit ? sp.start : works(mon) ? mon : near(mon, 1)));
  };
  const tick = (name, list) => $$(`[name="${name}"]`, form).forEach((c) => { c.checked = list.includes(c.value); });
  const err = (key, bad) => { $(`[data-err="${key}"]`).hidden = !bad; return bad; };
  const again = () => { done.hidden = true; ask.hidden = false; goBtn.classList.remove("is-auto"); };
  let from = ""; // 시간표에서 골라 온 수업의 시각. 학년·과목·요일을 바꾸면 지웁니다
  const setFrom = (l) => { from = l ? l.when : ""; $("[data-from]").hidden = !l; if (l) { put("f", "name", l.name); put("f", "when", `${l.when} 수업을 넣어 두었습니다.`); } };
  const spFit = () => { if (isSp()) { setFrom(); tick("day", [...(f.grade.value.startsWith("초등") ? "월수금" : "화목")]); } line(); }; // 특강은 학년마다 오는 요일이 정해져 있습니다
  form.addEventListener("input", (e) => {
    touched = true;
    if (["type", "grade"].includes(e.target.name)) spFit();
    if (["grade", "subject", "day"].includes(e.target.name)) setFrom();
    if (e.target.name === "subject" || e.target.name === "day") err(e.target.name, false);
    line();
  });
  /* 시간표에서 고른 수업, 공지의 '특강 신청하기'를 신청서에 미리 넣습니다. */
  $("[data-apply]").addEventListener("click", () => {
    again(); touched = true;
    f.type.value = "상담"; f.grade.value = `${picked.grade} ${picked.year}`;
    tick("subject", [picked.subject]); tick("day", klass(picked).map((l) => W[l.day]));
    f.memo.value = picked.left ? f.memo.defaultValue : "지금은 자리가 없다고 봤습니다. 자리가 나면 연락 주세요.";
    setFrom(picked); line();
  });
  $$("[data-type]").forEach((a) => a.addEventListener("click", () => { again(); f.type.value = a.dataset.type; spFit(); }));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = new FormData(form), who = d.get("who").trim(), tel = d.get("tel").trim(), T1 = today();
    const bad = [err("subject", !d.getAll("subject").length) && "subject", err("day", !d.getAll("day").length) && "day", err("who", !who || !tel) && (who ? "tel" : "who")].find(Boolean);
    if (bad) { $(`[name="${bad}"]`, form).focus(); return; }
    const r = { type: d.get("type"), grade: d.get("grade"), subjects: d.getAll("subject"), days: d.getAll("day"), wish: wishes[d.get("wish")], from, who, tel, memo: d.get("memo").trim(), at: now(), state: 0, fresh: true };
    addRequest(r);
    put("d", "call", `${long(call)}까지 전화드리겠습니다.`);
    put("d", "what", `${r.type}, ${r.grade} ${r.subjects.join("·")}`); put("d", "days", r.days.join(", ")); put("d", "wish", long(r.wish));
    put("d", "clock", clock(mins(r.at))); put("d", "date", long(T1));
    put("d", "k1", `[${ORG}] ${`새 ${r.type} 신청`.replace(/ /g, "\u00a0")}`); put("d", "k2", `${r.grade} ${r.subjects.join("·")} · ${who}\n상담 원하는 날 ${long(r.wish)}`);
    ask.hidden = true; done.hidden = false; goBtn.classList.add("is-auto");
    scrollTo({ top: 0, behavior: "instant" }); $("h2", done).focus({ preventScroll: true });
  });
  $("[data-again]").addEventListener("click", () => { again(); scrollTo({ top: 0, behavior: "instant" }); $("h1", ask).focus({ preventScroll: true }); });
  /* 버튼의 띠가 다 차면(CSS 움직임이 끝나면) 원장님 화면으로 넘어갑니다. 화면을 만지면 멈추고, 움직임 줄이기에서는 넘어가지 않습니다. */
  $("[data-go]").addEventListener("animationend", (e) => { if (e.animationName === "c-fill") e.currentTarget.click(); });
  const stay = () => goBtn.classList.remove("is-auto");
  $("[data-stay]").addEventListener("click", stay);
  ["wheel", "touchmove", "keydown"].forEach((t) => done.addEventListener(t, stay, { passive: true }));

  /* ---------- 원장님 화면: 문의함 ---------- */
  const STATE = ["새 것", "진행", "끝남"], requests = [];
  const boxes = STATE.map((name, i) => {
    const n = el("b", "", "0"), ul = el("ul"), box = el("section", "c-group", el("h3", "", name + " ", n), ul, el("p", "", "비어 있습니다."));
    box.dataset.s = i; $("[data-groups]").append(box);
    return { n, ul, box };
  });
  const atText = (d) => { const ago = Math.round((today() - Math.floor(d / DAY) * DAY) / DAY); return now() - d < 6e4 ? "방금" : ago < 2 ? `${["오늘", "어제"][ago]} ${noon(mins(d))}` : md(d); };
  const what = (r) => `${r.grade} ${r.subjects.join("·")}`;
  function addRequest(r) {
    const row = (t, ...v) => el("div", "", el("dt", "", t), el("dd", "", ...v)), phone = link("tel:" + r.tel.replace(/\D/g, ""), "", r.tel);
    phone.dataset.fake = "견본이라 전화가 걸리지는 않습니다.";
    const see = Object.assign(el("button", "", "달력에서 보기"), { type: "button" });
    see.addEventListener("click", () => { show(r.wish); drawCal(); $(".c-cal").scrollIntoView({ block: "nearest", behavior: calm() ? "instant" : "smooth" }); $('[data-cal] [aria-pressed="true"]').focus({ preventScroll: true }); });
    const days = el("span", "c-has", ...[1, 2, 3, 4, 5].map((d) => el("i", r.days.includes(W[d]) ? "on" : "", W[d])));
    days.setAttribute("role", "img"); days.setAttribute("aria-label", r.days.join(", "));
    r.steps = STATE.map((s, i) => { const b = Object.assign(el("button", "", s), { type: "button" }); b.addEventListener("click", () => move(r, i)); return b; });
    const step = el("div", "c-step", ...r.steps); step.setAttribute("role", "group"); step.setAttribute("aria-label", "처리 상태");
    r.box = el("details", "", el("summary", "", el("span", "c-r-w", el("b", "", what(r)), el("i", "", r.type)), el("span", "c-r-p", r.who), el("span", "c-r-d", `${md(r.wish)} ${W[wd(r.wish)]}`), el("span", "c-r-a", atText(r.at))),
      el("div", "", el("dl", "", row("전화번호", phone), ...(r.from ? [row("고른 수업", r.from)] : []), row("올 수 있는 요일", days), row("상담 원하는 날", long(r.wish), see), row("남긴 말", r.memo || "없음")), step));
    r.li = el("li", "", r.box);
    requests.unshift(r); mark(r);
  }
  function mark(r) {
    boxes[r.state].ul.prepend(r.li);
    r.steps.forEach((b, i) => b.setAttribute("aria-pressed", i === r.state));
    boxes.forEach(({ n, box, ul }) => { n.textContent = ul.children.length; box.classList.toggle("is-none", !ul.children.length); });
  }
  /* 상태를 바꾸면 그 묶음으로 옮겨 가고, 달력의 색도 함께 바뀝니다. */
  function move(r, state) {
    if (r.state === state) return;
    const was = new Map(requests.map((x) => [x.li, x.li.getBoundingClientRect().top]));
    r.state = state; mark(r); drawCal();
    r.steps[state].focus({ preventScroll: true });
    $("[data-moved]").textContent = `${r.who} 신청을 ‘${STATE[state]}’으로 옮겼습니다.`;
    if (!calm()) {
      was.forEach((top, li) => { const dy = top - li.getBoundingClientRect().top; if (dy) li.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], { duration: 360, easing: "cubic-bezier(.2, .8, .2, 1)" }); });
    }
    r.li.scrollIntoView({ block: "nearest", behavior: "instant" });
  }
  const at = (n, h, m) => new Date(+add(T, -n) + (h * 60 + m) * 6e4);
  [
    { type: "상담", grade: "초등 3·4학년", subjects: ["수학"], days: ["수"], wish: near(T, -2), who: "노을이 보호자", tel: "010-0000-0004", memo: "형이 다니고 있습니다.", at: at(6, 17, 31), state: 2 },
    { type: "방학 특강", grade: "중등 1학년", subjects: ["국어", "수학"], days: ["화", "목"], wish: wishes[2], who: "구름이 보호자", tel: "010-0000-0003", memo: "", at: at(3, 10, 5), state: 1 },
    { type: "상담", grade: "초등 5·6학년", subjects: ["영어"], days: ["화", "금"], wish: wishes[0], who: "이슬이 보호자", tel: "010-0000-0002", memo: "자리가 나면 연락 주세요.", at: at(1, 15, 10), state: 1 },
    { type: "레벨 테스트", grade: "중등 2학년", subjects: ["수학"], days: ["월", "수"], wish: wishes[1], who: "바다 보호자", tel: "010-0000-0001", memo: "학교 진도가 조금 빠르다고 합니다.", at: at(1, 20, 42), state: 0 },
  ].forEach(addRequest);

  $("[data-xls]").addEventListener("click", () => {
    const cell = (v) => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
    const rows = [["상태", "신청", "학년", "과목", "고른 수업", "보호자", "전화번호", "올 수 있는 요일", "상담 원하는 날", "남긴 말", "받은 때"],
      ...boxes.flatMap(({ ul }) => [...ul.children].map((li) => requests.find((r) => r.li === li))).map((r) => [STATE[r.state], r.type, r.grade, r.subjects.join(" "), r.from || "", r.who, r.tel, r.days.join(" "), r.wish.toISOString().slice(0, 10), r.memo, r.at.toISOString().slice(0, 16).replace("T", " ")])];
    MV.file(`문의함_${today().toISOString().slice(0, 10)}.csv`, rows.map((L) => L.map(cell).join(",")).join("\r\n"));
    SAMPLE.say(`신청 ${requests.length}건을 엑셀에서 여는 파일로 내려받았습니다.`);
  });

  /* ---------- 원장님 화면: 요청 달력 ---------- */
  let month, day;
  const show = (d) => { day = d; month = date(d.getUTCFullYear(), d.getUTCMonth() + 1, 1); };
  function drawCal() {
    const y = month.getUTCFullYear(), m = month.getUTCMonth() + 1, start = add(month, -wd(month)), last = add(date(m > 11 ? y + 1 : y, m % 12 + 1, 1), -1);
    const on = (d) => requests.filter((r) => +r.wish === +d), cells = [];
    for (let d = start; d <= last || wd(d); d = add(d, 1)) {
      const L = on(d), n = el(L.length ? "button" : "span", (+d === +today() ? "is-now " : "") + (rest(d) || !wd(d) ? "is-red " : "") + (d.getUTCMonth() + 1 === m ? "" : "is-out"), el("b", "", String(d.getUTCDate())));
      if (L.length) {
        n.type = "button"; n.dataset.s = Math.min(...L.map((r) => r.state)); // 그날 가장 급한 상태의 색
        n.append(el("i", "", `${L.length}건`)); n.setAttribute("aria-label", `${long(d)} 요청 ${L.length}건`); n.setAttribute("aria-pressed", +d === +day);
        if (L.some((r) => r.fresh)) n.classList.add("is-fresh");
        n.addEventListener("click", () => { day = d; drawCal(); $('[data-cal] [aria-pressed="true"]')?.focus({ preventScroll: true }); });
      }
      cells.push(n);
    }
    $("[data-month]").textContent = `${y}년 ${m}월`;
    $("[data-cal]").replaceChildren(...[...W].map((w) => el("em", "", w)), ...cells);
    $("[data-cal-day]").replaceChildren(el("h3", "", long(day)), el("ul", "", ...on(day).map((r) => { const li = el("li", "", el("i", "", STATE[r.state]), el("b", "", what(r)), `${r.type} · ${r.who}`); li.dataset.s = r.state; return li; })));
  }
  $$("[data-m]").forEach((b) => b.addEventListener("click", () => { month = date(month.getUTCFullYear(), month.getUTCMonth() + 1 + +b.dataset.m, 1); drawCal(); }));

  /* 원장님 화면에 들어올 때: 방금 보낸 신청이 있으면 맨 위에 펼쳐 둡니다. */
  function openDesk() {
    const mine = requests.find((r) => r.fresh), top = mine || requests[0];
    lines("[data-desk-say]", mine ? "방금 보낸 신청이 맨 위에 들어왔습니다." : "신청이 들어오면 맨 위에 쌓입니다.", "‘진행’이나 ‘끝남’을 눌러 옮겨 보세요.");
    requests.forEach((r) => { r.box.open = r === top; $(".c-r-a", r.li).textContent = atText(r.at); });
    show(top.wish); drawCal();
    if (mine) { mine.li.classList.add("is-in"); $(".is-fresh")?.classList.add("is-in"); mine.fresh = false; }
  }

  /* ---------- 화면 갈아 끼우기: 주소 뒤 #이름 ---------- */
  const views = $$(".c-view"), BASE = document.title, NAME = { timetable: "시간표", notice: "공지", consult: "상담 신청", inbox: "원장님 화면" };
  /* 이름표(id)는 읽어 두고 뗍니다. 남겨 두면 브라우저가 그 자리로 화면을 먼저 내립니다. */
  const goals = new Map($$('[id]:not([id^="c-"])').map((n) => [n.id, n]));
  goals.forEach((n) => n.removeAttribute("id"));
  const nameOf = (n) => [...goals].find(([, x]) => x === n)[0], goalNow = () => goals.get(location.hash.slice(1));
  let view = null;
  function route(y = 0) {
    const goal = goalNow(), next = goal?.closest(".c-view") || views[0], first = !view, id = nameOf(next);
    if (goal?.localName === "details") goal.open = true;
    views.forEach((v) => { v.hidden = v !== next; });
    root.dataset.view = id;
    $$(".c-brand, .c-nav a").forEach((a) => { if (a.hash === "#" + id) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    document.title = NAME[id] ? `${NAME[id]} | ${ORG} (학원 홈페이지 견본)` : BASE;
    if (next !== view) { stay(); if (id === "inbox") openDesk(); }
    view = next;
    place(y, goal);
    if (!first) { const h = $$("h1, [tabindex='-1']", next).find((n) => n.offsetParent); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  }
  /* 새 화면은 맨 위에서 시작합니다. 화면 안의 자리(#way 같은)로 가는 주소면 그 자리로 갑니다. */
  function place(y, goal) {
    scrollTo({ top: y, behavior: "instant" });
    if (!y && goal && goal !== view && goal.getBoundingClientRect().top > innerHeight * 0.6) goal.scrollIntoView({ block: "start", behavior: "instant" });
  }
  history.scrollRestoration = "manual";
  addEventListener("popstate", (e) => route(e.state?.y)); // 뒤로 가면 보던 자리로
  root.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    if (a.hash === "#consult") again(); // 메뉴로 다시 오면 접수 화면 대신 새 신청서
    if (a.hash !== (location.hash || "#home")) {
      history.replaceState({ y: scrollY }, "");
      history.pushState({ y: 0 }, "", a.hash === "#home" ? location.pathname + location.search : a.hash);
    }
    route();
  });

  /* ---------- 시작 ---------- */
  const end = add(WEEK, 4), sameMonth = WEEK.getUTCMonth() === end.getUTCMonth();
  $$("[data-week]").forEach((n) => n.append(el("b", "", wd(T) % 6 ? "이번 주" : "다음 주"), el("i", "", ` ${md(WEEK)}–${sameMonth ? end.getUTCDate() + "일" : md(end)}`)));
  $$("[data-tabs], [data-subs], [data-pick], [data-line], [data-desk-link], .c-sec").forEach((n) => { n.hidden = false; });
  MV.skip($(".c-skip"));
  line(); setGrade("초등");
  if (ORG.length > 8) { // 긴 상호는 휴대폰에서 작게 두 줄로. 띄어 쓴 곳이 없으면 가운데에서 나눕니다
    const half = Math.ceil(ORG.length / 2);
    root.classList.add("is-long");
    if (!ORG.includes(" ")) $(".c-brand b").replaceChildren(ORG.slice(0, half), el("wbr"), ORG.slice(half));
  }
  root.classList.add("is-live");
  route();
})();
