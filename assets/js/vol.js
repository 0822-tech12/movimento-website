/* Vol.1~5 서브 페이지: 마우스 따라 기울기, 다른 권 링크, 견본 확대 */
(() => {
  const VOL = {
    web: [1, "홈페이지", "web"],
    books: [2, "문집·교재", "books"],
    print: [3, "홍보물·서식지", "print"],
    events: [4, "행사 인쇄물", "events"],
    media: [5, "영상·음악", "media"],
  };
  const here = document.body.dataset.page;
  const isVol = !!VOL[here];
  if (!isVol && !["portfolio", "about"].includes(here)) return; // 견본·회사소개도 같은 디자인을 씁니다

  // 마우스를 따라 견본이 살짝 움직임
  const fan = document.querySelector(".vfan");
  const hero = document.querySelector(".vhero");
  if (fan && hero && matchMedia("(hover: hover)").matches) {
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      fan.style.setProperty("--mx", ((e.clientX - r.left) / r.width - .5) * -26 + "px");
      fan.style.setProperty("--my", ((e.clientY - r.top) / r.height - .5) * -18 + "px");
    });
    hero.addEventListener("pointerleave", () => { fan.style.setProperty("--mx", "0px"); fan.style.setProperty("--my", "0px"); });
  }

  // 다른 권 보기
  const colors = { 1: "#2f5248", 2: "#6b2a35", 3: "#a85f4d", 4: "#9a7536", 5: "#4a3552" };
  const others = Object.entries(VOL).filter(([k]) => k !== here);
  const band = document.querySelector(".band");
  if (band) {
    band.insertAdjacentHTML("beforebegin", `
      <section class="vnext" aria-label="${isVol ? "다른 권" : "분야별 안내"}">
        <h2 class="rv"><small>${isVol ? "OTHER VOLUMES" : "ALL VOLUMES"}</small>${isVol ? "다른 권도 펼쳐 보세요" : "분야별로 자세히 보세요"}</h2>
        <div class="vnext-row${isVol ? "" : " five"}">${others.map(([, [n, name, href]]) =>
          `<a class="rv" href="${href}" style="--c:${colors[n]};background-image:url(assets/img/lux/cover-${n}.webp)"><small>Vol.${n}</small><b>${name}</b></a>`).join("")}</div>
      </section>`);
    document.querySelectorAll(".vnext .rv").forEach((el) => el.classList.add("in"));
  }

  // 견본 확대
  const lb = document.createElement("div");
  lb.className = "lb"; lb.hidden = true;
  lb.innerHTML = `<button type="button" aria-label="닫기">×</button><img alt=""><p></p>`;
  document.body.append(lb);
  const close = () => { lb.hidden = true; };
  lb.addEventListener("click", close);
  addEventListener("keydown", (e) => e.key === "Escape" && close());
  document.querySelectorAll(".samples .gal img").forEach((img) => {
    img.tabIndex = 0;
    const open = () => {
      lb.querySelector("img").src = img.currentSrc || img.src;
      lb.querySelector("img").alt = img.alt;
      lb.querySelector("p").textContent = (img.closest("figure")?.textContent || "");
      lb.hidden = false;
    };
    img.addEventListener("click", open);
    img.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), open()));
  });
})();
