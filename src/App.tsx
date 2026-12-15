import JobPipelineCase from "./job-pipeline/JobPipelineCase";
import { FormEvent, useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import { flushSync } from "react-dom";
import "./contact-footer.css";
import ContactContext from "./ContactContext";
import EmailCopyToast from "./components/EmailCopyToast";
import PortfolioOpening, { shouldPlayPortfolioOpening } from "./components/PortfolioOpening";
import {
  MotionImage,
  usePortfolioScroll,
  useRevealScope,
  useProjectPointer,
  useAnimatedProjectGrid,
  useScrollProgress,
} from "./components/MotionSystem";

const emailAddress = "andrewmoody252525@gmail.com";
const emailHref = "mailto:" + emailAddress;
const linkedInHref = "https://www.linkedin.com/in/andrewlmoody/";

type Project = {
  slug: string;
  title: string;
  type: "Independent" | "Client" | "Student";
  label: string;
  description: string;
  deliverables?: readonly string[];
  visual: "ticket" | "governance" | "law" | "rose" | "mood" | "job-pipeline";
};

const projects: Project[] = [
  { slug: "technician-handoff", title: "Technician Handoff", type: "Independent", label: "Independent concept · Field service", description: "Helping the next technician see what was tried, what’s needed, and where to resume.", visual: "ticket" },
  {
    slug: "governance-alive",
    title: "GovernanceAlive",
    type: "Client",
    label: "Client project · UX research, web design and development",
    description: "I researched and redesigned a five-page CMS website to clarify the offering and make it easier to send an inquiry.",
    deliverables: [
      "Heuristic usability audit",
      "User survey",
      "Video-recorded usability testing",
      "Client proposal",
      "Usability findings presentation",
      "Wireframe redesign",
      "Website development",
      "Website deployment",
    ],
    visual: "governance",
  },
  { slug: "etheridge-law", title: "Etheridge Law PLLC", type: "Client", label: "Client project · UX research and design", description: "Using surveys, a usability review, and a prototype to examine a law firm’s website experience.", visual: "law" },
  { slug: "rose-ordering-system", title: "Rose Ordering System", type: "Student", label: "Student project · Product design", description: "An employee-facing iPad POS designed around speed, familiarity, and error prevention.", visual: "rose" },
  { slug: "mood-events", title: "Mood Ticketing App", type: "Student", label: "Student project · Mobile UX", description: "Event discovery and ticket purchasing for exploratory browsing and fast checkout.", visual: "mood" },
  {
    slug: "job-pipeline", title: "Job Pipeline", type: "Independent", label: "Independent project · Product design",
    description: "An AI-assisted job tracker for capturing opportunities and keeping applications organized.",
    deliverables: ["AI-assisted job capture", "User flow for updating job notes", "Wireframes and design iterations", "Responsive prototype", "Design system and component library"],
    visual: "job-pipeline",
  },
];

const jobPipeline = projects.find(project => project.slug === "job-pipeline")!;
const workInPolish = projects.filter(project => project !== jobPipeline);
const projectStatuses: Record<string, { label: string; notice: string; description: string; activities?: readonly string[] }> = {
  "technician-handoff": {
    label: "Project in progress",
    notice: "Project still in development",
    description: "I’m still designing the technician handoff workflow. I’ll share the case study once I can walk through the decisions and show how the workflow came together.",
    activities: ["Jobs to Be Done", "User flow", "Interactive app", "Visual guide development", "Design system development", "MoSCoW prioritization matrix", "Functional prototype"],
  },
  "governance-alive": {
    label: "Case study being reworked",
    notice: "Case study redesign not ready yet",
    description: "I’ve completed the case study and am reworking it to make the research and redesign decisions easier to follow.",
  },
  "etheridge-law": {
    label: "Research complete · Website in progress",
    notice: "Website redesign in progress",
    description: "I’ve finished the user research and am using what I learned to guide the website redesign.",
    activities: ["User survey", "Heuristic usability audit", "Preference test", "Competitive analysis", "Video-recorded usability testing"],
  },
  "rose-ordering-system": {
    label: "Student project · Case study revision planned",
    notice: "Case study redesign not ready yet",
    description: "I designed this ordering system as a student project. I’ll rework the case study to explain the decisions behind the iPad checkout flow.",
    activities: ["Low-fidelity wireframe", "Mockup", "User flow diagram", "Created without AI"],
  },
  "mood-events": {
    label: "Student project complete · Case study revision planned",
    notice: "Case study redesign not ready yet",
    description: "I completed this ticketing app as a student project. I’ll rework the case study to better explain how the design supports event discovery and checkout.",
    activities: ["User flow", "Wireframe", "High-fidelity prototype", "Designed without AI"],
  },
};

const redirects: Record<string, string> = {
  "rose-ordering-system": "rose-ordering-system",
  "mood-events": "mood-events",
  "website-redesign": "website-redesign",
};

function Arrow() {
  return <span className="arr" aria-hidden="true">→</span>;
}

function LinkButton({ href, children, secondary = false }: { href: string; children: React.ReactNode; secondary?: boolean }) {
  return <a className={`btn ${secondary ? "btn-secondary" : ""}`} href={href}><span>{children}</span><Arrow /></a>;
}

function HomeMonogram({ watermark = false }: { watermark?: boolean }) {
  return <span className={`home-monogram${watermark ? " home-monogram-watermark" : ""}`} aria-hidden="true">
    <img src="/images/drew-brand-reference.png" alt="" />
  </span>;
}

function Brand({ onClick, header = false }: { onClick?: (event: ReactMouseEvent<HTMLAnchorElement>) => void; header?: boolean } = {}) {
  return <a className="brand" href="/" aria-label="Drew Moody, home" onClick={onClick}>{header ? <HomeMonogram /> : <span className="monogram">DM</span>}<span className="brand-name">Drew Moody</span></a>;
}

function Nav({ path, navigate }: { path: string; navigate: (event: ReactMouseEvent<HTMLAnchorElement>) => void }) {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const followLink = (event: ReactMouseEvent<HTMLAnchorElement>) => {
    navigate(event);
    setOpen(false);
  };
  return (
    <nav className="site-nav portfolio-nav" aria-label="Primary navigation" onKeyDown={(event) => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        menuButton.current?.focus();
      }
    }}>
      <Brand onClick={followLink} header />
      <button ref={menuButton} type="button" className="menu-button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls="nav-links">
        <span>{open ? "Close" : "Menu"}</span><span className="menu-icon" aria-hidden="true" />
      </button>
      <div id="nav-links" className={`nav-links ${open ? "open" : ""}`}>
        <a href="/work" aria-current={path === "/work" ? "page" : path === "/project/job-pipeline" ? "location" : undefined} onClick={followLink}>Work</a>
        <a href="/about" aria-current={path === "/about" ? "page" : undefined} onClick={followLink}>About</a>
        <a href="/contact" aria-current={path === "/contact" ? "page" : undefined} onClick={followLink}>Contact</a>
      </div>
    </nav>
  );
}

function Artifact({ kind = "ticket" }: { kind?: Project["visual"] }) {
  if (kind === "ticket") return (
    <div className="artifact ticket-artifact">
      <div className="artifact-bar"><span>Service ticket</span><b>WO-2048</b></div>
      <div className="ticket-title"><small>TERMINAL 04 · OPEN</small><strong>Payment reader offline</strong></div>
      <div className="artifact-rule" />
      <div className="ticket-grid"><span>WHAT I TRIED</span><b>Reseated cable, tested port</b><span>NEXT ACTION</span><b>Replace reader assembly</b></div>
      <div className="ticket-note"><i /> Handoff saved for next technician</div>
    </div>
  );
  if (kind === "governance") return (
    <div className="artifact browser-artifact governance">
      <div className="browser-bar"><i /><i /><i /><span>governancealive.com</span></div>
      <header><b>GovernanceAlive</b><span>Approach &nbsp; Services &nbsp; Contact</span></header>
      <div className="browser-hero"><small>DYNAMIC GOVERNANCE</small><strong>Organizations built to adapt.</strong><span className="artifact-cta">Start a conversation</span></div>
    </div>
  );
  if (kind === "law") return (
    <div className="artifact browser-artifact law">
      <div className="browser-bar"><i /><i /><i /><span>Prototype</span></div>
      <div className="law-nav"><b>ETHERIDGE</b><span>Services &nbsp; Resources &nbsp; Contact</span></div>
      <div className="law-copy"><small>LEGAL GUIDANCE, CLEARLY EXPLAINED</small><strong>A calmer path through complex decisions.</strong><span>Find the right next step with practical information.</span></div>
    </div>
  );
  if (kind === "rose") return (
    <div className="artifact pos-artifact"><aside><b>ROSE</b><span>Tables</span><span className="active">New order</span><span>Checks</span></aside><main><small>TABLE 12 · 4 GUESTS</small><h3>Build the order</h3><div className="food-grid"><i>Salad</i><i>Pasta</i><i>Steak</i><i>Dessert</i></div><span className="artifact-cta">Review order · $84</span></main></div>
  );
  return (
    <div className="artifact phone-artifact"><div className="phone"><small>MOOD</small><h3>What feels right?</h3><div className="event-photo" /><b>Night Market</b><span>Friday · Downtown</span><span className="artifact-cta">Get tickets</span></div><div className="phone behind"><small>CHECKOUT</small><h3>You’re almost there.</h3></div></div>
  );
}

function Hero() {
  return (
    <section className="home-intro" aria-labelledby="home-title">
      <HomeMonogram watermark />
      <div className="home-shell home-intro-layout">
        <div className="home-intro-copy">
          <p className="home-role"><span>Drew Moody · <strong>UX designer</strong></span></p>
          <h1 id="home-title">When the pieces<br className="home-title-break" /> start to connect<span>.</span></h1>
          <p className="home-summary">I started out servicing payment terminals. Today I design workflows and websites that give people the context to make their next move.</p>
          <a className="home-action" href="/work">Explore selected work <span aria-hidden="true">→</span></a>
        </div>
        <figure className="home-portrait">
          <div className="home-portrait-frame">
            <img src="/images/drew-home-portrait.png" alt="Drew Moody" width="1086" height="1448" fetchPriority="high" />
          </div>
          <figcaption><span className="home-location-pin" aria-hidden="true" />Raleigh, North Carolina</figcaption>
        </figure>
      </div>
    </section>
  );
}

const projectThumbnails: Record<string, string> = {
  "technician-handoff": "/images/project-thumb-technician-handoff.png",
  "etheridge-law": "/images/project-thumb-etheridge-law.png",
  "governance-alive": "/images/project-thumb-governance-alive.png",
  "mood-events": "/images/project-thumb-mood-events.png",
  "rose-ordering-system": "/images/project-thumb-rose-ordering-system.png",
};

function ProjectVisual({ project }: { project: Project }) {
  const thumbnail = projectThumbnails[project.slug];
  if (thumbnail || project === jobPipeline) {
    return <div className={`project-media${thumbnail ? " project-media-thumbnail" : ""}`} data-project-visual>
      <div className="project-media-layer" data-project-layer>
        {thumbnail ? <img src={thumbnail} alt="" width="309" height="149" loading="lazy" decoding="async" /> :
          <img className="size-full object-cover" src="/images/job-pipeline/mobile.webp" alt="Four Job Pipeline mobile screens" width="1536" height="1024" loading="lazy" />}
      </div>
    </div>;
  }
  return <div className={`project-media media-${project.visual}`}><Artifact kind={project.visual} /></div>;
}

function ProjectDeliverables({ project, expanded, onToggle }: { project: Project; expanded: boolean; onToggle: () => void }) {
  const listId = `deliverables-${project.slug}`;
  const items = project.deliverables ?? projectStatuses[project.slug]?.activities ?? [];

  return <div className="project-deliverables-disclosure">
    <button type="button" className="project-deliverables-toggle" aria-expanded={expanded} aria-controls={listId}
      aria-label={`${project.title} deliverables`} onClick={onToggle}>
      Deliverables <span className="project-deliverables-chevron" aria-hidden="true" />
    </button>
    <div className="project-deliverables-panel" id={listId} data-expanded={expanded} aria-hidden={!expanded}>
      <div><ul className="project-deliverables">{items.map(item => <li key={item}>{item}</li>)}</ul></div>
    </div>
  </div>;
}

function ProjectCard({ project, exiting, onOpen }: { project: Project; exiting: boolean; onOpen: (project: Project) => void }) {
  const [expanded, setExpanded] = useState(false);
  const status = projectStatuses[project.slug].label;
  const openCard = () => {
    if (expanded) onOpen(project);
    else setExpanded(true);
  };
  return (
    <div className="card-reveal" data-work-project={project.slug} inert={exiting}>
      <div className="work-card-entrance">
        <div className="project-card project-card-polish">
          <div className="project-card-image">
            <ProjectVisual project={project} />
            <button type="button" className="project-status-trigger" aria-label={expanded ? `Open ${project.title} case study status` : `Show ${project.title} deliverables`}
              aria-haspopup={expanded ? "dialog" : undefined} onClick={openCard} />
          </div>
          <div className="project-body">
            <p className="project-label">{project.label}</p>
            <h3>{project.title}</h3>
            <ProjectDeliverables project={project} expanded={expanded} onToggle={() => setExpanded(value => !value)} />
            <button type="button" className="text-link project-status-action" aria-label={`${project.title} case study status`}
              aria-describedby={`status-note-${project.slug}`} aria-haspopup={expanded ? "dialog" : undefined} onClick={openCard}>Case study status <Arrow /></button>
          </div>
          <span className="project-status-note" id={`status-note-${project.slug}`}>{status}</span>
        </div>
      </div>
    </div>
  );
}

function SectionHeading({ label, title, copy }: { label: string; title: string; copy?: string }) {
  return <div className="section-heading"><div data-motion-group><p className="eyebrow">{label}</p><h2>{title}</h2></div>{copy && <p data-motion="blur">{copy}</p>}</div>;
}

const featuredWork = [
  {
    project: jobPipeline,
    prompt: "How do you keep track of a job search without turning it into a second job?",
    contribution: "I designed an AI-assisted tracker that brings saved jobs, application details, and next steps into one place.",
  },
  {
    project: projects[0],
    prompt: "What does the next technician need to know?",
    contribution: "I designed a service-ticket workflow that carries the previous visit’s findings and the next action into the next technician’s hands.",
  },
  {
    project: projects[1],
    prompt: "How can visitors find their way to an inquiry?",
    contribution: "I designed and built a five-page CMS website that explains the organization’s work and gives prospective clients an inquiry form.",
  },
];

function SelectedWork() {
  const workRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(featuredWork[0].project.slug);
  const [preview, setPreview] = useState<Project>();
  const hoverTimer = useRef<number>(0);
  const opener = useRef<HTMLButtonElement>(null);
  useProjectPointer(workRef);

  function cancelHover() {
    window.clearTimeout(hoverTimer.current);
  }

  function openStatus(project: Project, button: HTMLButtonElement) {
    cancelHover();
    opener.current = button;
    setPreview(project);
  }

  useEffect(() => cancelHover, []);

  useEffect(() => {
    const section = workRef.current;
    if (!section || !("IntersectionObserver" in window)) return;
    const chapters = section.querySelectorAll<HTMLElement>(".home-project");
    let progress: IntersectionObserver;
    const followViewport = () => {
      progress?.disconnect();
      const top = Math.round(innerHeight * .3);
      const bottom = Math.round(innerHeight * .5);
      progress = new IntersectionObserver((entries) => {
        const current = entries.find((entry) => entry.isIntersecting);
        if (current) setActive(current.target.id.replace(/^featured-/, ""));
      }, { rootMargin: `-${top}px 0px -${bottom}px 0px` });
      chapters.forEach((chapter) => progress.observe(chapter));
    };
    const wide = matchMedia("(min-width: 901px)").matches;
    const arrival = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        (entry.target as HTMLElement).dataset.arrived = "";
        arrival.unobserve(entry.target);
      }
    }, { threshold: wide ? .5 : .18 });
    followViewport();
    addEventListener("resize", followViewport);
    chapters.forEach((chapter) => arrival.observe(chapter));
    return () => {
      progress.disconnect();
      arrival.disconnect();
      removeEventListener("resize", followViewport);
    };
  }, []);

  return (
    <section ref={workRef} className="home-work home-shell" id="selected-work" aria-labelledby="home-work-title" tabIndex={-1}>
      <div className="home-section-heading">
        <h2 id="home-work-title">Selected work</h2>
        <a className="home-text-link" href="/work">View all projects <span aria-hidden="true">↗</span></a>
      </div>
      <div className="home-work-layout">
        <div className="home-work-picker" aria-label="Featured projects">
          {featuredWork.map(({ project }) => project === jobPipeline ? (
            <a key={project.slug} href={`#featured-${project.slug}`}
              aria-current={active === project.slug ? "location" : undefined}
              onClick={() => setActive(project.slug)}>
              <span className="home-index-marker" aria-hidden="true" />
              <span>{project.title}<small>{project.label}</small></span>
            </a>
          ) : <button type="button" className="home-picker-pending" key={project.slug} data-active={active === project.slug}
            aria-haspopup="dialog" aria-describedby={`home-status-${project.slug}`}
            onPointerEnter={(event) => {
              if (event.pointerType !== "mouse" || preview || opener.current === event.currentTarget) return;
              const button = event.currentTarget;
              cancelHover();
              hoverTimer.current = window.setTimeout(() => openStatus(project, button), 1600);
            }}
            onPointerLeave={(event) => {
              cancelHover();
              if (!preview && opener.current === event.currentTarget) opener.current = null;
            }}
            onClick={(event) => openStatus(project, event.currentTarget)}>
            <span className="home-index-marker" aria-hidden="true" />
            <span>{project.title}<small>{project.label}</small></span>
            <span className="project-status-note" role="tooltip" id={`home-status-${project.slug}`}>
              {project.slug === "technician-handoff" ? "Project in progress" : "Case study complete · Revision underway"}
            </span>
          </button>)}
        </div>
        <div className="home-work-chapters">
          {featuredWork.map(({ project, prompt, contribution }) => (
            <article className={`home-project${project === jobPipeline ? "" : " home-project-pending"}`} id={`featured-${project.slug}`} key={project.slug}
              aria-labelledby={`featured-title-${project.slug}`} tabIndex={-1}>
              <div className="home-project-copy">
                <h3 id={`featured-title-${project.slug}`}>{project.title}</h3>
                <p className="home-project-role">{project.label}</p>
                <p className="home-project-question">{prompt}</p>
                <p>{contribution}</p>
                {project === jobPipeline ? <a className="home-text-link" href="/project/job-pipeline">Read the case study <span aria-hidden="true">↗</span></a> : <p className="home-project-status">{projectStatuses[project.slug].label}</p>}
              </div>
              <figure className="home-project-figure">
                {project === jobPipeline ? <a className={`home-project-visual home-project-visual-${project.visual}`}
                  href={`/project/${project.slug}`} data-project-visual aria-label={`Open the ${project.title} case study`}>
                  <div className="home-project-layer" data-project-layer>
                    <img src="/images/job-pipeline/mobile.webp" alt="Four Job Pipeline mobile screens" loading="lazy" width="1536" height="1024" />
                  </div>
                  <span className="home-project-cursor" data-project-cursor aria-hidden="true">View case study ↗</span>
                </a> : <div className={`home-project-visual home-project-visual-${project.visual}`} data-project-visual>
                  <div className="home-project-layer" data-project-layer>{projectThumbnails[project.slug] ? (
                    <img src={projectThumbnails[project.slug]} alt="" loading="lazy" decoding="async" width="309" height="149" />
                  ) : <Artifact kind={project.visual} />}</div>
                  <span className="project-status-note" aria-hidden="true">{projectStatuses[project.slug].label}</span>
                </div>}
                <figcaption>{project.visual === "governance" ? "GovernanceAlive website project" : project.visual === "ticket" ? "Service-ticket handoff concept" : "Job Pipeline mobile app"}</figcaption>
              </figure>
            </article>
          ))}
        </div>
      </div>
      <ProjectStatusDialog preview={preview} onClose={() => {
        setPreview(undefined);
        opener.current?.focus({ preventScroll: true });
      }} />
    </section>
  );
}

function Footer() {
  return <footer><div data-motion-group><p className="eyebrow">Let’s make the next step clearer.</p><h2>Have a problem worth untangling?</h2></div><a className="footer-email" data-motion="blur" href={emailHref}>{emailAddress} <Arrow /></a><div className="footer-bottom"><Brand /><a href={linkedInHref} target="_blank" rel="noreferrer">LinkedIn ↗</a><span>© {new Date().getFullYear()} Drew Moody</span></div></footer>;
}

function Home() {
  useEffect(() => { document.title = "Drew Moody — UX Designer"; }, []);
  return (
    <div className="home-page">
      <main>
        <Hero />
        <SelectedWork />
        <section className="home-about home-shell" aria-labelledby="home-about-title">
          <h2 id="home-about-title">What the field taught me.</h2>
          <div>
            <p>At NCR, the work often started with someone else’s service notes. A useful handoff told me what had been tried, what was still unknown, and where to pick up.</p>
            <p>I bring that habit to UX. First I find where people are missing context. Then I design the interface or workflow that helps them act on it.</p>
            <a className="home-text-link" href="/about">More about my background <span aria-hidden="true">↗</span></a>
          </div>
        </section>
      </main>
      <footer className="home-footer">
        <div data-motion-group><h2>Where does your workflow get stuck?</h2></div>
        <a className="footer-email" data-motion="blur" href={emailHref}>Email Drew <span aria-hidden="true">↗</span></a>
        <div className="footer-bottom">
          <a href={linkedInHref} target="_blank" rel="noreferrer">LinkedIn <span aria-hidden="true">↗</span></a>
          <a href="/contact">Contact page <span aria-hidden="true">↗</span></a>
        </div>
      </footer>
    </div>
  );
}

const workCategories = ["All", "Client", "Student", "Independent"] as const;
type WorkCategory = (typeof workCategories)[number];

function ProjectStatusDialog({ preview, onClose }: { preview: Project | undefined; onClose: () => void }) {
  const status = preview && projectStatuses[preview.slug];
  const activities = status?.activities ?? preview?.deliverables;
  const dialog = useRef<HTMLDialogElement>(null);

  const closing = useRef(false);
  useLayoutEffect(() => {
    if (preview && !dialog.current?.open) dialog.current?.showModal();
  }, [preview]);

  const dismiss = () => {
    const panel = dialog.current;
    if (!panel || closing.current) return;
    closing.current = true;
    panel.dataset.closing = "";
    const finish = () => panel.close();
    const exit = panel.getAnimations({ subtree: true }).find(animation => (animation as CSSAnimation).animationName === "polish-exit");
    if (exit) void exit.finished.then(finish, finish);
    else finish();
  };
  return (
      <dialog ref={dialog} className="project-polish-dialog" aria-labelledby="polish-title" aria-describedby="polish-notice polish-description"
        onCancel={(event) => { event.preventDefault(); dismiss(); }}
        onClick={(event) => { if (event.target === event.currentTarget) dismiss(); }}
        onClose={() => { closing.current = false; delete dialog.current?.dataset.closing; onClose(); }}>
        <div className="project-polish-panel">
          <button className="project-polish-close" type="button" aria-label="Close case study status" onClick={dismiss} autoFocus>×</button>
          <p className="project-label">{status?.label}</p>
          <h2 id="polish-title">{preview?.title}</h2>
          <p id="polish-notice" className="project-polish-notice">{status?.notice}</p>
          <p id="polish-description">{status?.description}</p>
          {activities && (
            <ul className="project-deliverables">{activities.map(item => <li key={item}>{item}</li>)}</ul>
          )}
          <p className="project-polish-update">Email me and I can let you know when the case study is ready.</p>
          <div className="project-polish-actions">
            <LinkButton href="/project/job-pipeline">View a Different Case Study</LinkButton>
            <LinkButton href={emailHref} secondary>Copy my email</LinkButton>
          </div>
        </div>
      </dialog>
  );
}

function Work() {
  const { grid, category, ids, select } = useAnimatedProjectGrid<WorkCategory>("All", workInPolish);
  const workIndex = useRef<HTMLElement>(null);
  useProjectPointer(workIndex);
  const [preview, setPreview] = useState<Project>();
  useEffect(() => { document.title = "Work — Drew Moody"; }, []);
  const [featuredExpanded, setFeaturedExpanded] = useState(false);
  const matches = workInPolish.filter((project) => category === "All" || project.type === category);
  const showJobPipeline = category === "All" || category === jobPipeline.type;
  const matchCount = matches.length + Number(showJobPipeline);
  return (
    <main className="page-shell work-page">
      <header className="page-intro" data-motion-group="blur"><p className="eyebrow">Work index</p><h1>Projects grounded in <em className="work-headline-accent">real decisions.</em></h1><p>From service workflows to client sites, each project makes the path ahead easier to see.</p></header>
      <section ref={workIndex} className="work-index" aria-label="Projects">
        {showJobPipeline && <div className="work-featured-reveal" data-motion="blur"><div className="work-featured project-card">
          <ProjectVisual project={jobPipeline} />
          <div className="project-body">
            <p className="project-label">Featured case study</p>
            <h2>{jobPipeline.title}</h2>
            <p>{jobPipeline.description}</p>
            <ProjectDeliverables project={jobPipeline} expanded={featuredExpanded} onToggle={() => setFeaturedExpanded(value => !value)} />
            <a className="text-link work-featured-link" href="/project/job-pipeline" aria-label="Read the Job Pipeline case study">Read the case study <Arrow /></a>
          </div>
        </div></div>}
        <h2 className="work-more-title" id="more-projects" tabIndex={-1} data-motion="blur">More projects</h2>
        <div className="filters" role="group" aria-label="Filter projects" data-motion="blur">
          {workCategories.map((item) => (
            <button type="button" key={item} aria-pressed={category === item} onClick={() => select(item)}>{item}</button>
          ))}
        </div>
        <p className="sr-only" role="status">{matchCount} {matchCount === 1 ? "project" : "projects"} shown.</p>
        <div className="project-grid" ref={grid}>
          {workInPolish.filter((project) => ids.includes(project.slug)).map((project) => (
            <ProjectCard project={project} exiting={!matches.includes(project)} key={project.slug} onOpen={setPreview} />
          ))}
        </div>
      </section>
      <ProjectStatusDialog preview={preview} onClose={() => setPreview(undefined)} />
      <Footer />
    </main>
  );
}

function About() {
  useEffect(() => { document.title = "About — Drew Moody"; }, []);
  return <>
    <main className="about-page">
      <header className="about-hero">
        <div data-motion-group>
          <p className="eyebrow">About Drew</p>
          <h1>I design for the moments between <em>“I found it” and “I can act.”</em></h1>
        </div>
        <div className="portrait-frame" data-motion="media">
          <MotionImage src="/images/drew-headshot.png" alt="Drew Moody" loading="eager" />
          <span>UX Designer · Atlanta, GA</span>
        </div>
      </header>

      <section className="about-narrative" aria-label="My background and approach">
        <article className="narrative-row" data-motion-group>
          <h2 className="narrative-heading">From field work to <span>problem solving.</span></h2>
          <div className="narrative-copy">
            <p>As a field technician at NCR, I used a range of <strong>apps and websites</strong> daily to <strong className="emphasis-primary">diagnose issues, find root causes, and solve real problems.</strong></p>
            <p>That hands-on, solution-focused mindset still shapes how I design today.</p>
          </div>
        </article>
        <article className="narrative-row" data-motion-group>
          <h2 className="narrative-heading">Learning the <span>discipline.</span></h2>
          <div className="narrative-copy">
            <p>I earned an M.S. in <strong className="emphasis-primary">User Experience</strong> from Arizona State University.</p>
            <p>My work spans <strong>research, design, prototyping, and implementation</strong> to create clear, useful experiences that support better decisions.</p>
          </div>
        </article>
        <article className="narrative-row" data-motion-group>
          <h2 className="narrative-heading">A passion for <span>accelerated learning.</span></h2>
          <div className="narrative-copy">
            <p>I love getting up to speed quickly, <strong>exploring new ideas and tools,</strong> and <strong className="emphasis-primary">turning knowledge into practical solutions.</strong></p>
            <p>Curiosity and continuous learning drive how I approach design.</p>
          </div>
        </article>
      </section>
    </main>
    <ContactFooter compact />
  </>;
}

function ContactOrbit() {
  const orbit = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const element = orbit.current;
    if (!element || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return <figure className="contact-visual">
    <div ref={orbit} className="contact-orbit" data-orbit-running={inView && !paused} aria-hidden="true">
      <svg className="contact-logo-filter" width="0" height="0" focusable="false"><defs>
        <filter id="contact-dark-monogram" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="-.55 .55 0 0 1  -2.2 2.2 0 0 1  -2.1 2.1 0 0 1  0 -1.25 0 0 1.15" />
        </filter>
      </defs></svg>
      <div className="contact-orbit-glow" />
      <div className="contact-orbit-rings" data-motion="fade">
        <div className="contact-orbit-ring contact-orbit-outer"><div className="contact-orbit-rotor"><i /></div></div>
        <div className="contact-orbit-ring contact-orbit-middle"><div className="contact-orbit-rotor"><i /></div></div>
        <div className="contact-orbit-ring contact-orbit-inner"><div className="contact-orbit-rotor"><i /></div></div>
      </div>
      <div className="contact-orbit-mark" data-motion="fade"><HomeMonogram /></div>
    </div>
    <figcaption>Open to a conversation</figcaption>
    <button className="contact-orbit-toggle" type="button" onClick={() => setPaused(value => !value)}>{paused ? "Resume motion" : "Pause motion"}</button>
  </figure>;
}

function ContactFooter({ compact = false }: { compact?: boolean } = {}) {
  return <footer className={`contact-footer${compact ? " contact-footer-compact" : ""}`} id="contact-options" aria-labelledby="contact-footer-title" tabIndex={-1}>
    <div className="contact-footer-layout">
      <div className="contact-footer-profile" data-motion="fade">
        <p className="contact-footer-name">Drew Moody</p>
        <h2 id="contact-footer-title">Let’s <em>connect.</em></h2>
        <p className="contact-footer-description">I’m always open to discussing design, collaboration, or new opportunities.</p>
        <div className="contact-footer-portrait">
          <span aria-hidden="true" />
          <img src="/images/drew-linkedin-portrait.png" alt="Drew Moody" width="156" height="156" loading="lazy" />
        </div>
      </div>
      <div className="contact-footer-actions" data-motion-group>
        <div><a className="contact-footer-option contact-footer-email" href={emailHref}>
          <span className="contact-footer-icon" aria-hidden="true"><img src="/images/contact-footer-email.svg" alt="" width="48" height="40" /></span>
          <div className="contact-footer-copy"><span>Email</span><h3>Send a message.</h3><p>Start a conversation directly in my inbox.</p></div>
          <span className="contact-footer-arrow"><Arrow /></span>
        </a></div>
        <div><a className="contact-footer-option contact-footer-linkedin" href={linkedInHref} target="_blank" rel="noreferrer">
          <span className="contact-footer-icon contact-footer-linkedin-icon" aria-hidden="true">in</span>
          <div className="contact-footer-copy"><span>LinkedIn</span><h3>Connect professionally.</h3><p>View my experience and let’s stay in touch.</p></div>
          <span className="contact-footer-arrow"><Arrow /></span>
          <HomeMonogram />
        </a></div>
      </div>
    </div>
    <div className="contact-footer-meta"><span>© {new Date().getFullYear()} Drew Moody</span><span>Strategy. Design. Impact.</span></div>
  </footer>;
}

function Contact() {
  useEffect(() => { document.title = "Contact — Drew Moody"; }, []);
  return <main className="page-shell contact-page">
    <section className="contact-hero" aria-labelledby="contact-heading">
      <div className="contact-intro" data-motion-group>
        <p className="eyebrow">Contact Drew</p>
        <h1 id="contact-heading">Let’s make the next step <em>clearer.</em></h1>
        <p>If you’re working through a complex workflow, a website that needs clarity, or a research question worth making concrete, start with a note.</p>
        <div><a className="contact-cta" href="#contact-options"><span>Let’s talk</span><span className="contact-cta-cue" aria-hidden="true">↓</span></a></div>
      </div>
      <ContactOrbit />
    </section>
    <ContactContext />
    <ContactFooter />
  </main>;
}

type Handoff = { done: string; next: string; needed: string; fallback: string };
function HandoffDemo() {
  const [view, setView] = useState<"outgoing" | "incoming">("outgoing");
  const [saved, setSaved] = useState<Handoff | null>(null);
  const [form, setForm] = useState<Handoff>({ done: "Reseated cable and tested port 3", next: "Replace the payment reader assembly", needed: "Reader assembly P/N 9001", fallback: "Move payment to terminal 03" });
  const submit = (e: FormEvent) => { e.preventDefault(); setSaved(form); setView("incoming"); };
  return <div className="demo-shell">
    <div className="demo-top"><div><span className="demo-label">INTERACTIVE CONCEPT</span><b>Demo ticket · WO-2048</b></div><div className="segmented">{(["outgoing", "incoming"] as const).map((v) => <button key={v} aria-pressed={view === v} onClick={() => setView(v)}>{v === "outgoing" ? "Outgoing technician" : "Incoming technician"}</button>)}</div></div>
    {view === "outgoing" ? <form onSubmit={submit} className="handoff-form motion-content-swap">{([["done", "What was done"], ["next", "Next action"], ["needed", "Needed information or parts"], ["fallback", "Fallback steps"]] as const).map(([key, label]) => <label key={key}><span>{label}</span><textarea value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} /></label>)}<button className="save-button" type="submit">Save handoff <Arrow /></button></form> : <div className="incoming-view motion-content-swap">{saved ? <><div className="handoff-author" role="status"><span>DM</span><div><b>Saved handoff</b><small>Alex R. · Today, 2:40 PM</small></div></div>{Object.entries(saved).map(([key, value]) => <div className="saved-row" key={key}><span>{({ done: "WHAT WAS DONE", next: "NEXT ACTION", needed: "NEEDED", fallback: "FALLBACK" } as Record<string, string>)[key]}</span><b>{value}</b></div>)}</> : <div className="empty-state"><b>No handoff saved yet</b><p>Switch to the outgoing technician view and save a note to see it here.</p><button onClick={() => setView("outgoing")}>Create handoff</button></div>}</div>}
  </div>;
}

const caseData: Record<string, { title: string; label: string; subtitle: string; visual: Project["visual"]; chapters: [string, string][]; overview: [string, string][]; next: string }> = {
  "governance-alive": { title: "GovernanceAlive", label: "Client project · Web design and development", subtitle: "A five-page CMS website designed and built to make the organization’s offer and path to inquiry easier to understand.", visual: "governance", chapters: [["overview", "Overview"], ["journey", "Inquiry path"], ["delivery", "Delivery"]], overview: [["Role", "Designer & developer"], ["Scope", "Five-page CMS website"], ["Key flow", "Page to inquiry"], ["Status", "Delivered client site"]], next: "etheridge-law" },
  "website-redesign": { title: "Governance Alive Website Redesign", label: "Paid student contract · UX design", subtitle: "Research and redesign work focused on understanding the offering, navigating the site, and taking action.", visual: "governance", chapters: [["overview", "Overview"], ["journey", "Research direction"], ["delivery", "Design response"]], overview: [["Role", "UX Designer"], ["Year", "2024"], ["Phase", "Research & redesign"], ["Focus", "Clarity and action"]], next: "etheridge-law" },
  "etheridge-law": { title: "Etheridge Law PLLC", label: "Client project · UX research and design", subtitle: "A concise research and design engagement using surveys, a usability review, and a prototype to examine the website experience.", visual: "law", chapters: [["overview", "Overview"], ["journey", "Research"], ["delivery", "Prototype"]], overview: [["Role", "UX research & design"], ["Methods", "Survey and usability review"], ["Output", "Website prototype"], ["Focus", "Finding a clear next step"]], next: "rose-ordering-system" },
  "rose-ordering-system": { title: "Rose Ordering System", label: "Student project · Product design", subtitle: "An employee-facing iPad POS concept for faster, more familiar order entry with fewer avoidable errors during a busy shift.", visual: "rose", chapters: [["overview", "Overview"], ["journey", "Order flow"], ["delivery", "Design decisions"]], overview: [["Role", "UX Designer"], ["Year", "2024"], ["Platform", "Employee-facing iPad"], ["Focus", "Speed and error prevention"]], next: "mood-events" },
  "mood-events": { title: "Mood Ticketing App", label: "Student project · Mobile UX", subtitle: "A mobile event-discovery and ticket-purchasing experience where exploratory and direct paths converge at checkout.", visual: "mood", chapters: [["overview", "Overview"], ["journey", "Two paths"], ["delivery", "Checkout"]], overview: [["Role", "UX Designer"], ["Year", "2024"], ["Platform", "Mobile"], ["Focus", "Discovery to purchase"]], next: "technician-handoff" },
};

function ChapterNav({ chapters }: { chapters: [string, string][] }) {
  const [active, setActive] = useState(chapters[0][0]);
  const ref = useRef<HTMLElement>(null);
  const [entered, setEntered] = useState(false);
  useEffect(() => {
    const sections = chapters.flatMap(([id]) => {
      const element = document.getElementById(id);
      return element ? [{ id, element }] : [];
    });
    let offsets: { id: string; top: number }[] = [];
    let offset = 0;
    const update = () => {
      const reference = window.scrollY + offset;
      const current = offsets.reduce<string | undefined>((id, section) => section.top < reference ? section.id : id, undefined);
      setActive(current ?? chapters[0][0]);
    };
    const measure = () => {
      const top = window.scrollY;
      offset = window.innerHeight * .35;
      offsets = sections.map(({ id, element }) => ({ id, top: element.getBoundingClientRect().top + top }));
      update();
    };
    const layout = document.querySelector(".case-page");
    const resize = layout && "ResizeObserver" in window ? new ResizeObserver(measure) : null;
    if (layout) resize?.observe(layout);
    sections.forEach(({ element }) => resize?.observe(element));
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", measure);
    measure();
    return () => {
      resize?.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", measure);
    };
  }, [chapters]);
  useEffect(() => {
    const element = ref.current;
    if (!element || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setEntered(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setEntered(true);
      observer.disconnect();
    }, { rootMargin: "0px 0px -20px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return <div className="chapter-wrap"><nav ref={ref} className={`chapter-nav ${entered ? "chapter-entered" : ""}`} aria-label="Case study chapters">{chapters.map(([id, title], i) => <a href={`#${id}`} key={id} className={active === id ? "active" : ""} aria-current={active === id ? "location" : undefined}><span>{String(i + 1).padStart(2, "0")}</span>{active === id && <b>{title}</b>}</a>)}</nav></div>;
}

function Exhibit({ children, label }: { children: React.ReactNode; label: string }) {
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();
  return (
    <>
      <button type="button" ref={trigger} className="exhibit-button" onClick={() => dialog.current?.showModal()} aria-label={`Expand ${label}`}>
        {children}<span>Expand artifact ↗</span>
      </button>
      <dialog ref={dialog} className="lightbox" aria-label={label}
        onClose={() => trigger.current?.focus({ preventScroll: true })}
        onClick={(event) => { if (event.target === event.currentTarget) close(); }}>
        <button type="button" className="lightbox-close" autoFocus onClick={close} aria-label="Close viewer">×</button>
        <div className="lightbox-artifact">{children}</div>
      </dialog>
    </>
  );
}

function StandardCase({ slug, data }: { slug: string; data: (typeof caseData)[string] }) {
  useEffect(() => { document.title = `${data.title} — Drew Moody`; }, [data]);
  const next = projects.find((p) => p.slug === data.next)!;
  const journeyCopy: Record<string, [string, string]> = {
    "governance-alive": ["A direct path to inquiry", "The site moves from a clear description of the organization’s work to a focused intake form. The CMS gives the client a maintainable way to keep core page content current."],
    "website-redesign": ["Clarify the offer, then the action", "The published case identified difficulty understanding the offering, navigating the site, and knowing what to do next. The redesign phase treated those as connected parts of one journey."],
    "etheridge-law": ["Research before revision", "Surveys and a usability review created a grounded way to examine the existing experience. The prototype translates supported observations into a more deliberate information path."],
    "rose-ordering-system": ["Two taps closer to service", "The order-entry flow prioritizes familiar categories, a persistent check context, and a review step before submission—supporting speed without hiding error prevention."],
    "mood-events": ["Explore or move fast", "People can browse by mood and event, or move directly toward a known choice. Both paths converge on the same legible purchase flow."],
  };
  return <main className="case-page"><CaseHeader data={data} /><ChapterNav chapters={data.chapters} /><article>
    <section id="overview" className="case-section overview-section"><div className="reading" data-motion-group><p className="eyebrow">01 · Overview</p><h2>A focused view of the work.</h2></div><div className="overview-grid" data-motion-group>{data.overview.map(([key, value]) => <div key={key}><span>{key}</span><b>{value}</b></div>)}</div></section>
    <section id="journey" className="case-section feature-section"><div className="reading" data-motion-group><p className="eyebrow">02 · {data.chapters[1][1]}</p><h2>{journeyCopy[slug][0]}</h2><p>{journeyCopy[slug][1]}</p></div><Exhibit label={`${data.title} project artifact`}><div className="wide-artifact" data-motion="artifact"><Artifact kind={data.visual} /></div></Exhibit></section>
    <section id="delivery" className="case-section delivery-section"><div className="reading" data-motion-group><p className="eyebrow">03 · {data.chapters[2][1]}</p><h2>{slug.includes("governance") ? "A useful foundation, ready to maintain." : "A prototype that makes the idea concrete."}</h2><p>{slug === "governance-alive" ? "The five-page CMS site and intake form were delivered as the client-facing implementation." : "This project is presented for what it produced: a designed workflow and prototype, not a claim of measured business outcomes."}</p></div></section>
    <a className="next-project" data-motion="blur" href={`/project/${next.slug}`}><span>Next project</span><strong>{next.title}</strong><Arrow /></a>
  </article><Footer /></main>;
}

const gaImages = Array.from({ length: 8 }, (_, i) => `/images/governancealive/project-03-step-${String(i + 1).padStart(2, "0")}.png`);
const gaCaptions = [
  "Project brief defining the original research and redesign scope.",
  "Heuristic evaluation documenting navigation and contact-form concerns.",
  "Survey artifact used by Team B during the research phase.",
  "Personas representing distinct visitor needs and paths.",
  "Usability testing artifact documenting the contact-form task.",
  "Mid-fidelity concepts exploring hierarchy and calls to action.",
  "High-fidelity prototype created during the redesign phase.",
  "Proposal presentation documenting approval for continued work.",
];

function GaImage({ step, alt, className = "" }: { step: number; alt: string; className?: string }) {
  return <MotionImage className={className} src={gaImages[step - 1]} alt={alt} loading={step === 7 ? "eager" : "lazy"} />;
}

function GovernanceMetric() {
  const baseline = 10;
  const target = 80;
  const difference = target - baseline;
  const ref = useRef<HTMLElement>(null);
  const progress = useScrollProgress(ref);
  const current = baseline + difference * progress;
  return <section ref={ref} className="ga-metric" aria-labelledby="ga-metric-title">
    <div className="ga-metric-layout"><div>
      <small>GovernanceAlive · Usability study</small>
      <h2 id="ga-metric-title">Finding the contact form</h2>
      <strong className="ga-metric-number" aria-hidden="true">+{Math.round(current - baseline)} pp</strong>
      <strong>Illustrative target: +{difference} percentage points</strong>
      <p>Original study: two of twenty participants completed the task. The redesign includes a consultation call to action. A follow-up task test would measure its effect.</p>
      <div className="ga-chart" role="group" aria-label="Task success rates, zero to one hundred percent">
        <p>Measured baseline · {baseline}%</p><div className="ga-track" aria-hidden="true"><span className="ga-fill" style={{ transform: `scaleX(${baseline / 100})` }} /></div>
        <p>Illustrative target · {target}%</p><div className="ga-track" aria-hidden="true"><span className="ga-fill ga-goal" style={{ transform: `scaleX(${current / 100})` }} /></div>
      </div>
    </div><figure data-motion="media"><GaImage step={7} alt="High-fidelity GovernanceAlive homepage prototype with a prominent consultation call to action" /><figcaption>High-fidelity prototype from the redesign phase.</figcaption></figure></div>
  </section>;
}

function ResearchCounts() {
  const ref = useRef<HTMLDivElement>(null);
  const totals = [20, 8, 15];
  const progress = useScrollProgress(ref);
  const counts = totals.map((total) => Math.round(total * progress));
  return <div ref={ref} className="ga-counts" data-motion-group>{[["participants", "Participants in the original study"], ["tasks tested", "Tasks included in the study"], ["issues identified", "Issues documented by the team"]].map(([label, copy], i) => <article key={label}><strong aria-hidden="true">{counts[i]}</strong><span className="sr-only">{totals[i]}</span><h3>{label}</h3><p>{copy}</p></article>)}</div>;
}

function GaGallery() {
  const [active, setActive] = useState(0);
  const advance = (delta: number) => setActive((index) => (index + delta + gaImages.length) % gaImages.length);
  return <div className="ga-gallery" data-motion="media" tabIndex={0} onKeyDown={(e) => { if (e.key === "ArrowRight") advance(1); if (e.key === "ArrowLeft") advance(-1); }} aria-label="GovernanceAlive process artifact gallery. Use left and right arrow keys to navigate.">
    <Exhibit label={`GovernanceAlive process artifact ${active + 1}`}><div className="ga-gallery-frame"><GaImage key={active} className="motion-content-swap" step={active + 1} alt={gaCaptions[active]} /></div></Exhibit>
    <div className="ga-gallery-controls"><button onClick={() => advance(-1)} aria-label="Previous artifact">←</button><div>{gaImages.map((_, i) => <button key={i} onClick={() => setActive(i)} aria-pressed={i === active} aria-label={`Show artifact ${i + 1}`}>{String(i + 1).padStart(2, "0")}</button>)}</div><button onClick={() => advance(1)} aria-label="Next artifact">→</button></div>
    <p><b>{String(active + 1).padStart(2, "0")}</b> {gaCaptions[active]}</p>
  </div>;
}

function GovernanceAliveCase() {
  const chapters: [string, string][] = [["research", "Research"], ["redesign", "Redesign"], ["evidence", "Evidence"], ["reflection", "Reflection"]];
  const [storyStep, setStoryStep] = useState(0);
  useEffect(() => {
    document.title = "GovernanceAlive Case Study — Drew Moody";
  }, []);
  return <main className="case-page ga-case">
    <header className="ga-hero"><div className="ga-hero-copy" data-motion-group><p className="eyebrow">GovernanceAlive · UX Designer</p><h1>Making GovernanceAlive easier to navigate.</h1><p>Research, redesign, and a delivered CMS website focused on helping visitors understand the offer and find a clear path to consultation.</p></div><Exhibit label="GovernanceAlive high-fidelity homepage prototype"><div className="ga-hero-exhibit" data-motion="artifact"><GaImage step={7} alt="High-fidelity GovernanceAlive website prototype displayed on a desktop canvas" /></div></Exhibit></header>
    <ChapterNav chapters={chapters} />
    <article>
      <section id="research" className="case-section ga-overview">
        <div className="reading" data-motion-group><p className="eyebrow">01 · Research</p><h2>Start with the documented experience.</h2><p>Team B studied the existing website with 20 participants across 8 tasks and documented 15 issues. Drew’s documented contribution continued through analysis, design artifacts, prototyping, and presenting the proposal; the research counts describe the team study, not an individual effort.</p></div>
        <div className="ga-brief" data-motion="media"><Exhibit label="GovernanceAlive project brief"><GaImage step={1} alt="GovernanceAlive project brief outlining the research and redesign assignment" /></Exhibit><div><span>PROJECT BRIEF</span><h3>A redesign grounded in task evidence.</h3><p>The work examined whether visitors could understand the organization, navigate to relevant information, and locate the path to contact.</p></div></div>
      </section>
      <section className="case-section ga-problem">
        <div className="reading centered" data-motion-group><p className="eyebrow">Observed problem</p><h2>Only 2 of 20 found the contact form.</h2><p>The baseline is measured. The 80% figure below is an illustrative target for a future comparable task test—not a reported outcome.</p></div>
        <GovernanceMetric />
      </section>
      <section className="case-section ga-remap">
        <div className="reading" data-motion-group><p className="eyebrow">Evidence to direction</p><h2>Trace the issue before changing the interface.</h2><p>The heuristic evaluation and survey provided different views of the same experience. Navigation and contact-form findings informed a clearer hierarchy and a more visible consultation action.</p></div>
        <div className="ga-pair">{[2, 3].map((step) => <figure key={step} data-motion="media"><Exhibit label={gaCaptions[step - 1]}><GaImage step={step} alt={gaCaptions[step - 1]} /></Exhibit><figcaption>{gaCaptions[step - 1]}</figcaption></figure>)}</div>
      </section>
      <section className="case-section ga-personas">
        <div className="reading" data-motion-group><p className="eyebrow">Visitor needs</p><h2>Different visitors, different starting questions.</h2><p>Personas helped frame distinct information needs without assuming every visitor enters through the same path. The redesign needed to support orientation, service understanding, and an obvious next action.</p></div>
        <Exhibit label="GovernanceAlive personas"><div className="ga-wide-image" data-motion="media"><GaImage step={4} alt="GovernanceAlive persona profiles representing different website visitors" /></div></Exhibit>
      </section>
      <section className="case-section ga-breakdown">
        <div className="ga-breakdown-copy" data-motion-group><p className="eyebrow">Task breakdown</p><h2>The finding and the recommendation are not the same thing.</h2><div><h3>Observed issue</h3><p>Only two participants completed the contact-form task in the original study.</p></div><div><h3>Design-team recommendation</h3><p>Make the consultation path visible in the hierarchy and carry a clear call to action through the experience.</p></div></div>
        <Exhibit label="GovernanceAlive usability testing artifact"><div data-motion="media"><GaImage step={5} alt="GovernanceAlive usability testing artifact documenting task performance and recommendations" /></div></Exhibit>
      </section>
      <section id="redesign" className="case-section ga-redesign">
        <div className="reading centered" data-motion-group><p className="eyebrow">02 · Redesign</p><h2>From hierarchy study to a stronger invitation.</h2><p>The mid-fidelity work tested page structure. The high-fidelity prototype developed the visual hierarchy and consultation call to action.</p></div>
        <div className="ga-evolution"><figure data-motion="media"><Exhibit label="Mid-fidelity GovernanceAlive design"><GaImage step={6} alt="Mid-fidelity GovernanceAlive wireframe exploring page hierarchy" /></Exhibit><figcaption><b>Mid-fidelity</b> · Structure and hierarchy</figcaption></figure><span aria-hidden="true">→</span><figure data-motion="media"><Exhibit label="High-fidelity GovernanceAlive design"><GaImage step={7} alt="High-fidelity GovernanceAlive prototype with consultation call to action" /></Exhibit><figcaption><b>High-fidelity</b> · Visual hierarchy and CTA</figcaption></figure></div>
      </section>
      <section className="case-section ga-process">
        <div className="reading" data-motion-group><p className="eyebrow">Process artifacts</p><h2>The work, in sequence.</h2><p>Use the controls or arrow keys to review the original brief, research artifacts, design progression, and presentation.</p></div><GaGallery />
      </section>
      <section className="case-section ga-storyboard">
        <div className="reading" data-motion-group><p className="eyebrow">Click-through storyboard</p><h2>From arrival to consultation.</h2><p>The images below are prototype artifacts. The deployed site is a separate production phase and includes a “Book a consultation” contact workflow.</p></div>
        <div className="ga-storyboard-shell" data-motion="media"><div className="ga-story-stage"><GaImage key={storyStep} className="motion-content-swap" step={storyStep === 0 ? 6 : 7} alt={storyStep === 0 ? "Mid-fidelity GovernanceAlive page structure" : "High-fidelity GovernanceAlive consultation experience"} /></div><div className="ga-story-controls"><button aria-pressed={storyStep === 0} onClick={() => setStoryStep(0)}>01 · Orient</button><button aria-pressed={storyStep === 1} onClick={() => setStoryStep(1)}>02 · Book a consultation</button></div></div>
        <a className="ga-live-link btn" href="https://governancealive.com/" target="_blank" rel="noreferrer"><span>Visit the deployed site</span><Arrow /></a>
      </section>
      <section id="evidence" className="case-section ga-evidence">
        <div className="reading centered" data-motion-group><p className="eyebrow">03 · Evidence</p><h2>What the original study documented.</h2><p>These are research counts, not product-performance metrics.</p></div><ResearchCounts />
      </section>
      <section id="reflection" className="case-section ga-reflection">
        <div className="reading" data-motion-group><p className="eyebrow">04 · Reflection</p><h2>Make the next test comparable.</h2><p>Placing a consultation CTA addresses the earlier discoverability issue by making the intended action visible. To evaluate the change, I would repeat the original find-the-contact-form task with a comparable audience and report successes, the full denominator, and the observed rate.</p><p>That follow-up would determine whether the redesign improved task success; the illustrative 80% target should not be read as an achieved result.</p></div>
        <figure data-motion="media"><Exhibit label="GovernanceAlive proposal presentation"><GaImage step={8} alt="GovernanceAlive proposal presentation documenting stakeholder approval for continued work" /></Exhibit><figcaption>Proposal presentation from the original case. Stakeholders approved continued work; this does not represent a measured usability outcome.</figcaption></figure>
      </section>
      <section className="case-section ga-delivery"><div className="reading centered" data-motion-group><p className="eyebrow">Delivery</p><h2>Research and production are connected, but distinct.</h2><p>The archived images document the research and prototype phase. The later five-page CMS website and inquiry flow are the delivered client implementation.</p></div><div data-motion="blur"><LinkButton href="https://governancealive.com/">View live website</LinkButton></div></section>
      <a className="next-project" data-motion="blur" href="/project/technician-handoff"><span>Next project</span><strong>Technician Handoff</strong><Arrow /></a>
    </article><Footer />
  </main>;
}

function CaseHeader({ data, paired = false }: { data: { title: string; label: string; subtitle: string; visual: Project["visual"] }; paired?: boolean }) {
  return <header className="case-hero"><div className="case-title" data-motion-group><p className="eyebrow">{data.label}</p><h1>{data.title}</h1><p>{data.subtitle}</p></div>{paired ? <div className="paired-preview" data-motion="artifact"><div><Artifact kind="ticket" /></div><div><Artifact kind="ticket" /></div></div> : <div className="case-exhibit" data-motion="artifact"><Artifact kind={data.visual} /></div>}</header>;
}

function TechnicianCase() {
  const chapters: [string, string][] = [["overview", "Overview"], ["problem", "The gap"], ["demo", "Handoff demo"], ["scope", "V1 scope"], ["plan", "Usability plan"]];
  useEffect(() => { document.title = "Technician Handoff — Drew Moody"; }, []);
  const data = { title: "Technician Handoff", label: "Independent concept · Field service", subtitle: "Helping the next technician see what was tried, what’s needed, and where to resume.", visual: "ticket" as const };
  return <main className="case-page"><CaseHeader data={data} paired /><ChapterNav chapters={chapters} /><article>
    <section id="overview" className="case-section overview-section"><div className="reading" data-motion-group><p className="eyebrow">01 · Overview</p><h2>One ticket. Two visits. One clear next action.</h2><p>My field experience as an NCR Customer Engineer II inspired this independent concept. It explores a familiar service problem: the work continues, but the context does not always travel with it.</p></div><div className="overview-grid" data-motion-group>{[["Context", "Field service"], ["Concept", "Independent"], ["Primary users", "Outgoing & incoming technicians"], ["Artifact", "Interactive workflow prototype"]].map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}</div></section>
    <section id="problem" className="case-section split-story"><div className="reading" data-motion-group><p className="eyebrow">02 · The gap</p><h2>A serial-number search can miss the story.</h2><p>A terminal can have earlier work recorded against an individual component. Searching only by the terminal serial may leave the next technician without the previous visit’s useful context.</p></div><div className="search-diagram" data-motion="media"><div><span>SEARCH</span><b>Terminal serial</b></div><i>→</i><div><span>RESULT</span><b>Current ticket</b><small>Earlier component ticket not surfaced</small></div></div></section>
    <section id="demo" className="case-section demo-section"><div className="reading centered" data-motion-group><p className="eyebrow">03 · Handoff demo</p><h2>Save it once. Resume with context.</h2><p>Use the outgoing view to edit and save a handoff. The incoming view presents the same note with authorship and time.</p></div><div data-motion="media"><HandoffDemo /></div></section>
    <section id="scope" className="case-section before-after"><div className="reading centered" data-motion-group><p className="eyebrow">04 · V1 scope</p><h2>Put the latest handoff on the current ticket.</h2></div><div className="comparison" data-motion-group><div><span>OUTGOING TECHNICIAN</span><h3>Capture the useful minimum</h3><p>What was done, the next action, what is needed, and a fallback.</p><Artifact kind="ticket" /></div><div><span>INCOMING TECHNICIAN</span><h3>Start from a shared point</h3><p>The saved handoff stays visible on the active ticket with its source.</p><Artifact kind="ticket" /></div></div></section>
    <section id="plan" className="case-section plan-section"><div className="reading" data-motion-group><p className="eyebrow">05 · Usability plan</p><h2>Measure whether the handoff helps.</h2><p>These are proposed measures for a future evaluation—not measured outcomes.</p></div><div className="measure-grid" data-motion-group>{[["Completion rate", "Can a technician save all essential handoff details?"], ["Time to next action", "How quickly can the incoming technician locate what to do next?"], ["Handoff comprehension", "Can they accurately explain the prior work and fallback?"]].map(([t, c], i) => <article key={t}><span>0{i + 1}</span><h3>{t}</h3><p>{c}</p></article>)}</div></section>
    <a className="next-project" data-motion="blur" href="/project/governance-alive"><span>Next project</span><strong>GovernanceAlive</strong><Arrow /></a>
  </article><Footer /></main>;
}

function ProjectRoute() {
  return <JobPipelineCase footer={<Footer />} relatedProjects={
    <div className="jp-related-actions">
      <LinkButton href="/work#more-projects" secondary>Browse more projects</LinkButton>
      <LinkButton href="/contact">Get in touch</LinkButton>
    </div>
  } />;
}
function NotFound() {
  useEffect(() => { document.title = "Page not found — Drew Moody"; }, []);
  return <main className="not-found"><p className="eyebrow">404</p><h1>That page isn’t in the handoff.</h1><LinkButton href="/work">View the work</LinkButton></main>;
}

const normalize = (path: string) => path.replace(/\/+$/, "") || "/";

function isPlainClick(event: MouseEvent | ReactMouseEvent) {
  return !event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

function App() {
  const [showOpening, setShowOpening] = useState(shouldPlayPortfolioOpening);
  const [route, setRoute] = useState(() => ({
    path: normalize(location.pathname),
    hash: location.hash,
    key: 0,
    restoreY: null as number | null,
  }));
  const pageRef = useRef<HTMLDivElement>(null);
  const restoreOpeningFocus = useRef(false);
  const finishOpening = useCallback((restoreFocus: boolean) => {
    restoreOpeningFocus.current = restoreFocus;
    setShowOpening(false);
  }, []);
  useLayoutEffect(() => {
    if (showOpening || !restoreOpeningFocus.current) return;
    restoreOpeningFocus.current = false;
    const heading = pageRef.current?.querySelector("h1");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }, [showOpening]);
  const routeTransition = useRef<ViewTransition | null>(null);
  const navigationRevision = useRef(0);
  const routeKey = `${route.path}:${route.key}`;
  useRevealScope(pageRef, routeKey);
  usePortfolioScroll(route.path);

  const presentRoute = (update: () => void, animate = true) => {
    const revision = ++navigationRevision.current;
    routeTransition.current?.skipTransition();
    if (!animate || !document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      update();
      return;
    }
    routeTransition.current = document.startViewTransition(() => {
      if (revision === navigationRevision.current) flushSync(update);
    });
  };

  const navigate = (url: URL) => {
    const path = normalize(url.pathname);
    if (url.href === location.href) return;
    history.replaceState({ ...history.state, portfolioScrollY: window.scrollY }, "");
    history.pushState({}, "", url.pathname + url.search + url.hash);
    presentRoute(() => setRoute((previous) => ({ path, hash: url.hash, key: previous.key + 1, restoreY: null })), path !== pageRef.current?.dataset.routePath);
  };

  useEffect(() => {
    const click = (event: MouseEvent) => {
      if (!isPlainClick(event)) return;
      if (!(event.target instanceof Element)) return;
      const anchor = event.target.closest("a");
      if (!anchor || anchor.target || anchor.hasAttribute("download")) return;
      const url = new URL(anchor.href);
      if (url.origin !== location.origin || !["http:", "https:"].includes(url.protocol)) return;
      const path = normalize(url.pathname);
      if (path === normalize(location.pathname)) return;
      event.preventDefault();
      navigate(url);
    };
    const pop = () => {
      const path = normalize(location.pathname);
      const hash = location.hash;
      const restoreY = typeof history.state?.portfolioScrollY === "number" ? history.state.portfolioScrollY : null;
      presentRoute(() => setRoute((previous) => {
        if (path === previous.path) return { ...previous, hash, restoreY };
        return { path, hash, key: previous.key + 1, restoreY };
      }), path !== pageRef.current?.dataset.routePath);
    };
    document.addEventListener("click", click);
    window.addEventListener("popstate", pop);
    return () => {
      document.removeEventListener("click", click);
      window.removeEventListener("popstate", pop);
    };
  }, []);

  useLayoutEffect(() => {
    if (!route.key) return;
    let target: HTMLElement | null = null;
    if (route.hash) {
      let id = route.hash.slice(1);
      try { id = decodeURIComponent(id); } catch {}
      target = document.getElementById(id);
    }
    if (route.restoreY !== null) {
      window.scrollTo({ top: route.restoreY, behavior: "instant" });
    } else if (target) {
      target.scrollIntoView({ behavior: "instant" });
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    const focusTarget = target ?? pageRef.current?.querySelector("h1");
    if (focusTarget instanceof HTMLElement) {
      focusTarget.tabIndex = -1;
      focusTarget.focus({ preventScroll: true });
    }
  }, [route.key, route.hash, route.restoreY]);

  let page: React.ReactNode = <NotFound />;
  if (route.path === "/") {
    page = <Home />;
  } else if (route.path === "/work") {
    page = <Work />;
  } else if (route.path === "/about") {
    page = <About />;
  } else if (route.path === "/contact") {
    page = <Contact />;
  } else if (route.path === "/project/job-pipeline") {

    page = <ProjectRoute />;
  }
  return <>
    {showOpening && <PortfolioOpening onFinish={finishOpening} />}
    <div inert={showOpening}>
      <Nav key={route.path} path={route.path} navigate={(event) => {
        if (!isPlainClick(event)) return;
        event.preventDefault();
        navigate(new URL(event.currentTarget.href));
      }} />
      {/* Keep the shared route transition here. Scroll behavior is defined in index.css. */}
      <div ref={pageRef} key={`page:${routeKey}`} className="motion-page-content" data-route-path={route.path}
        data-fade-fallback={route.key > 0 && !document.startViewTransition ? "" : undefined}>{page}</div>
    </div>
    <EmailCopyToast address={emailAddress} />
  </>;
}

export default App;
