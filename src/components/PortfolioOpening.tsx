import { useEffect, useRef } from "react";
import "./portfolio-opening.css";

const sessionKey = "drew-moody-opening-seen";
const reducedMotion = "(prefers-reduced-motion: reduce)";

export function shouldPlayPortfolioOpening() {
  if (matchMedia(reducedMotion).matches) return false;
  try { return sessionStorage.getItem(sessionKey) !== "true"; }
  catch { return true; }
}

export default function PortfolioOpening({ onFinish }: { onFinish: (restoreFocus: boolean) => void }) {
  const opening = useRef<HTMLElement>(null);
  const finished = useRef(false);

  useEffect(() => {
    const preference = matchMedia(reducedMotion);
    // Fallback if the overlay's animationend event does not fire.
    const timer = window.setTimeout(finish, 5150);
    const handleMotion = () => { if (preference.matches) finish(); };
    preference.addEventListener("change", handleMotion);
    handleMotion();
    return () => {
      window.clearTimeout(timer);
      preference.removeEventListener("change", handleMotion);
    };
  }, [onFinish]);

  function finish() {
    if (finished.current) return;
    finished.current = true;
    try { sessionStorage.setItem(sessionKey, "true"); } catch { /* Continue when storage is unavailable. */ }
    onFinish(Boolean(opening.current?.contains(document.activeElement)));
  }

  return <section className="portfolio-opening" ref={opening} aria-label="Portfolio introduction"
    onAnimationEnd={event => {
      if (event.target === event.currentTarget && event.animationName === "portfolio-opening-exit") finish();
    }}
    onKeyDown={event => { if (event.key === "Escape") finish(); }}>
    <div className="portfolio-opening-lockup">
      <div className="portfolio-opening-name-frame"><p className="portfolio-opening-name">Drew Moody</p></div>
      <span className="portfolio-opening-divider" aria-hidden="true" />
      <p className="portfolio-opening-subtitle">UX &amp; Product Design Portfolio</p>
    </div>
    <button className="portfolio-opening-skip" type="button" onClick={finish}>Skip intro</button>
  </section>;
}
