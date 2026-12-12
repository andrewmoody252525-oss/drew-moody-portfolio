import { PrototypePreview } from "./PrototypePreview";
import { ProductDemoMedia } from "./EvidenceMedia";
import { DesignSystemExhibit } from "./DesignSystemExhibit";
import { Fragment, type ReactNode } from "react";
import {
  branding, challenge, designProcess, featureMap, feedback,
  impact, interactions, overview, sections, visibleSections,
  sectionTitle, imagePath, images,
  type CaseStudyMode, type EditorialText, type SectionId,
} from "./content";

export function EditorialCopy({ value }: { value: EditorialText }) {
  return typeof value === "string" ? value : (
    <span className="case-study-placeholder" data-placeholder="true">[{value.placeholder}]</span>
  );
}

export function CaseSection({ id, mode = "full", children }: { id: SectionId; mode?: CaseStudyMode; children: ReactNode }) {
  return (
    <section id={id} tabIndex={-1} className="jp-section jp-editorial" aria-labelledby={id + "-title"}>
      <h2 id={id + "-title"} data-motion="blur" data-motion-key={id + "-heading"}>{sectionTitle(id, mode)}</h2>
      <div className="jp-editorial-body" data-motion-group="blur">{children}</div>
    </section>
  );
}

function ProjectMetadata() {
  return <>
    <dl className="jp-metadata">{overview.metadata.map(([label, value]) => (
      <div key={label}><dt>{label}</dt><dd><EditorialCopy value={value} /></dd></div>
    ))}</dl>
    <p data-reading-time>5 min read</p>
  </>;
}

function IllustrativeQuote({ quote }: { quote: string }) {
  return <figure className="jp-editorial-quote">
    <blockquote><p>{quote}</p></blockquote>
    <figcaption>Illustrative quote</figcaption>
  </figure>;
}

function NumberedFindings({ items }: { items: readonly { title: string; metric: string; copy: string; quote: string }[] }) {
  return <ol className="jp-numbered-findings" role="list">
    {items.map((item, index) => (
      <li key={item.title}>
        <span className="jp-finding-number" aria-hidden="true">{index + 1}</span>
        <div>
          <h4>{item.title}<span className="jp-finding-metric">{` ( ${item.metric} )`}</span></h4>
          <p>{item.copy}</p>
          <IllustrativeQuote quote={item.quote} />
        </div>
      </li>
    ))}
  </ol>;
}

function MediaPlaceholder({ value }: { value: { placeholder: string } }) {
  return <p><EditorialCopy value={value} /></p>;
}

export function AnnotatedIteration({ index, children }: { index: number; children: ReactNode }) {
  return <figure className="jp-annotated-iteration">
    <div className="jp-comparison-summary">
      <strong>{index === 0 ? "Before" : "After"}</strong>
      <span>{index === 0 ? "Input methods had equal emphasis" : "A primary input leads the flow"}</span>
    </div>
    {children}
    <figcaption>
      <strong>Iteration {index + 1}</strong>
      {index === 0
        ? <span className="jp-comparison-critique">The AI-generated layout gave every option the same visual weight, leaving users without a clear first step.</span>
        : <span className="jp-comparison-decision">I decided to lead with a familiar AI input and show what it could extract, so users knew where to start.</span>}
    </figcaption>
  </figure>;
}

export function RedesignDecisions({ detailed = false }: { detailed?: boolean }) {
  return <div className="jp-redesign-decisions">
    <h3>What I changed</h3>
    <ol role="list">
      <li>
        <span className="jp-finding-number" aria-hidden="true">{1}</span>
        <div><strong>Put AI capture first</strong><p>I moved a familiar AI input to the top and showed what it could pull from a job listing.{detailed && " The larger field gives users a clear place to begin, while the grid below keeps other capture methods available without competing for attention."}</p></div>
      </li>
      <li>
        <span className="jp-finding-number" aria-hidden="true">{2}</span>
        <div><strong>Made cards respond to hover</strong><p>Idle cards stay grayscale. On hover, a card regains color, grows slightly, and gains a shadow.{detailed && " I used those cues together to make the active card stand out and signal that the cards are interactive."}</p></div>
      </li>
      <li>
        <span className="jp-finding-number" aria-hidden="true">{3}</span>
        <div><strong>Gave new users a clear first step</strong><p>I added hero copy that explains what the app does and invites users to paste their first listing.{detailed && " The line about opening up one more option gives that small step a purpose. The supporting copy tells users what they can do right away."}</p></div>
      </li>
    </ol>
    <p className="jp-redesign-research"><strong>67% of active job seekers</strong> surveyed paused their search for at least a week because they felt overwhelmed.<br /><a href="https://www.indeed.com/news/releases/state-of-the-job-seeker-survey?co=US">Indeed / YouGov survey, 2026</a></p>
  </div>;
}

export function CaseStudyContent({ mode, hasSwitched, mobileShowcase, desktopShowcase, workflow, designIterations, relatedProjects }: {
  mode: CaseStudyMode;
  hasSwitched: boolean;
  mobileShowcase: ReactNode;
  desktopShowcase: ReactNode;
  workflow: ReactNode;
  designIterations: ReactNode;
  relatedProjects: ReactNode;
}) {
  const content: Record<SectionId, ReactNode> = {
    overview: (
      <section id="overview" data-reading-mode={mode} tabIndex={-1} aria-labelledby="jp-title">
        <header className="jp-hero" data-motion-group="blur">
          <img src={overview.logo} alt="" width="161" height="161" />
          <div><h1 id="jp-title">{overview.title}</h1>
          <p>{overview.subtitle}</p></div>
        </header>
        <div className="jp-section jp-overview" data-motion-group="blur">
          <p>{overview.intro}</p>
          {mode === "full" ? <ProjectMetadata /> : <p><strong>Role</strong> · Solo product designer</p>}
        </div>
        {mode === "full" ? <><PrototypePreview />{mobileShowcase}{desktopShowcase}</> : (
          <><p><a className="jp-control inline-flex items-center" href={overview.prototypeUrl} target="_blank" rel="noreferrer">Try the prototype ↗</a></p>{desktopShowcase}</>
        )}
      </section>
    ),
    challenge: <CaseSection id="challenge" mode={mode}>
      {mode === "tldr" ? <>
        <p>Users expected a standard job tracker and missed the AI-assisted capture feature. I redesigned the screen around one clear starting point: paste a job listing.</p>
        <div className="jp-comparison-grid jp-tldr-comparison">
          {(["comparison-one", "comparison-two"] as const).map((id, index) => {
            const [, alt, width, height] = images[id];
            return <AnnotatedIteration key={id} index={index}>
              <img src={imagePath(id)} alt={alt} width={width} height={height} loading="lazy" />
            </AnnotatedIteration>;
          })}
        </div>
        <RedesignDecisions />
      </> : <>
      <h3>The Problem</h3>
      <p>{challenge.problem}</p>
      <h3>The Opportunity</h3>
      <p>{challenge.opportunityEvidence}</p>
      <p className="jp-challenge-question"><strong>{challenge.opportunity}</strong></p>
      <h3>User Pain Points</h3>
      <p>Job search and usability challenges</p>
      <NumberedFindings items={challenge.painPoints} />
      </>}
    </CaseSection>,
    "early-feedback": <CaseSection id="early-feedback">
      <p>In informal feedback, users said the redesign made it clearer where to start and what AI could extract from a job listing.</p>
      <IllustrativeQuote quote={impact.observations[2].quote} />
    </CaseSection>,
    impact: <CaseSection id="impact" mode={mode}>
      {mode === "tldr" ? <>
        <p>Users reported less friction when capturing a job and more confidence managing their search. These are early observations from informal feedback. Formal usability testing is planned.</p>
        <IllustrativeQuote quote={impact.observations[1].quote} />
      </> : <>
      <h3>{impact.heading}</h3>
      <p><strong>Design response.</strong> {impact.response}</p>
      <NumberedFindings items={impact.observations} />
      <p><strong>Research status.</strong> {impact.researchStatus}</p>
      </>}
    </CaseSection>,
    "feature-mapping": <CaseSection id="feature-mapping">
      <figure className="jp-stage">
        <img src={featureMap.diagram.src} alt={featureMap.diagram.alt} width={340} height={264} loading="lazy" />
      </figure>
    </CaseSection>,
    "design-process": <section id="design-process" tabIndex={-1} aria-labelledby="design-process-title" data-motion-group="blur">
      <div className="jp-section jp-editorial">
        <h2 id="design-process-title">{sections["design-process"].title}</h2>
        <div className="jp-editorial-body"><p>{designProcess.intro}</p></div>
      </div>
      <section className="jp-process-exhibit" aria-labelledby="jp-process-exhibit-title">
        <h3 id="jp-process-exhibit-title">{designProcess.exhibit.title}</h3>
        <p>{designProcess.exhibit.intro}</p>
        <ol className="jp-process-grid">
          {designProcess.exhibit.stages.map(([title, description], index) => (
            <li key={title}>
              <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <h4>{title}</h4>
              <p>{description}</p>
            </li>
          ))}
        </ol>
        <div className="jp-process-progress" aria-hidden="true" />
        <p className="jp-process-method"><span>Method</span> {designProcess.exhibit.method}</p>
      </section>
      {workflow}
    </section>,
    "design-iterations": <section id="design-iterations" tabIndex={-1} aria-labelledby="design-iterations-title" data-motion-group="blur">
      <div className="jp-section"><h2 id="design-iterations-title">{sections["design-iterations"].title}</h2></div>
      {designIterations}
    </section>,
    interactions: <CaseSection id="interactions">
      <p>These recordings show how to inspect an opportunity and update its notes.</p>
      <div className="jp-demo-grid" data-motion-parent="true" data-motion-group="blur">{interactions.map(demo => (
        <article key={demo.title} data-motion-key={demo.title}>
          <div className="jp-stage">{demo.recording ?
            <ProductDemoMedia recording={demo.recording} poster={demo.poster} fallback={<MediaPlaceholder value={demo.videoPlaceholder} />} /> :
            <MediaPlaceholder value={demo.videoPlaceholder} />}</div>
          <h3>{demo.title}</h3>
          <p>{demo.trigger} {demo.response}</p>
          {demo.benefit && <p>{demo.benefit}</p>}
          {demo.feedback && <p>{demo.feedback}</p>}
          {demo.accessibility && <p><EditorialCopy value={demo.accessibility} /></p>}
        </article>
      ))}</div>
    </CaseSection>,
    branding: <CaseSection id="branding" mode={mode}>
      <DesignSystemExhibit concise={mode === "tldr"} previewFallback={<EditorialCopy value={branding.componentLibrary} />} />
    </CaseSection>,
    feedback: <CaseSection id="feedback">
      <div className="jp-feedback-grid">
        <div className="jp-feedback-cell">
          <h3>User Feedback</h3>
          <p>{feedback.userFeedback}</p>
        </div>
        <div className="jp-feedback-cell">
          <h3>Current Limitations</h3>
          <p>{feedback.limitations}</p>
        </div>
        <div className="jp-feedback-cell">
          <h3>Next Steps</h3>
          <ol className="jp-feedback-steps" role="list">
            {feedback.nextSteps.map((step, index) => (
              <li key={step}>
                <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="jp-feedback-cell">
          <h3>Lessons Learned</h3>
          <ul className="jp-feedback-lessons">
            {feedback.lessons.map(lesson => <li key={lesson}>{lesson}</li>)}
          </ul>
        </div>
      </div>
    </CaseSection>,
    "related-projects": <CaseSection id="related-projects">{relatedProjects}</CaseSection>,
  };

  return <article data-reading-transition={hasSwitched ? mode : undefined}>{visibleSections(mode).map(id => (
    <Fragment key={id}>{content[id]}</Fragment>
  ))}</article>;
}
