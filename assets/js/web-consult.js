/* 홈페이지 제작 상담: 자주 묻는 질문 찾기 + 상담 메일 초안 만들기.
   기존 사이트(web-production / web-faq)의 기능을 새 사이트로 옮긴 것이며, 서버로 전송하지 않습니다. */
(() => {
  const MAIL = "movi261216@gmail.com";
  const faq = [
    { q: "어떤 홈페이지를 만들 수 있나요?", terms: ["어떤 홈페이지", "어떤 사이트", "제작 종류", "기관 홈페이지", "신규 제작", "사이트 개편"],
      a: "기관·기업 홈페이지 신규 제작, 기존 홈페이지 개편, 운영·유지관리를 상담할 수 있습니다. 소개, 공지, 자료실, 문의 등 필요한 메뉴는 상담에서 정합니다." },
    { q: "제작 견적은 어떻게 받나요?", terms: ["견적은 어떻게", "견적 문의", "견적 요청", "제작 비용", "가격", "얼마"],
      a: "어떤 홈페이지가 필요한지, 방문자가 어떤 일을 할 수 있어야 하는지 알려 주세요. 확인한 범위를 바탕으로 개별 견적을 안내합니다.", href: "#request", label: "상담 요청서 작성" },
    { q: "상담할 때 무엇을 준비하면 되나요?", terms: ["자료 준비", "무엇을 준비", "사진을 준비", "상담 준비", "원고 준비", "준비물"],
      a: "처음 문의할 때는 요청 유형, 원하는 변화, 회신 연락처 한 가지면 됩니다. 기존 사이트나 소개 자료가 있다면 담당자가 범위를 확인할 때 알려 주세요.", href: "#request", label: "상담 요청서 작성" },
    { q: "홈페이지 내용을 직접 바꿀 수 있나요?", terms: ["직접 수정", "내용을 직접", "직접 바꿀", "유지보수", "유지관리", "공지 수정"],
      a: "내용을 직접 편집할지, 자료를 보내 수정 요청할지 상담에서 정할 수 있습니다. 도메인과 백업 같은 기술 관리는 따로 범위를 정합니다." },
    { q: "문집이나 인쇄물 견적도 볼 수 있나요?", terms: ["문집", "인쇄물", "인쇄 견적", "종이 종류", "제본", "플래카드"],
      a: "제작 견적에서 품목과 사양을 고르면 사양이 메일 본문에 담깁니다. 메일 앱에서 보내기를 누르면 사양 확인 후 개별 견적을 회신합니다. PDF는 필요 없습니다.", href: "order#order/start", label: "인쇄물 사양 고르기" },
  ];
  const norm = (s) => s.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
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
  const noteBox = f.querySelector("[data-note]");
  const sync = () => { noteBox.hidden = f.goal.value !== "write"; };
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
      const more = f.querySelector("details.cmore"); if (more) more.open = true;
      if (rc.note) f.notes.value = f.notes.value.replace(rc.note, "").replace(/\n{2,}/g, "\n").trim();
      rc.note = v.note || "";
      if (rc.note) f.notes.value = [f.notes.value.trim(), rc.note].filter(Boolean).join("\n");
      rc.applied = use.id + ":" + tier.key; rc.label = use.label + " · " + tier.name; rc.edited = false;
      draft.hidden = true;
      paint();
      slot.querySelector("[data-rc-done]").textContent = "‘" + tier.name + "’ 조합을 아래 ‘상세 요청서’에 채웠어요. 연락처만 적어 보내셔도 됩니다.";
      out.value = "";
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
    f.goal.value = "write"; sync(); f.note.value = q.slice(0, 600);
  }
  /* 채팅창의 '요청서에 이어 쓰기': 주소가 아니라 탭 임시 저장으로 받고, 받으면 바로 지웁니다. */
  const applyCarry = () => {
    let d = null;
    try { d = JSON.parse(sessionStorage.getItem("mchat:carry") || "null"); sessionStorage.removeItem("mchat:carry"); } catch (_) {}
    if (!d || !d.q) return;
    f.goal.value = "write"; sync(); f.note.value = String(d.q).slice(0, 600);
    out.value = "채팅에서 남기신 질문을 옮겼어요. 고치거나 지워도 됩니다.";
    root.scrollIntoView({ block: "start" });
    (f.category.value ? f.contact : f.category).focus({ preventScroll: true });
  };
  mail.addEventListener("click", () => { out.value = "메일 앱을 열었습니다. 메일 앱에서 '보내기'를 눌러야 접수됩니다."; });
  addEventListener("mchat:carry", applyCarry); applyCarry();
  f.goal.addEventListener("change", sync);
  f.addEventListener("input", () => { draft.hidden = true; out.value = ""; });

  f.addEventListener("submit", (e) => {
    e.preventDefault();
    const contact = f.contact.value.trim(), note = f.note.value.trim();
    const okMail = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>.]+$/.test(contact);
    const digits = contact.replace(/\D/g, "").length;
    const okTel = /^[+0-9][0-9 ()-]{6,24}$/.test(contact) && digits >= 8 && digits <= 15;
    if (!f.category.value) { out.value = "무엇을 도와드릴지 선택해 주세요."; f.category.focus(); return; }
    if (!okMail && !okTel) { out.value = "이메일이나 전화번호 한 가지를 확인해 주세요."; f.contact.focus(); return; }
    if (f.goal.value === "write" && !note) { out.value = "내용을 입력해 주세요."; f.note.focus(); return; }
    const feats = [...f.querySelectorAll('[name="feat"]:checked')].map((c) => c.value);
    const v = (x) => (x || "").trim();
    const lines = [
      "회신 연락처: " + contact,
      f.goal.value && "원하는 변화: " + (f.goal.value === "write" ? "직접 적기" : f.goal.value),
      note && "내용: " + note,
      v(f.type.value) && "제작 유형: " + f.type.value,
      v(f.org.value) && "기관·회사명: " + v(f.org.value),
      v(f.site.value) && "기존 홈페이지 주소: " + v(f.site.value),
      f.date.value && "희망 공개일: " + f.date.value,
      v(f.budget.value) && "예산: " + v(f.budget.value),
      feats.length && "필요한 메뉴와 기능: " + feats.join(", "),
      rc.label && "선택한 추천 조합: " + rc.label + (rc.edited ? " (이후 일부 수정)" : ""),
      v(f.notes.value) && "추가 요청: " + v(f.notes.value),
    ].filter(Boolean);
    const subject = "[홈페이지 제작 상담] " + f.category.value, body = lines.join("\n");
    area.value = subject + "\n\n" + body;
    const tail = "\n…(길어서 일부만 담았습니다. 전체 내용은 '제목과 내용 복사'로 붙여넣어 주세요.)";
    let mbody = body, cut = false;
    const mk = () => "mailto:" + MAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(mbody + (cut ? tail : ""));
    while (mk().length > 1800 && mbody.length > 40) { mbody = mbody.slice(0, Math.floor(mbody.length * 0.85)); cut = true; }
    mail.href = mk();
    draft.hidden = false; out.value = cut ? "내용이 길어 메일에는 일부만 담았어요. 전체는 '제목과 내용 복사'를 이용해 주세요." : "메일 초안만 만들었습니다. 메일 앱에서 '보내기'를 눌러야 접수됩니다.";
    mail.focus({ preventScroll: true });
  });
  draft.querySelector("[data-copy]").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(area.value); out.value = "제목과 내용을 복사했습니다. 아직 접수된 것은 아닙니다. 메일에 붙여넣어 보내 주세요."; }
    catch { area.focus(); area.select(); out.value = "선택된 내용을 직접 복사해 주세요."; }
  });
  draft.querySelector("[data-save]").addEventListener("click", () => {
    const u = URL.createObjectURL(new Blob(["﻿" + area.value], { type: "text/plain;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: u, download: "모비멘토_홈페이지_상담요청.txt" });
    a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); out.value = "파일로 저장했습니다.";
  });
})();
