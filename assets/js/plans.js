/* 홈페이지 안내(web.html) '내 조건으로 가늠해 보기'
   - 값은 사이트에 싣지 않으므로 예산·기간은 '확인 필요'와 그 이유만 보여 줍니다(임의 금액·납기 약속 금지).
   - 손님이 홈페이지에서 하는 일과 직접 고칠지 여부로 가까운 상품(알리기·기본·다시 쓰는 홈페이지)만 알려 줍니다.
   - 입력값은 이 화면에서만 쓰고, '상담 시작하기'를 누르면 상담 요청서 칸에 옮깁니다(서버 전송 없음). */
(() => {
  const box = document.querySelector("[data-plan-check]");
  if (!box) return;
  const out = box.querySelector("[data-plan-result]");
  const $ = (name) => box.querySelector(`[name="${name}"]`);
  const num = (name) => { const v = String($(name).value || "").replace(/[^\d]/g, ""); return v === "" ? null : Number(v); };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  const read = () => ({ todo: $("pc-do").value, budget: num("pc-budget"), weeks: num("pc-weeks"), posts: num("pc-posts"), site: $("pc-site").value, edit: $("pc-edit").value });
  /* 가까운 상품: 예약·결제·로그인을 쓰면 '다시 쓰는 홈페이지', 문의·신청을 남기면 '기본', 보고 연락만 하면 '알리기' */
  const near = (c) => ({ book: "다시 쓰는 홈페이지", ask: "기본", see: "알리기" })[c.todo] || "";

  function verdicts(c) {
    const list = [], p = near(c);
    if (c.todo === "book") list.push(["ok", "가까운 상품", "다시 쓰는 홈페이지", "예약, 로그인, 카드 결제가 모두 들어 있어요. 셋 가운데 하나만 쓰신다면 기본에 그것만 더하는 쪽이 비용이 줄어드는지 면담에서 함께 봅니다."]);
    else if (c.todo === "ask") list.push(["ok", "가까운 상품", "기본", "요청이 문의함과 달력에 모이고, 카카오톡으로 알림이 와요. 예약이나 결제가 필요해지면 다시 쓰는 홈페이지로 넓힙니다."]);
    else if (c.todo === "see") list.push(["ok", "가까운 상품", "알리기", "한 쪽에 전화, 카카오톡, 지도, 문의 받기를 담아요. 쪽이 늘거나 문의를 목록으로 모으려면 기본이 맞아요."]);
    else if (c.todo === "unsure") list.push(["ask", "확인 필요", "가까운 상품", "손님이 보기만 하는지, 문의를 남기는지, 예약이나 결제를 하는지 알려 주세요. 그에 따라 알리기, 기본, 다시 쓰는 홈페이지로 나뉘어요."]);

    if (c.edit === "self") list.push(["ok", "가능", "가격·일정 직접 수정", p === "다시 쓰는 홈페이지" ? "다시 쓰는 홈페이지에는 글과 사진을 직접 바꾸는 화면이 들어 있어요." : "글과 사진을 직접 바꾸는 화면은 다시 쓰는 홈페이지에 들어 있고, 기본에는 따로 골라 더합니다. 더하면 비용이 올라가는 쪽이에요."]);
    else if (c.edit === "send") list.push(["ok", "가능", "가격·일정 수정", "자료만 보내 주시면 모비멘토가 고쳐요. 한 달에 포함되는 수정 한도는 계약 전에 정합니다."]);
    else if (c.edit === "unsure") list.push(["ask", "확인 필요", "가격·일정 수정", "바뀌는 일이 한 달에 몇 번인지 알려 주세요. 자주 바뀌면 직접 고치는 화면이, 가끔이면 보내 주시고 저희가 고치는 쪽이 맞아요."]);

    const up = [];
    if (c.edit === "self" && p !== "다시 쓰는 홈페이지") up.push("글과 사진 직접 바꾸기");
    if (c.posts) up.push(`기존 글 약 ${c.posts}건 이전`);
    if (c.site === "yes") up.push("기존 사이트 개편(지금 사이트 구조 확인)");
    if (c.budget !== null) {
      list.push(["ask", "확인 필요", `예산 ${c.budget.toLocaleString("ko-KR")}만 원`,
        "이 화면에서는 예산 안에 드는지 판단하지 않아요. 예산을 함께 보내 주시면 그 안에서 할 수 있는 상품과 범위, 넘칠 때 빼거나 나눌 부분을 견적과 함께 답드려요."
        + (up.length ? ` 지금 조건에서 비용을 올리는 쪽: ${up.join(", ")}.` : "")]);
    }
    if (c.weeks !== null) {
      const why = ["기간은 상품과, 자료가 모이는 날, 시안 승인 속도에 따라 달라져요."];
      if (c.posts) why.push("글 이전은 원본 형식(표·첨부 파일 등)을 먼저 봐야 기간을 정할 수 있어요.");
      if (c.todo === "book") why.push("카드 결제는 결제 업체의 심사 기간이 따로 들어요.");
      why.push(`${c.weeks}주 안에 꼭 열어야 한다면 먼저 열 페이지를 정해 나눠 공개하는 방법이 있어요.`);
      list.push(["ask", "확인 필요", `${c.weeks}주 안에 공개`, why.join(" ")]);
    }
    return list;
  }

  function paint() {
    const list = verdicts(read());
    out.innerHTML = list.length
      ? `<ul>${list.map(([k, tag, what, why]) => `<li class="is-${k}"><span class="pl-tag">${tag}</span><b>${esc(what)}</b><p>${esc(why)}</p></li>`).join("")}</ul>`
      : '<p class="pl-empty">값을 넣으면 여기에 가까운 상품과, 먼저 확인할 것이 나와요.</p>';
  }
  box.addEventListener("input", paint);
  box.addEventListener("change", paint);
  paint();

  /* 상담 요청서로 옮기기 */
  const MARK = "[비용 안내에서 넣은 조건]";
  function setField(el, value) {
    if (!el) return;
    if (el.type === "checkbox") el.checked = value; else el.value = value;
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }
  box.querySelector("[data-plan-go]").addEventListener("click", () => {
    const form = document.getElementById("cform");
    if (!form) { location.hash = "#request"; return; }
    const c = read();
    if (near(c)) setField(form.elements.product, near(c));
    if (c.site) {
      setField(form.elements.category, c.site === "yes" ? "기존 사이트 개선" : "신규 홈페이지 제작");
      setField(form.elements.type, c.site === "yes" ? "기존 사이트 개편" : "신규 홈페이지 제작");
    }
    if (c.budget !== null) setField(form.elements.budget, `${c.budget.toLocaleString("ko-KR")}만 원 안쪽`);
    const feat = (v) => form.querySelector(`input[name="feat"][value="${v}"]`);
    if (c.edit === "self") setField(feat("글과 사진 직접 바꾸기"), true);
    if (c.posts) setField(feat("기존 자료 이전"), true);
    const lines = [];
    if (c.todo) lines.push(`손님이 하는 일: ${{ see: "보고 연락", ask: "문의나 신청을 남김", book: "예약, 결제, 로그인", unsure: "아직 모름" }[c.todo]}`);
    if (c.weeks !== null) lines.push(`희망 기간: ${c.weeks}주 안에 공개`);
    if (c.posts !== null) lines.push(`옮길 글: 약 ${c.posts}건`);
    if (c.edit) lines.push(`가격·일정 수정: ${{ self: "담당자가 직접", send: "자료만 보내고 맡김", unsure: "아직 모름" }[c.edit]}`);
    const notes = form.elements.notes;
    if (notes) {
      const rest = notes.value.split(MARK)[0].trim();
      setField(notes, lines.length ? [rest, `${MARK}\n${lines.join("\n")}`].filter(Boolean).join("\n\n") : rest);
    }
    const more = form.querySelector("details.cmore");
    if (more && (c.site || c.budget !== null || lines.length)) more.open = true;
    document.getElementById("request").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    const first = [form.elements.category, form.elements.goal, form.elements.contact].find((el) => el && !el.value);
    if (first) setTimeout(() => first.focus({ preventScroll: true }), 450);
  });
})();

/* 휴대폰: 비교표의 뒤쪽 줄은 버튼을 눌러 펼침 (넓은 화면에서는 버튼이 없고 모두 보임) */
(() => {
  const table = document.querySelector("#plans .pl-table");
  if (!table || !table.querySelector(".pl-late")) return;
  const MORE = "로그인·예약·결제·직접 바꾸기도 견주기";
  const b = Object.assign(document.createElement("button"), { type: "button", className: "pl-moreb", textContent: MORE });
  table.id ||= "pl-table";
  table.classList.add("is-short");
  b.setAttribute("aria-controls", table.id); b.setAttribute("aria-expanded", "false");
  b.addEventListener("click", () => { const short = table.classList.toggle("is-short"); b.setAttribute("aria-expanded", String(!short)); b.textContent = short ? MORE : "핵심만 보기"; });
  table.after(b);
})();

/* 하시는 일에 맞는 기능: 일을 고르면 그 일에 넣을 수 있는 기능을 보여 줍니다.
   more: 1 이면 '하나 더'로 넣어 드릴 수 있는 것(상품에 따라 다름), 없으면 따로 고르는 기능. 글만 고치면 화면이 바뀝니다. */
(() => {
  const box = document.querySelector("[data-kinds]");
  if (!box) return;
  const K = [
    ["학교", [["급식표", "날마다 식단과 알레르기 표시", 1], ["학사일정", "시험과 방학 일정을 보여 줍니다", 1], ["가정통신문과 회신", "통신문을 보내고 답을 받습니다"], ["방과후 신청", "강좌를 신청하고 마감합니다"]]],
    ["어린이집", [["오늘의 식단", "식단 사진과 표를 올립니다", 1], ["입소 상담 신청", "아이 나이와 희망 날짜를 받습니다", 1], ["반별 사진 가려 보기", "우리 반 부모만 사진을 봅니다"]]],
    ["학원", [["레벨 테스트 신청", "날짜를 골라 시험을 신청합니다", 1], ["시간표와 반 안내", "학년과 과목으로 시간표를 봅니다", 1], ["수강신청", "반을 고르고 신청합니다"], ["출석과 알림", "출석하면 부모에게 알립니다"]]],
    ["병원", [["진료 시간표", "의사별 진료와 휴진을 보여 줍니다", 1], ["비급여 가격 안내", "비급여 항목과 값을 올립니다", 1], ["진료 예약", "과와 의사를 골라 예약합니다"]]],
    ["교회", [["주보 올리기", "주보를 올리고 모아 봅니다", 1], ["설교 영상 모음", "날짜와 본문으로 설교를 찾습니다", 1], ["온라인 헌금 안내", "계좌와 연결 버튼을 안내합니다"]]],
    ["음식점", [["메뉴판", "메뉴와 값을 직접 바꿉니다", 1], ["단체 예약 요청", "인원과 날짜를 받아 상담합니다", 1], ["포장 주문", "미리 주문하고 찾아갑니다"]]],
    ["숙박", [["객실 예약", "객실과 날짜를 골라 예약합니다"], ["날짜별 요금표", "성수기와 주말 요금을 다르게"], ["다른 예약 사이트와 달력 맞추기", "예약된 날을 서로 막습니다"]]],
    ["미용·관리실", [["담당자별 예약", "담당자와 시술 시간을 고릅니다"]]],
    ["여행사", [["안내 링크", "시간표와 준비물을 한 화면에", 1], ["여행 상품 올리기", "일정, 포함 사항, 금액을 올립니다"], ["모집 여행 신청", "자리, 대기, 취소를 챙깁니다"], ["참가자 명단 받기", "참가자가 직접 이름을 적습니다"]]],
    ["버스 회사", [["배차 달력", "버스마다 일정을 잡고 겹침을 막습니다"], ["기사님 운행표", "기사님이 링크 하나로 봅니다"]]],
    ["부동산", [["매물 올리기", "매물을 올리고 조건으로 찾습니다"], ["지도에서 찾기", "지도에서 매물을 봅니다"]]],
    ["제조업", [["제품 카탈로그", "제품 사양을 표로 보여 줍니다"], ["견적 담기", "여러 제품을 담아 한 번에 묻습니다"], ["거래처 전용 단가", "로그인한 거래처만 단가를 봅니다"]]],
    ["비영리·복지", [["자원봉사 모집", "날짜와 인원을 정해 모집합니다", 1], ["후원 신청", "한 번 또는 다달이 후원합니다"], ["프로그램 신청", "이용자가 프로그램을 신청합니다"]]],
    ["전문직", [["상담 분야별 요청서", "분야를 고르면 묻는 칸이 바뀝니다", 1]]],
    ["그 밖의 일", []],
  ];
  const ANY = "게시판 하나 더, 자료실, 파일을 붙여 문의하기, 내용 묶음 하나 더";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  box.innerHTML = `<div class="kd-pick" role="group" aria-label="하시는 일">${K.map(([n], i) => `<button type="button" data-kd="${i}" aria-pressed="false">${esc(n)}</button>`).join("")}</div><div class="kd-out" aria-live="polite"><p class="kd-empty">하시는 일을 고르면 그 일에 맞는 기능이 나와요.</p></div>`;
  const outEl = box.querySelector(".kd-out"), form = document.getElementById("cform");
  box.addEventListener("click", (e) => {
    const b = e.target.closest("[data-kd]");
    if (!b) return;
    const [name, list] = K[+b.dataset.kd], free = list.some((x) => x[2]);
    box.querySelectorAll("[data-kd]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    outEl.innerHTML = (list.length
      ? `<ul class="kd-list">${list.map(([n, d, m]) => `<li><b>${esc(n)}</b>${m ? '<em class="kd-more">하나 더</em>' : ""}<span>${esc(d)}</span></li>`).join("")}</ul>`
      : `<p class="kd-any">어떤 일을 하시는지 상담에서 알려 주세요. 하시는 일을 듣고 맞는 기능을 함께 찾습니다.</p>`)
      + `<p class="kd-note">${free ? "‘하나 더’ 표시가 있는 것 가운데 하나를 값 없이 넣어 드립니다(고른 상품에 따라 넣을 수 있는 것이 달라요). 표시가 없는 것은 따로 고르는 기능이에요." : `이 일에는 ${ANY} 같은 기능 가운데 하나를 값 없이 넣어 드립니다(고른 상품에 따라 달라요). ${list.length ? "위의 기능은 따로 고르는 기능이에요." : ""}`}</p>`
      + (form && name !== "그 밖의 일" ? `<p class="kd-go"><a class="btn line" href="#request" data-kind="${esc(name)}">${esc(name)} 홈페이지로 상담하기</a></p>` : "");
  });
  /* 고른 일은 요청서의 '하시는 일' 칸에 옮겨 둡니다(이미 적은 것이 있으면 그대로 둡니다). */
  box.addEventListener("click", (e) => {
    const a = e.target.closest("[data-kind]");
    if (!a || !form || form.kind.value.trim()) return;
    form.kind.value = a.dataset.kind;
    const more = form.querySelector("details.cmore"); if (more) more.open = true;
    form.kind.dispatchEvent(new Event("input", { bubbles: true }));
  });
})();
