/* 홈페이지(web.html) '문제부터 골라 보기'
   - 문제 하나 → 추가 질문 하나 → 결과. 기능 이름을 몰라도 고를 수 있게 합니다.
   - 추가 비용이 드는 기능은 답한 뒤 한 번만 제안하고, '홈페이지만 계속'과 '추가 비용 확인'을 같은 모양으로 둡니다.
   - 자동으로 범위에 넣지 않고, 할인·마감 같은 압박 문구를 쓰지 않으며, 한 번 고른(거절 포함) 제안은 다시 보여 주지 않습니다.
   - '추가 비용 확인'은 상담 요청서 '추가 요청'에 비용 확인 요청 한 줄만 적습니다(지울 수 있음). 서버 전송 없음. */
(() => {
  const box = document.querySelector("[data-problems]");
  if (!box) return;
  const BASE = "홈페이지 범위 안", B = "관리 화면(B안) 범위", ADD = "추가 기능 · 비용이 올라가는 쪽";
  const P = [
    { id: "repeat", label: "반복 업무", hint: "같은 내용을 여러 번 적어요",
      q: "같은 내용을 어디에 반복해서 적고 있나요?",
      a: [
        { t: "공지·일정을 홈페이지, 단체 문자, SNS에 따로 올려요", tag: B,
          r: "홈페이지에 한 번 올리고, 문자·SNS에는 그 주소만 보내면 됩니다. 담당자가 공지를 직접 올리는 관리 화면이 있으면 돼요." },
        { t: "신청서를 받아 엑셀에 다시 옮겨 적어요", tag: ADD,
          r: "홈페이지 신청 양식에 들어온 내용을 표 파일(엑셀)로 내려받으면 옮겨 적는 일이 없어집니다.",
          add: { id: "export", name: "신청 결과를 표 파일로 내려받기" } },
        { t: "예약·결제 프로그램과 홈페이지 내용을 따로 맞춰요", tag: B,
          r: "두 가지 방법이 있어요. <b>직접 함께 고치기</b>: 담당자가 두 곳을 각각 고칩니다. 관리 화면(B안)만으로 되고 연동 작업은 없어요. <b>자동 연동</b>: 한 곳을 고치면 다른 곳이 저절로 바뀝니다. 쓰시는 프로그램이 연동을 지원하는지 먼저 확인해야 하고, 따로 정하는 범위예요.",
          add: { id: "sync", name: "예약·결제 프로그램과 자동 연동이 되는지 확인" } },
      ] },
    { id: "missed", label: "문의 누락", hint: "문의를 놓치거나 늦게 봐요",
      q: "문의가 지금 어디로 들어오나요?",
      a: [
        { t: "전화·메일·메신저 여러 곳으로 와요", tag: ADD,
          r: "홈페이지에 문의 양식을 하나 두고, 들어온 문의를 저장해 담당자에게 알리면 한곳에서 볼 수 있어요.",
          add: { id: "inbox", name: "문의 저장과 담당자 알림" } },
        { t: "메일 하나로 오는데, 필요한 내용이 자주 빠져 있어요", tag: BASE,
          r: "문의 양식 항목을 정리해 회신에 필요한 내용(연락처, 원하는 일, 날짜)이 한 번에 오게 합니다." },
        { t: "누가 답했는지, 답을 했는지 헷갈려요", tag: ADD,
          r: "문의마다 담당자와 처리 상태(받음 · 답하는 중 · 끝남)를 표시하는 접수 대장을 둡니다.",
          add: { id: "ledger", name: "문의 접수 대장(담당자·처리 상태)" } },
      ] },
    { id: "event", label: "행사 홍보", hint: "행사를 알리고 신청받아요",
      q: "행사를 지금 어떻게 알리고 있나요?",
      a: [
        { t: "포스터·현수막만 붙여요", tag: BASE,
          r: "행사 페이지 하나를 만들고, 인쇄물에 그 주소(QR)를 넣으면 자세한 안내를 한곳에서 볼 수 있어요. 인쇄물은 <a href=\"order#order/events\">행사 인쇄물 견적</a>에서 따로 볼 수 있어요." },
        { t: "참가 신청도 받아야 해요", tag: ADD,
          r: "행사 페이지에 신청 양식을 붙입니다. 인원이 차면 마감하는 것 같은 규칙이 있으면 범위가 커져요.",
          add: { id: "signup", name: "행사 참가 신청 받기(인원 마감 등)" } },
        { t: "매년 같은 행사를 해요", tag: B,
          r: "지난 행사의 사진·자료를 행사별로 쌓아 두는 기록 게시판을 둡니다. 담당자가 직접 올리면 관리 화면(B안) 범위예요." },
      ] },
  ];
  const KEY = "mv:offers";
  const decided = () => { try { return JSON.parse(sessionStorage.getItem(KEY) || "{}"); } catch (_) { return {}; } };
  const decide = (id, v) => { try { const d = decided(); d[id] = v; sessionStorage.setItem(KEY, JSON.stringify(d)); } catch (_) {} };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  let cur = null, ans = null;

  box.innerHTML = `<div class="pb-pick" role="group" aria-label="겪고 있는 문제">${P.map((p) => `<button type="button" data-pb="${p.id}" aria-pressed="false"><b>${esc(p.label)}</b><small>${esc(p.hint)}</small></button>`).join("")}</div>
    <div class="pb-step" data-pb-q hidden></div>
    <div class="pb-res" data-pb-res aria-live="polite"></div>
    <p class="pb-note">‘직접 함께 고치기’는 담당자가 각 화면을 손으로 고치는 방식이고, ‘자동 연동’은 다른 프로그램과 내용을 자동으로 주고받는 방식이에요. 자동 연동은 따로 정하는 범위입니다. 정확한 범위와 비용은 상담에서 정해요.</p>
    <details class="pb-all"><summary>세 가지 문제를 표로 한 번에 보기</summary><div class="pb-table" role="table" aria-label="문제별 질문과 결과">
      <div class="pb-tr pb-th" role="row"><span role="columnheader">문제</span><span role="columnheader">이렇게 답하면</span><span role="columnheader">이렇게 풀어요</span><span role="columnheader">범위</span></div>
      ${P.map((p) => p.a.map((a, i) => `<div class="pb-tr" role="row"><span role="rowheader">${i === 0 ? `<b>${esc(p.label)}</b><small>${esc(p.q)}</small>` : `<span class="sr-only">${esc(p.label)}</span>`}</span><span role="cell">${esc(a.t)}</span><span role="cell">${a.r}</span><span role="cell"><em class="pb-tag${a.add ? " is-add" : ""}">${esc(a.tag)}</em></span></div>`).join("")).join("")}
    </div></details>`;
  const qBox = box.querySelector("[data-pb-q]"), res = box.querySelector("[data-pb-res]");

  const form = document.getElementById("cform");
  const note = (line) => {
    if (!form) return false;
    if (!form.notes.value.includes(line)) form.notes.value = [form.notes.value.trim(), line].filter(Boolean).join("\n");
    const more = form.querySelector("details.cmore"); if (more) more.open = true;
    form.notes.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  };

  function showQ(p) {
    cur = p; ans = null;
    box.querySelectorAll("[data-pb]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.pb === p.id)));
    qBox.hidden = false;
    qBox.innerHTML = `<fieldset><legend>${esc(p.q)}</legend>${p.a.map((a, i) => `<label><input type="radio" name="pb-a" value="${i}"> ${esc(a.t)}</label>`).join("")}</fieldset>`;
    res.innerHTML = "";
  }
  function showR() {
    const a = cur.a[ans], d = decided();
    const offer = a.add && !d[a.add.id];
    res.innerHTML = `<div class="pb-card"><em class="pb-tag${a.add ? " is-add" : ""}">${esc(a.tag)}</em><p>${a.r}</p>
      <p class="pb-go"><button type="button" class="clink" data-pb-carry>이 내용 상담 요청서에 담기</button></p></div>
      ${offer ? `<div class="pb-offer" data-pb-offer role="group" aria-label="추가 기능 비용 확인">
        <p><b>${esc(a.add.name)}</b> — 이 기능은 기본 홈페이지에 더해지는 것이라 비용이 올라가요. 상담 요청에 ‘비용 확인’으로 적어 둘까요? 고르지 않아도 상담 내용과 범위는 바뀌지 않아요.</p>
        <div class="pb-two"><button type="button" class="btn line" data-pb-offer-no>홈페이지만 계속</button><button type="button" class="btn line" data-pb-offer-yes>추가 비용 확인</button></div></div>` : ""}
      <p class="pb-msg" data-pb-msg role="status"></p>`;
  }

  box.addEventListener("click", (e) => {
    const pick = e.target.closest("[data-pb]");
    if (pick) { showQ(P.find((p) => p.id === pick.dataset.pb)); qBox.querySelector("input")?.focus({ preventScroll: true }); return; }
    const msg = box.querySelector("[data-pb-msg]");
    if (e.target.closest("[data-pb-carry]")) {
      const ok = note("[겪는 문제] " + cur.label + " — " + cur.a[ans].t);
      if (msg) msg.innerHTML = ok ? "상담 요청서 ‘추가 요청’에 적었어요. 고치거나 지워도 됩니다. <a href=\"#request\">요청서로 가기 →</a>" : "";
      return;
    }
    const add = cur && ans !== null && cur.a[ans].add;
    if (add && e.target.closest("[data-pb-offer-yes]")) {
      decide(add.id, "yes");
      const ok = note("[비용 확인 요청] " + add.name + " (문제: " + cur.label + ")");
      box.querySelector("[data-pb-offer]")?.remove();
      if (msg) msg.innerHTML = (ok ? "상담 요청서 ‘추가 요청’에 비용 확인 요청으로 적었어요. 범위에 넣을지는 견적을 보고 정하시면 되고, 지워도 됩니다. <a href=\"#request\">요청서로 가기 →</a>" : "");
      return;
    }
    if (add && e.target.closest("[data-pb-offer-no]")) {
      decide(add.id, "no");
      box.querySelector("[data-pb-offer]")?.remove();
      if (msg) msg.textContent = "알겠어요. 상담 요청서와 범위는 그대로예요.";
    }
  });
  box.addEventListener("change", (e) => {
    if (e.target.name !== "pb-a" || !cur) return;
    ans = Number(e.target.value);
    showR();
  });
})();
