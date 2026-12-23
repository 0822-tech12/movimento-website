(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const $ = (s) => document.querySelector(s);
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const HEAD = 72;

  /* 1. 제목을 글자 단위로 */
  let n = 0;
  const splitNode = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType !== 3) return splitNode(child);
      const frag = document.createDocumentFragment();
      for (const c of child.textContent) {
        if (c === " ") { frag.append(" "); continue; }
        const s = document.createElement("span");
        s.textContent = c;
        s.className = "ch";
        s.style.cssText = `--n:${n++}; display:inline-block; overflow:visible`;
        frag.append(s);
      }
      child.replaceWith(frag);
    });
  };
  const h1 = $(".stage h1");
  h1.setAttribute("aria-label", h1.textContent.replace(/\s+/g, " ").trim());
  h1.querySelectorAll("b").forEach((b) => { splitNode(b); b.classList.add("split"); });

  /* 2. 작업물 속으로: 이미지를 깊이별로 배치 */
  const names = ["book-anthology", "event-poster-film", "web-center", "print-flyer", "book-anniversary", "scene-print", "event-banner", "web-learning", "book-poetry",
    "print-leaflet", "event-program", "scene-event", "book-record", "web-school", "print-survey", "event-poster-concert", "book-workbook", "event-placard",
    "web-bakery", "print-set", "scene-books", "web-corp"];
  const space = $(".dive-space"), STEP = 300;
  const cards = !space ? [] : names.map((name, i) => { // 이 장면이 없는 화면에서는 건너뜁니다
    const img = document.createElement("img");
    img.src = `assets/img/demo/s/${name}.webp`;
    img.alt = "";
    space.appendChild(img);
    const angle = i * 2.39996; // 황금각으로 고르게 흩기
    return { img, ax: Math.cos(angle), ay: Math.sin(angle), z: -i * STEP, spin: (i % 2 ? 1 : -1) * (6 + (i % 5) * 3) };
  });
  const words = [...document.querySelectorAll(".dive-words b")];
  const dive = $(".dive");
  const progress = (el) => {
    const r = el.getBoundingClientRect(), room = r.height - (innerHeight - HEAD);
    return clamp01((HEAD - r.top) / room);
  };
  function drawDive(p) {
    const cam = p * (names.length * STEP + 500) - 500;
    const rx = Math.min(innerWidth * 0.36, 560), ry = Math.min(innerHeight * 0.34, 330);
    cards.forEach((c) => {
      const z = c.z + cam;
      const o = clamp01((z + 3400) / 1400) * clamp01((650 - z) / 300);
      c.img.style.opacity = o;
      if (o) c.img.style.transform = `translate(-50%,-50%) translate3d(${c.ax * rx}px,${c.ay * ry}px,${z}px) rotate(${c.spin + p * c.spin}deg)`;
    });
    const t = p * words.length;
    words.forEach((w, i) => {
      const d = t - i - 0.5, last = i === words.length - 1;
      const o = last && d > 0 ? 1 : clamp01(1.25 - Math.abs(d) * 2.5);
      w.style.opacity = o;
      w.style.transform = `scale(${last && d > 0 ? 1 : 1 + d * 0.9})`;
      w.style.filter = `blur(${(1 - o) * 14}px)`;
    });
  }

  /* 3. 책갈피 + 첫 화면 밀려남 + 초대형 글자 */
  const ribbon = document.body.appendChild(Object.assign(document.createElement("div"), { className: "ribbon" }));
  const stageText = $(".stage-text"), surge = $(".surge"), rows = [...document.querySelectorAll(".surge-row")];
  const diveAt = window.followScene ? window.followScene(2.2) : (goal) => goal;
  let lastY = scrollY, speed = 0, drift = 0, prev = performance.now();
  function tick(now) {
    const dt = Math.max(1, Math.min(now - prev, 50));
    prev = now;
    const y = scrollY;
    /* 화면 주사율과 상관없이 같은 느낌이 나도록 1/60초 기준으로 잰 빠르기 */
    const pace = Math.max(-60, Math.min(60, (y - lastY) * 16.7 / dt));
    speed += (pace - speed) * (1 - Math.exp(-dt / 260));
    lastY = y;
    drift += dt * (0.05 + Math.abs(speed) * 0.004);

    ribbon.style.setProperty("--read", clamp01(y / (document.documentElement.scrollHeight - innerHeight)));
    if (y < innerHeight) {
      stageText.style.transform = `translateY(${y * 0.28}px)`;
      stageText.style.opacity = 1 - clamp01(y / (innerHeight * 0.75));
    }
    if (dive) {
      const dr = dive.getBoundingClientRect();
      const diveSeen = dr.bottom > 0 && dr.top < innerHeight, dp = diveAt(progress(dive), dt / 1000, diveSeen);
      if (diveSeen) drawDive(dp);
    }
    const sr = surge.getBoundingClientRect();
    if (sr.bottom > 0 && sr.top < innerHeight) {
      const skew = Math.max(-5, Math.min(5, speed * -0.12));
      rows.forEach((row) => {
        const half = row.scrollWidth / 2, m = drift % half;
        const x = row.dataset.dir === "1" ? m - half : -m;
        row.style.transform = `translate3d(${x}px,0,0) skewX(${skew}deg)`;
      });
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  /* 4. 책 카드 기울기 */
  document.querySelectorAll(".vol").forEach((v) => {
    v.addEventListener("pointermove", (e) => {
      const r = v.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      v.style.setProperty("--ry", `${(x - 0.5) * 14}deg`);
      v.style.setProperty("--rx", `${(0.5 - y) * 11}deg`);
      v.style.setProperty("--gx", `${x * 100}%`);
      v.style.setProperty("--gy", `${y * 100}%`);
    });
    v.addEventListener("pointerleave", () => { v.style.removeProperty("--rx"); v.style.removeProperty("--ry"); });
  });

})();
