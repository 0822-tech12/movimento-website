(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s) => document.querySelector(s);

  /* 작업물 벽: 네 줄, 줄마다 다른 그림과 속도 */
  const columns = [
    [52, ["demo/s/web-learning.webp", "demo/s/book-anthology.webp", "demo/s/scene-event.webp", "demo/s/book-anniversary.webp", "demo/s/print-flyer.webp"]],
    [66, ["demo/s/web-bakery.webp", "demo/s/event-poster-film.webp", "demo/s/web-corp.webp", "demo/s/print-leaflet.webp", "demo/s/book-record.webp"]],
    [58, ["demo/s/web-center.webp", "demo/s/book-spread.webp", "demo/s/print-set.webp", "demo/s/event-banner.webp", "demo/s/book-workbook.webp"]],
    [74, ["demo/s/web-school.webp", "demo/s/book-poetry.webp", "demo/s/event-poster-concert.webp", "demo/s/scene-print.webp", "demo/s/scene-books.webp"]],
  ];
  const wall = $(".wall");
  wall.innerHTML = columns.map(([sec, files]) => {
    const once = files.map((f) => `<img src="assets/img/${f}" alt="">`).join("");
    return `<div class="strip" style="--t:${sec}s">${once}${once}</div>`;
  }).join("");

  if (!calm && matchMedia("(hover: hover)").matches) {
    $(".stage").addEventListener("pointermove", (e) => {
      wall.style.setProperty("--mx", `${(e.clientX / innerWidth - 0.5) * -28}px`);
      wall.style.setProperty("--my", `${(e.clientY / innerHeight - 0.5) * -28}px`);
    });
  }

  /* 문장을 어절로 나누기 */
  const text = $(".say-text");
  const keys = ["책으로", "종이", "화면을", "모비멘토는"]; /* 순서 유지 */
  text.innerHTML = text.textContent.trim().split(/\s+/)
    .map((w) => `<span${keys.some((k) => w.startsWith(k)) ? ' class="key"' : ""}>${w}</span>`).join(" ");
  const words = [...text.children];

  if (calm) { words.forEach((w) => w.classList.add("lit")); return; }

  /* 스크롤 진행률 → 문장 / 가로 이동 / 표지 열림 */
  const say = $(".say"), reel = $(".reel"), track = $(".reel-track"), bar = $(".reel-bar"), gate = $(".gate");
  const narrow = matchMedia("(max-width: 900px)");
  const top = 72;
  let travel = 0;

  /* 장면이 스크롤을 부드럽게 뒤따르게 함: 천천히 넘기면 거의 그대로, 확 넘기면 정해 둔 빠르기로 이어서 펼쳐짐.
     least = 장면 하나가 처음부터 끝까지 펼쳐지는 데 걸리는 최소 시간(초). fx.js도 함께 씁니다. */
  const follow = window.followScene = (least) => {
    const lag = 0.16, max = 1 / least;
    let at = null, v = 0;
    return (goal, dt, visible) => {
      if (at === null || !visible) { at = goal; v = 0; return at; }
      const w = 2 / lag, x = w * dt, k = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
      const gap = Math.max(-max * lag, Math.min(max * lag, at - goal)), aim = at - gap, tmp = (v + w * gap) * dt;
      v = (v - w * tmp) * k;
      let next = aim + (gap + tmp) * k;
      if ((goal > at) === (next > goal) || Math.abs(goal - next) < 0.0004) { next = goal; v = 0; }
      return (at = next);
    };
  };
  const sayAt = follow(1.1), reelAt = follow(1.3), gateAt = follow(1.1);

  function measure() {
    if (narrow.matches) { reel.style.height = ""; track.style.transform = ""; travel = 0; }
    else {
      travel = Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
      reel.style.height = `${travel + innerHeight}px`;
    }
    wake();
  }
  let moving = false;
  function scene(el, at, dt) {
    const r = el.getBoundingClientRect(), room = r.height - (innerHeight - top);
    const goal = room <= 0 ? 0 : Math.min(1, Math.max(0, (top - r.top) / room));
    const p = at(goal, dt, r.bottom > 0 && r.top < innerHeight);
    if (p !== goal) moving = true;
    return p;
  }
  function update(dt) {
    const read = Math.min(1, scene(say, sayAt, dt) / 0.86) * words.length;
    words.forEach((w, n) => w.classList.toggle("lit", n < read));
    if (travel) {
      const p = scene(reel, reelAt, dt);
      track.style.transform = `translate3d(${-p * travel}px,0,0)`;
      bar.style.setProperty("--p", p);
    }
    const g = Math.min(1, Math.max(0, (scene(gate, gateAt, dt) - 0.08) / 0.62));
    gate.style.setProperty("--o", (g * g * (3 - 2 * g)).toFixed(4));
  }

  /* 스크롤이 멈춘 뒤에도 장면이 제자리에 닿을 때까지만 이어서 그림 */
  let queued = false, last = 0;
  function step(now) {
    const dt = last ? Math.min(now - last, 50) / 1000 : 1 / 60;
    moving = false;
    update(dt);
    if (moving) { last = now; requestAnimationFrame(step); }
    else { last = 0; queued = false; }
  }
  function wake() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(step);
  }
  addEventListener("scroll", wake, { passive: true });

  /* 키보드(Tab)로 장면 속 링크에 닿으면, 그 링크가 실제로 보이는 지점까지 페이지를 옮김.
     브라우저가 가로 장면을 안에서 따로 밀어 책이 화면 밖으로 밀려나던 것도 되돌림. */
  const finale = $(".finale"), reelPin = $(".reel-pin");
  reelPin.addEventListener("scroll", () => { reelPin.scrollLeft = 0; });
  document.addEventListener("focusin", (e) => {
    const el = e.target, box = [reel, gate, finale].find((s) => s.contains(el));
    if (!box || !el.matches(":focus-visible") || (box === reel && !travel)) return;
    requestAnimationFrame(() => {
      const w = document.documentElement.clientWidth;
      const p = box === reel ? Math.min(1, Math.max(0, (el.offsetLeft - (w - el.offsetWidth) / 2) / travel)) : 0.9;
      const y = Math.round(scrollY + box.getBoundingClientRect().top - top + (box.offsetHeight - (innerHeight - top)) * p);
      if (window.pageScroll) window.pageScroll.scrollTo(y); else scrollTo(0, y);
    });
  });
  addEventListener("resize", measure);
  addEventListener("load", measure);
  measure();
})();
