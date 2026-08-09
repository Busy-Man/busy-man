// world.js의 주행 상태와 분리된 맵 안내 UI.
// DOM 표현만 담당하고, 어떤 상황에 무엇을 띄울지는 world.js가 결정한다.

export function buildToast(container) {
  // fixed 배치는 #stage의 position을 덮지 않으면서 부스터 게이지 아래에 놓기 위함이다.
  const el = document.createElement("div");
  // top:7.3vh — 상단 중앙의 부스터 게이지 바(main.js topLeft top:2vh, 아이콘 높이 3.8vh라
  // 그 아래 끝이 5.8vh)와 겹치지 않게 그 아래에 둔다(main.js HUD 값과 함께 바뀌는 자리라
  // main.js를 고치면 이 숫자도 다시 맞춰야 한다). 나머지 치수도 화면 크기와 무관하게
  // 항상 같은 비율로 보이도록 px 대신 vh를 쓴다(기준 900px 뷰포트, px/9).
  el.style.cssText = `
    position:fixed; top:7.3vh; left:50%; transform:translate(-50%,-0.9vh);
    display:flex; align-items:center; gap:1.1vh; padding:1.1vh 2.2vh;
    background:rgba(27,29,33,0.82); color:#fff; border-radius:1.1vh;
    font:600 1.7vh -apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans KR",sans-serif;
    opacity:0; transition:opacity .15s, transform .15s; pointer-events:none; z-index:10;
  `;
  container.appendChild(el);
  return el;
}

export function showToast(el, arrow, text, sticky = false) {
  el.innerHTML = `<span style="font-size:2.2vh;line-height:1">${arrow}</span><span>${text}</span>`;
  el.style.opacity = "1";
  el.style.transform = "translate(-50%,0)";
  el.dataset.sticky = sticky ? "1" : "";
}

export function hideToast(el) {
  if (el.dataset.sticky === "1") return;
  el.style.opacity = "0";
  el.style.transform = "translate(-50%,-0.9vh)";
}
