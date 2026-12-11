import { useEffect, useLayoutEffect, useRef, useState } from "react";
import SectionProgressNavigation from "../components/SectionProgressNavigation";
import { sectionTitle, visibleSections, type CaseStudyMode, type SectionId } from "./content";

const readHash = () => location.hash.slice(1);

const headerBottom = () => (document.querySelector(".portfolio-nav")?.getBoundingClientRect().bottom ?? 0)
  + (document.querySelector<HTMLElement>(".jp-layout-shell > .case-progress-nav")?.offsetHeight ?? 0);

function readingSection(ids: readonly SectionId[]): SectionId {
  const bottom = document.scrollingElement;
  if (bottom && bottom.scrollTop > 0 && bottom.scrollTop + innerHeight >= bottom.scrollHeight - 3) {
    return ids[ids.length - 1];
  }
  const line = headerBottom() + (innerHeight - headerBottom()) * .23;
  let section = ids[0];
  for (const id of ids) {
    if ((document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) > line) break;
    section = id;
  }
  return section;
}

export function useReadingMode(initialMode: CaseStudyMode) {
  const readMode = (): CaseStudyMode =>
    new URLSearchParams(location.search).get("mode") === "tldr" ? "tldr" : initialMode;
  const [mode, setMode] = useState(readMode);
  const [active, setActive] = useState<SectionId>(() =>
    visibleSections(mode).find(id => id === readHash()) ?? "overview");
  const [hasSwitched, setHasSwitched] = useState(false);
  const savedPositions = useRef<Partial<Record<CaseStudyMode, { top: number; section: SectionId }>>>({});
  const restore = useRef<{ top: number } | { id: SectionId } | null>(null);

  useLayoutEffect(() => {
    const target = visibleSections(mode).find(id => id === readHash());
    if (target) document.getElementById(target)?.scrollIntoView({ block: "start", behavior: "instant" });
  }, []);

  useLayoutEffect(() => {
    const anchor = restore.current;
    restore.current = null;
    if (!anchor) return;
    if ("top" in anchor) window.scrollTo({ top: anchor.top, behavior: "instant" });
    else document.getElementById(anchor.id)?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [mode]);

  useEffect(() => {
    const ids = visibleSections(mode);
    let frame = 0;
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        setActive(readingSection(ids));
      });
    };
    const syncHash = () => {
      const destination = ids.find(id => id === readHash());
      if (destination) setActive(destination);
      schedule();
    };
    const syncHistory = () => {
      const next = readMode();
      const target = visibleSections(next).find(id => id === readHash());
      if (next !== mode && target) restore.current = { id: target };
      setMode(next);
      if (target) setActive(target);
      schedule();
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", syncHash);
    window.addEventListener("popstate", syncHistory);
    document.fonts?.addEventListener("loadingdone", schedule);
    const observer = "ResizeObserver" in window ? new ResizeObserver(schedule) : null;
    ids.forEach(id => {
      const section = document.getElementById(id);
      if (section) observer?.observe(section);
    });
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", syncHash);
      window.removeEventListener("popstate", syncHistory);
      document.fonts?.removeEventListener("loadingdone", schedule);
    };
  }, [mode, initialMode]);

  function selectMode(next: CaseStudyMode) {
    const url = new URL(location.href);
    if (next === mode) {
      if (next === "tldr") {
        url.hash = "";
        history.replaceState(history.state, "", url);
        setActive("overview");
        window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
      }
      return;
    }
    savedPositions.current[mode] = { top: window.scrollY, section: readingSection(visibleSections(mode)) };
    const destination = savedPositions.current[next] ?? { top: 0, section: "overview" as const };
    restore.current = { top: destination.top };
    if (next === "tldr") url.searchParams.set("mode", "tldr");
    else url.searchParams.delete("mode");
    url.hash = destination.top > 0 ? destination.section : "";
    history.replaceState(history.state, "", url);
    setActive(destination.section);
    setHasSwitched(true);
    setMode(next);
  }

  return { mode, active, selectMode, setActive, hasSwitched };
}

export function CaseStudyNavigation({ mode, active, selectMode, setActive }: ReturnType<typeof useReadingMode>) {
  const [message, setMessage] = useState("");
  const desktopIndex = useRef<HTMLUListElement>(null);
  const items = visibleSections(mode).map(id => ({ id, title: sectionTitle(id, mode) }));

  useLayoutEffect(() => {
    const list = desktopIndex.current;
    if (!list) return;
    function alignIndicator() {
      const current = list?.querySelector<HTMLElement>('[aria-current="location"]');
      if (list && current) list.style.setProperty("--jp-index-y", current.offsetTop + current.offsetHeight / 2 + "px");
    }
    alignIndicator();
    const observer = "ResizeObserver" in window ? new ResizeObserver(alignIndicator) : null;
    observer?.observe(list);
    return () => observer?.disconnect();
  }, [active, mode]);

  async function copyLink() {
    try {
      const url = new URL(location.href);
      url.hash = active;
      await navigator.clipboard.writeText(url.href);
      setMessage("Link copied.");
    } catch {
      setMessage("Copy the link from your address bar.");
    }
  }

  function sectionLinks() {
    return visibleSections(mode).map(id => (
      <li key={id}><a href={"#" + id} aria-current={active === id ? "location" : undefined}
        onClick={() => {
          setActive(id);
          setMessage("");
          document.getElementById(id)?.focus({ preventScroll: true });
        }}>{sectionTitle(id, mode)}</a></li>
    ));
  }

  function jumpToSection(id: SectionId) {
    const target = document.getElementById(id);
    if (!target) return;
    if (readHash() !== id) history.pushState({}, "", `#${id}`);
    setActive(id);
    setMessage("");
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  const modes = (close?: () => void) => <div className="jp-modes" data-mode={mode} role="group" aria-label="Reading mode">
    <button type="button" aria-pressed={mode === "full"} onClick={() => selectMode("full")}>Full Story</button>
    <button type="button" aria-pressed={mode === "tldr"} onClick={() => {
      if (mode === "tldr") close?.();
      selectMode("tldr");
    }}>Quick Read</button>
  </div>;
  const back = <a className="jp-back" href="/work"><span aria-hidden="true">←</span> Back to work</a>;
  const copy = <div className="jp-copy-tools">
    <button type="button" onClick={copyLink}>Copy link</button>
    <p role="status">{message}</p>
  </div>;

  return <>
    <aside className="jp-sidebar" aria-label="Case study controls">
      <div className="jp-sidebar-tools">{back}{modes()}</div>
      <nav className="jp-sidebar-desktop" aria-label="Case study sections"><ul ref={desktopIndex}>{sectionLinks()}</ul></nav>
      {copy}
    </aside>
    <SectionProgressNavigation items={items} active={active} onSelect={jumpToSection}>
      {close => <div className="jp-mobile-progress-tools">{modes(close)}{back}{copy}</div>}
    </SectionProgressNavigation>
  </>;
}
