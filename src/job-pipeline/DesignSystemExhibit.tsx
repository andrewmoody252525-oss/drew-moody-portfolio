import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

const libraryPath = "exhibits/job-pipeline/component-library/index.html";
const libraryUrl = import.meta.env.BASE_URL + libraryPath;
const previewPath = import.meta.env.BASE_URL + "images/job-pipeline/design-system-preview.webp";
type PortableWindow = Window & { jobPipelinePortableLibrary?: string };
const readyType = "job-pipeline-library-ready";
const escapeType = "job-pipeline-library-escape";

export function DesignSystemExhibit({ concise, previewFallback }: { concise: boolean; previewFallback: ReactNode }) {
  const [status, setStatus] = useState<"preview" | "loading" | "ready" | "error">("preview");
  const [previewFailed, setPreviewFailed] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const expandButton = useRef<HTMLButtonElement>(null);
  const portableHtml = (window as PortableWindow).jobPipelinePortableLibrary;
  const [portableUrl, setPortableUrl] = useState<string>();
  const explorerUrl = portableHtml ? portableUrl : libraryUrl;
  const fullLibraryUrl = portableHtml && location.protocol === "file:"
    ? "./Job Pipeline - Full Design System.html"
    : explorerUrl;
  const canEmbed = Boolean(explorerUrl) && (Boolean(portableHtml) || location.protocol !== "file:");
  const messageOrigin = window.origin;
  const messageTarget = messageOrigin === "null" ? "*" : messageOrigin;

  useEffect(() => {
    if (!portableHtml) return;
    const url = URL.createObjectURL(new Blob([portableHtml], { type: "text/html" }));
    setPortableUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [portableHtml]);

  function closeExpanded() {
    const panel = dialog.current;
    if (!panel?.matches(":modal")) return;
    panel.close();
    panel.show();
    setExpanded(false);
    expandButton.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    function receive(event: MessageEvent) {
      if (event.origin !== messageOrigin || event.source !== frame.current?.contentWindow) return;
      if (event.data?.type === readyType) setStatus(current => current === "loading" ? "ready" : current);
      if (event.data?.type === escapeType) closeExpanded();
    }
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [messageOrigin]);

  useEffect(() => {
    if (status !== "loading") return;
    const timeout = window.setTimeout(() => setStatus("error"), 12000);
    return () => window.clearTimeout(timeout);
  }, [status]);

  useLayoutEffect(() => { if (expanded) closeButton.current?.focus({ preventScroll: true }); }, [expanded]);

  function expand() {
    const panel = dialog.current;
    if (!panel?.open) return;
    panel.close();
    panel.showModal();
    setExpanded(true);
  }

  const mounted = status === "loading" || status === "ready";
  return <section className="jp-design-system" aria-labelledby="jp-design-system-title">
    <h3 id="jp-design-system-title">Design System</h3>
    <p>Job Pipeline’s component library documents its reusable interface components and interaction states.</p>
    {!concise && <p>Explore the library to inspect typography, color tokens, navigation patterns, form controls, and feedback components.</p>}
    <div className="jp-library-actions">
      {canEmbed && <button type="button" className="jp-control jp-library-primary" ref={expandButton}
        aria-disabled={status === "loading"}
        onClick={() => {
          if (status === "ready") expand();
          else if (status !== "loading") setStatus("loading");
        }}>
        {status === "ready" ? "Expand library" : status === "loading" ? "Loading library…" :
          status === "error" ? "Try again" : "Explore Component Library"}
      </button>}
      {canEmbed && <a href={fullLibraryUrl} target="_blank" rel="noopener noreferrer">Full Design System (opens in a new tab)</a>}
    </div>
    <div className="jp-library-stage" data-ready={status === "ready"} data-motion="fade" data-motion-key="design-system-exhibit">
      {previewFailed ?
        <div className="jp-stage jp-library-preview" aria-hidden={status === "ready"}>{previewFallback}</div> :
        <img className="jp-library-preview" src={previewPath} onError={() => setPreviewFailed(true)}
          aria-hidden={status === "ready"}
          alt="Capture Job component library showing the section index and typography specimens" loading="lazy" />}
      {mounted && (
        <dialog ref={dialog} open className="jp-library-panel" data-ready={status === "ready"} data-expanded={expanded}
          aria-labelledby="jp-library-dialog-title" inert={status !== "ready"}
          onCancel={event => { event.preventDefault(); closeExpanded(); }}>
          <div className="jp-library-toolbar" hidden={!expanded}>
            <h4 id="jp-library-dialog-title">Job Pipeline component library</h4>
            <a href={fullLibraryUrl} target="_blank" rel="noopener noreferrer">Full Design System (opens in a new tab)</a>
            <button type="button" className="jp-control" ref={closeButton} onClick={closeExpanded}>Close library</button>
          </div>
          <iframe ref={frame} src={explorerUrl} title="Job Pipeline interactive component library"
            onLoad={() => frame.current?.contentWindow?.postMessage({ type: "job-pipeline-library-check" }, messageTarget)}
            onError={() => setStatus("error")} />
        </dialog>
      )}
    </div>
    <p className="jp-library-status" role="status">
      {status === "loading" && "Loading the component library…"}
      {status === "ready" && "The interactive component library is ready."}
      {status === "error" && "The library could not start here. Try again or open it in a new tab."}
      {!canEmbed && "Open the hosted portfolio to explore the interactive library."}
    </p>
  </section>;
}
