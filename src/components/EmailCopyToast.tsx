import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

type Notice = { id: number; x: number; y: number; copied: boolean; dialog: HTMLDialogElement | null };

export default function EmailCopyToast({ address }: { address: string }) {
  const [notice, setNotice] = useState<Notice>();

  useEffect(() => {
    let revision = 0;
    let timeout = 0;

    async function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>('a[href^="mailto:"]');
      if (!link || link.getAttribute("href")?.split("?")[0].toLowerCase() !== `mailto:${address.toLowerCase()}`) return;
      event.preventDefault();

      const id = ++revision;
      const bounds = link.getBoundingClientRect();
      const dialog = link.closest<HTMLDialogElement>("dialog[open]");
      let copied = false;
      try {
        await navigator.clipboard.writeText(address);
        copied = true;
      } catch {
        if (id !== revision) return;
        const selection = document.createElement("textarea");
        selection.value = address;
        selection.readOnly = true;
        selection.className = "email-copy-selection";
        const focused = document.activeElement;
        (dialog ?? document.body).append(selection);
        selection.select();
        try { copied = document.execCommand("copy"); } catch { /* Show the address if copying is unavailable. */ }
        selection.remove();
        if (focused instanceof HTMLElement) focused.focus({ preventScroll: true });
      }

      if (id !== revision) return;
      setNotice({ id, copied, dialog, x: event.detail ? event.clientX : bounds.left + bounds.width / 2, y: event.detail ? event.clientY : bounds.top });
      window.clearTimeout(timeout);
      timeout = window.setTimeout(() => setNotice(undefined), 2200);
    }

    document.addEventListener("click", onClick);
    return () => {
      revision++;
      document.removeEventListener("click", onClick);
      window.clearTimeout(timeout);
    };
  }, [address]);

  if (!notice) return null;
  return createPortal(
    <div key={notice.id} role="status" className="email-copy-toast" data-copied={notice.copied}
      data-below={notice.y < 90} style={{ left: `clamp(9rem, ${notice.x}px, calc(100% - 9rem))`, top: notice.y }}>
      {notice.copied ? <><span aria-hidden="true">✓</span> Email copied!</> : <>Copy unavailable. {address}</>}
    </div>,
    notice.dialog?.open ? notice.dialog : document.body,
  );
}
