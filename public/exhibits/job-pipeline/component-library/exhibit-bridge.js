const embedded = window.parent !== window;

// Keep diagonal trackpad input on one axis when it reaches an overflowing example.
let wheelAxis;
let lastWheelTime = -Infinity;
document.addEventListener("wheel", event => {
  if (event.ctrlKey || event.shiftKey || event.defaultPrevented || !event.cancelable) return;

  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;
  const ancestors = [];
  for (let element = target; element; element = element.parentElement) ancestors.push(element);
  const canScroll = value => value === "auto" || value === "scroll";
  const horizontal = ancestors.find(element =>
    element.scrollWidth > element.clientWidth && canScroll(getComputedStyle(element).overflowX));

  if (event.timeStamp - lastWheelTime > 150) wheelAxis = undefined;
  lastWheelTime = event.timeStamp;
  if (!wheelAxis) wheelAxis = horizontal && Math.abs(event.deltaX) > Math.abs(event.deltaY) ? "x" : "y";
  if (!horizontal || (wheelAxis === "x" ? !event.deltaY : !event.deltaX)) return;

  event.preventDefault();
  const scroller = wheelAxis === "x" ? horizontal : ancestors.find(element =>
    element.scrollHeight > element.clientHeight && canScroll(getComputedStyle(element).overflowY)
    && (event.deltaY > 0 ? element.scrollTop + element.clientHeight < element.scrollHeight - 1 : element.scrollTop > 0)
  ) ?? document.scrollingElement;
  if (!scroller) return;
  const delta = wheelAxis === "x" ? event.deltaX : event.deltaY;
  const lineHeight = Number.parseFloat(getComputedStyle(scroller).lineHeight) || 16;
  const pageSize = wheelAxis === "x" ? scroller.clientWidth : scroller.clientHeight;
  const distance = delta * (event.deltaMode === 1 ? lineHeight : event.deltaMode === 2 ? pageSize : 1);
  scroller.scrollBy({ [wheelAxis === "x" ? "left" : "top"]: distance, behavior: "instant" });
}, { passive: false });

if (embedded && location.origin !== "null") {
  const root = document.getElementById("root");
  const observer = new MutationObserver(reportReady);
  function send(type) {
    window.parent.postMessage({ type }, location.origin);
  }
  function reportReady() {
    if (!root.querySelector("h1")) return;
    observer.disconnect();
    send("job-pipeline-library-ready");
  }
  observer.observe(root, { childList: true, subtree: true });
  reportReady();
  window.addEventListener("message", event => {
    if (event.source === parent && event.origin === location.origin && event.data?.type === "job-pipeline-library-check") reportReady();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !event.defaultPrevented) send("job-pipeline-library-escape");
  });
}
