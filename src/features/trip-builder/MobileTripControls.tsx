"use client";

import { useState } from "react";
import { ArrowRight, ChevronDown, ChevronUp } from "lucide-react";
import { useLang } from "@/context/LanguageContext";
import { txt } from "@/i18n/text";
import MobileSheet from "@/features/layout/MobileSheet";

export function MobileTripProgress({ step, labels, lastUnlocked, onSelect }: {
  step: number;
  labels: string[];
  lastUnlocked: number;
  onSelect: (step: number) => void;
}) {
  const lang = useLang();
  const [open, setOpen] = useState(false);
  return <div className="mobile-trip-progress">
    <button type="button" className="mobile-trip-progress-button" aria-haspopup="dialog" onClick={() => setOpen(true)}>
      <span>{step + 1} / {labels.length}</span><strong>{labels[step]}</strong><ChevronDown size={18} />
    </button>
    <div className="mobile-trip-segments" aria-hidden="true">
      {labels.map((label, index) => <span key={label} data-reached={index <= step} />)}
    </div>
    {open && <MobileSheet title={txt(lang, "Sayohat bosqichlari", "Этапы путешествия", "Trip steps")} onClose={() => setOpen(false)}>
      <ol className="mobile-trip-step-list">
        {labels.map((label, index) => <li key={label}>
          <button type="button" disabled={index > lastUnlocked} aria-current={index === step ? "step" : undefined}
            onClick={() => { setOpen(false); onSelect(index); }}>{index + 1}. {label}</button>
        </li>)}
      </ol>
    </MobileSheet>}
  </div>;
}

export function MobileTripCost({ total, onEstimate, onNext }: { total: string; onEstimate: () => void; onNext?: () => void }) {
  const lang = useLang();
  return <div className="mobile-trip-cost mobile-fixed-action">
    <div className="mobile-action-inner">
      <button type="button" className="mobile-trip-cost-detail" aria-haspopup="dialog" onClick={onEstimate}>
        <span><small>{txt(lang, "Taxminiy jami", "Ориентировочно", "Estimated total")}</small><strong>{total}</strong></span><ChevronUp size={19} />
      </button>
      {onNext && <button type="button" className="gold-button mobile-primary-action" onClick={onNext}>{txt(lang, "Keyingi", "Далее", "Next")} <ArrowRight size={18} /></button>}
    </div>
  </div>;
}
