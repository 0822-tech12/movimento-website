/* 마감 다듬기: 눈에 띄지 않는 작은 반응들. 실패해도 사이트 동작에는 영향이 없도록 모두 독립적으로 작성했습니다. */
(() => {
  const root = document.documentElement;
  root.classList.add("rf");

  /* 모바일 주소창 색을 머리와 같은 흰색으로 */
  if (!document.querySelector('meta[name="theme-color"]')) {
    const m = document.createElement("meta");
    m.name = "theme-color"; m.content = "#ffffff";
    document.head.append(m);
  }

  /* 스크롤을 시작하면 머리에 살며시 그림자 */
  const head = document.querySelector(".masthead");
  if (head) {
    const on = () => head.classList.toggle("is-scrolled", scrollY > 8);
    addEventListener("scroll", on, { passive: true });
    on();
  }

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; // 아래는 모두 움직임

  /* 늦게 받아지는 그림은 다 받은 뒤에 부드럽게 나타남 (오래 걸려도 6초 뒤엔 그냥 보임) */
  document.querySelectorAll('main img[loading="lazy"]').forEach((img) => {
    if (img.complete) return;
    img.classList.add("is-loading");
    const fade = () => { img.classList.remove("is-loading"); img.classList.add("img-in"); setTimeout(() => img.classList.remove("img-in"), 1100); };
    img.addEventListener("load", fade, { once: true });
    img.addEventListener("error", () => img.classList.remove("is-loading"), { once: true });
    setTimeout(() => img.classList.remove("is-loading"), 6000);
  });

  /* 일하는 순서의 이음선이 보일 때 그어짐 */
  const rails = [...document.querySelectorAll(".how-line")];
  if (rails.length) {
    if ("IntersectionObserver" in window) {
      const lit = new IntersectionObserver((list) => list.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("lit"); lit.unobserve(e.target); }
      }), { threshold: 0.3 });
      rails.forEach((el) => lit.observe(el));
    }
    setTimeout(() => rails.forEach((el) => el.classList.add("lit")), 8000);
  }

  /* 안내 문구가 바뀔 때 살짝 떠오름 (복사했어요, 접수 안내 등) */
  if ("MutationObserver" in window) {
    const flash = new MutationObserver((list) => {
      const el = list[0].target.nodeType === 3 ? list[0].target.parentElement : list[0].target;
      const box = el && el.closest("output, .ask-a");
      if (!box || !box.textContent.trim()) return;
      box.classList.remove("flash"); void box.offsetWidth; box.classList.add("flash");
    });
    document.querySelectorAll("output, .ask-a").forEach((el) => flash.observe(el, { childList: true, characterData: true, subtree: true }));
  }

  /* 상담 입력란으로 이동하면 한 번 빛나서 "여기예요" 하고 알려 줌 */
  const pulse = () => {
    const el = document.getElementById("cform") || document.getElementById("f");
    if (!el) return;
    el.classList.remove("pulse"); void el.offsetWidth; el.classList.add("pulse");
    setTimeout(() => el.classList.remove("pulse"), 1800);
  };
  addEventListener("mchat:carry", () => setTimeout(pulse, 450));
  addEventListener("hashchange", () => { if (location.hash === "#request") setTimeout(pulse, 350); });
  if (location.hash === "#request") setTimeout(pulse, 800);

  /* 마우스가 있는 화면에서만: 카드 위 은은한 빛, 큰 버튼의 아주 약한 자석 */
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  let magnet = null;
  const MAG = ".stage .btn, .vhero .btn, .band .btn, .last .btn, .btn.big";
  const release = () => { if (magnet) { magnet.style.removeProperty("--bmx"); magnet.style.removeProperty("--bmy"); magnet = null; } };
  document.addEventListener("pointermove", (e) => {
    const t = e.target instanceof Element ? e.target : null;
    if (!t) return;
    const box = t.closest(".box");
    if (box) {
      const r = box.getBoundingClientRect();
      box.style.setProperty("--gx", e.clientX - r.left + "px");
      box.style.setProperty("--gy", e.clientY - r.top + "px");
    }
    const b = t.closest(MAG);
    if (magnet && magnet !== b) release();
    if (b) {
      magnet = b;
      const r = b.getBoundingClientRect();
      const cl = (v, m) => Math.max(-m, Math.min(m, v));
      b.style.setProperty("--bmx", cl((e.clientX - r.left - r.width / 2) * 0.12, 5) + "px");
      b.style.setProperty("--bmy", cl((e.clientY - r.top - r.height / 2) * 0.22, 4) + "px");
    }
  }, { passive: true });
  document.addEventListener("pointerleave", release);
})();
