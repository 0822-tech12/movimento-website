/* 모비멘토 채팅 안내 (1단계: 규칙형 FAQ) — 화면과 동작.
   - 답변 내용은 chat-faq.js에 있습니다. AI를 쓰지 않고, 입력한 글은 어디로도 전송하지 않습니다.
   - 답을 찾지 못하거나 담당자를 원하면 메일 초안·문의 페이지로 안내합니다. */
(() => {
  "use strict";
  const D = window.MCHAT_DATA;
  if (!D || document.getElementById("mchat")) return;
  const MAIL = D.mail, FAQ = D.faq, TOPICS = D.topics, KEY = "mchat:v1";
  const PAGE = document.body.dataset.page || "index";
  const PAGE_TOPIC = { books: "books", print: "print", events: "events", web: "web", about: "company" }[PAGE];
  const byId = Object.fromEntries(FAQ.map((e) => [e.id, e]));
  /* 담당자가 판단해야 하는 내용은 자동으로 답하지 않습니다. */
  const SENSITIVE = /환불|불량|파손|클레임|보상|계약서|세금계산서|입금|계좌|카드번호|비밀번호|주민|여권|학생명단|소송|법적|취소하|주문취소|반품/;
  /* 가격 질문은 분야에 따라 답이 달라서, 분야를 알 때만 바로 답하고 모르면 한 번만 묻습니다. */
  const PRICE_IDS = new Set(["price", "web-price"]);
  const FIELD_PRICE = { web: "web-price", books: "price-books", print: "price-print" };
  const FIELD_NAME = { web: "홈페이지 제작", books: "문집·교재", print: "인쇄·행사물" };
  const CARRY = "mchat:carry"; /* 질문을 상담 입력란으로 넘길 때만 쓰는 탭 임시 저장. 넘기면 바로 지웁니다. */

  /* ── 질문 찾기 ── */
  const norm = (s) => String(s).normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  /* 질문 속 분야를 알려 주는 말: 같은 분야의 답을 조금 더 앞에 둡니다. */
  const HINTS = { web: /홈페이지|사이트|웹/, books: /문집|교재|책|기록집/,
    events: /행사|현수막|배너|플래카드|포스터|식순|초대장|상장|감사장/, print: /명함|전단|리플|설문|다이어리|서식|봉투|메뉴판|달력|스티커|쿠폰/ };
  const keys = FAQ.map((e) => ({ e, terms: [...new Set([e.q, ...e.terms].map(norm).filter(Boolean))] }));
  const grams = (s) => { const g = new Map(); for (let i = 0; i < s.length - 1; i++) { const k = s.slice(i, i + 2); g.set(k, (g.get(k) || 0) + 1); } return g; };
  const dice = (a, b) => {
    const A = grams(a), B = grams(b); let hit = 0, n = 0;
    A.forEach((v, k) => { n += v; hit += Math.min(v, B.get(k) || 0); }); B.forEach((v) => { n += v; });
    return n ? (2 * hit) / n : 0;
  };
  function match(text) {
    const n = norm(text);
    if (!n) return { hits: [], near: [] };
    const hinted = Object.keys(HINTS).filter((t) => HINTS[t].test(n));
    const hits = keys.map(({ e, terms }) => {
      /* 겹치는 말(예: '인쇄'와 '인쇄물')은 긴 쪽 하나만 셉니다. */
      const found = terms.filter((k) => n.includes(k));
      const own = found.filter((k) => !found.some((o) => o !== k && o.includes(k)));
      let score = own.reduce((s, k) => s + Math.min(k.length, 6), 0);
      if (e.onlyWith && !hinted.includes(e.onlyWith)) return { e, score: 0 };
      /* 가격·기간 같은 질문 점수는 분야가 맞을 때(또는 분야를 말하지 않았을 때)만 더합니다. */
      if (score && e.boost && (e.topic === "quote" || !hinted.length || hinted.includes(e.topic))) score += e.boost;
      if (score && hinted.includes(e.topic)) score += 2;
      if (score && e.topic === PAGE_TOPIC) score += 1;
      return { e, score };
    }).filter((r) => r.score > 1).sort((a, b) => b.score - a.score);
    /* 정확히 맞는 말이 없으면 글자 모양이 비슷한 질문을 후보로 보여 줍니다(오타·띄어쓰기 대비). */
    const near = hits.length ? [] : keys.map(({ e, terms }) => ({ e, score: Math.max(...terms.map((k) => dice(n, k))) }))
      .filter((r) => r.score >= 0.34).sort((a, b) => b.score - a.score).slice(0, 3);
    return { hits, near };
  }

  /* ── 상태 (같은 탭 안에서 페이지를 옮겨도 대화가 이어지도록) ── */
  let state = { open: false, log: [], field: "" };
  try { state = { ...state, ...JSON.parse(sessionStorage.getItem(KEY) || "{}") }; } catch (_) {}
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ open: state.open, log: state.log.slice(-40), field: state.field })); } catch (_) {} };
  /* ── 화면 ── */
  const css = `
#mchat{--mc:#6b2a35;--mcd:#2a1218;--mp:#fbf8f1;--ml:#ddd1c2;--mi:#2a2021;--mm:#74676a;font-family:"Pretendard Variable",Pretendard,"Malgun Gothic",sans-serif;color:var(--mi)}
#mchat *{box-sizing:border-box}
.mc-launch{position:fixed;z-index:60;right:18px;bottom:calc(18px + env(safe-area-inset-bottom));display:flex;align-items:center;gap:8px;height:52px;padding:0 20px 0 16px;border:0;border-radius:26px;background:var(--mc);color:#fff;font:inherit;font-weight:700;font-size:15px;cursor:pointer;box-shadow:0 10px 30px rgba(42,18,24,.28)}
.mc-launch:hover{background:#7d3240}.mc-launch:focus-visible{outline:3px solid #e8c9a8;outline-offset:3px}
.mc-launch svg{width:22px;height:22px;flex:none}
#mchat.open .mc-launch{display:none}
.mc-panel{position:fixed;z-index:61;right:18px;bottom:calc(18px + env(safe-area-inset-bottom));width:380px;max-width:calc(100vw - 24px);height:min(620px,calc(100dvh - 36px));display:none;flex-direction:column;background:var(--mp);border:1px solid var(--ml);border-radius:18px;overflow:hidden;box-shadow:0 24px 60px rgba(42,18,24,.3)}
#mchat.open .mc-panel{display:flex}
.mc-head{display:flex;align-items:center;gap:10px;padding:14px 14px 14px 18px;background:var(--mc);color:#fff}
.mc-head b{font-size:16px;flex:1}.mc-head small{display:block;font-weight:400;font-size:13px;opacity:.8;margin-top:2px}
.mc-head button{border:0;background:rgba(255,255,255,.14);color:#fff;font:inherit;font-size:13px;padding:7px 11px;border-radius:9px;cursor:pointer}
.mc-head button:hover{background:rgba(255,255,255,.24)}
.mc-log{flex:1;overflow-y:auto;padding:16px 14px 8px;display:flex;flex-direction:column;gap:10px;overscroll-behavior:contain}
.mc-msg{max-width:88%;padding:10px 13px;border-radius:14px;line-height:1.6;font-size:14.5px;white-space:pre-line;word-break:keep-all;overflow-wrap:anywhere}
.mc-bot{align-self:flex-start;background:#fff;border:1px solid var(--ml);border-top-left-radius:4px}
.mc-user{align-self:flex-end;background:var(--mc);color:#fff;border-top-right-radius:4px}
.mc-note{align-self:stretch;font-size:13px;color:var(--mm);text-align:center;line-height:1.5}
.mc-acts{align-self:flex-start;display:flex;flex-wrap:wrap;gap:6px;max-width:100%}
.mc-acts a,.mc-acts button{display:inline-flex;align-items:center;min-height:36px;padding:6px 12px;border:1px solid var(--mc);border-radius:18px;background:#fff;color:var(--mc);font:inherit;font-size:13.5px;font-weight:600;text-decoration:none;cursor:pointer}
.mc-acts a:hover,.mc-acts button:hover{background:var(--mc);color:#fff}
.mc-acts .mc-ghost{border-color:var(--ml);color:var(--mi);font-weight:500}
.mc-foot{border-top:1px solid var(--ml);background:#fff;padding:10px 10px calc(10px + env(safe-area-inset-bottom))}
.mc-form{display:flex;gap:8px}
.mc-form input{flex:1;min-width:0;height:44px;border:1px solid var(--ml);border-radius:12px;padding:0 12px;font:inherit;font-size:16px;color:var(--mi);background:var(--mp)}
.mc-form input:focus{outline:2px solid var(--mc);outline-offset:0;border-color:transparent}
.mc-form button{height:44px;padding:0 16px;border:0;border-radius:12px;background:var(--mc);color:#fff;font:inherit;font-weight:700;cursor:pointer}
.mc-human{display:block;width:100%;margin-top:8px;border:0;background:none;color:var(--mc);font:inherit;font-size:13.5px;font-weight:700;text-decoration:underline;text-underline-offset:3px;cursor:pointer;padding:4px}
@media (max-width:1180px){body:has(.fab.on) .mc-launch{bottom:calc(76px + env(safe-area-inset-bottom))}.mc-launch{transition:bottom .3s}}
@media (prefers-reduced-motion:reduce){.mc-launch{transition:none}}
@media (max-width:560px){.mc-launch{height:48px;padding:0 16px 0 13px;font-size:14px}
/* 폰에서 화면 맨 위에 있을 때와 문의·견적 페이지에서는 메뉴와 입력칸을 가리지 않게 그림만 있는 동그란 버튼으로 (이름은 화면낭독기에 그대로 읽힘) */
body:not(:has(.fab.on)) .mc-launch{width:48px;padding:0;justify-content:center;gap:0}
body:not(:has(.fab.on)) .mc-launch span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
/* 홈의 첫 화면과 마지막 장면에는 상담 버튼이 이미 크게 있으므로 그동안은 숨김 */
body[data-page="index"]:has(.fab:not(.on)) .mc-launch{visibility:hidden;opacity:0}
.mc-panel{right:0;left:0;bottom:0;width:100%;max-width:none;height:min(100dvh,680px);border-radius:18px 18px 0 0;border-bottom:0}}
@media (max-width:560px){html.mchat-lock,html.mchat-lock body{overflow:hidden;overscroll-behavior:none}}
@media print{#mchat{display:none!important}}
.mc-log [hidden]{display:none!important}
.mc-dots{display:inline-flex;gap:4px;padding:6px 2px;vertical-align:middle}.mc-dots i{width:6px;height:6px;border-radius:50%;background:var(--mm);opacity:.4}
@media (prefers-reduced-motion:no-preference){.mc-msg,.mc-acts{animation:mc-in .26s cubic-bezier(.16,1,.3,1)}@keyframes mc-in{from{opacity:0;transform:translateY(8px) scale(.985)}}
#mchat.open .mc-panel{animation:mc-pop .36s cubic-bezier(.16,1,.3,1) both;transform-origin:100% 100%}@keyframes mc-pop{from{opacity:0;transform:translateY(18px) scale(.96)}}
.mc-launch{transition:background .25s,transform .35s cubic-bezier(.16,1,.3,1),box-shadow .35s,bottom .3s}
.mc-launch:hover{transform:translateY(-2px);box-shadow:0 16px 34px rgba(42,18,24,.34)}.mc-launch:active{transform:scale(.97);transition-duration:.08s}
.mc-launch svg{transition:transform .5s cubic-bezier(.34,1.56,.64,1)}.mc-launch:hover svg{transform:rotate(-8deg) scale(1.1)}
.mc-launch::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;animation:mc-ring 2.8s ease-out 4s 3 both}
@keyframes mc-ring{from{box-shadow:0 0 0 0 rgba(107,42,53,.4)}70%,to{box-shadow:0 0 0 14px rgba(107,42,53,0)}}
.mc-acts a,.mc-acts button,.mc-head button,.mc-form button{transition:background .2s,color .2s,transform .25s cubic-bezier(.16,1,.3,1)}
.mc-acts a:active,.mc-acts button:active,.mc-form button:active,.mc-head button:active{transform:scale(.96);transition-duration:.06s}
.mc-form input{transition:box-shadow .25s,border-color .25s}.mc-form input:focus{box-shadow:0 0 0 4px rgba(107,42,53,.12)}
.mc-dots i{animation:mc-dot 1.05s ease-in-out infinite}.mc-dots i:nth-child(2){animation-delay:.15s}.mc-dots i:nth-child(3){animation-delay:.3s}
@keyframes mc-dot{0%,60%,100%{opacity:.35;transform:translateY(0)}30%{opacity:1;transform:translateY(-3px)}}
@media (max-width:560px){#mchat.open .mc-panel{animation-name:mc-sheet;transform-origin:50% 100%}@keyframes mc-sheet{from{opacity:.3;transform:translateY(70px)}}}}`;
  document.head.insertAdjacentHTML("beforeend", `<style id="mchat-css">${css}</style>`);

  const root = document.createElement("div");
  root.id = "mchat";
  root.innerHTML = `
    <button class="mc-launch" type="button" aria-expanded="false" aria-controls="mc-panel">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>
      <span>궁금한 점 묻기</span>
    </button>
    <section class="mc-panel" id="mc-panel" role="dialog" aria-modal="false" aria-labelledby="mc-title" data-lenis-prevent>
      <div class="mc-head">
        <b id="mc-title">모비멘토 안내<small>자동 안내 · 사이트에 있는 내용으로 답해요</small></b>
        <button type="button" data-mc="reset">처음으로</button>
        <button type="button" data-mc="close" aria-label="채팅 닫기">닫기</button>
      </div>
      <div class="mc-log" role="log" aria-live="polite" aria-relevant="additions"></div>
      <div class="mc-foot">
        <form class="mc-form" autocomplete="off">
          <label class="sr-only" for="mc-input" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">질문 입력</label>
          <input id="mc-input" name="q" type="text" maxlength="200" placeholder="예) 명함도 되나요?" enterkeyhint="send">
          <button type="submit">보내기</button>
        </form>
        <button class="mc-human" type="button" data-mc="human">담당자에게 문의하기</button>
      </div>
    </section>`;
  document.body.append(root);

  const launch = root.querySelector(".mc-launch"), log = root.querySelector(".mc-log");
  const form = root.querySelector(".mc-form"), input = root.querySelector("#mc-input");
  const safeHref = (h) => /^(order|contact|web|books|print|events|about|privacy|portfolio|notices)(#[\w/-]*)?$/.test(h) || /^mailto:/.test(h) ? h : "#";

  /* 로그 항목: {t:"bot"|"user"|"note", s:문장} 또는 {t:"acts", a:[[글자, 주소 또는 cmd:명령, 흐리게]]} */
  /* 새 안내는 사람이 답하듯 "…" 을 잠깐 보인 뒤 나타납니다(움직임 줄이기 설정에서는 바로). 기록은 이미 저장되어 있어 새로고침해도 그대로입니다. */
  const MOTION = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let clock = 0;
  function pace(el, item) {
    if (!MOTION || item.t === "user") return;
    const now = performance.now();
    clock = Math.max(clock, now);
    const appear = clock - now, typing = item.t === "bot";
    const dur = typing ? Math.min(820, 340 + (item.s || "").length * 3) : 110;
    clock += dur;
    el.hidden = true;
    if (typing) {
      el.textContent = "";
      el.insertAdjacentHTML("beforeend", '<span class="mc-dots" aria-hidden="true"><i></i><i></i><i></i></span>');
    }
    const settle = () => { log.scrollTop = log.scrollHeight; };
    setTimeout(() => { el.hidden = false; settle(); }, appear);
    if (typing) setTimeout(() => { el.textContent = item.s; settle(); }, appear + dur);
  }
  function draw(item, live) {
    if (item.t === "acts") {
      const box = document.createElement("div");
      box.className = "mc-acts";
      for (const [label, to, ghost] of item.a) {
        let el;
        if (to.startsWith("cmd:")) { el = document.createElement("button"); el.type = "button"; el.dataset.cmd = to.slice(4); }
        else { el = document.createElement("a"); el.href = safeHref(to); }
        el.textContent = label;
        if (ghost) el.className = "mc-ghost";
        box.append(el);
      }
      log.append(box);
      if (live) pace(box, item);
    } else {
      const p = document.createElement("p");
      p.className = item.t === "user" ? "mc-msg mc-user" : item.t === "note" ? "mc-note" : "mc-msg mc-bot";
      p.textContent = item.s;
      log.append(p);
      if (live) pace(p, item);
    }
  }
  function push(item) { state.log.push(item); draw(item, true); save(); log.scrollTop = log.scrollHeight; }
  const bot = (s) => push({ t: "bot", s });
  const acts = (a) => a.length && push({ t: "acts", a });
  const qBtn = (id, ghost) => byId[id] ? [byId[id].q, "cmd:faq:" + id, ghost] : null;
  const lastQuestion = () => [...state.log].reverse().find((m) => m.t === "user" && !m.auto)?.s || "";
  const topicButtons = () => TOPICS.map(([id, name]) => [name, "cmd:topic:" + id]);

  function welcome() {
    bot("안녕하세요, 모비멘토 자동 안내입니다.\n궁금한 내용을 직접 입력하거나 아래에서 골라 주세요. 답하기 어려운 질문은 담당자에게 연결해 드려요.");
    const starters = (D.starters[PAGE] || D.starters.index).map((id) => qBtn(id)).filter(Boolean);
    if (starters.length) { acts(starters); acts([["다른 분야 보기", "cmd:menu", true]]); }
    else acts(topicButtons());
    push({ t: "note", s: "주민등록번호·카드번호 같은 개인정보는 입력하지 마세요." });
  }
  function answer(e) {
    bot(e.a);
    const a = (e.links || []).map(([l, h]) => [l, h]);
    if (e.handoff) a.push(["담당자에게 문의", "cmd:human"]);
    acts(a);
    const rel = (e.rel || []).map((id) => qBtn(id, true)).filter(Boolean);
    acts([...rel, ["다른 질문 보기", "cmd:menu", true]]);
  }
  /* 지금 대화의 분야: 질문 속 분야 말 > 지금 보는 페이지 > 채팅에서 고른 분야 */
  const pageField = () => (PAGE_TOPIC === "events" ? "print" : FIELD_PRICE[PAGE_TOPIC] ? PAGE_TOPIC : "");
  function fieldOf(text) {
    const n = norm(text || "");
    const hint = Object.keys(HINTS).find((t) => HINTS[t].test(n));
    return (hint === "events" ? "print" : hint) || pageField() || state.field || "";
  }
  const draftOf = () => {
    const q = lastQuestion(), f = pageField() || state.field;
    return {
      subject: "[채팅 문의] " + (q ? q.slice(0, 40) : "모비멘토 문의"),
      body: (FIELD_NAME[f] ? "선택 분야: " + FIELD_NAME[f] + "\n" : "") + (q ? "문의 내용: " + q + "\n\n" : "문의 내용:\n\n") + "회신받을 연락처:\n(필요한 만큼만 적어 주세요)\n\n— 모비멘토 홈페이지 채팅에서 작성",
    };
  };
  function human(reason) {
    const d = draftOf();
    bot((reason ? reason + "\n" : "") + "사람이 확인하려면 문의를 남겨 주셔야 해요. 방법은 두 가지예요.\n① 요청서에 이어 쓰기: 방금 질문이 입력란에 옮겨지고, 고치거나 지울 수 있어요.\n② 메일로 보내기: 메일 앱에서 '보내기'까지 눌러야 접수돼요. 메일 앱이 열린 것만으로, 또는 복사한 것만으로는 접수되지 않아요.\n받는 메일 주소: " + MAIL);
    acts([
      ["요청서에 이어 쓰기", "cmd:carry"],
      ["메일로 문의 작성", "mailto:" + MAIL + "?subject=" + encodeURIComponent(d.subject) + "&body=" + encodeURIComponent(d.body)],
      ["문의 내용 복사", "cmd:copyq", true],
      ["메일 주소 복사", "cmd:copy", true],
    ]);
  }
  /* 가격: 분야를 알면 그 분야 기준으로, 모르면 한 번만 묻습니다. */
  function priceFlow(text) {
    const f = fieldOf(text);
    if (FIELD_PRICE[f] && byId[FIELD_PRICE[f]]) { state.field = f; save(); answer(byId[FIELD_PRICE[f]]); return; }
    if (f === "unknown") { priceUnknown(); return; }
    bot("가격은 만드는 것에 따라 기준이 달라요. 어떤 분야가 궁금하세요? 한 번만 골라 주세요.");
    acts([["홈페이지", "cmd:field:web"], ["문집·교재", "cmd:field:books"], ["인쇄·행사물", "cmd:field:print"], ["아직 모름", "cmd:field:unknown", true]]);
  }
  function priceUnknown() {
    state.field = "unknown"; save();
    bot("분야가 정해지지 않았어도 괜찮아요. 가격은 무엇을 만드는지에 따라 크게 달라서, 만들고 싶은 것을 한 줄로 남겨 주시면 달라지는 기준과 함께 안내해 드려요.");
    acts([["문의 남기기", "cmd:human"], ["다른 질문 보기", "cmd:menu", true]]);
  }
  /* 모르는 질문을 상담 입력란으로 옮깁니다(주소에 싣지 않고, 옮기면 바로 지웁니다). */
  function carry() {
    const f = pageField() || state.field, q = lastQuestion().slice(0, 200);
    try { sessionStorage.setItem(CARRY, JSON.stringify({ q, field: FIELD_PRICE[f] ? f : "" })); } catch (_) {}
    const toWeb = f === "web", target = toWeb ? "web" : "contact";
    if (PAGE === target) { setOpen(false, true); dispatchEvent(new Event("mchat:carry")); }
    else location.href = toWeb ? "web#request" : "contact";
  }
  function ask(text) {
    const t = text.trim().slice(0, 200);
    if (!t) return;
    push({ t: "user", s: t });
    if (SENSITIVE.test(t.replace(/\s/g, ""))) { human("결제·환불·계약처럼 담당자 확인이 필요한 내용은 자동으로 답하지 않아요."); return; }
    const small = D.small.find((s) => s.re.test(t.toLowerCase()));
    const { hits, near } = match(t);
    if (small && (!hits.length || small === D.small[2])) { bot(small.a); if (/^안녕|하이|헬로|hello|hi|ㅎㅇ|반가/i.test(t)) acts(topicButtons()); return; }
    if (hits.length && PRICE_IDS.has(hits[0].e.id)) { priceFlow(t); return; }
    if (!hits.length) {
      if (near.length) {
        bot("혹시 이런 내용을 찾으세요?");
        acts([...near.map((h) => qBtn(h.e.id)), ["찾는 내용이 없어요", "cmd:human", true]]);
      } else {
        bot("현재 안내에서 확인하기 어려운 질문이에요. 담당자에게 문의를 전달할까요?");
        acts([["담당자에게 문의", "cmd:human"], ["다른 질문 보기", "cmd:menu", true]]);
      }
      return;
    }
    const [top, second] = hits;
    if (!second || top.score >= second.score + 2) { answer(top.e); return; }
    const close = hits.filter((h) => h.score >= top.score - 1).slice(0, 4);
    bot("이 중에서 찾으시는 내용이 있나요?");
    acts([...close.map((h) => qBtn(h.e.id)), ["찾는 내용이 없어요", "cmd:human", true]]);
  }

  /* 폰에서 키보드가 올라오면 입력칸이 가려지지 않도록 창 높이와 위치를 보이는 영역에 맞춥니다. */
  const panel = root.querySelector(".mc-panel"), vv = window.visualViewport, small560 = matchMedia("(max-width:560px)");
  function fit() {
    if (!vv || !state.open || !small560.matches) { panel.style.height = panel.style.bottom = ""; return; }
    panel.style.bottom = Math.max(0, innerHeight - vv.height - vv.offsetTop) + "px";
    panel.style.height = Math.min(680, vv.height) + "px";
  }
  if (vv) { vv.addEventListener("resize", fit); vv.addEventListener("scroll", fit); }
  function setOpen(on, quiet) {
    state.open = on;
    root.classList.toggle("open", on);
    document.body.classList.toggle("mchat-open", on);
    document.documentElement.classList.toggle("mchat-lock", on);
    launch.setAttribute("aria-expanded", on);
    save(); fit();
    if (on) {
      if (!log.childElementCount) { if (state.log.length) state.log.forEach((m) => draw(m, false)); else welcome(); }
      log.scrollTop = log.scrollHeight;
      if (!quiet) setTimeout(() => (matchMedia("(max-width:560px)").matches ? root.querySelector('[data-mc="close"]') : input).focus(), 30);
    } else if (!quiet) launch.focus();
  }

  launch.addEventListener("click", () => setOpen(true));
  root.addEventListener("click", (ev) => {
    if (ev.target.closest('a[href^="mailto:"]')) {
      setTimeout(() => bot("메일 앱을 열었어요. 메일 앱에서 '보내기'를 눌러야 접수돼요. 열리지 않으면 '문의 내용 복사'를 이용해 주세요."), 600);
      return;
    }
    const b = ev.target.closest("[data-mc],[data-cmd]");
    if (!b) return;
    const cmd = b.dataset.mc || b.dataset.cmd;
    if (cmd === "close") setOpen(false);
    else if (cmd === "reset") { state.log = []; log.textContent = ""; welcome(); input.focus(); }
    else if (cmd === "human") { push({ t: "user", s: "담당자에게 문의할게요", auto: true }); human(); }
    else if (cmd === "carry") carry();
    else if (cmd === "copyq") {
      const d = draftOf(), text = d.subject + "\n\n" + d.body;
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(
        () => bot("문의 내용을 복사했어요. 아직 접수된 것은 아니에요. 메일 앱에 붙여넣어 보내 주셔야 접수돼요.\n받는 메일 주소: " + MAIL),
        () => bot("복사하지 못했어요. '메일로 문의 작성'을 누르거나 주소(" + MAIL + ")로 직접 보내 주세요."));
      else bot("이 브라우저에서는 복사할 수 없어요. '메일로 문의 작성'을 누르거나 주소(" + MAIL + ")로 직접 보내 주세요.");
    } else if (cmd.startsWith("field:")) {
      const f = cmd.slice(6);
      push({ t: "user", s: f === "unknown" ? "아직 모름" : FIELD_NAME[f], auto: true });
      if (f === "unknown") priceUnknown(); else { state.field = f; save(); answer(byId[FIELD_PRICE[f]]); }
    }
    else if (cmd === "menu") { bot("어떤 분야가 궁금하세요?"); acts(topicButtons()); }
    else if (cmd === "copy") {
      const done = () => bot("메일 주소를 복사했어요: " + MAIL);
      if (navigator.clipboard) navigator.clipboard.writeText(MAIL).then(done, () => bot("복사하지 못했어요. 주소를 직접 적어 주세요: " + MAIL));
      else bot("메일 주소: " + MAIL);
    } else if (cmd.startsWith("topic:")) {
      const id = cmd.slice(6), name = TOPICS.find((t) => t[0] === id)?.[1] || "";
      push({ t: "user", s: name, auto: true });
      const list = FAQ.filter((e) => e.topic === id);
      bot("어떤 내용이 궁금하세요?");
      acts([...list.map((e) => [e.q, "cmd:faq:" + e.id]), ["다른 분야 보기", "cmd:menu", true]]);
    } else if (cmd.startsWith("faq:")) {
      const e = byId[cmd.slice(4)];
      if (e) { push({ t: "user", s: e.q, auto: true }); if (PRICE_IDS.has(e.id)) priceFlow(e.q); else answer(e); }
    }
  });
  form.addEventListener("submit", (ev) => { ev.preventDefault(); ask(input.value); input.value = ""; });
  root.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && state.open) { ev.stopPropagation(); setOpen(false); } });

  if (state.open && !matchMedia("(max-width:560px)").matches) setOpen(true, true);
})();