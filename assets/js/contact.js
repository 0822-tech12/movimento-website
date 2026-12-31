/* 문의 화면: 적은 내용으로 메일 글을 만듭니다. 서버로 보내지 않습니다. */
(() => {
  const MAIL = "movi261216@gmail.com", f = document.getElementById("f"), out = f.querySelector("output"), pre = f.querySelector("pre");
  /* 다른 화면에 다녀와도 적던 내용이 남도록, 이 탭을 닫을 때까지만 이 기기에 임시 보관합니다(서버 전송 없음). */
  const box = MV.keep("mv:contact"), FIELDS = ["memo", "org", "contact"], clear = f.querySelector("[data-clear]");
  const filled = () => FIELDS.some((n) => f[n].value);
  const save = () => {
    clear.hidden = !filled();
    box.save(Object.fromEntries([["type", f.type.value], ...FIELDS.map((n) => [n, f[n].value])]));
  };
  const was = box.load();
  if (was) {
    FIELDS.forEach((n) => { if (typeof was[n] === "string") f[n].value = was[n]; });
    [...f.type].forEach((r) => { if (r.value === was.type) r.checked = true; });
    if (filled()) { out.value = "이 탭에서 적던 내용을 다시 불러왔습니다."; clear.hidden = false; }
  }
  f.addEventListener("input", save);
  clear.addEventListener("click", () => {
    if (!confirm("적은 내용을 모두 지울까요?")) return;
    f.reset(); pre.textContent = ""; clear.hidden = true;
    box.clear();
    out.value = "적은 내용을 지웠습니다."; f.memo.focus();
  });
  const t = new URLSearchParams(location.search).get("t");
  [...f.type].forEach((r) => { if (r.value === t) r.checked = true; });
  /* 채팅창의 '양식에 이어 쓰기': 주소가 아니라 탭 임시 저장으로 받고, 받으면 바로 지웁니다. */
  const applyCarry = () => {
    const d = MV.keep("mchat:carry").take();
    if (!d || !d.q) return;
    if (d.field === "web") [...f.type].forEach((r) => { r.checked = r.value === "홈페이지 제작"; });
    const asked = String(d.q).slice(0, 600), now = f.memo.value.trim();
    if (!now.includes(asked)) f.memo.value = now ? now + "\n\n" + asked : asked; // 적던 글이 있으면 그 아래에 이어 붙임
    save();
    out.value = "채팅에서 남기신 질문을 옮겼습니다. 고치거나 지우셔도 됩니다.";
    f.memo.scrollIntoView({ block: "center" }); f.memo.focus({ preventScroll: true });
  };
  addEventListener("mchat:carry", applyCarry); applyCarry();
  /* 적은 것만 모아 한 통의 글로 */
  const text = () => [["무엇에 대한 것", f.type.value], ["상호나 기관 이름", f.org.value], ["전화로 답을 받으실 번호", f.contact.value], ["물어보실 내용", f.memo.value]]
    .filter(([, v]) => v.trim()).map(([k, v]) => k + ": " + v.trim()).join("\n");
  f.addEventListener("submit", (e) => e.preventDefault());
  f.addEventListener("click", async (e) => {
    const a = e.target.closest("[data-a]"); if (!a) return;
    if (!f.memo.value.trim()) { out.value = "물어보실 내용을 먼저 적어 주세요."; f.memo.focus(); return; }
    const s = text(); pre.textContent = s;
    if (a.dataset.a === "mail") {
      const sub = "[홈페이지 문의] " + f.type.value + (f.org.value ? " · " + f.org.value : "");
      const { href, cut } = MV.fit(MV.mailto(MAIL), sub, s, { tail: "\n…(길어서 일부만 담았습니다. 전체는 ‘내용 복사’로 붙여 넣어 주세요.)" });
      out.value = cut ? "내용이 길어 메일에는 일부만 담았습니다. 전체는 ‘내용 복사’로 붙여 넣어 주세요." : "메일 앱을 엽니다. 메일 앱에서 ‘보내기’를 눌러야 도착합니다.";
      location.href = href;
    } else if (a.dataset.a === "copy") {
      out.value = await MV.copy(s) ? "내용을 복사했습니다. 아직 보낸 것은 아닙니다. " + MAIL + "으로 붙여 넣어 보내 주세요." : "자동 복사가 되지 않았습니다. 아래 글을 선택해 복사해 주세요.";
    } else {
      MV.file("모비멘토_문의.txt", s); out.value = "파일로 저장했습니다.";
    }
  });

  /* 메일 주소만 복사 */
  document.querySelector("[data-copy-mail]").addEventListener("click", async (e) => {
    const b = e.currentTarget;
    b.textContent = await MV.copy(MAIL) ? "복사했습니다" : "주소를 길게 눌러 복사해 주세요";
    setTimeout(() => { b.textContent = "주소 복사"; }, 2200);
  });
})();
