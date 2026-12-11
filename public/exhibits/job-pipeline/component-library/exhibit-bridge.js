const embedded = window.parent !== window;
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
