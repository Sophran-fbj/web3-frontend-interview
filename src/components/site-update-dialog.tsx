"use client";

import Link from "next/link";
import { useEffect, useId, useRef } from "react";

import type { SiteUpdate } from "@/content/site-update";

const dateFormatter = new Intl.DateTimeFormat("zh-CN", {
  dateStyle: "long",
  timeZone: "UTC",
});

export function SiteUpdateDialog({ update }: { update: SiteUpdate }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const storageKey = `web3-interview-seen-update:${update.id}`;

    function showWhenVisible() {
      if (document.visibilityState !== "visible") return;
      document.removeEventListener("visibilitychange", showWhenVisible);

      const dialog = dialogRef.current;
      if (!dialog || typeof dialog.showModal !== "function") return;

      try {
        if (window.localStorage.getItem(storageKey) === "seen") return;
        window.localStorage.setItem(storageKey, "seen");
      } catch {
        // 无法记录版本时保留浏览流程，避免每次打开都弹出。
        return;
      }

      if (!dialog.open) dialog.showModal();
    }

    document.addEventListener("visibilitychange", showWhenVisible);
    showWhenVisible();
    return () =>
      document.removeEventListener("visibilitychange", showWhenVisible);
  }, [update.id]);

  function closeDialog() {
    dialogRef.current?.close();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto overscroll-contain rounded-2xl border border-[var(--line-strong)] bg-[var(--canvas-raised)] p-5 text-[var(--text-strong)] backdrop:bg-[var(--canvas)]/72 sm:p-6"
    >
      <h2
        id={titleId}
        className="text-xl leading-snug font-semibold sm:text-2xl"
      >
        {update.title}
      </h2>
      <time
        dateTime={update.date}
        className="mt-1 block text-sm text-[var(--text-muted)]"
      >
        {dateFormatter.format(new Date(update.date))}
      </time>
      {!!update.details?.length && (
        <dl className="mt-5 grid grid-cols-3 gap-x-3 gap-y-4">
          {update.details.map(({ label, value }) => (
            <div key={label} className="min-w-0">
              <dt className="text-sm text-[var(--text-muted)]">{label}</dt>
              <dd className="mt-1 font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <p
        id={descriptionId}
        className="mt-4 text-sm leading-6 text-[var(--text-muted)]"
      >
        {update.description}
      </p>
      <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-[var(--line)] pt-4">
        <button type="button" className="study-button" onClick={closeDialog}>
          知道了
        </button>
        <Link
          href="/questions"
          className="study-button border-[var(--accent)] text-[var(--accent-bright)]"
          onClick={closeDialog}
        >
          查看题库
        </Link>
      </div>
    </dialog>
  );
}
