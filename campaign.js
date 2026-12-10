(() => {
  "use strict";
  let pausePreference;
  const bindings = new WeakMap();

  function bind(deck) {
    bindings.get(deck)?.();
    const slides = [...deck.querySelectorAll("[data-campaign]")];
    const dots = [...deck.querySelectorAll("[data-slide]")];
    const playButton = deck.querySelector(".deck-play");
    const status = deck.querySelector(".deck-status");
    const stage = deck.querySelector(".campaign-stage");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const events = new AbortController();
    const options = { signal: events.signal };
    const passive = { ...options, passive: true };
    const count = slides.length;
    const wrap = value => (value % count + count) % count;
    let index = Math.max(0, dots.findIndex(dot => dot.getAttribute("aria-pressed") === "true"));
    let position = index;
    let paused = pausePreference ?? motion.matches;
    let visible = false;
    let timer, frame, touch;
    let suppressClickUntil = 0;

    function schedule() {
      clearTimeout(timer);
      if (!visible || paused || document.hidden || touch || events.signal.aborted) return;
      const interval = slides[index].dataset.campaign === "books" ? 12000 : 7500;
      timer = setTimeout(() => select(index + 1, false, 1), interval);
    }
    function updatePlay() {
      playButton.dataset.playing = String(!paused);
      const label = paused ? "자동 전환 재생" : "자동 전환 일시정지";
      playButton.setAttribute("aria-label", label);
      playButton.title = label;
      schedule();
    }
    function setPaused(value) {
      paused = value;
      pausePreference = value;
      updatePlay();
    }
    function markCurrent() {
      slides.forEach((slide, item) => {
        const active = item === index;
        slide.inert = !active;
        slide.setAttribute("aria-hidden", String(!active));
        dots[item].setAttribute("aria-pressed", String(active));
      });
    }
    function settle() {
      cancelAnimationFrame(frame);
      position = index;
      slides.forEach((slide, item) => {
        slide.hidden = item !== index;
        slide.style.removeProperty("transform");
      });
    }
    function paint(value) {
      position = value;
      slides.forEach((slide, item) => {
        // Recycle a panel on the opposite side only after it leaves the viewport.
        const offset = wrap(item - value + count / 2) - count / 2;
        slide.hidden = Math.abs(offset) >= 1 && item !== index;
        if (!slide.hidden) slide.style.transform = "translate3d(" + offset * 100 + "%,0,0)";
      });
    }
    function glide(direction) {
      cancelAnimationFrame(frame);
      const start = position;
      let distance = wrap(index - start);
      if (distance > 0 && (direction < 0 || (!direction && distance > count / 2))) distance -= count;
      if (Math.abs(distance) < .001 || motion.matches || !visible || document.hidden) return settle();
      const duration = Math.min(640, 250 + Math.abs(distance) * 230);
      const since = performance.now();
      paint(start);
      function step(now) {
        const time = Math.min(1, Math.max(0, (now - since) / duration));
        if (time === 1) return settle();
        paint(start + distance * (1 - Math.pow(1 - time, 3)));
        frame = requestAnimationFrame(step);
      }
      frame = requestAnimationFrame(step);
    }
    function select(next, manual = true, direction = 0) {
      const old = index;
      index = wrap(next);
      if (old !== index && slides[old].contains(document.activeElement)) {
        dots[index].focus({ preventScroll: true });
      }
      markCurrent();
      glide(direction);
      if (manual) {
        status.textContent = slides[index].getAttribute("aria-label");
        setPaused(true);
      } else schedule();
    }

    dots.forEach((dot, item) => dot.addEventListener("click", () => select(item), options));
    deck.querySelector(".prev").addEventListener("click", () => select(index - 1, true, -1), options);
    deck.querySelector(".next").addEventListener("click", () => select(index + 1, true, 1), options);
    playButton.addEventListener("click", () => setPaused(!paused), options);
    deck.addEventListener("focusin", event => {
      if (event.target.matches(":focus-visible") && !paused && event.target !== playButton) setPaused(true);
    }, options);
    deck.addEventListener("keydown", event => {
      if (!event.target.closest(".deck-tools") || event.altKey || event.ctrlKey || event.metaKey) return;
      const byKey = { ArrowLeft: -1, ArrowRight: 1, Home: 0, End: count - 1 };
      if (!(event.key in byKey)) return;
      event.preventDefault();
      const direction = event.key.startsWith("Arrow") ? byKey[event.key] : 0;
      select(direction ? index + direction : byKey[event.key], true, direction);
      dots[index].focus({ preventScroll: true });
    }, options);

    function cancelTouch() {
      if (!touch) return;
      const dragging = touch.dragging;
      touch = null;
      if (dragging) glide(0);
      schedule();
    }
    stage.addEventListener("touchstart", event => {
      if (event.touches.length !== 1) return cancelTouch();
      const p = event.touches[0];
      touch = { id: p.identifier, x: p.clientX, y: p.clientY, width: stage.clientWidth, dragging: false };
      clearTimeout(timer);
    }, passive);
    stage.addEventListener("touchmove", event => {
      if (!touch || event.touches.length !== 1) return;
      const p = event.touches[0];
      const dx = p.clientX - touch.x, dy = p.clientY - touch.y;
      if (!touch.dragging) {
        if (Math.abs(dy) > 9 && Math.abs(dy) > Math.abs(dx)) return cancelTouch();
        if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
        touch.dragging = true;
        touch.origin = position;
        cancelAnimationFrame(frame);
      }
      if (!motion.matches) paint(touch.origin - Math.max(-.95, Math.min(.95, dx / touch.width)));
    }, passive);
    stage.addEventListener("touchend", event => {
      if (!touch) return;
      const p = [...event.changedTouches].find(point => point.identifier === touch.id);
      if (!p) return;
      const dx = p.clientX - touch.x, dy = p.clientY - touch.y;
      const advance = Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5;
      const dragging = touch.dragging;
      touch = null;
      if (dragging || advance) suppressClickUntil = performance.now() + 350;
      if (advance) select(index + (dx < 0 ? 1 : -1));
      else {
        if (dragging) glide(0);
        schedule();
      }
    }, passive);
    stage.addEventListener("touchcancel", cancelTouch, passive);
    stage.addEventListener("click", event => {
      if (event.detail && performance.now() < suppressClickUntil) {
        event.preventDefault();
        event.stopPropagation();
      }
    }, { ...options, capture: true });
    motion.addEventListener("change", () => {
      touch = null;
      settle();
      paused = motion.matches || (pausePreference ?? false);
      updatePlay();
    }, options);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) { touch = null; settle(); }
      schedule();
    }, options);
    const observer = new IntersectionObserver(([entry]) => {
      if (events.signal.aborted) return;
      visible = entry.isIntersecting && entry.intersectionRatio >= .16;
      if (visible) {
        for (const image of stage.querySelectorAll('img[loading="lazy"]')) image.loading = "eager";
      } else { touch = null; settle(); }
      schedule();
    }, { threshold: [0, .16] });

    markCurrent();
    settle();
    observer.observe(deck);
    updatePlay();
    function release() {
      if (events.signal.aborted) return;
      events.abort();
      observer.disconnect();
      clearTimeout(timer);
      touch = null;
      settle();
      bindings.delete(deck);
    }
    bindings.set(deck, release);
    return release;
  }
  window.MovimentoCampaigns = { bind };
})();

