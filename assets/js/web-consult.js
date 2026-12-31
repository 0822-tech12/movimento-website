/* 홈페이지 제작 상담: 자주 묻는 질문 찾기 + 상담 메일 초안 만들기.
   기존 사이트(web-production / web-faq)의 기능을 새 사이트로 옮긴 것이며, 서버로 전송하지 않습니다. */
(() => {
  const MAIL = "movi261216@gmail.com";
  const faq = [
    { q: "어떤 상품을 골라야 하나요?", terms: ["어떤 상품", "어떤 홈페이지", "어떤 사이트", "무엇을 골라", "뭘 골라", "상품 차이", "알리기", "다시 쓰는"],
      a: "알릴 것이 한 가지이고 연락만 오면 되면 알리기, 소개하고 요청을 받아 처리해야 하면 기본, 예약·로그인·결제 가운데 하나라도 필요하면 다시 쓰는 홈페이지가 맞아요. 정하지 않고 상담을 시작하셔도 됩니다.", href: "#compare", label: "세 가지 견주어 보기" },
    { q: "견적은 어떻게 받나요?", terms: ["견적은 어떻게", "견적 문의", "견적 요청", "제작 비용", "가격", "얼마"],
      a: "고른 상품에 더하는 기능과 쪽수를 더해 정해져요. 손님이 무엇을 할 수 있어야 하는지 알려 주시면, 면담에서 범위를 확인한 뒤 견적서로 알려 드립니다.", href: "#cost", label: "비용이 나뉘는 방식 보기" },
    { q: "상담할 때 무엇을 준비하면 되나요?", terms: ["자료 준비", "무엇을 준비", "사진을 준비", "상담 준비", "원고 준비", "준비물"],
      a: "처음 문의할 때는 요청 유형, 원하는 변화, 회신 연락처 한 가지면 됩니다. 기존 사이트나 소개 자료가 있다면 담당자가 범위를 확인할 때 알려 주세요.", href: "#request", label: "상담 요청서 작성" },
    { q: "홈페이지 내용을 직접 바꿀 수 있나요?", terms: ["직접 수정", "내용을 직접", "직접 바꿀", "유지보수", "유지관리", "공지 수정"],
      a: "내용을 직접 편집할지, 자료를 보내 수정 요청할지 상담에서 정할 수 있습니다. 도메인과 백업 같은 기술 관리는 따로 범위를 정합니다." },
    { q: "예약이나 결제도 넣을 수 있나요?", terms: ["예약", "결제", "로그인", "회원가입", "카드"],
      a: "넣을 수 있어요. 예약, 로그인, 카드 결제는 다시 쓰는 홈페이지에 들어 있고, 기본에는 따로 골라 더합니다. 결제 업체 가입비와 수수료는 고객 이름으로 직접 내십니다.", href: "#plans", label: "상품 보기" },
  ];
  const norm = MV.norm;
  const find = (text) => {
    const n = norm(text);
    if (/계좌|환불|보상|비밀번호|여권번호|카드번호|학생명단|주민등록|오늘까지|보장/.test(n)) return null;
    const hit = faq.filter((e) => [e.q, ...e.terms].some((t) => n.includes(norm(t))));
    return hit.length === 1 ? hit[0] : null;
  };

  const root = document.getElementById("request");
  if (!root) return;
  const chips = root.querySelector("[data-chips]"), input = root.querySelector("#aq");
  const ans = root.querySelector(".ask-a"), src = root.querySelector(".ask-src");
  const show = (e) => {
    ans.textContent = e ? e.a : "현재 안내에서 확인하기 어려운 질문이에요. 아래 상담 요청서에 질문을 옮겨 두었어요. 고치거나 지워도 됩니다.";
    if (!e) carryAsk(input.value.trim());
    src.hidden = !(e && e.href);
    if (e && e.href) { src.href = e.href; src.textContent = e.label + " →"; }
  };
  faq.forEach((e) => {
    const b = Object.assign(document.createElement("button"), { type: "button", className: "ask-chip", textContent: e.q });
    b.addEventListener("click", () => { input.value = e.q; show(e); });
    chips.append(b);
  });
  const go = () => { const v = input.value.trim(); if (v) show(find(v)); };
  root.querySelector("#ask-go").addEventListener("click", go);
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); go(); } });

  /* 상담 폼 */
  const f = root.querySelector("#cform"), out = f.querySelector("output");
  const draft = f.querySelector(".cdraft"), area = draft.querySelector("textarea"), mail = draft.querySelector("[data-mail]");
  const noteBox = f.querySelector("[data-note]"), more = f.querySelector("details.cmore");
  const submitBtn = f.querySelector('button[type="submit"]'), retry = f.querySelector("[data-retry]"), receipt = f.querySelector("[data-receipt]");
  const sync = () => { noteBox.hidden = f.goal.value !== "write"; };

  /* 접수 방식. 기본은 '메일 초안'(저장 장소 없음 → 접수 버튼·접수 번호 없음).
     저장 장소가 승인·연결되면 <meta name="mv-intake" content="server">를 넣었을 때만 '상담 접수하기'로 바뀝니다. */
  const SERVER = MV.intakeOn(), post = MV.intake();
  if (SERVER) {
    post.trap(f);
    submitBtn.textContent = "상담 접수하기";
    const p = f.querySelector("[data-privacy]");
    if (p) p.textContent = "‘상담 접수하기’를 누르면 회신을 위해 입력한 내용이 저장되고, 저장된 뒤에만 접수 번호가 나옵니다. 개인정보처리방침에 따라 보관·파기합니다. 비밀번호나 학생 정보는 적지 마세요.";
  }

  /* 다른 화면에 다녀와도 적던 내용이 남도록, 이 탭을 닫을 때까지만 이 기기에 임시 보관합니다(서버 전송 없음). */
  const box = MV.keep("mv:webform"), FIELDS = ["product", "category", "goal", "note", "contact", "type", "kind", "org", "site", "date", "budget", "notes"];
  const save = () => {
    const d = { feat: [...f.querySelectorAll('[name="feat"]:checked')].map((c) => c.value), more: more.open };
    FIELDS.forEach((n) => { d[n] = f[n].value; });
    box.save(d);
  };
  const restore = () => {
    const d = box.load();
    if (!d) return false;
    FIELDS.forEach((n) => { if (typeof d[n] === "string") f[n].value = d[n]; });
    f.querySelectorAll('[name="feat"]').forEach((c) => { c.checked = (d.feat || []).includes(c.value); });
    if (d.more) more.open = true;
    sync();
    return FIELDS.some((n) => d[n]) || (d.feat || []).length > 0;
  };

  /* 용도별 추천 조합(절약·추천·업그레이드): 데이터는 assets/js/recommend.js */
  const R = window.MovimentoRecommend, slot = f.querySelector("[data-rc-web]");
  const rc = { use: "", applied: "", label: "", edited: false, note: "" };
  const paint = () => { if (!slot || !R) return; const wasOpen = slot.querySelector(".rc-compare")?.open; slot.innerHTML = R.panel("web", "", rc); if (wasOpen) slot.querySelector(".rc-compare").open = true; };
  if (slot && R) {
    paint();
    slot.addEventListener("click", (e) => {
      const u = e.target.closest("[data-rc-use]"), a = e.target.closest("[data-rc-apply]");
      if (u) { rc.use = u.dataset.rcUse; rc.applied = ""; paint(); slot.querySelector('[data-rc-use="' + CSS.escape(rc.use) + '"]')?.focus({ preventScroll: true }); return; }
      if (!a) return;
      const model = R.modelFor("web"), use = model.uses.find((x) => x.id === rc.use) || model.uses[0];
      const tier = R.tiers(use).find((t) => t.key === a.dataset.rcApply);
      if (!tier) return;
      const v = tier.values;
      if (v.type) f.type.value = v.type;
      f.querySelectorAll('[name="feat"]').forEach((c) => { c.checked = v.features.includes(c.value); });
      more.open = true;
      if (rc.note) f.notes.value = f.notes.value.replace(rc.note, "").replace(/\n{2,}/g, "\n").trim();
      rc.note = v.note || "";
      if (rc.note) f.notes.value = [f.notes.value.trim(), rc.note].filter(Boolean).join("\n");
      rc.applied = use.id + ":" + tier.key; rc.label = use.label + " · " + tier.name; rc.edited = false;
      invalidate();
      paint();
      slot.querySelector("[data-rc-done]").textContent = "‘" + tier.name + "’ 조합을 아래 ‘상세 요청서’에 채웠어요. 연락처만 적어 보내셔도 됩니다.";
      save();
    });
    f.addEventListener("change", (e) => {
      if (!rc.label || !["feat", "type"].includes(e.target.name)) return;
      rc.edited = true;
      if (rc.applied) { rc.applied = ""; paint(); }
    });
  }
  /* 답을 찾지 못한 질문은 요청서의 '직접 적기' 칸에 옮겨 둡니다(이미 적은 내용이 있으면 덮어쓰지 않습니다). */
  function carryAsk(q) {
    if (!q || f.note.value.trim()) return;
    f.goal.value = "write"; sync(); f.note.value = q.slice(0, 600); invalidate(); save();
  }
  /* 채팅창의 '요청서에 이어 쓰기': 주소가 아니라 탭 임시 저장으로 받고, 받으면 바로 지웁니다. */
  const applyCarry = () => {
    const d = MV.keep("mchat:carry").take();
    if (!d || !d.q) return;
    f.goal.value = "write"; sync();
    const asked = String(d.q).slice(0, 600), now = f.note.value.trim();
    if (!now.includes(asked)) f.note.value = now ? now + "\n\n" + asked : asked; // 적던 글이 있으면 그 아래에 이어 붙임
    invalidate(); save();
    out.value = "채팅에서 남기신 질문을 옮겼어요. 고치거나 지워도 됩니다.";
    root.scrollIntoView({ block: "start" });
    (f.category.value ? f.contact : f.category).focus({ preventScroll: true });
  };
  /* 견본 확대 창의 '이런 홈페이지 상담하기': 본 견본 이름을 '추가 요청'에 옮깁니다(고치거나 지울 수 있음). */
  const applyFrom = () => {
    const d = MV.keep("mv:from").take();
    if (d && d.org) { // 첫 화면에서 적은 상호와 고른 업종
      f.org.value ||= String(d.org).slice(0, 100); f.kind.value ||= String(d.kind || "").slice(0, 40);
      more.open = true; invalidate(); save();
      out.value = "첫 화면에서 적으신 상호를 ‘상세 요청서’에 옮겼어요. 고치거나 지워도 됩니다.";
      return;
    }
    if (!d || !d.sample) return;
    const line = "참고한 견본: " + String(d.sample).replace(/\s+/g, " ").slice(0, 80);
    if (!f.notes.value.includes(line)) f.notes.value = [f.notes.value.trim(), line].filter(Boolean).join("\n");
    more.open = true; invalidate(); save();
    out.value = "보신 견본 이름을 ‘추가 요청’에 옮겼어요. 고치거나 지워도 됩니다.";
  };

  /* 입력이 바뀌면 만들어 둔 초안·다시 보내기는 버립니다. */
  let last = null, sent = "";
  function invalidate() { draft.hidden = true; retry.hidden = true; last = null; }

  /* 상품 카드의 '이 상품으로 상담하기': 고른 상품을 요청서에 옮겨 둡니다(한 번 고른 것은 끝까지 따라가게). 요청서로 가는 것은 링크가 합니다. */
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-pick]");
    if (!b || ![...f.product.options].some((o) => o.value === b.dataset.pick)) return;
    f.product.value = b.dataset.pick; invalidate(); save();
    out.value = "‘" + b.dataset.pick + "’ 상품을 골라 두었어요. 요청서에서 바꾸실 수 있어요.";
    setTimeout(() => (f.category.value ? f.contact : f.category).focus({ preventScroll: true }), 500);
  });

  if (restore()) out.value = "이 탭에서 적던 내용을 다시 불러왔어요.";
  mail.addEventListener("click", () => { out.value = "메일 앱을 열었습니다. 메일 앱에서 '보내기'를 눌러야 접수됩니다."; });
  addEventListener("mchat:carry", applyCarry); applyCarry();
  addEventListener("mv:from", applyFrom); applyFrom();
  f.goal.addEventListener("change", sync);
  more.addEventListener("toggle", save);
  f.addEventListener("input", () => {
    invalidate(); receipt.hidden = true; out.value = sent ? "이미 접수된 요청(" + sent + ")이 있어요. 바꾼 내용을 보내면 새 요청으로 접수돼요." : "";
    save();
  });
  f.querySelector("[data-reset]").addEventListener("click", () => {
    if (!confirm("적은 내용을 모두 지울까요?")) return;
    f.reset(); sync(); invalidate(); box.clear();
    if (rc.label) { rc.applied = ""; rc.label = ""; rc.note = ""; paint(); }
    out.value = "적은 내용을 지웠어요.";
    f.category.focus();
  });

  const fill = (subject, body) => {
    area.value = subject + "\n\n" + body;
    const { href, cut } = MV.fit(MV.mailto(MAIL), subject, body, { tail: "\n…(길어서 일부만 담았습니다. 전체 내용은 '제목과 내용 복사'로 붙여넣어 주세요.)" });
    mail.href = href;
    draft.hidden = false;
    return cut;
  };

  /* 서버 접수(저장 장소가 연결된 경우에만). 저장에 성공했다는 응답(접수 번호)을 받았을 때만 번호를 보여 줍니다.
     실패하면 입력은 그대로 두고, 같은 번호표로 다시 보내기(중복 접수 없음)와 메일 초안을 함께 보여 줍니다.
     담당자 알림 실패는 접수 실패가 아니므로 고객에게는 접수 번호를 그대로 보여 줍니다(대장에 알림 실패로 남음). */
  async function send() {
    if (post.busy || !last) return;
    submitBtn.disabled = true; retry.disabled = true; out.value = "접수하는 중이에요…";
    const { subject, body, payload } = last, { state, id } = await post.send(payload);
    submitBtn.disabled = false; retry.disabled = false;
    if (state === "ok") {
      sent = id; retry.hidden = true; draft.hidden = true;
      receipt.hidden = false; receipt.querySelector("b").textContent = id;
      out.value = "접수됐어요. 접수 번호는 " + id + "입니다.";
      box.clear();
      receipt.focus({ preventScroll: false });
      return;
    }
    retry.hidden = false;
    fill(subject, body);
    out.value = state === "full"
      ? "지금은 접수가 몰려 바로 받지 못했어요. 적은 내용은 그대로 있어요. 아래 메일 초안으로 보내 주시거나 잠시 뒤 다시 보내 주세요."
      : state === "no"
      ? "접수되지 않았어요. 적은 내용은 그대로 있어요. ‘다시 보내기’를 누르거나 아래 메일 초안으로 보내 주세요."
      : "접수됐는지 확인하지 못했어요. 적은 내용은 그대로 있어요. ‘다시 보내기’를 눌러도 두 번 접수되지 않아요. 아래 메일 초안으로 보내셔도 됩니다.";
  }
  retry.addEventListener("click", send);

  f.addEventListener("submit", (e) => {
    e.preventDefault();
    if (post.busy) return;
    const contact = f.contact.value.trim(), note = f.note.value.trim();
    if (!f.category.value) { out.value = "무엇을 도와드릴지 선택해 주세요."; f.category.focus(); return; }
    if (!MV.reachable(contact)) { out.value = "이메일이나 전화번호 한 가지를 확인해 주세요."; f.contact.focus(); return; }
    if (f.goal.value === "write" && !note) { out.value = "내용을 입력해 주세요."; f.note.focus(); return; }
    const feats = [...f.querySelectorAll('[name="feat"]:checked')].map((c) => c.value);
    const v = (x) => (x || "").trim();
    const lines = [
      "회신 연락처: " + contact,
      f.product.value && "가까운 상품: " + f.product.value,
      f.goal.value && "원하는 변화: " + (f.goal.value === "write" ? "직접 적기" : f.goal.value),
      note && "내용: " + note,
      v(f.type.value) && "제작 유형: " + f.type.value,
      v(f.kind.value) && "하시는 일: " + v(f.kind.value),
      v(f.org.value) && "기관·회사명: " + v(f.org.value),
      v(f.site.value) && "기존 홈페이지 주소: " + v(f.site.value),
      f.date.value && "희망 공개일: " + f.date.value,
      v(f.budget.value) && "예산: " + v(f.budget.value),
      feats.length && "필요한 메뉴와 기능: " + feats.join(", "),
      rc.label && "선택한 추천 조합: " + rc.label + (rc.edited ? " (이후 일부 수정)" : ""),
      v(f.notes.value) && "추가 요청: " + v(f.notes.value),
    ].filter(Boolean);
    const subject = "[홈페이지 제작 상담] " + f.category.value, body = lines.join("\n");
    if (SERVER) {
      last = { subject, body, payload: { kind: "web", category: f.category.value, name: v(f.org.value), contact, subject, text: body } };
      send();
      return;
    }
    const cut = fill(subject, body);
    out.value = cut ? "내용이 길어 메일에는 일부만 담았어요. 전체는 '제목과 내용 복사'를 이용해 주세요." : "메일 초안만 만들었습니다. 메일 앱에서 '보내기'를 눌러야 접수됩니다.";
    mail.focus({ preventScroll: true });
  });
  draft.querySelector("[data-copy]").addEventListener("click", async () => {
    if (await MV.copy(area.value)) out.value = "제목과 내용을 복사했습니다. 아직 접수된 것은 아닙니다. 메일에 붙여넣어 보내 주세요.";
    else { area.focus(); area.select(); out.value = "선택된 내용을 직접 복사해 주세요."; }
  });
  draft.querySelector("[data-save]").addEventListener("click", () => {
    MV.file("모비멘토_홈페이지_상담요청.txt", area.value); out.value = "파일로 저장했습니다.";
  });
})();
