const form = document.getElementById("website-brief");
const draft = document.getElementById("website-draft");
const draftText = document.getElementById("website-draft-text");
const download = document.getElementById("website-download");
const status = document.getElementById("website-copy-status");
let downloadUrl = "";

form.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(form);
  const features = data.getAll("features");
  const field = name => data.get(name).trim() || "미정";
  draftText.value = [
    "모비멘토 홈페이지 제작 견적 요청서",
    "",
    `제작 유형: ${field("type")}`,
    `기관·회사명: ${field("organization")}`,
    `기존 홈페이지 주소: ${field("currentSite")}`,
    `희망 공개일: ${field("launchDate")}`,
    `필요한 메뉴와 기능: ${features.join(", ") || "미정"}`,
    "",
    "추가 요청",
    field("notes"),
    ""
  ].join("\n");
  if (downloadUrl) URL.revokeObjectURL(downloadUrl);
  downloadUrl = URL.createObjectURL(new Blob(["\uFEFF", draftText.value], { type: "text/plain;charset=utf-8" }));
  download.href = downloadUrl;
  status.textContent = "";
  draft.hidden = false;
  draftText.focus();
});

function hideDraft() {
  draft.hidden = true;
  status.textContent = "";
}
form.addEventListener("input", hideDraft);

document.getElementById("website-copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(draftText.value);
    status.textContent = "요청서 내용을 복사했습니다.";
  } catch {
    draftText.focus();
    draftText.select();
    status.textContent = document.execCommand("copy")
      ? "요청서 내용을 복사했습니다."
      : "선택한 내용을 직접 복사하거나 파일로 저장하세요.";
  }
});
