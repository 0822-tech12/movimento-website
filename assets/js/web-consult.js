/* 홈페이지 상담 양식(web.html #request): 적은 내용으로 메일을 만들어 메일 앱을 엽니다. 서버로 보내지 않습니다. */
(() => {
  const MAIL = "movi261216@gmail.com", root = document.getElementById("request"), f = document.getElementById("cform");
  if (!root || !f) return;
  const $ = (s) => f.querySelector(s), v = (n) => (f[n].value || "").trim();
  const out = $("output"), more = $(".cmore"), draft = $(".cdraft"), area = $(".cdraft textarea"), mail = $("[data-mail]");
  const submitBtn = $('button[type="submit"]'), copyBtn = $("[data-copy]"), retry = $("[data-retry]"), reset = $("[data-reset]"), receipt = $("[data-receipt]");
  const boxes = [...f.querySelectorAll('[name="feat"]')], feats = () => boxes.filter((c) => c.checked).map((c) => c.value);

  /* 접수 방식. 기본은 메일(저장 장소 없음 → 접수 번호 없음).
     저장 장소가 승인·연결되면 <meta name="mv-intake" content="server">를 넣었을 때만 '상담 접수하기'로 바뀝니다. */
  const SERVER = MV.intakeOn(), post = MV.intake();
  if (SERVER) {
    post.trap(f);
    submitBtn.textContent = "상담 접수하기"; copyBtn.hidden = true;
    $("[data-privacy]").textContent = "‘상담 접수하기’를 누르면 답을 드리기 위해 적으신 내용이 저장되고, 저장된 뒤에만 접수 번호가 나옵니다. 개인정보처리방침에 따라 보관하고 지웁니다. 비밀번호나 학생 정보는 적지 마세요.";
  }

  /* 다른 화면에 다녀와도 적던 내용이 남도록, 이 탭을 닫을 때까지만 이 기기에 둡니다. */
  const box = MV.keep("mv:webform"), FIELDS = ["kind", "product", "note", "contact", "org", "site", "date", "budget"];
  const filled = () => FIELDS.some((n) => v(n)) || feats().length > 0;
  const save = () => {
    reset.hidden = !filled();
    box.save({ ...Object.fromEntries(FIELDS.map((n) => [n, f[n].value])), feat: feats(), more: more.open });
  };
  const was = box.load();
  if (was) {
    FIELDS.forEach((n) => { if (typeof was[n] === "string") f[n].value = was[n]; });
    boxes.forEach((c) => { c.checked = (was.feat || []).includes(c.value); });
    if (was.more) more.open = true;
    if (filled()) { reset.hidden = false; out.value = "이 탭에서 적던 내용을 다시 불러왔습니다."; }
  }

  /* 내용이 바뀌면 만들어 둔 글과 다시 보내기는 버립니다. */
  let last = null, sent = "";
  const changed = () => { draft.hidden = true; retry.hidden = true; last = null; save(); };
  const add = (line) => { const now = v("note"); if (!now.includes(line)) f.note.value = [now, line].filter(Boolean).join("\n\n"); }; // 적던 글이 있으면 그 아래에

  /* 채팅창의 '양식에 이어 쓰기' */
  const applyCarry = () => {
    const d = MV.keep("mchat:carry").take();
    if (!d || !d.q) return;
    add(String(d.q).slice(0, 600)); changed();
    out.value = "채팅에서 남기신 질문을 옮겼습니다. 고치거나 지우셔도 됩니다.";
    root.scrollIntoView({ block: "start" }); f.note.focus({ preventScroll: true });
  };
  /* 첫 화면과 견본에서 적은 상호, 보신 견본 이름 */
  const applyFrom = () => {
    const d = MV.keep("mv:from").take();
    if (!d || !(d.org || d.sample)) return;
    if (d.org) { f.org.value ||= String(d.org).slice(0, 100); f.kind.value ||= String(d.kind || "").slice(0, 40); more.open = true; }
    if (d.sample) add("참고한 견본: " + String(d.sample).replace(/\s+/g, " ").slice(0, 80));
    changed();
    out.value = (d.org && d.sample ? "적으신 상호와 보신 견본 이름을" : d.org ? "첫 화면에서 적으신 상호를" : "보신 견본 이름을") + " 옮겨 적었습니다. 고치거나 지우셔도 됩니다.";
  };
  addEventListener("mchat:carry", applyCarry); applyCarry();
  addEventListener("mv:from", applyFrom); applyFrom();

  /* '이 상품으로 상담하기': 고른 상품을 양식에 옮겨 둡니다. 양식까지 가는 것은 링크가 합니다. */
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-pick]");
    if (!b) return;
    f.product.value = b.dataset.pick; changed();
    out.value = "‘" + b.dataset.pick + "’를 골라 두었습니다. 바꾸셔도 됩니다.";
    if (matchMedia("(pointer: fine)").matches) setTimeout(() => (v("kind") ? f.note : f.kind).focus({ preventScroll: true }), 500);
  });

  f.addEventListener("input", () => { changed(); receipt.hidden = true; out.value = sent ? "이미 접수된 요청(" + sent + ")이 있습니다. 바꾼 내용을 보내시면 새 요청으로 접수됩니다." : ""; });
  more.addEventListener("toggle", save);
  reset.addEventListener("click", () => {
    if (!confirm("적은 내용을 모두 지울까요?")) return;
    f.reset(); changed(); box.clear();
    out.value = "적은 내용을 지웠습니다."; f.kind.focus();
  });

  /* 적은 것만 모아 한 통의 글로 */
  const letter = () => {
    const contact = v("contact");
    if (!MV.reachable(contact)) { out.value = "답을 받으실 전화번호나 이메일을 확인해 주세요."; f.contact.focus(); return null; }
    const rows = [["답을 받으실 곳", contact], ["하시는 일", v("kind")], ["가까운 상품", v("product")], ["필요한 것", v("note")], ["상호나 기관 이름", v("org")],
      ["지금 쓰는 홈페이지", v("site")], ["열고 싶은 날", v("date")], ["예산", v("budget")], ["필요한 기능", feats().join(", ")]];
    const subject = "[홈페이지 상담] " + (v("org") || v("kind") || v("product") || "새 홈페이지"), body = rows.filter(([, x]) => x).map(([k, x]) => k + ": " + x).join("\n");
    const category = v("site") ? "기존 사이트 개선" : "신규 홈페이지 제작";
    return { subject, body, payload: { kind: "web", category, name: v("org"), contact, subject, text: body } };
  };
  const show = ({ subject, body }) => {
    area.value = subject + "\n\n" + body;
    const { href, cut } = MV.fit(MV.mailto(MAIL), subject, body, { tail: "\n…(길어서 일부만 담았습니다. 전체는 ‘내용 복사’로 붙여 넣어 주세요.)" });
    mail.href = href; draft.hidden = false;
    return { href, cut };
  };

  /* 서버 접수(저장 장소가 연결된 경우에만). 접수 번호를 받았을 때만 번호를 보여 줍니다.
     실패하면 적은 내용은 그대로 두고, 같은 번호표로 다시 보내기(두 번 접수되지 않음)와 메일 글을 함께 보여 줍니다. */
  async function send() {
    if (post.busy || !last) return;
    submitBtn.disabled = retry.disabled = true; out.value = "접수하는 중입니다…";
    const now = last, { state, id } = await post.send(now.payload);
    submitBtn.disabled = retry.disabled = false;
    if (state === "ok") {
      sent = id; retry.hidden = true; draft.hidden = true;
      receipt.hidden = false; receipt.querySelector("b").textContent = id;
      out.value = "접수되었습니다. 접수 번호는 " + id + "입니다.";
      box.clear(); receipt.focus({ preventScroll: false });
      return;
    }
    retry.hidden = false; show(now);
    out.value = state === "full"
      ? "지금은 접수가 몰려 바로 받지 못했습니다. 적은 내용은 그대로 있습니다. 메일로 보내 주시거나 잠시 뒤 다시 보내 주세요."
      : state === "no"
      ? "접수되지 않았습니다. 적은 내용은 그대로 있습니다. ‘다시 보내기’를 누르거나 메일로 보내 주세요."
      : "접수됐는지 확인하지 못했습니다. ‘다시 보내기’를 눌러도 두 번 접수되지 않습니다. 메일로 보내셔도 됩니다.";
  }
  retry.addEventListener("click", send);

  f.addEventListener("submit", (e) => {
    e.preventDefault();
    if (post.busy) return;
    const l = letter();
    if (!l) return;
    if (SERVER) { last = l; send(); return; }
    const { href, cut } = show(l);
    out.value = cut ? "내용이 길어 메일에는 일부만 담았습니다. 전체는 ‘내용 복사’로 붙여 넣어 주세요." : "메일 앱을 엽니다. 메일 앱에서 ‘보내기’를 눌러야 접수됩니다.";
    location.href = href;
  });
  copyBtn.addEventListener("click", async () => {
    const l = letter();
    if (!l) return;
    show(l);
    if (await MV.copy(area.value)) out.value = "내용을 복사했습니다. 아직 접수된 것은 아닙니다. " + MAIL + "으로 붙여 넣어 보내 주세요.";
    else { area.focus(); area.select(); out.value = "아래에 선택된 글을 직접 복사해 주세요."; }
  });
})();
