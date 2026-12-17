(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  /* 관성 스크롤 (라이브러리를 못 불러오면 기본 스크롤로 동작) */
  if (window.Lenis) {
    const smooth = window.pageScroll = new Lenis({ duration: 1.35, easing: (t) => 1 - Math.pow(1 - t, 4) });
    const step = (now) => { smooth.raf(now); requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  const HEAD = 72;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const ease = (v) => v * v * (3 - 2 * v);
  const sections = [".say", ".dive", ".reel", ".gate", ".finale"].map((s) => document.querySelector(s));
  const finale = document.querySelector(".finale");
  const tome = document.querySelector(".tome"), pin = document.querySelector(".finale-pin");
  const glow = document.querySelector(".finale-glow"), btn = document.querySelector(".finale-btn");
  let t = 0, light = { x: innerWidth * 0.7, y: innerHeight * 0.4, tx: innerWidth * 0.7, ty: innerHeight * 0.4 };

  function frame() {
    const vh = innerHeight;
    sections.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) return;
      const enter = ease(clamp01((vh - r.top) / (vh - HEAD)));
      const leave = el === finale ? 0 : ease(clamp01((vh - r.bottom) / (vh * 0.75)));
      el.style.setProperty("--in", enter.toFixed(4));
      el.style.setProperty("--out", leave.toFixed(4));
    });
    const r = finale.getBoundingClientRect();
    if (r.top < vh && r.bottom > 0) {
      const goal = clamp01((vh * 0.45 - r.top) / ((r.height - vh) * 0.72 + vh * 0.45));
      t += (goal - t) * 0.09;
      finale.style.setProperty("--t", ease(t).toFixed(4));
      light.x += (light.tx - light.x) * 0.07;
      light.y += (light.ty - light.y) * 0.07;
      glow.style.setProperty("--lx", `${light.x}px`);
      glow.style.setProperty("--ly", `${light.y}px`);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  pin.addEventListener("pointermove", (e) => {
    const r = pin.getBoundingClientRect();
    light.tx = e.clientX - r.left;
    light.ty = e.clientY - r.top;
    tome.style.setProperty("--ty", `${((e.clientX - r.left) / r.width - 0.5) * 26}deg`);
    tome.style.setProperty("--tx", `${(0.5 - (e.clientY - r.top) / r.height) * 16}deg`);
  });
  btn.addEventListener("pointermove", (e) => {
    const r = btn.getBoundingClientRect();
    btn.style.setProperty("--bx", `${(e.clientX - r.left - r.width / 2) * 0.16}px`);
    btn.style.setProperty("--by", `${(e.clientY - r.top - r.height / 2) * 0.3}px`);
  });
  btn.addEventListener("pointerleave", () => { btn.style.removeProperty("--bx"); btn.style.removeProperty("--by"); });
})();
