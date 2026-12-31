/* 가상 제작 견본: 여행사 (demo-travel.html)
   - 고치기 → 미리 보기 → 공개 → 되돌리기를 이 화면 안에서만 흉내 냅니다. 서버 전송·저장 없음, 새로고침하면 처음으로.
   - 상품·요금은 모두 가상입니다. */
(() => {
  const root = document.querySelector(".dm");
  if (!root) return;
  const ORIGIN = [
    { id: "jeju", name: "제주 단체 3일", who: "학교·기관 단체", dep: "2027-04-03", price: 389000, status: "모집 중" },
    { id: "gyeongju", name: "경주 역사 탐방 2일", who: "수학여행", dep: "2027-05-14", price: 219000, status: "모집 중" },
    { id: "busan", name: "부산 바다 워크숍 2일", who: "기업 연수", dep: "2027-06-04", price: 265000, status: "마감 임박" },
  ];
  /* 상품 그림: 직접 그린 풍경(제주 유채밭과 한라산, 경주 첨성대와 큰 무덤, 부산 바다 다리) */
  const ART = {
    jeju: '<svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="320" height="150" fill="#cfe7ec"/><circle cx="250" cy="34" r="14" fill="#fff6dc"/><path d="M0 103C58 97 96 62 138 50q10 7 20 4 12 5 24-3c40 12 78 44 138 51v48H0z" fill="#7fb0ab"/><path d="M0 112c70-12 122-6 176 0s96 4 144-6v44H0z" fill="#4f8a7c"/><path d="M0 121c60 7 120-6 180-3s100 9 140 2v30H0z" fill="#f2c94c"/><path d="M0 134c70-7 130 6 200 0s90-7 120-5M0 145c60-5 130 5 190 0s100-5 130-3" fill="none" stroke="#dba62e" stroke-width="2.4"/></svg>',
    gyeongju: '<svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="320" height="150" fill="#f6e2c6"/><circle cx="70" cy="44" r="17" fill="#f0a868"/><path d="M0 104c40-9 90-9 140-3s120 3 180-5v54H0z" fill="#d9c08d"/><path d="M-8 122c14-46 92-46 110 0z" fill="#8ea368"/><path d="M196 122c18-58 118-58 140 0z" fill="#7d9559"/><path d="M96 124c12-34 72-34 86 0z" fill="#a5b67c"/><path d="M181 122c6-14 9-26 9-41h-4v-6h28v6h-4c0 15 3 27 9 41z" fill="#7c6650"/><path d="M195 92h10v9h-10z" fill="#4f3f31"/><path d="M0 120h320v30H0z" fill="#b9c48c"/><path d="M0 133c80-5 160 5 320-2" fill="none" stroke="#a3b176" stroke-width="2.4"/></svg>',
    busan: '<svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="320" height="150" fill="#d3e0f2"/><path d="M0 96V74h16V58h14v20h12V44h12v28h14V60h16v30h168V66h13V52h13v22h12V40h13v34h17v22z" fill="#a9bedd"/><path d="M0 94h320v56H0z" fill="#3f679c"/><g fill="none" stroke="#fff" stroke-linecap="round"><path d="M0 92h320" stroke-width="4"/><path d="M104 40v70M216 40v70" stroke-width="5"/><path d="M0 84c50-4 84-20 104-42 26 56 86 56 112 0 20 22 54 38 104 42" stroke-width="2.4"/><path d="M122 66v24M141 79v11M160 83v7M179 79v11M198 66v24M84 58v32M64 71v19M44 78v12M236 58v32M256 71v19M276 78v12" stroke-width="1.4"/></g><path d="M20 118h54M120 126h70M226 115h60M60 138h44M196 139h66" stroke="#6f93c2" stroke-width="2.6" stroke-linecap="round"/></svg>',
  };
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
    return `<article class="dm-card"><div class="dm-ph">${ART[d.id]}<span>${esc(d.who)}</span></div><div class="dm-card-in">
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
      const name = "여행사 관리 화면 (" + (design === "a" ? "상품으로 보기" : "출발일로 보기") + ")";
      MV.keep("mv:from").save({ sample: name });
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
      say("공개했어요(가상). 고객 화면의 상품 화면과 일정표가 함께 바뀌었어요. 잘못 올렸다면 ‘마지막 공개 되돌리기’를 눌러 보세요.");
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
