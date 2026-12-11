import { useEffect, useRef, useState, type ReactNode } from "react";
import type { ProductRecording, VerifiedValue } from "./content";

export function VerifiedMetric({ value }: { value: VerifiedValue }) {
  const target = useRef<HTMLSpanElement>(null);
  const [text, setText] = useState(value.final);
  useEffect(() => {
    const element = target.current;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    if (!element || !("IntersectionObserver" in window) || preference.matches || document.hidden) return;
    const format = new Intl.NumberFormat("en", {
      minimumFractionDigits: value.decimals ?? 0,
      maximumFractionDigits: value.decimals ?? 0,
    });
    let frame = 0;
    let started = false;
    let finished = false;
    const finish = () => {
      cancelAnimationFrame(frame);
      finished = true;
      setText(value.final);
      observer.disconnect();
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (finished) return;
      if (!entry.isIntersecting) {
        if (started) finish();
        return;
      }
      if (started) return;
      started = true;
      const start = performance.now();
      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / 900);
        if (progress >= 1) {
          finish();
          return;
        }
        const next = value.number * (1 - (1 - progress) ** 4);
        setText((value.prefix ?? "") + format.format(next) + (value.suffix ?? ""));
        frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    }, { threshold: .1 });
    const onVisibility = () => { if (document.hidden) finish(); };
    const onPreference = () => { if (preference.matches) finish(); };
    observer.observe(element);
    document.addEventListener("visibilitychange", onVisibility);
    preference.addEventListener("change", onPreference);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      preference.removeEventListener("change", onPreference);
    };
  }, [value]);

  return <span ref={target} className="jp-verified-metric">
    <span className="jp-metric-reserve" aria-hidden="true">{value.final}</span>
    <span className="jp-metric-current" aria-hidden="true">{text}</span>
    <span className="sr-only">{value.final}</span>
  </span>;
}

export function ProductDemoMedia({ recording, poster, fallback }: {
  recording: ProductRecording;
  poster?: string;
  fallback: ReactNode;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const element = video.current;
    if (!element) return;
    const observer = "IntersectionObserver" in window ? new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) element.pause();
    }) : null;
    const onVisibility = () => { if (document.hidden) element.pause(); };
    observer?.observe(element);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      element.pause();
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [recording]);

  return failed ? fallback : <div className="jp-product-video">
    <video ref={video} src={recording.source} poster={poster} controls playsInline preload="none"
      aria-label={recording.label} onError={() => setFailed(true)}>
      {recording.captions && <track kind="captions" src={recording.captions} srcLang="en" label="English" default />}
    </video>
    {recording.description && <p>{recording.description}</p>}
  </div>;
}
