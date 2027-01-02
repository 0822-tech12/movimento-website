/* 눌러 보는 견본(sample-빵집·학원·미용실)이 함께 쓰는 동작. 어디로도 보내지 않고 이 화면에서만 움직입니다.
   <body data-kind="빵집" data-sample="빵집 견본(한 페이지 홈페이지)"> · [data-name] 상호 자리 · [data-fake="안내"] 견본이라 실제로는 하지 않는 단추 · [data-consult] 상담으로 */
(() => {
  const { kind, sample } = document.body.dataset, box = MV.keep("mv:from");

  /* 첫 화면에서 적은 상호가 있고 업종이 같으면 그 이름의 홈페이지로 보여 줍니다. */
  const from = box.load(), org = from && from.kind === kind ? String(from.org || "").slice(0, 12) : "";
  if (org) document.querySelectorAll("[data-name]").forEach((n) => { n.textContent = org; });

  /* 말풍선: 다른 스크립트에서도 SAMPLE.say("…")로 씁니다. */
  const tip = Object.assign(document.createElement("p"), { className: "st" });
  tip.setAttribute("role", "status");
  document.body.append(tip);
  let timer;
  const say = (text) => {
    clearTimeout(timer);
    tip.textContent = text; tip.classList.add("on");
    timer = setTimeout(() => tip.classList.remove("on"), 3600);
  };
  document.addEventListener("click", (e) => {
    const fake = e.target.closest("[data-fake]");
    if (fake) { e.preventDefault(); say(fake.dataset.fake); }
    /* 상담 양식에 본 견본 이름이(적어 둔 상호가 있으면 상호와 업종도) 미리 들어갑니다. */
    if (e.target.closest("[data-consult]")) box.save({ org, kind: org ? kind : "", sample });
  });
  window.SAMPLE = { say, org };
})();
