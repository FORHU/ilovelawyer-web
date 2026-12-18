"use client";

import { useEffect, useRef } from "react";
import type { GatewayCopy } from "@/lib/marketing/gateway";
import { STORY_MAX_LENGTH } from "@/lib/marketing/story";

/** The story box behind every "Get started". Those are links to the sign-up page, so they work
 * before this is ready; once it is, they open the box instead. */
export function GetStarted({ text }: { text: GatewayCopy["getStarted"] }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const abort = new AbortController();
    const { signal } = abort;
    document.addEventListener(
      "click",
      (e) => {
        // A modified click opens the link in a new tab, as usual.
        if (e.metaKey || e.ctrlKey || e.shiftKey || !(e.target as Element).closest("[data-start]")) return;
        e.preventDefault();
        dialog.current?.showModal();
      },
      { signal },
    );
    // Sending the hero's box empty opens this one instead of going on with nothing to say.
    document.addEventListener(
      "submit",
      (e) => {
        const form = e.target as HTMLFormElement;
        if (!form.matches("#ask") || String(new FormData(form).get("story")).trim()) return;
        e.preventDefault();
        dialog.current?.showModal();
      },
      { signal },
    );
    return () => abort.abort();
  }, []);

  return (
    <dialog ref={dialog} className="story" aria-labelledby="gw-story-title" onClick={(e) => e.target === dialog.current && dialog.current.close()}>
      <form method="post" action="/go/people">
        <button type="button" className="close" aria-label={text.close} onClick={() => dialog.current?.close()}>×</button>
        <h2 id="gw-story-title">{text.title}</h2>
        <p>{text.body}</p>
        <label className="sr" htmlFor="gw-story">{text.label}</label>
        <textarea id="gw-story" name="story" maxLength={STORY_MAX_LENGTH} placeholder={text.placeholder} />
        <div className="row2">
          <p>{text.disclaimer}</p>
          <button type="submit" className="pbtn">{text.submit}</button>
        </div>
      </form>
    </dialog>
  );
}
