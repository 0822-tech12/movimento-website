document.querySelector(".filters").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  document.querySelectorAll(".filters button").forEach((x) => x.setAttribute("aria-pressed", x === b));
  document.querySelectorAll(".gal figure").forEach((f) => f.hidden = b.dataset.f !== "all" && f.dataset.c !== b.dataset.f);
});
