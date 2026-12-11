import { useEffect, useState } from "react";
import { overview } from "./content";

const phrases = [
  "a step that carries you forward.",
  "a potential opened door.",
  "a piece of something bigger.",
  "a brick in the life you're building.",
  "one more option opened up.",
  "a signal that you're leveling up.",
];

export function PrototypePreview() {
  const [length, setLength] = useState(0);
  const [animate, setAnimate] = useState(false);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const phrase = phrases[phraseIndex];

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncAnimation = () => setAnimate(!preference.matches && !document.hidden);
    syncAnimation();
    preference.addEventListener("change", syncAnimation);
    document.addEventListener("visibilitychange", syncAnimation);
    return () => {
      preference.removeEventListener("change", syncAnimation);
      document.removeEventListener("visibilitychange", syncAnimation);
    };
  }, []);

  useEffect(() => {
    if (!animate) return;
    const atEnd = length === phrase.length;
    const delay = deleting ? 28 : atEnd ? 2200 : length === 0 ? 600 : 55;
    const timeout = window.setTimeout(() => {
      if (deleting && length === 0) {
        setPhraseIndex(index => (index + 1) % phrases.length);
        setDeleting(false);
      } else if (deleting) {
        setLength(length - 1);
      } else if (atEnd) {
        setDeleting(true);
      } else {
        setLength(length + 1);
      }
    }, delay);
    return () => window.clearTimeout(timeout);
  }, [animate, deleting, length, phrase]);

  return <div className="jp-prototype">
    <a className="jp-prototype-card" data-motion="blur" href={overview.prototypeUrl} target="_blank" rel="noopener noreferrer"
      aria-label="Try Capture Job in the live Job Pipeline prototype (opens in a new tab)">
      <h2>Capture Job</h2>
      <p>Every job you capture is
        <span className="jp-prototype-phrase" aria-hidden="true">
          {animate ? phrase.slice(0, length) : phrases[0]}
          {animate && length < phrase.length && <span>_</span>}
        </span>
      </p>
      <p>{overview.capture}</p>
    </a>
    <div className="jp-prototype-actions">
      <p>Ready to give it a spin?</p>
      <a href={overview.prototypeUrl} target="_blank" rel="noopener noreferrer" aria-label="Explore the live prototype (opens in a new tab)">
        Explore the live prototype <span aria-hidden="true">↗</span>
      </a>
    </div>
  </div>;
}
