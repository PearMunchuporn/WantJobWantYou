"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { clearUnsaved, hasUnsaved } from "@/lib/unsaved";

type Question = { title: string; text: string; yes: string; no: string };
type Ask = (question: Question) => Promise<boolean>;

export const UNSAVED: Question = {
  title: "Your changes will not be saved",
  text: "You have a form with changes. Leave without saving?",
  yes: "Leave",
  no: "Stay",
};

const ConfirmContext = createContext<Ask | null>(null);

export function useConfirm() {
  const ask = useContext(ConfirmContext);
  if (!ask) throw new Error("useConfirm must be used inside ConfirmProvider");
  return ask;
}

export default function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const answer = useRef<(yes: boolean) => void>(null);
  const [question, setQuestion] = useState<Question>(UNSAVED);

  const ask = useCallback<Ask>((next) => {
    setQuestion(next);
    dialog.current?.showModal();
    return new Promise((resolve) => {
      answer.current = resolve;
    });
  }, []);

  function reply(yes: boolean) {
    dialog.current?.close();
    answer.current?.(yes);
  }

  useEffect(() => {
    async function guardLink(event: MouseEvent) {
      if (!hasUnsaved() || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (!link || link.target === "_blank") return;
      event.preventDefault();
      event.stopPropagation();
      if (!(await ask(UNSAVED))) return;
      clearUnsaved();
      router.push(link.pathname + link.search);
    }
    function guardClose(event: BeforeUnloadEvent) {
      if (hasUnsaved()) event.preventDefault();
    }
    document.addEventListener("click", guardLink, true);
    window.addEventListener("beforeunload", guardClose);
    return () => {
      document.removeEventListener("click", guardLink, true);
      window.removeEventListener("beforeunload", guardClose);
    };
  }, [ask, router]);

  return (
    <ConfirmContext.Provider value={ask}>
      {children}
      <dialog
        ref={dialog}
        aria-labelledby="confirm-title"
        onCancel={() => answer.current?.(false)}
        className="m-auto w-[calc(100%-2rem)] max-w-[420px] rounded-2xl p-6 backdrop:bg-black/50"
      >
        <h2 id="confirm-title" className="text-xl font-semibold">
          {question.title}
        </h2>
        <p className="mt-2 mb-5 break-words">{question.text}</p>
        <div className="flex justify-end gap-4">
          <button type="button" onClick={() => reply(false)} className="min-h-11 rounded-lg border border-navy px-5 text-navy">
            {question.no}
          </button>
          <button type="button" onClick={() => reply(true)} className="min-h-11 rounded-lg bg-navy px-5 text-white">
            {question.yes}
          </button>
        </div>
      </dialog>
    </ConfirmContext.Provider>
  );
}