import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { comparisonImages, designProcess, edges, images, imagePath, iterations, mobileImages, nodes, overview, type CaseStudyMode, type ImageId } from "./content";
import { AnnotatedIteration, CaseStudyContent, EditorialCopy, RedesignDecisions } from "./CaseStudyContent";
import { CaseStudyNavigation, useReadingMode } from "./CaseStudyNavigation";
import "./job-pipeline.css";
import "./editorial-layout.css";
import "./case-study-motion.css";

type Gallery = { items: readonly ImageId[]; index: number; compare?: boolean };
type OpenGallery = (gallery: Gallery) => void;

function CaseImage({ id }: { id: ImageId }) {
  const [, description, width, height] = images[id];
  return <img src={imagePath(id)} alt={description} width={width} height={height} loading="lazy" decoding="async" />;
}

function Lightbox({ gallery, close }: { gallery: Gallery; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef(document.activeElement);
  const gesture = useRef<number | null>(null);
  const [index, setIndex] = useState(gallery.index);
  const [actualSize, setActualSize] = useState(false);
  const [compare, setCompare] = useState(Boolean(gallery.compare));
  const id = gallery.items[index];
  const move = (offset: number) => setIndex(current => (current + offset + gallery.items.length) % gallery.items.length);
  const canCompare = gallery.items === comparisonImages;
  const canNavigate = !compare && gallery.items.length > 1;

  useEffect(() => {
    const element = dialog.current;
    const previousFocus = trigger.current;
    element?.showModal();
    return () => {
      element?.close();
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    };
  }, []);

  return (
    <dialog ref={dialog} className="jp-lightbox" aria-labelledby="jp-gallery-title" onCancel={event => { event.preventDefault(); close(); }}
      onClick={event => { if (event.target === event.currentTarget) close(); }}
      onKeyDown={event => {
        if (!canNavigate || event.target === dialog.current?.querySelector(".jp-lightbox-image")) return;
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}>
      <div className="jp-lightbox-panel">
        <div className="jp-lightbox-toolbar">
          <h2 id="jp-gallery-title" aria-live="polite">{compare ? "Submission Page comparison" : images[id][0]}</h2>
          <button type="button" className="jp-control" autoFocus onClick={close}>Close</button>
        </div>
        {compare ? (
          <div className="jp-modal-comparison">
            {gallery.items.map((item, position) => (
              <button type="button" key={item} onClick={event => {
                setIndex(position);
                setCompare(false);
                event.currentTarget.closest("dialog")?.querySelector<HTMLElement>(".jp-lightbox-toolbar button")?.focus();
              }}>
                <span>{images[item][0]}</span><CaseImage id={item} />
              </button>
            ))}
          </div>
        ) : (
          <div className="jp-lightbox-image" data-actual-size={actualSize} tabIndex={actualSize ? 0 : undefined} aria-label={actualSize ? "Scrollable full-size image" : undefined} role={actualSize ? "region" : undefined} onTouchStart={event => { gesture.current = event.touches[0].clientX; }}
            onTouchCancel={() => { gesture.current = null; }}
            onTouchEnd={event => {
              if (!actualSize && canNavigate && gesture.current !== null) {
                const distance = event.changedTouches[0].clientX - gesture.current;
                if (Math.abs(distance) > 45) move(distance > 0 ? -1 : 1);
              }
              gesture.current = null;
            }}>
            <CaseImage id={id} />
          </div>
        )}
        <div className="jp-gallery-controls">
          {!compare && <button type="button" className="jp-control" aria-pressed={actualSize} onClick={() => setActualSize(!actualSize)}>
            {actualSize ? "Fit to window" : "Actual size"}
          </button>}
          {canNavigate && <button type="button" className="jp-control" onClick={() => move(-1)}>Previous</button>}
          {canNavigate && <span aria-live="polite">{index + 1} of {gallery.items.length}</span>}
          {canNavigate && <button type="button" className="jp-control" onClick={() => move(1)}>Next</button>}
          {canCompare && <button type="button" className="jp-control" onClick={() => setCompare(!compare)}>
            {compare ? "Single image" : "Compare side by side"}
          </button>}
        </div>
      </div>
    </dialog>
  );
}

function UserFlow() {
  const [active, setActive] = useState<string>();
  const [zoomPercent, setZoomPercent] = useState(50);
  const [inView, setInView] = useState(false);
  const diagram = useRef<HTMLDivElement>(null);
  const inspector = useRef<HTMLDivElement>(null);
  const selected = nodes.find(node => node.id === active);
  const related = (direction: 0 | 1) => edges.filter(edge => edge[direction] === active)
    .map(edge => nodes.find(node => node.id === edge[1 - direction])?.label).join(", ");

  useEffect(() => {
    const target = diagram.current;
    if (!target || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setInView(true);
      observer.disconnect();
    }, { threshold: .18 });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return <>
    <section className="jp-section jp-flow-steps" aria-labelledby="jp-steps-title">
      <div className="jp-divider" aria-hidden="true" />
      <h3 id="jp-steps-title" className="jp-artifact-heading" data-motion>User Flow Steps</h3>
      <p className="jp-subtitle">Updating Job Notes — Complete User Journey</p>
      <div className="jp-step-card">
        <h3>Flow Steps</h3>
        <ol>{designProcess.steps.map((step, index) => {
          const node = nodes.find(item => item.step === index + 1)!;
          return <li key={node.id}><button type="button" aria-pressed={active === node.id} onClick={() => {
            setActive(node.id);
            inspector.current?.focus({ preventScroll: true });
            inspector.current?.scrollIntoView({ block: "center", behavior: "instant" });
          }}><span aria-hidden="true">{index + 1}</span><span>{step}</span></button></li>;
        })}</ol>
      </div>
      <div className="jp-divider" aria-hidden="true" />
    </section>
    <section className="jp-section jp-flow" aria-labelledby="jp-flow-title">
      <h3 id="jp-flow-title" className="jp-artifact-heading" data-motion>User Flow Diagram</h3>
      <div className="jp-legend">
        <h3>Legend</h3>
        <ul>{[["decision", "Decision Point"], ["screen", "Screen/Page"], ["terminal", "Start/End"], ["action", "User Action"]].map(([kind, label]) =>
          <li key={kind}><i data-kind={kind} aria-hidden="true" />{label}</li>)}</ul>
      </div>
      <div className="jp-divider" aria-hidden="true" />
      <div className="jp-diagram-toolbar">
        <label htmlFor="jp-flow-zoom">Diagram zoom</label>
        <input id="jp-flow-zoom" type="range" min={25} max={175} step={5} value={zoomPercent}
          aria-valuetext={zoomPercent + "%"} onChange={event => setZoomPercent(event.currentTarget.valueAsNumber)} />
        <output htmlFor="jp-flow-zoom">{zoomPercent}%</output>
      </div>
      <div className="jp-inspector" ref={inspector} tabIndex={-1} aria-live="polite">
        {selected ? <>
          <h3>{selected.label}</h3>
          <p>{selected.description}</p>
          {related(1) && <p><strong>Previous</strong> · {related(1)}</p>}
          {related(0) && <p><strong>Next</strong> · {related(0)}</p>}
        </> : <p>Select a node to inspect its role and connected steps.</p>}
      </div>
      <div className="jp-diagram-scroll" role="region" aria-label="Scrollable notes update diagram" tabIndex={0} ref={diagram}>
        <div className="jp-diagram" data-in-view={inView} style={{ "--jp-zoom": zoomPercent / 100 } as CSSProperties}>
          <svg viewBox="0 0 550 955" aria-hidden="true">
            <path className="jp-column-stub" d="M99 896V951 M300 80V135" />
            {edges.filter(edge => edge[2]).map(([from, to, path], index) => (
              <path key={from + to} d={path} pathLength="1" data-selected={active === from || active === to}
                data-branch={to === "error" ? "no" : from === "error" ? "return" : undefined}
                style={{ "--jp-edge-order": index } as CSSProperties} />
            ))}
            <text x="371" y="630">No</text><text x="265" y="712">Yes</text>
          </svg>
          {nodes.map(node => <button type="button" className="jp-node" key={node.id} data-kind={node.kind}
            aria-pressed={active === node.id} onClick={() => setActive(node.id)}
            style={{ left: `${node.x / 5.5}%`, top: `${node.y / 9.55}%`, width: `${node.width / 5.5}%`, height: `${node.height / 9.55}%` }}>
            {node.step && <small aria-hidden="true">{node.step}</small>}
            <span>{node.label}</span>
          </button>)}
        </div>
      </div>
      <div className="jp-divider" aria-hidden="true" />
    </section>
  </>;
}

type Region = { label: string; description: string; bounds: [number, number, number, number] };
const wireframeRegions: Region[] = [
  ...([["Top left", 4, 24], ["Top right", 50, 24], ["Bottom left", 4, 58], ["Bottom right", 50, 58]] as const).map(([label, x, y]) => ({
    label: `${label} method card`,
    description: "The card-based layout explores multiple ways of capturing job data.",
    bounds: [x, y, 45, 33] as Region["bounds"],
  })),
];
const iterationOneRegions: Region[] = [
  { label: "Manual Entry icon", description: "The brand colors add visual emphasis to the capture methods.", bounds: [11.3, 32, 5.85, 10.9] },
  { label: "Manual Entry card copy", description: "Weighted type introduces hierarchy. Users still didn’t realize where to enter job data or where AI starts.", bounds: [17.7, 31.5, 29.4, 22.4] },
];
const iterationTwoRegions: Region[] = [
  { label: "Primary input field", description: "The primary input gives users a clear starting point using a familiar AI design pattern.", bounds: [2, 25, 93.77, 22.75] },
  { label: "Multi-method input grid", description: "The input grid keeps the other capture methods secondary so users aren’t overwhelmed.", bounds: [2, 52.3, 93.77, 31.74] },
];

function DesignIteration({ iteration, regions, open }: {
  iteration: (typeof iterations)[number]; regions: Region[]; open: OpenGallery;
}) {
  const { id } = iteration;
  const [show, setShow] = useState(true);
  const [active, setActive] = useState<number>();
  return (
    <section className={`jp-section jp-design jp-${id}`} aria-labelledby={`jp-${id}-title`}>
      <h3 id={`jp-${id}-title`} className="jp-artifact-heading" data-motion data-motion-key={id + "-title"}>{iteration.title}</h3>
      <div className="jp-design-figure">
        <button type="button" className="jp-media jp-design-image" aria-label={`Enlarge ${images[id][0]}`} onClick={() => open({ items: [id], index: 0 })}><CaseImage id={id} /></button>
        {show && regions.map(({ label, bounds: [left, top, width, height] }, index) => (
          <button type="button" className="jp-hotspot" key={label} data-wireframe={id === "wireframe"}
            aria-label={label} aria-pressed={index === active}
            style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }}
            onClick={() => setActive(current => current === index ? undefined : index)} />
        ))}
      </div>
      {id === "iteration-two" && <RedesignDecisions detailed />}
      <div className="jp-design-copy" data-motion="fade" data-motion-key={id + "-copy"}>
        <p><strong>Objective</strong> · {iteration.objective}</p>
        {"friction" in iteration && <p><strong className="jp-friction">Friction</strong> · <EditorialCopy value={iteration.friction} /></p>}
        <p><strong>Design decision</strong> · {iteration.decision}</p>
        {"patterns" in iteration && <p><strong>Design pattern</strong> · <EditorialCopy value={iteration.patterns} /></p>}
        {"outcome" in iteration && <p><strong className="jp-observed-outcome">Observed outcome</strong> · <EditorialCopy value={iteration.outcome} /></p>}
      </div>
      <div className="jp-design-controls">
        <button type="button" className="jp-control" aria-pressed={show} onClick={() => { setShow(!show); setActive(undefined); }}>
          {show ? "Hide annotations" : "Show annotations"}
        </button>
        <button type="button" className="jp-control" onClick={() => open({ items: [id], index: 0 })}>Enlarge image</button>
      </div>
      <div aria-live="polite" className="jp-annotation">
        {active !== undefined && <p><strong>{regions[active].label}</strong> · {regions[active].description}</p>}
      </div>
    </section>
  );
}

const iterationRegions = {
  wireframe: wireframeRegions,
  "iteration-one": iterationOneRegions,
  "iteration-two": iterationTwoRegions,
};

export default function JobPipelineCase({ relatedProjects, footer, mode: initialMode = "full" }: {
  relatedProjects: ReactNode; footer: ReactNode; mode?: CaseStudyMode;
}) {
  const reading = useReadingMode(initialMode);
  const [gallery, open] = useState<Gallery>();
  useEffect(() => { document.title = "Job Pipeline — Drew Moody"; }, []);

  const mobileShowcase = (
      <section className="jp-mobile" data-motion="blur" aria-label="Mobile application showcase">
        <img src={overview.mobile} alt="" width="1536" height="1024" decoding="async" />
        <div className="jp-phones">
          {mobileImages.map((id, index) => <button className="jp-media" type="button" key={id}
            aria-label={`Inspect ${images[id][0]}`} onClick={() => open({ items: mobileImages, index })}><CaseImage id={id} /></button>)}
        </div>
      </section>
  );
  const workflow = <>
    <UserFlow />
      {reading.mode === "full" && <section className="jp-section jp-comparison" aria-labelledby="jp-comparison-title">
        <h3 id="jp-comparison-title" className="jp-artifact-heading" data-motion>Submission page progression</h3>
        <p className="jp-progression-copy">{designProcess.progression}</p>
        <div className="jp-divider" aria-hidden="true" />
        <div className="jp-comparison-grid jp-progression-grid" data-motion-group>
          {comparisonImages.map((id, index) => {
            const media = <button className="jp-media" type="button" aria-label={`Enlarge mobile ${images[id][0]}`} onClick={() => open({ items: comparisonImages, index })}>
              <CaseImage id={id} />
            </button>;
            return index === 0
              ? <figure key={id} className="jp-progression-wireframe"><figcaption>{images[id][0]}</figcaption>{media}</figure>
              : <AnnotatedIteration key={id} index={index - 1}>{media}</AnnotatedIteration>;
          })}
        </div>
        <button type="button" className="jp-control" onClick={() => open({ items: comparisonImages, index: 0, compare: true })}>Compare side by side</button>
      </section>}
  </>;

  return (
    <main>
      <div className="jp-mobile-reading-progress" aria-hidden="true"><span /></div>
      <div className="jp-case jp-layout">
        <div className="jp-layout-shell">
          <CaseStudyNavigation {...reading} />
          <CaseStudyContent
          mode={reading.mode}
          hasSwitched={reading.hasSwitched}
          mobileShowcase={mobileShowcase}
          desktopShowcase={
            <button className="jp-media jp-desktop" data-motion="blur" type="button" aria-label="Enlarge the desktop application showcase"
              onClick={() => open({ items: [overview.desktop], index: 0 })}><CaseImage id={overview.desktop} /></button>
          }
          workflow={workflow}
          designIterations={iterations.map(iteration => (
            <DesignIteration key={iteration.id} iteration={iteration} regions={iterationRegions[iteration.id]} open={open} />
          ))}
          relatedProjects={relatedProjects}
          />
        </div>
        {gallery && <Lightbox gallery={gallery} close={() => open(undefined)} />}
      </div>
      {footer}
    </main>
  );
}
