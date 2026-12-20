/* 가상 제작 견본: 여행사 (demo-travel.html)
   - 고치기 → 미리 보기 → 공개 → 되돌리기를 이 화면 안에서만 흉내 냅니다. 서버 전송·저장 없음, 새로고침하면 처음으로.
   - 상품·요금은 모두 가상입니다. */
(() => {
  const root = document.querySelector(".dm");
  if (!root) return;
  const ORIGIN = [
    { id: "jeju", name: "제주 단체 3일", who: "학교·기관 단체", dep: "2027-04-03", price: 389000, status: "모집 중", ph: "linear-gradient(135deg, #8cc2c9, #2f6b74)" },
    { id: "gyeongju", name: "경주 역사 탐방 2일", who: "수학여행", dep: "2027-05-14", price: 219000, status: "모집 중", ph: "linear-gradient(135deg, #d9b48a, #8a5a3c)" },
    { id: "busan", name: "부산 바다 워크숍 2일", who: "기업 연수", dep: "2027-06-04", price: 265000, status: "마감 임박", ph: "linear-gradient(135deg, #9fb8d9, #3b5b86)" },
  ];
  const FIELDS = ["dep", "price", "status"];
  const LABEL = { dep: "출발일", price: "1인 요금", status: "상태" };
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const DAYS = "일월화수목금토";
  const parse = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ""); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
  const fmtDate = (iso) => { const d = parse(iso); return d ? `${d.getMonth() + 1}월 ${d.getDate()}일 (${DAYS[d.getDay()]})` : "날짜 확인 필요"; };
  const fmtVal = (k, v) => (k === "dep" ? fmtDate(v) : k === "price" ? Number(v).toLocaleString("ko-KR") + "원" : v);

  const $ = (s) => root.querySelector(s);
  const form = $("[data-dm-admin]"), pick = $("[data-dm-pick]"), err = $("[data-dm-err]"), status = $("[data-dm-status]");
  const frame = $("[data-dm-frame]"), ribbon = $("[data-dm-ribbon]"), out = $("[data-dm-render]");
  const logList = $("[data-dm-log]"), logCount = $("[data-dm-count]"), undoBtn = root.querySelector('[data-dm="undo"]');

  let live, draft, history, sel, view, design;
  const item = (list, id) => list.find((x) => x.id === id);
  const diff = (a, b) => FIELDS.filter((k) => String(a[k]) !== String(b[k]));
  const changes = () => draft.flatMap((d) => diff(item(live, d.id), d).map((k) => ({ id: d.id, name: d.name, k, from: item(live, d.id)[k], to: d[k] })));

  function setStep(step) {
    const order = ["edit", "preview", "publish", "undo"], at = order.indexOf(step);
    root.querySelectorAll(".dm-steps li").forEach((li, i) => { li.classList.toggle("is-on", i === at); li.classList.toggle("is-done", i < at); });
    root.querySelectorAll(".dm-notes li").forEach((li) => li.classList.toggle("is-on", li.dataset.note === step));
  }
  const say = (t) => { status.textContent = t; };

  function paintPick() {
    pick.innerHTML = draft.map((d) => {
      const edited = diff(item(live, d.id), d).length > 0;
      return `<label><input type="radio" name="pick" value="${d.id}"${d.id === sel ? " checked" : ""}> ${esc(d.name)}${edited ? "<small>고치는 중</small>" : ""}</label>`;
    }).join("");
  }
  function fill() {
    const d = item(draft, sel), l = item(live, sel);
    form.dep.value = d.dep; form.price.value = d.price; form.status.value = d.status;
    FIELDS.forEach((k) => form[k].classList.toggle("is-changed", String(d[k]) !== String(l[k])));
    err.hidden = true;
  }
  function check() {
    const dep = form.dep.value, price = Number(form.price.value);
    if (!parse(dep)) return "출발일을 골라 주세요.";
    if (dep < form.dep.min || dep > form.dep.max) return "출발일은 2027년 안에서 골라 주세요(견본 범위).";
    if (!Number.isFinite(price) || price < 10000 || price > 9990000) return "1인 요금은 10,000원에서 9,990,000원 사이로 적어 주세요.";
    return "";
  }

  function cardA(d, base, showChg) {
    const chg = (k, html) => (showChg && String(d[k]) !== String(base[k]) ? `<span class="dm-chg"><s>${esc(fmtVal(k, base[k]))}</s>${html}</span>` : html);
    const any = showChg && diff(base, d).length;
    return `<article class="dm-card"><div class="dm-ph" style="--ph:${d.ph}"><span>${esc(d.who)}</span></div><div class="dm-card-in">
      ${any ? '<span class="dm-chgtag">바뀜</span>' : ""}<h4>${esc(d.name)}</h4>
      <span class="dm-dep">${chg("dep", esc(fmtDate(d.dep)) + " 출발")}</span>
      <span class="dm-price">${chg("price", "1인 " + esc(Number(d.price).toLocaleString("ko-KR")) + "원")}</span>
      ${chg("status", `<span class="dm-st" data-st="${esc(d.status)}">${esc(d.status)}</span>`)}
      <span class="dm-fake" aria-hidden="true">단체 견적 문의</span></div></article>`;
  }
  function rowB(d, base, showChg) {
    const dt = parse(d.dep), moved = showChg && d.dep !== base.dep;
    const chg = (k, html) => (showChg && String(d[k]) !== String(base[k]) ? `<span class="dm-chg"><s>${esc(fmtVal(k, base[k]))}</s>${html}</span>` : html);
    return `<div class="dm-row${moved ? " is-moved" : ""}"><span class="dm-day"><b>${dt.getDate()}</b><small>${DAYS[dt.getDay()]}요일</small></span>
      <div><h4>${esc(d.name)}</h4><span class="dm-who">${esc(d.who)}</span>${moved ? ` <span class="dm-chg"><s>${esc(fmtDate(base.dep))}</s>날짜 바뀜</span>` : ""}</div>
      <div class="dm-right"><span class="dm-price">${chg("price", esc(Number(d.price).toLocaleString("ko-KR")) + "원")}</span>${chg("status", `<span class="dm-st" data-st="${esc(d.status)}">${esc(d.status)}</span>`)}</div></div>`;
  }
  function render() {
    const data = view === "draft" ? draft : live, showChg = view === "draft";
    frame.classList.toggle("is-draft", showChg); ribbon.hidden = !showChg;
    if (design === "a") {
      out.innerHTML = `<div class="dm-cards">${data.map((d) => cardA(d, item(live, d.id), showChg)).join("")}</div>`;
    } else {
      const sorted = [...data].sort((a, b) => a.dep.localeCompare(b.dep));
      let month = "", html = "";
      sorted.forEach((d) => {
        const m = parse(d.dep).getMonth() + 1;
        if (String(m) !== month) { month = String(m); html += `<p class="dm-month">${m}월 출발</p>`; }
        html += rowB(d, item(live, d.id), showChg);
      });
      out.innerHTML = `<div class="dm-sched">${html}</div>`;
    }
    root.querySelectorAll("[data-view]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === view)));
    root.querySelectorAll("[data-design]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.design === design)));
  }
  function paintLog() {
    logCount.textContent = String(history.length);
    logList.innerHTML = history.map((h, i) => `<li>${i + 1}번째 공개: ${h.changes.map((c) => `${esc(c.name)} ${LABEL[c.k]} ${esc(fmtVal(c.k, c.from))} → ${esc(fmtVal(c.k, c.to))}`).join(", ")}</li>`).join("");
    undoBtn.disabled = history.length === 0;
  }
  const showFrame = () => {
    const v = root.querySelector(".dm-view"), r = v.getBoundingClientRect();
    if (r.top < 72 || r.top > innerHeight * 0.6) scrollTo({ top: r.top + scrollY - 84, behavior: "instant" }); // 부드러운 스크롤은 환경에 따라 멈춰 있어, 바로 이동
  };

  function start() {
    live = clone(ORIGIN); draft = clone(ORIGIN); history = []; sel = "jeju"; view = "live"; design = design || "a";
    paintPick(); fill(); render(); paintLog(); setStep("edit");
  }

  pick.addEventListener("change", (e) => { if (e.target.name === "pick") { sel = e.target.value; fill(); } });
  form.addEventListener("input", (e) => {
    if (!FIELDS.includes(e.target.name)) return;
    const msg = check();
    err.hidden = !msg; err.textContent = msg;
    if (msg) return;
    const d = item(draft, sel);
    d.dep = form.dep.value; d.price = Number(form.price.value); d.status = form.status.value;
    FIELDS.forEach((k) => form[k].classList.toggle("is-changed", String(d[k]) !== String(item(live, sel)[k])));
    paintPick();
    if (view === "draft") render();
    setStep("edit");
    say("고친 내용은 아직 고객 화면에 보이지 않아요. ‘미리 보기’로 먼저 확인해 보세요.");
  });
  form.addEventListener("submit", (e) => e.preventDefault());
  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-dm], [data-view], [data-design], [data-dm-consult]");
    if (!b) return;
    if (b.dataset.view) { view = b.dataset.view; render(); return; }
    if (b.dataset.design) { design = b.dataset.design; render(); return; }
    if (b.hasAttribute("data-dm-consult")) {
      const name = "가상 제작 견본 · 여행사 (" + (design === "a" ? "시안 A 상품 둘러보기" : "시안 B 출발일 일정") + ")";
      try { sessionStorage.setItem("mv:from", JSON.stringify({ sample: name })); } catch (_) {}
      return;
    }
    const act = b.dataset.dm, msg = check();
    if ((act === "preview" || act === "publish") && msg) { err.hidden = false; err.textContent = msg; say("입력을 먼저 고쳐 주세요."); return; }
    if (act === "preview") {
      view = "draft"; render(); setStep("preview"); showFrame();
      say(changes().length ? "미리 보기에 반영했어요. 바뀐 곳에 표시가 붙었고, 고객 화면은 아직 그대로예요." : "바꾼 칸이 아직 없어요. 출발일이나 요금을 바꿔 보세요.");
    } else if (act === "publish") {
      const list = changes();
      if (!list.length) { say("공개할 변경이 없어요. 먼저 출발일이나 요금을 바꿔 보세요."); return; }
      history.push({ before: clone(live), changes: list });
      live = clone(draft); view = "live";
      paintPick(); fill(); render(); paintLog(); setStep("publish"); showFrame();
      say("공개했어요(가상). 고객 화면의 시안 A와 시안 B가 함께 바뀌었어요. 잘못 올렸다면 ‘마지막 공개 되돌리기’를 눌러 보세요.");
    } else if (act === "undo") {
      const h = history.pop();
      if (!h) return;
      live = h.before; draft = clone(live); view = "live";
      paintPick(); fill(); render(); paintLog(); setStep("undo"); showFrame();
      say("마지막 공개를 되돌렸어요. 고객 화면이 바로 전 값으로 돌아갔어요.");
    } else if (act === "reset") {
      start(); say("처음 상태로 돌아왔어요. 다시 해 보세요.");
    }
  });
  start();
})();
