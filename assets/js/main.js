(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s) => document.querySelector(s);

  /* 작업물 벽: 네 줄, 줄마다 다른 그림과 속도 */
  const columns = [
    [52, ["demo/s/book-anthology.webp", "demo/s/scene-event.webp", "demo/s/web-learning.webp", "demo/s/book-anniversary.webp", "demo/s/print-flyer.webp"]],
    [66, ["demo/s/event-poster-film.webp", "demo/s/scene-books.webp", "demo/s/media-album.webp", "demo/s/print-leaflet.webp", "demo/s/book-record.webp"]],
    [58, ["demo/s/web-center.webp", "demo/s/book-spread.webp", "demo/s/media-shoot.webp", "demo/s/event-banner.webp", "demo/s/book-workbook.webp"]],
    [74, ["demo/s/book-poetry.webp", "demo/s/event-poster-concert.webp", "demo/s/scene-print.webp", "demo/s/web-school.webp", "demo/s/scene-books.webp"]],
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
  const keys = ["책으로", "종이", "노래를", "화면을", "모비멘토는"]; /* 순서 유지 */
  text.innerHTML = text.textContent.trim().split(/\s+/)
    .map((w) => `<span${keys.some((k) => w.startsWith(k)) ? ' class="key"' : ""}>${w}</span>`).join(" ");
  const words = [...text.children];

  if (calm) { words.forEach((w) => w.classList.add("lit")); return; }

  /* 스크롤 진행률 → 문장 / 가로 이동 / 표지 열림 */
  const say = $(".say"), reel = $(".reel"), track = $(".reel-track"), bar = $(".reel-bar"), gate = $(".gate");
  const narrow = matchMedia("(max-width: 900px)");
  const top = 72;
  let travel = 0;

  function measure() {
    if (narrow.matches) { reel.style.height = ""; track.style.transform = ""; travel = 0; }
    else {
      travel = Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
      reel.style.height = `${travel + innerHeight}px`;
    }
    update();
  }
  function progress(el) {
    const r = el.getBoundingClientRect(), room = r.height - (innerHeight - top);
    return room <= 0 ? 0 : Math.min(1, Math.max(0, (top - r.top) / room));
  }
  function update() {
    const read = Math.min(1, progress(say) / 0.86) * words.length;
    words.forEach((w, n) => w.classList.toggle("lit", n < read));
    if (travel) {
      const p = progress(reel);
      track.style.transform = `translate3d(${-p * travel}px,0,0)`;
      bar.style.setProperty("--p", p);
    }
    const g = Math.min(1, Math.max(0, (progress(gate) - 0.08) / 0.62));
    gate.style.setProperty("--o", (g * g * (3 - 2 * g)).toFixed(4));
  }

  let queued = false;
  addEventListener("scroll", () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; update(); });
  }, { passive: true });
  addEventListener("resize", measure);
  addEventListener("load", measure);
  measure();
})();
