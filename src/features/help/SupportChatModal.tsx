"use client";

import { customerText } from "@/i18n/customer";

import { useEffect, useRef, useState } from "react";
import type { Dispatch, FormEvent, KeyboardEvent, RefObject, SetStateAction } from "react";
import { BookOpenText, Headset, Send, X } from "lucide-react";

import { useLang } from "@/context/LanguageContext";
import { faqs } from "@/data/faq";

type ChatMessage = {
  id: number;
  sender: "assistant" | "user";
  text: string;
  time: string;
};

type Props = {
  setOpen: Dispatch<SetStateAction<boolean>>;
  returnFocusRef: RefObject<HTMLButtonElement | null>;
};

const quickQuestions = [
  { label: "Bron qilish", faqId: "book-pay" },
  { label: "To‘lovlar", faqId: "book-pay" },
  { label: "Sayohat hujjatlari", faqId: "documents" },
];

function currentTime() {
  return new Intl.DateTimeFormat("uz-UZ", { hour: "2-digit", minute: "2-digit" }).format(new Date());
}

function preparedAnswer(text: string) {
  const query = text.toLocaleLowerCase("uz").replace(/[‘’`]/g, "'").trim();
  const quickQuestion = quickQuestions.find((item) => item.label.toLocaleLowerCase("uz").replace(/[‘’`]/g, "'") === query);
  let faqId = quickQuestion?.faqId;

  if (!faqId) {
    if (/bekor|o'zgartir/.test(query)) faqId = "change-cancel";
    else if (/viza|hujjat|pasport/.test(query)) faqId = "documents";
    else if (/to'lov|tolov|bron/.test(query)) faqId = "book-pay";
    else if (/parvoz|transfer|chipta/.test(query)) faqId = "flights-transfer";
    else if (/mehmonxona|joylashuv/.test(query)) faqId = "hotel";
    else if (/bolalar|maxsus taklif|chegirma/.test(query)) faqId = "special";
    else if (/sayohat|yo'nalish|tur tanlash/.test(query)) faqId = "find-travel";
  }

  const answer = faqs.find((faq) => faq.id === faqId)?.answer;
  return answer
    ? `Ushbu mavzu bo‘yicha tayyor FAQ javobi:\n${answer}`
    : "Bu savol bo‘yicha tayyor javob topilmadi. Yordam sahifasidagi savollarni ko‘ring. Namoyish chati haqiqiy operatorga ulanmagan.";
}

export default function SupportChatModal({ setOpen, returnFocusRef }: Props) {
  const lang = useLang();
  const [messages, setMessages] = useState<ChatMessage[]>(() => [{
    id: 0,
    sender: "assistant",
    text: "Assalomu alaykum! Men FAQ ma’lumotlariga asoslangan namoyish yordamchisiman. Savolingizni yozing yoki tayyor mavzuni tanlang. Bu chatda haqiqiy operator yo‘q.",
    time: currentTime(),
  }]);
  const [draft, setDraft] = useState("");
  const dialogRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const messagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const returnFocus = returnFocusRef.current;
    document.body.style.overflow = "hidden";
    composerRef.current?.focus();

    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), textarea:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !dialogRef.current.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialogRef.current.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      returnFocus?.focus();
    };
  }, [setOpen, returnFocusRef]);

  useEffect(() => {
    const viewport = messagesRef.current;
    if (viewport) viewport.scrollTo({ top: viewport.scrollHeight, behavior: "smooth" });
  }, [messages]);

  function addMessage(text: string) {
    const content = text.trim();
    if (!content) return;
    const time = currentTime();
    setMessages((current) => [
      ...current,
      { id: current.length, sender: "user", text: content, time },
      { id: current.length + 1, sender: "assistant", text: preparedAnswer(content), time },
    ]);
    setDraft("");
    composerRef.current?.focus();
  }

  function submitMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    addMessage(draft);
  }

  function handleComposerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      addMessage(draft);
    }
  }

  return (
    <div className="cp-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-6 backdrop-blur-[3px]" onClick={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="support-chat-title" aria-describedby="support-chat-description" className="cp-dialog cp-panel flex h-[630px] w-[500px] flex-col overflow-hidden rounded-2xl border border-[var(--line-gold)] bg-[var(--surface-raised)] text-[var(--foreground)] shadow-[0_24px_80px_rgba(0,0,0,0.55)]">
        <header className="flex shrink-0 items-center gap-3 border-b border-[var(--line-gold)] bg-[var(--surface-highlight)] px-5 py-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--line-gold)] bg-[var(--selected)] text-[var(--accent)]"><Headset size={23} /></span>
          <div className="min-w-0 flex-1"><h2 id="support-chat-title" className="font-serif text-[21px] font-semibold leading-tight">{customerText(lang, "Luxury Trip Support")}</h2><p className="mt-0.5 text-[14px] text-[var(--accent)]">{customerText(lang, "Demo chat · FAQ yordamchisi")}</p></div>
          <button type="button" onClick={() => setOpen(false)} aria-label={customerText(lang, "Chatni yopish")} className="cp-action flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--line)] text-[var(--secondary)] transition-colors hover:border-[var(--line-gold)] hover:text-[var(--accent)]"><X size={19} /></button>
        </header>

        <p id="support-chat-description" className="shrink-0 border-b border-[var(--line-soft)] bg-[var(--surface)] px-5 py-2 text-center text-[13px] leading-4 text-[var(--muted)]">{customerText(lang, "Namoyish chati: javoblar oldindan tayyorlangan FAQ ma’lumotlaridan olinadi. Haqiqiy operator ulanmagan.")}</p>

        <div ref={messagesRef} role="log" aria-live="polite" aria-relevant="additions" aria-label={customerText(lang, "Chat xabarlari")} className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-[var(--surface)] px-5 py-5">
          {messages.map((message) => (
            <div key={message.id} className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}>
              <div className="max-w-[82%]">
                <p className={`mb-1 px-1 text-[12px] ${message.sender === "user" ? "text-right text-[var(--muted)]" : "text-[var(--accent)]"}`}>{customerText(lang, message.sender === "user" ? "Siz" : "FAQ yordamchisi")}</p>
                <div className={`rounded-2xl border px-3.5 py-2.5 text-[15px] leading-5 shadow-sm ${message.sender === "user" ? "rounded-br-sm border-[#1F7071] bg-[#1F7071] text-[#FFFFFF]" : "rounded-bl-sm border-[var(--line)] bg-[var(--surface-highlight)] text-[var(--foreground)]"}`}>
                  <p className="whitespace-pre-wrap break-words">{message.sender === "user" ? message.text : customerText(lang, message.text)}</p>
                </div>
                <time className={`mt-1 block px-1 text-[12px] text-[var(--muted)] ${message.sender === "user" ? "text-right" : ""}`}>{message.time}</time>
              </div>
            </div>
          ))}
        </div>

        <div className="shrink-0 border-t border-[var(--line-soft)] bg-[var(--surface-raised)] px-5 py-3">
          <p className="mb-2 flex items-center gap-1.5 text-[13px] text-[var(--muted)]"><BookOpenText size={14} className="text-[var(--accent)]" />{customerText(lang, "Tezkor savollar")}</p>
          <div className="flex gap-2">{quickQuestions.map((question) => <button key={customerText(lang, question.label)} type="button" onClick={() => addMessage(question.label)} className="cp-action rounded-full border border-[var(--line-gold)] bg-[var(--surface)] px-3 py-1.5 text-[13px] text-[var(--accent)] transition-colors hover:bg-[var(--selected)]">{customerText(lang, question.label)}</button>)}</div>
        </div>

        <form onSubmit={submitMessage} className="shrink-0 border-t border-[var(--line-soft)] bg-[var(--surface-raised)] px-5 py-3">
          <label htmlFor="support-chat-message" className="sr-only">{customerText(lang, "Xabaringiz")}</label>
          <div className="flex items-end gap-2"><textarea ref={composerRef} id="support-chat-message" value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={handleComposerKeyDown} placeholder={customerText(lang, "Xabaringizni yozing...")} rows={2} className="cp-input max-h-24 min-h-[54px] min-w-0 flex-1 resize-none rounded-xl border border-[var(--line)] bg-[var(--input)] px-3 py-2.5 text-[15px] outline-none placeholder:text-[var(--muted)] focus:border-[var(--line-gold)]" /><button type="submit" disabled={!draft.trim()} aria-label={customerText(lang, "Xabarni yuborish")} className="cp-action gold-button flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-xl text-black disabled:opacity-40"><Send size={19} /></button></div>
          <p className="mt-1.5 text-[12px] text-[var(--muted)]">{customerText(lang, "Enter — yuborish · Shift + Enter — yangi qator")}</p>
        </form>
      </div>
    </div>
  );
}
