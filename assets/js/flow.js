(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  /* 관성 스크롤 (라이브러리를 못 불러오면 기본 스크롤로 동작) */
  if (window.Lenis) {
    const pinned = [".say", ".dive", ".reel", ".gate", ".finale"].map((s) => document.querySelector(s)).filter(Boolean);
    /* 휠을 확 굴려도 우르르 지나가지 않게: 앞서 쌓인 거리가 길수록 새로 굴린 만큼을 덜 더함.
       화면에 고정된 연출 구간에서는 조금 더 차분하게. 반대로 굴리면 쌓인 거리를 버리고 바로 돌아섬. */
    const calmWheel = (d) => {
      if (!d.event.type.includes("wheel") || d.event.ctrlKey || !d.deltaY) return true;
      const lead = smooth.targetScroll - smooth.animatedScroll, way = Math.sign(d.deltaY);
      if (lead * way < 0) { d.deltaY -= lead; return true; }
      const inScene = pinned.some((el) => { const r = el.getBoundingClientRect(); return r.top <= 73 && r.bottom >= innerHeight - 1; });
      const most = innerHeight * (inScene ? 0.75 : 1.2), left = Math.max(0, 1 - Math.abs(lead) / most);
      /* 0이 되면 브라우저 기본 스크롤이 끼어들므로 아주 작은 값은 남김 */
      d.deltaY = way * Math.max(0.01, Math.min(Math.abs(d.deltaY), most * 0.5) * left);
      return true;
    };
    const smooth = window.pageScroll = new Lenis({ lerp: 0.055, virtualScroll: calmWheel, prevent: (el) => el.tagName === "DIALOG" }); // 안내 창 안에서는 창 내용이 스크롤되게
    const step = (now) => { smooth.raf(now); requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  const HEAD = 72;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const ease = (v) => v * v * (3 - 2 * v);
  const sections = [".say", ".dive", ".reel", ".gate", ".finale"].map((s) => document.querySelector(s)).filter(Boolean);
  const finale = document.querySelector(".finale");
  const tome = document.querySelector(".tome"), pin = document.querySelector(".finale-pin");
  const glow = document.querySelector(".finale-glow"), btn = document.querySelector(".finale-btn");
  let t = 0, light = { x: innerWidth * 0.7, y: innerHeight * 0.4, tx: innerWidth * 0.7, ty: innerHeight * 0.4 };

  let before = 0;
  function frame(now) {
    const dt = before ? Math.min(now - before, 50) : 16.7;
    before = now;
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
      t += (goal - t) * (1 - Math.exp(-dt / 177)); // 주사율이 달라도 같은 빠르기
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
