/* 홈페이지 상담(web.html) '내 조건으로 가늠해 보기'
   - 승인된 가격·기간표가 없으므로 예산·기간은 '확인 필요'와 그 이유만 보여 줍니다(임의 금액·납기 약속 금지).
   - 직접 수정 여부만 범위(A·B안)로 판단할 수 있습니다.
   - 입력값은 이 화면에서만 쓰고, '상담 시작하기'를 누르면 상담 요청서 칸에 옮깁니다(서버 전송 없음). */
(() => {
  const box = document.querySelector("[data-plan-check]");
  if (!box) return;
  const out = box.querySelector("[data-plan-result]");
  const $ = (name) => box.querySelector(`[name="${name}"]`);
  const num = (name) => { const v = String($(name).value || "").replace(/[^\d]/g, ""); return v === "" ? null : Number(v); };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  const read = () => ({ budget: num("pc-budget"), weeks: num("pc-weeks"), posts: num("pc-posts"), site: $("pc-site").value, edit: $("pc-edit").value });

  function verdicts(c) {
    const list = [];
    if (c.edit === "self") list.push(["ok", "가능", "가격·일정 직접 수정", "관리자 기능을 넣은 B안으로 만들면 됩니다. A안보다 비용이 올라가는 쪽이에요."]);
    else if (c.edit === "send") list.push(["ok", "가능", "가격·일정 수정", "자료만 보내 주시면 모비멘토가 고치는 A안으로 충분해요. 한 달에 포함되는 수정 한도는 계약 전에 정합니다."]);
    else if (c.edit === "unsure") list.push(["ask", "확인 필요", "가격·일정 수정", "바뀌는 일이 한 달에 몇 번인지 알려 주세요. 자주 바뀌면 직접 고치는 B안이, 가끔이면 A안이 맞아요."]);

    const up = [];
    if (c.edit === "self") up.push("관리 화면(B안)");
    if (c.posts) up.push(`기존 글 약 ${c.posts}건 이전`);
    if (c.site === "yes") up.push("기존 사이트 개편(지금 사이트 구조 확인)");
    if (c.budget !== null) {
      list.push(["ask", "확인 필요", `예산 ${c.budget.toLocaleString("ko-KR")}만 원`,
        "아직 공개 가격표가 없어 이 화면에서 예산 안에 드는지 판단하지 않아요. 예산을 함께 보내 주시면 그 안에서 할 수 있는 범위와, 넘칠 때 빼거나 나눌 부분을 견적과 함께 답드려요."
        + (up.length ? ` 지금 조건에서 비용을 올리는 쪽: ${up.join(", ")}.` : "")]);
    }
    if (c.weeks !== null) {
      const why = ["기간은 자료가 모이는 날과 시안 승인 속도에 따라 달라져요."];
      if (c.posts) why.push("글 이전은 원본 형식(표·첨부 파일 등)을 먼저 봐야 기간을 정할 수 있어요.");
      why.push(`${c.weeks}주 안에 꼭 열어야 한다면 먼저 열 페이지를 정해 나눠 공개하는 방법이 있어요.`);
      list.push(["ask", "확인 필요", `${c.weeks}주 안에 공개`, why.join(" ")]);
    }
    return list;
  }

  function paint() {
    const list = verdicts(read());
    out.innerHTML = list.length
      ? `<ul>${list.map(([k, tag, what, why]) => `<li class="is-${k}"><span class="pl-tag">${tag}</span><b>${esc(what)}</b><p>${esc(why)}</p></li>`).join("")}</ul>`
      : '<p class="pl-empty">값을 넣으면 여기에 \'가능 · 초과 · 확인 필요\'와 그 이유가 나와요.</p>';
  }
  box.addEventListener("input", paint);
  box.addEventListener("change", paint);
  paint();

  /* 상담 요청서로 옮기기 */
  const MARK = "[범위·비용 비교에서 넣은 조건]";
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
    if (c.site) {
      setField(form.elements.category, c.site === "yes" ? "기존 사이트 개선" : "신규 홈페이지 제작");
      setField(form.elements.type, c.site === "yes" ? "기존 사이트 개편" : "신규 홈페이지 제작");
    }
    if (c.budget !== null) setField(form.elements.budget, `${c.budget.toLocaleString("ko-KR")}만 원 안쪽`);
    const feat = (v) => form.querySelector(`input[name="feat"][value="${v}"]`);
    if (c.edit === "self") setField(feat("관리자 화면"), true);
    if (c.posts) setField(feat("기존 자료 이전"), true);
    const lines = [];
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

/* 휴대폰: 비교표의 뒤쪽 다섯 줄은 버튼을 눌러 펼침 (넓은 화면에서는 버튼이 없고 모두 보임) */
(() => {
  const table = document.querySelector("#plans .pl-table");
  if (!table || !table.querySelector(".pl-late")) return;
  const b = Object.assign(document.createElement("button"), { type: "button", className: "pl-moreb", textContent: "자료·준비물·시안 수정·검수·받는 것도 비교하기" });
  table.id ||= "pl-table";
  table.classList.add("is-short");
  b.setAttribute("aria-controls", table.id); b.setAttribute("aria-expanded", "false");
  b.addEventListener("click", () => { const short = table.classList.toggle("is-short"); b.setAttribute("aria-expanded", String(!short)); b.textContent = short ? "자료·준비물·시안 수정·검수·받는 것도 비교하기" : "핵심만 보기"; });
  table.after(b);
})();
