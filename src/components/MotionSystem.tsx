import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ImgHTMLAttributes,
  type RefObject,
} from "react";

export function useAnimatedProjectGrid<Category extends string>(
  initial: Category,
  projects: readonly { slug: string; type: Category }[],
) {
  const grid = useRef<HTMLDivElement>(null);
  const [category, setCategory] = useState(initial);
  const [ids, setIds] = useState(() => projects.map(({ slug }) => slug));
  const requested = useRef(initial);
  const pending = useRef(ids);
  const timer = useRef<number | undefined>(undefined);
  const positions = useRef(new Map<string, { x: number; y: number }>());
  const animations = useRef(new Set<Animation>());
  const entrances = useRef(new Set<Animation>());
  const revealed = useRef(new WeakSet<Element>());

  const cancel = () => {
    window.clearTimeout(timer.current);
    for (const animation of animations.current) animation.cancel();
    animations.current.clear();
    positions.current.clear();
  };

  const select = (next: Category) => {
    if (next === requested.current) return;
    requested.current = next;
    const nextIds = projects.filter(({ type }) => next === initial || type === next).map(({ slug }) => slug);
    pending.current = nextIds;
    setCategory(next);
    const cards = Array.from(grid.current?.querySelectorAll<HTMLElement>("[data-work-project]") ?? []);
    const first = new Map(cards.map((card) => {
      const { left, top } = card.getBoundingClientRect();
      return [card.dataset.workProject!, { x: left, y: top + window.scrollY }] as const;
    }));
    cancel();
    if (!grid.current || matchMedia("(prefers-reduced-motion: reduce)").matches || !Element.prototype.animate) {
      setIds(nextIds);
      return;
    }
    positions.current = first;
    const tokens = getComputedStyle(grid.current);
    const duration = parseFloat(tokens.getPropertyValue("--ds-semantic-motion-dialog-exit"));
    const easing = tokens.getPropertyValue("--ds-semantic-motion-quart-in").trim();
    const exiting = cards.filter((card) => !nextIds.includes(card.dataset.workProject!));
    for (const card of exiting) {
      animations.current.add(card.animate(
        [{ opacity: 1 }, { opacity: 0, transform: "translateY(.625rem)" }],
        { duration, easing, fill: "forwards" },
      ));
    }
    if (exiting.length) timer.current = window.setTimeout(() => setIds(nextIds), duration);
    else setIds(nextIds);
  };

  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const onPreference = () => {
      if (!preference.matches) return;
      cancel();
      for (const animation of entrances.current) animation.cancel();
      entrances.current.clear();
      setIds(pending.current);
    };
    preference.addEventListener("change", onPreference);
    return () => {
      preference.removeEventListener("change", onPreference);
      cancel();
      for (const animation of entrances.current) animation.cancel();
      entrances.current.clear();
    };
  }, []);

  useLayoutEffect(() => {
    const element = grid.current;
    if (!element) return;
    const first = positions.current;
    for (const animation of animations.current) animation.cancel();
    animations.current.clear();
    positions.current = new Map();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !Element.prototype.animate) return;

    const tokens = getComputedStyle(element);
    const easing = tokens.getPropertyValue("--ds-semantic-motion-reference-out").trim();
    const reflow = parseFloat(tokens.getPropertyValue("--ds-semantic-motion-work-reflow"));
    const duration = parseFloat(tokens.getPropertyValue("--ds-semantic-motion-work-reveal"));
    const revealEase = tokens.getPropertyValue("--ds-semantic-motion-ease").trim();
    const revealDistance = tokens.getPropertyValue("--ds-semantic-motion-distance").trim();
    const revealOpacity = Number(tokens.getPropertyValue("--editorial-reveal-opacity").trim());
    const revealBlur = tokens.getPropertyValue("--editorial-reveal-blur").trim();
    const stagger = parseFloat(tokens.getPropertyValue("--ds-semantic-motion-work-stagger"));
    const cards = Array.from(element.querySelectorAll<HTMLElement>("[data-work-project]"));
    const movements = cards.map((card) => {
      const previous = first.get(card.dataset.workProject!);
      if (!previous) return null;
      const { left, top } = card.getBoundingClientRect();
      return { card, dx: previous.x - left, dy: previous.y - top - window.scrollY };
    });
    for (const movement of movements) {
      if (!movement || (Math.abs(movement.dx) < .5 && Math.abs(movement.dy) < .5)) continue;
      const { card, dx, dy } = movement;
      const animation = card.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }], { duration: reflow, easing });
      animations.current.add(animation);
      animation.onfinish = () => animations.current.delete(animation);
    }
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const columns = getComputedStyle(element).gridTemplateColumns.trim().split(/\s+/).length;
      for (const entry of entries) {
        if (!entry.isIntersecting || (entry.target as HTMLElement).inert) continue;
        observer.unobserve(entry.target);
        revealed.current.add(entry.target);
        (entry.target as HTMLElement).dataset.thumbnailArrived = "";
        const inner = entry.target.querySelector(".work-card-entrance");
        const delay = (cards.indexOf(entry.target as HTMLElement) % columns) * stagger;
        if (!inner) continue;
        const animation = inner.animate(
          [{ opacity: revealOpacity, transform: `translateY(${revealDistance})`, filter: revealBlur },
            { opacity: 1, transform: "none", filter: "none" }],
          { duration, delay, easing: revealEase, fill: "backwards" },
        );
        entrances.current.add(animation);
        animation.onfinish = () => entrances.current.delete(animation);
        animation.oncancel = () => entrances.current.delete(animation);
      }
    }, { threshold: .08 });
    cards.filter((card) => !revealed.current.has(card)).forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [ids]);

  return { grid, category, ids, select };
}

const projectPointerSpring = { stiffness: 200, damping: 26, cap: 8, inset: 16 };

export function useProjectPointer(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const enabled = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let surface: HTMLElement | null = null;
    let layer: HTMLElement | null = null;
    let label: HTMLElement | null = null;
    let bounds: DOMRect | null = null;
    let labelWidth = 0;
    let labelHeight = 0;
    let frame = 0;
    let time = 0;
    const x = { value: 0, velocity: 0, target: 0 };
    const y = { value: 0, velocity: 0, target: 0 };
    const { cap, damping, stiffness, inset } = projectPointerSpring;

    const reset = () => {
      cancelAnimationFrame(frame);
      frame = time = 0;
      if (surface) delete surface.dataset.pointerActive;
      layer?.style.removeProperty("transform");
      label?.style.removeProperty("transform");
      surface = layer = label = bounds = null;
      x.value = x.velocity = x.target = y.value = y.velocity = y.target = 0;
    };
    const step = (now: number) => {
      const elapsed = time ? Math.min((now - time) / 1000, 1 / 30) : 1 / 60;
      time = now;
      for (const axis of [x, y]) {
        axis.velocity += ((axis.target - axis.value) * stiffness - axis.velocity * damping) * elapsed;
        axis.value += axis.velocity * elapsed;
      }
      if ([x, y].every((axis) => Math.abs(axis.value - axis.target) < .08 && Math.abs(axis.velocity) < .3)) {
        frame = time = 0;
        if (!surface?.hasAttribute("data-pointer-active")) reset();
      } else {
        frame = requestAnimationFrame(step);
      }
      if (layer) layer.style.transform = `translate3d(${x.value}px,${y.value}px,0)`;
    };
    const settle = () => {
      if (!surface) return;
      delete surface.dataset.pointerActive;
      x.target = y.target = 0;
      if (!frame) frame = requestAnimationFrame(step);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const next = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-project-visual]") ??
        event.target.closest(".project-card")?.querySelector<HTMLElement>("[data-project-visual]") : null;
      if (!next) return settle();
      if (next !== surface || !bounds) {
        reset();
        surface = next;
        layer = next.querySelector("[data-project-layer]");
        label = next.querySelector("[data-project-cursor]");
        bounds = next.getBoundingClientRect();
        labelWidth = label?.offsetWidth ?? 0;
        labelHeight = label?.offsetHeight ?? 0;
      }
      const px = event.clientX - bounds.left;
      const py = event.clientY - bounds.top;
      if (px < 0 || py < 0 || px > bounds.width || py > bounds.height) return settle();
      const nx = (px / bounds.width) * 2 - 1;
      const ny = (py / bounds.height) * 2 - 1;
      const normal = Math.max(1, Math.hypot(nx, ny));
      x.target = (nx / normal) * cap;
      y.target = (ny / normal) * cap;
      const left = Math.max(4, Math.min(bounds.width - labelWidth - 4, px + inset));
      const top = Math.max(4, Math.min(bounds.height - labelHeight - 4, py + inset));
      if (label) label.style.transform = `translate3d(${left}px,${top}px,0)`;
      surface.dataset.pointerActive = "";
      if (!frame) frame = requestAnimationFrame(step);
    };
    const configure = () => {
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", settle);
      reset();
      if (!enabled.matches) return;
      root.addEventListener("pointermove", move, { passive: true });
      root.addEventListener("pointerleave", settle);
    };
    configure();
    enabled.addEventListener("change", configure);
    window.addEventListener("scroll", reset, { passive: true });
    window.addEventListener("resize", reset);
    document.addEventListener("visibilitychange", reset);
    return () => {
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", settle);
      enabled.removeEventListener("change", configure);
      window.removeEventListener("scroll", reset);
      window.removeEventListener("resize", reset);
      document.removeEventListener("visibilitychange", reset);
      reset();
    };
  }, [rootRef]);
}

export function usePortfolioScroll(path: string) {
  useEffect(() => {
    const root = document.scrollingElement;
    if (!root) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const controls = "a, button, input, select, textarea, summary, video, [contenteditable], [role='button'], [role='slider']";
    const bindings = new AbortController();
    const options = { signal: bindings.signal };
    let frame = 0;
    let lastFrame = 0;
    let position = window.scrollY;
    let target = position;
    let limit = 0;
    let drag: { id: number; origin: number; lastY: number; time: number; speed: number; active: boolean; capture: Element } | null = null;

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      lastFrame = 0;
    };

    const cancel = () => {
      stop();
      if (drag?.capture.hasPointerCapture(drag.id)) drag.capture.releasePointerCapture(drag.id);
      drag = null;
      document.documentElement.removeAttribute("data-scroll-dragging");
    };

    const nativeSurface = (event: Event, selector: string) => {
      for (const node of event.composedPath()) {
        if (node === document.body || node === document.documentElement) break;
        if (!(node instanceof Element)) continue;
        if (node.matches(selector)) return true;
        if (node.scrollHeight > node.clientHeight + 1 && /^(auto|scroll|overlay)$/.test(getComputedStyle(node).overflowY)) return true;
      }
      return false;
    };

    const blocked = (event: Event) => motion.matches || event.defaultPrevented ||
      !!document.querySelector("dialog:modal, .lightbox, .portfolio-opening");

    const glide = (time: number) => {
      const elapsed = lastFrame ? Math.min(time - lastFrame, 48) : 16;
      lastFrame = time;
      position += (target - position) * (1 - Math.exp(-elapsed / 115));
      if (Math.abs(target - position) < 1) {
        window.scrollTo({ top: target, behavior: "instant" });
        stop();
        return;
      }
      window.scrollTo({ top: position, behavior: "instant" });
      frame = requestAnimationFrame(glide);
    };

    const move = (delta: number) => {
      if (!frame) {
        position = target = window.scrollY;
        limit = Math.max(0, root.scrollHeight - root.clientHeight);
      }
      if ((target - position) * delta < 0) target = position;
      target = Math.max(0, Math.min(limit, target + delta));
      if (!frame && target !== position) frame = requestAnimationFrame(glide);
    };

    const wheel = (event: WheelEvent) => {
      const mode = event.deltaMode;
      if (blocked(event) || !event.cancelable || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
          event.deltaX || !event.deltaY || (mode === WheelEvent.DOM_DELTA_PIXEL && (!Number.isInteger(event.deltaY) || Math.abs(event.deltaY) < 16)) ||
          nativeSurface(event, "input, select, textarea, [contenteditable], [role='slider']")) {
        stop();
        return;
      }
      event.preventDefault();
      move(event.deltaY * (mode === WheelEvent.DOM_DELTA_LINE ? 16 : mode === WheelEvent.DOM_DELTA_PAGE ? root.clientHeight : 1));
    };

    const key = (event: KeyboardEvent) => {
      const direction = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
      if (!direction || blocked(event) || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || nativeSurface(event, controls)) {
        stop();
        return;
      }
      event.preventDefault();
      move(direction * 90);
    };

    const pointerDown = (event: PointerEvent) => {
      cancel();
      if (blocked(event) || event.pointerType !== "mouse" || event.button !== 0 || event.altKey || event.shiftKey ||
          event.ctrlKey || event.metaKey || !(event.target instanceof Element) ||
          !event.target.closest(".motion-page-content") || nativeSurface(event, controls)) return;
      drag = { id: event.pointerId, origin: event.clientY, lastY: event.clientY, time: event.timeStamp, speed: 0, active: false, capture: event.target };
    };

    const pointerMove = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      if (!drag.active && Math.abs(event.clientY - drag.origin) < 6) return;
      if (!drag.active) {
        drag.active = true;
        drag.capture.setPointerCapture(event.pointerId);
        document.documentElement.setAttribute("data-scroll-dragging", "");
        getSelection()?.removeAllRanges();
      }
      event.preventDefault();
      const delta = drag.lastY - event.clientY;
      const elapsed = Math.max(8, event.timeStamp - drag.time);
      drag.speed = drag.speed * .4 + delta / elapsed * .6;
      drag.lastY = event.clientY;
      drag.time = event.timeStamp;
      window.scrollBy({ top: delta, behavior: "instant" });
    };

    const pointerUp = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      const momentum = drag.active && event.timeStamp - drag.time < 90 ? drag.speed * 175 : 0;
      cancel();
      if (momentum) move(Math.max(-560, Math.min(560, momentum)));
    };

    window.addEventListener("wheel", wheel, { ...options, passive: false });
    window.addEventListener("keydown", key, options);
    window.addEventListener("pointerdown", pointerDown, options);
    window.addEventListener("pointermove", pointerMove, { ...options, passive: false });
    window.addEventListener("pointerup", pointerUp, options);
    window.addEventListener("dragstart", (event) => { if (drag) event.preventDefault(); }, options);
    window.addEventListener("pointercancel", cancel, options);
    window.addEventListener("resize", cancel, options);
    window.addEventListener("hashchange", cancel, options);
    window.addEventListener("popstate", cancel, options);
    window.addEventListener("blur", cancel, options);
    motion.addEventListener("change", cancel, options);
    return () => { bindings.abort(); cancel(); };
  }, [path]);
}

export function useRevealScope(
  rootRef: RefObject<HTMLDivElement | null>,
  routeKey: string,
) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (!root || !("IntersectionObserver" in window) || preference.matches) {
      return;
    }

    const registered = new WeakSet<Element>();
    const pending = new Set<HTMLElement>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const element = entry.target as HTMLElement;
          element.dataset.motionState = "visible";
          pending.delete(element);
          observer.unobserve(element);
        });
      },
      { threshold: 0, rootMargin: "0px 0px -4% 0px" },
    );

    const register = () => {
      root.querySelectorAll<HTMLElement>("[data-motion-group]").forEach((group) => {
        Array.from(group.children).forEach((child, index) => {
          if (!(child instanceof HTMLElement) || child.dataset.motionParent === "true") return;
          if (!child.dataset.motion) child.dataset.motion = group.dataset.motionGroup === "blur" ? "blur" : "fade";
          child.style.setProperty("--motion-order", String(Math.min(index, 4)));
        });
      });

      root.querySelectorAll<HTMLElement>("[data-motion]").forEach((element) => {
        if (registered.has(element) || element.closest("dialog")) return;
        registered.add(element);
        pending.add(element);
        element.dataset.motionState = "pending";
        observer.observe(element);
      });
    };

    register();
    const mutationObserver = new MutationObserver(register);
    mutationObserver.observe(root, { childList: true, subtree: true });

    const onMotionPreferenceChange = (event: MediaQueryListEvent) => {
      if (!event.matches) return;
      observer.disconnect();
      mutationObserver.disconnect();
      pending.forEach((element) => {
        element.dataset.motionState = "visible";
      });
      pending.clear();
    };

    preference.addEventListener("change", onMotionPreferenceChange);
    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
      pending.forEach((element) => delete element.dataset.motionState);
      preference.removeEventListener("change", onMotionPreferenceChange);
    };
  }, [rootRef, routeKey]);
}

export function MotionImage({
  src,
  alt,
  onLoad,
  onError,
  ...props
}: ImgHTMLAttributes<HTMLImageElement>) {
  const [loading, setLoading] = useState(true);
  const imageRef = useRef<HTMLImageElement>(null);

  useLayoutEffect(() => {
    setLoading(!imageRef.current?.complete);
  }, [src]);

  return (
    <img
      {...props}
      ref={imageRef}
      src={src}
      alt={alt}
      data-loading={loading ? "true" : "false"}
      onLoad={(event) => {
        setLoading(false);
        onLoad?.(event);
      }}
      onError={(event) => {
        setLoading(false);
        onError?.(event);
      }}
    />
  );
}

export function useScrollProgress(
  ref: RefObject<HTMLElement | null>,
  duration = 1000,
) {
  const [progress, setProgress] = useState(1);

  useLayoutEffect(() => {
    const element = ref.current;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!element || !("IntersectionObserver" in window) || preference.matches) {
      setProgress(1);
      return;
    }

    let frame = 0;
    let started = false;
    setProgress(0);
    const finish = () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      setProgress(1);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          if (started) finish();
          return;
        }
        if (started) return;
        started = true;
        const start = performance.now();
        const animate = (now: number) => {
          const linear = Math.min(Math.max((now - start) / duration, 0), 1);
          setProgress(1 - Math.pow(1 - linear, 3));
          if (linear < 1) frame = requestAnimationFrame(animate);
          else observer.disconnect();
        };
        frame = requestAnimationFrame(animate);
      },
      { threshold: 0.1 },
    );
    observer.observe(element);

    const stop = (event: MediaQueryListEvent) => {
      if (event.matches) finish();
    };
    const onVisibility = () => { if (document.hidden && started) finish(); };
    preference.addEventListener("change", stop);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      preference.removeEventListener("change", stop);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [ref, duration]);

  return progress;
}

export function AnimatedLineChart({
  linePath,
  areaPath,
  label,
}: {
  linePath: string;
  areaPath?: string;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const progress = useScrollProgress(ref);
  const areaOpacity = Math.max(0, Math.min(1, (progress - 0.55) / 0.45));

  return (
    <div ref={ref} className="motion-line-chart">
      <svg viewBox="0 0 400 180" role="img" aria-label={label}>
        {areaPath && (
          <path d={areaPath} className="motion-chart-area" opacity={areaOpacity} />
        )}
        <path
          d={linePath}
          pathLength={1}
          strokeDasharray="1"
          strokeDashoffset={1 - progress}
          className="motion-chart-line"
        />
      </svg>
    </div>
  );
}
