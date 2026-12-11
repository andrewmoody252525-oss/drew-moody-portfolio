import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import "./section-progress-navigation.css";

type SectionItem<Id extends string> = { id: Id; title: string };

export default function SectionProgressNavigation<Id extends string>({ items, active, onSelect, children }: {
  items: readonly SectionItem<Id>[];
  active: Id;
  onSelect: (id: Id) => void;
  children?: ReactNode | ((close: () => void) => ReactNode);
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const index = Math.max(0, items.findIndex(item => item.id === active));
  const previous = items[index - 1];
  const next = items[index + 1];
  const current = items[index];
  const number = (value: number) => String(value).padStart(2, "0");

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      setOpen(false);
      toggle.current?.focus({ preventScroll: true });
    };
    const mobile = matchMedia("(width < 768px)");
    const resize = () => { if (!mobile.matches) setOpen(false); };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    mobile.addEventListener("change", resize);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
      mobile.removeEventListener("change", resize);
    };
  }, [open]);

  if (!current) return null;

  function jump(id: Id) {
    setOpen(false);
    onSelect(id);
  }

  return <nav className="case-progress-nav" ref={root} aria-label="Case study navigation">
    <div className="case-progress-track" role="progressbar" aria-label="Section progress"
      aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={index + 1} aria-valuetext={`${index + 1} of ${items.length} sections`}>
      <span style={{ "--case-progress-fraction": (index + 1) / items.length } as CSSProperties} />
    </div>
    <div className="case-progress-bar">
      <div className="case-progress-current">
        <span className="case-progress-counter">Section {number(index + 1)} of {number(items.length)}</span>
        <span className="case-progress-title">{current.title}</span>
      </div>
      <button ref={toggle} className="case-progress-toggle" type="button" aria-expanded={open} aria-controls={menuId} onClick={() => setOpen(value => !value)}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d={open ? "m6 6 12 12M18 6 6 18" : "M9 6h11M9 12h11M9 18h11M4 6h.1M4 12h.1M4 18h.1"} />
        </svg>
        {open ? "Close" : "Contents"}
      </button>
      <div className="case-progress-directions">
        <button type="button" disabled={!previous} onMouseDown={event => event.preventDefault()} onClick={() => previous && jump(previous.id)}><span aria-hidden="true">←</span> Previous</button>
        <button type="button" disabled={!next} onMouseDown={event => event.preventDefault()} onClick={() => next && jump(next.id)}>Next <span aria-hidden="true">→</span></button>
      </div>
    </div>
    <div className="case-progress-menu" id={menuId} data-open={open} inert={!open} aria-hidden={!open}>
      {typeof children === "function" ? children(() => {
        setOpen(false);
        toggle.current?.focus({ preventScroll: true });
      }) : children}
      <ol aria-label="Contents">
        {items.map((item, position) => <li key={item.id}>
          <a href={`#${item.id}`} aria-current={item.id === current.id ? "location" : undefined} onClick={event => {
            if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            jump(item.id);
          }}><span aria-hidden="true">{number(position + 1)}</span>{item.title}</a>
        </li>)}
      </ol>
    </div>
  </nav>;
}
