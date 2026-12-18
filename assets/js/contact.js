(() => {
  const f = document.getElementById("f"), out = f.querySelector("output"), pre = f.querySelector("pre");
  const t = new URLSearchParams(location.search).get("t");
  [...f.type].forEach((r) => { if (r.value === t) r.checked = true; });
  const text = () => ["[모비멘토 제작 견적 요청서]", "제작 분야: " + f.type.value,
    "기관·회사명: " + (f.org.value || "-"), "담당자: " + (f.who.value || "-"),
    "수량·규모: " + (f.qty.value || "-"), "받고 싶은 날짜: " + (f.date.value || "-"),
    "", "필요한 내용:", f.memo.value || "-"].join("\n");
  f.addEventListener("submit", (e) => e.preventDefault());
  f.addEventListener("click", async (e) => {
    const a = e.target.closest("[data-a]"); if (!a) return;
    const s = text(); pre.textContent = s;
    if (a.dataset.a === "mail") {
      const sub = "[제작 견적 문의] " + f.type.value + (f.org.value ? " · " + f.org.value : "");
      const tail = "\n…(길어서 일부만 담았습니다. 전체 내용은 '요청서 복사'로 붙여넣어 주세요.)";
      let body = s, cut = false;
      const mk = () => "mailto:movi261216@gmail.com?subject=" + encodeURIComponent(sub) + "&body=" + encodeURIComponent(body + (cut ? tail : ""));
      while (mk().length > 1800 && body.length > 40) { body = body.slice(0, Math.floor(body.length * 0.85)); cut = true; }
      if (cut) { out.value = "내용이 길어 일부만 담았어요. '요청서 복사'로 전체를 붙여넣어 주세요."; }
      else out.value = "메일 앱을 엽니다. 열리지 않으면 요청서를 복사해 보내 주세요.";
      location.href = mk();
    } else if (a.dataset.a === "copy") {
      try { await navigator.clipboard.writeText(s); out.value = "요청서를 복사했습니다."; }
      catch { out.value = "자동 복사가 되지 않았습니다. 아래 내용을 선택해 복사해 주세요."; }
    } else {
      const u = URL.createObjectURL(new Blob(["\ufeff" + s], { type: "text/plain" }));
      const l = Object.assign(document.createElement("a"), { href: u, download: "모비멘토_견적요청서.txt" });
      l.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); out.value = "파일로 저장했습니다.";
    }
  });
})();
