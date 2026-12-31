/* 첫 화면의 예시 홈페이지: 탭으로 업종을 바꾸고, 상호를 적으면 그 이름의 홈페이지로 보여 줍니다. */
(() => {
  const fig = document.querySelector("[data-hero]");
  if (!fig) return;
  const view = fig.querySelector(".mk-view"), group = fig.querySelector(".mk-kinds"), tabs = [...group.children];
  const input = fig.querySelector(".mk-name input"), first = tabs[0].dataset.kind;

  /* 휴대폰: 같은 화면을 좁은 칸에 그대로 한 번 더 넣은 것. 칸 너비에 맞춰 모양이 바뀝니다. */
  const phone = Object.assign(document.createElement("div"), { className: "ph" });
  phone.setAttribute("aria-hidden", "true");
  phone.innerHTML = '<div class="ph-view"></div>';
  phone.firstChild.append(...[...view.children].map((s) => s.cloneNode(true)));
  view.parentElement.after(phone);

  /* 처음 보이는 업종이 아닌 사진은 화면이 다 열린 뒤에 받습니다. */
  const load = () => fig.querySelectorAll("img[data-src]").forEach((i) => { i.src = i.dataset.src; i.removeAttribute("data-src"); });
  if (document.readyState === "complete") load(); else addEventListener("load", load);

  const sites = [...fig.querySelectorAll(".ms")];
  let now = first;
  const show = (kind) => {
    if (kind === now) return;
    load();
    sites.forEach((s) => {
      s.classList.toggle("is-under", s.dataset.site === now);
      s.classList.toggle("is-on", s.dataset.site === kind);
    });
    tabs.forEach((t) => t.setAttribute("aria-pressed", String(t.dataset.kind === kind)));
    now = kind;
  };

  /* 혼자 한 바퀴만 돕니다. 넘어가는 때는 탭 아래 선이 다 찼을 때(CSS 움직임이 끝날 때)라서,
     마우스를 올리거나 화면 밖으로 나가면 선과 함께 멈춥니다. 한 번 누르거나 적으면 더 돌지 않습니다. */
  const rest = () => group.classList.remove("is-auto");
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    group.classList.add("is-auto");
    group.addEventListener("animationend", (e) => {
      if (e.animationName !== "mk-run") return;
      const next = tabs[(tabs.findIndex((t) => t.dataset.kind === now) + 1) % tabs.length].dataset.kind;
      if (next === first) rest();
      show(next);
    });
    new IntersectionObserver(([e]) => fig.classList.toggle("is-away", !e.isIntersecting)).observe(fig);
  }
  group.addEventListener("click", (e) => {
    const t = e.target.closest("[data-kind]");
    if (t) { rest(); show(t.dataset.kind); }
  });

  /* 적은 상호는 예시 화면과 맨 아래 장면의 이름이 됩니다. */
  const shop = () => input.value.replace(/\s+/g, " ").trim();
  const names = [...fig.querySelectorAll("[data-name]")], last = document.querySelector(".scr-hero strong"), lastWas = last && last.innerHTML;
  input.addEventListener("input", () => {
    rest();
    const v = shop();
    names.forEach((n) => { n.textContent = v || n.dataset.name; });
    if (!last) return;
    last.style.fontSize = v.length > 5 ? "calc(var(--w) * " + (0.78 / v.length).toFixed(3) + ")" : ""; // 긴 상호도 한 줄에
    if (v) last.replaceChildren(v, document.createElement("br"), "홈페이지"); else last.innerHTML = lastWas;
  });
  input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.isComposing) input.blur(); });

  /* 상호를 적고 상품 화면으로 넘어가면 그 상호와 업종이 그곳 상담 요청서에 미리 들어갑니다(이 탭 안에서만). */
  document.addEventListener("click", (e) => {
    if (!shop() || !e.target.closest('a[href^="web"]')) return;
    MV.keep("mv:from").save({ org: shop(), kind: tabs.find((t) => t.dataset.kind === now).textContent });
  });
})();
