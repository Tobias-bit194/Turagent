"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { useLang } from "@/context/LanguageContext";
import { txt } from "@/i18n/text";

export default function MobileSheet({ title, onClose, children, footer }: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const lang = useLang();
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const trigger = document.activeElement;
    dialog?.showModal();
    return () => {
      dialog?.close();
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog ref={dialogRef} aria-labelledby={id} className="mobile-sheet"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
      }}>
      <header className="mobile-sheet-heading">
        <h2 id={id}>{title}</h2>
        <button type="button" className="mobile-icon" aria-label={txt(lang, "Yopish", "Закрыть", "Close")} onClick={onClose}><X size={21} /></button>
      </header>
      <div className="mobile-sheet-content">{children}</div>
      {footer && <footer className="mobile-sheet-footer">{footer}</footer>}
    </dialog>
  );
}
