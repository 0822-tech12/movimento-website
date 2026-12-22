/* 여는 표지는 처음 온 사람에게만 보여 줍니다.
   이 기기에 "봤음" 표시 하나만 남기고, 어디로도 보내지 않습니다. 저장이 막힌 브라우저에서는 전처럼 매번 보입니다. */
try {
  if (localStorage.getItem("mv:intro")) document.documentElement.classList.add("no-intro");
  else localStorage.setItem("mv:intro", "1");
} catch (_) {}
