(() => {
  const f = document.getElementById("f"), out = f.querySelector("output"), pre = f.querySelector("pre");
  /* 다른 화면에 다녀와도 적던 내용이 남도록, 이 탭을 닫을 때까지만 이 기기에 임시 보관합니다(서버 전송 없음). */
  const KEEP = "mv:contact", FIELDS = ["org", "who", "qty", "date", "memo"], clear = f.querySelector("[data-clear]");
  const filled = () => FIELDS.some((n) => f[n].value);
  const save = () => {
    clear.hidden = !filled();
    try { sessionStorage.setItem(KEEP, JSON.stringify(Object.fromEntries([["type", f.type.value], ...FIELDS.map((n) => [n, f[n].value])]))); } catch (_) {}
  };
  try {
    const d = JSON.parse(sessionStorage.getItem(KEEP) || "null");
    if (d) {
      FIELDS.forEach((n) => { if (typeof d[n] === "string") f[n].value = d[n]; });
      [...f.type].forEach((r) => { if (r.value === d.type) r.checked = true; });
      if (filled()) { out.value = "이 탭에서 적던 내용을 다시 불러왔어요."; clear.hidden = false; f.date.dispatchEvent(new Event("input")); }
    }
  } catch (_) {}
  f.addEventListener("input", save);
  clear.addEventListener("click", () => {
    if (!confirm("적은 내용을 모두 지울까요?")) return;
    f.reset(); pre.textContent = ""; clear.hidden = true;
    try { sessionStorage.removeItem(KEEP); } catch (_) {}
    out.value = "적은 내용을 지웠어요."; f.org.focus();
  });
  const t = new URLSearchParams(location.search).get("t");
  [...f.type].forEach((r) => { if (r.value === t) r.checked = true; });
  /* 채팅창의 '요청서에 이어 쓰기': 주소가 아니라 탭 임시 저장으로 받고, 받으면 바로 지웁니다. */
  const applyCarry = () => {
    let d = null;
    try { d = JSON.parse(sessionStorage.getItem("mchat:carry") || "null"); sessionStorage.removeItem("mchat:carry"); } catch (_) {}
    if (!d || !d.q) return;
    const kind = { web: "홈페이지 제작", books: "문집·교재", print: "홍보물·서식지" }[d.field];
    if (kind) [...f.type].forEach((r) => { r.checked = r.value === kind; });
    const asked = String(d.q).slice(0, 600), now = f.memo.value.trim();
    if (!now.includes(asked)) f.memo.value = now ? now + "\n\n" + asked : asked; // 적던 글이 있으면 그 아래에 이어 붙임
    save();
    out.value = "채팅에서 남기신 질문을 옮겼어요. 고치거나 지워도 됩니다.";
    f.memo.scrollIntoView({ block: "center" }); f.memo.focus({ preventScroll: true });
  };
  addEventListener("mchat:carry", applyCarry); applyCarry();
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
      else out.value = "메일 앱을 엽니다. 메일 앱에서 '보내기'를 눌러야 접수됩니다. 열리지 않으면 요청서를 복사해 보내 주세요.";
      location.href = mk();
    } else if (a.dataset.a === "copy") {
      try { await navigator.clipboard.writeText(s); out.value = "요청서를 복사했습니다. 아직 접수된 것은 아닙니다. 메일로 보내 주세요."; }
      catch { out.value = "자동 복사가 되지 않았습니다. 아래 내용을 선택해 복사해 주세요."; }
    } else {
      const u = URL.createObjectURL(new Blob(["\ufeff" + s], { type: "text/plain" }));
      const l = Object.assign(document.createElement("a"), { href: u, download: "모비멘토_견적요청서.txt" });
      l.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); out.value = "파일로 저장했습니다.";
    }
  });
})();
