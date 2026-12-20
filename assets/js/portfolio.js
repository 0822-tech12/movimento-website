/* 견본 분류: 주소 뒤의 #web 같은 값으로 처음부터 분류를 고르고, 분류를 바꿀 때 주소에 남겨 뒤로 가기·새로고침에도 유지합니다. */
(() => {
  const bar = document.querySelector(".filters");
  const apply = (key) => {
    const b = [...bar.querySelectorAll("button")].find((x) => x.dataset.f === key) || bar.querySelector('[data-f="all"]');
    bar.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    document.querySelectorAll(".gal figure").forEach((f) => f.hidden = b.dataset.f !== "all" && f.dataset.c !== b.dataset.f);
    return b.dataset.f;
  };
  bar.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const key = apply(b.dataset.f);
    /* 분류를 바꾸면 보이는 견본이 차례로 나타남 */
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      [...document.querySelectorAll(".gal figure:not([hidden])")].forEach((f, i) => {
        f.classList.add("in");
        f.classList.remove("pop"); void f.offsetWidth;
        f.style.setProperty("--i", Math.min(i, 10));
        f.classList.add("pop");
        setTimeout(() => f.classList.remove("pop"), 1200);
      });
    }
    history.replaceState(null, "", location.pathname + location.search + (key === "all" ? "" : "#" + key));
  });
  const start = location.hash.slice(1);
  if (["book", "print", "event", "web"].includes(start)) {
    apply(start);
    document.getElementById("samples").scrollIntoView({ block: "start", behavior: "instant" });
  }
})();