// world.js의 주행 상태와 분리된 맵 안내 UI.
// DOM 표현만 담당하고, 어떤 상황에 무엇을 띄울지는 world.js가 결정한다.

export function buildToast(container) {
  // fixed 배치는 #stage의 position을 덮지 않으면서 부스터 게이지 아래에 놓기 위함이다.
  const el = document.createElement("div");
  el.style.cssText = `
    position:fixed; top:44px; left:50%; transform:translate(-50%,-8px);
    display:flex; align-items:center; gap:10px; padding:10px 20px;
    background:rgba(27,29,33,0.82); color:#fff; border-radius:10px;
    font:600 15px -apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans KR",sans-serif;
    opacity:0; transition:opacity .15s, transform .15s; pointer-events:none; z-index:10;
  `;
  container.appendChild(el);
  return el;
}

export function showToast(el, arrow, text, sticky = false) {
  el.innerHTML = `<span style="font-size:20px;line-height:1">${arrow}</span><span>${text}</span>`;
  el.style.opacity = "1";
  el.style.transform = "translate(-50%,0)";
  el.dataset.sticky = sticky ? "1" : "";
}

export function hideToast(el) {
  if (el.dataset.sticky === "1") return;
  el.style.opacity = "0";
  el.style.transform = "translate(-50%,-8px)";
}
