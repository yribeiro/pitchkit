"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";

/**
 * A small "new on the blog" card, shown once per visitor per post.
 *
 * Kept deliberately quiet, following the usual guidance for promotional
 * notices: it never blocks the page or takes focus, it shows once and is
 * remembered, it hides itself after a few seconds, and the countdown pauses
 * while the pointer or keyboard focus is on it, so nobody loses it mid-read
 * (WCAG 2.2.1). With reduced motion there is no moving bar and no timeout:
 * the card stays until it is closed.
 */

/** How long a post counts as new. After this the card stops appearing. */
const NEW_FOR_DAYS = 30;
/** Wait before showing, so the card doesn't compete with the page loading. */
const SHOW_AFTER_MS = 1200;
/**
 * TEMPORARY, for testing on the preview deployment: show the card on every
 * page load, ignoring whether it has been seen. Set back to false before merge.
 */
const SHOW_EVERY_VISIT = true;

export type NewPost = {
  title: string;
  description?: string;
  url: string;
  /** ISO date, used to decide whether the post still counts as new. */
  date: string;
  /** The same date for display, formatted on the server. */
  dateLabel: string;
  /** Preview image for the opened card. */
  image?: string;
};

const seenKey = (url: string) => `pitchkit:seen-post:${url}`;

function alreadySeen(url: string) {
  try {
    return window.localStorage.getItem(seenKey(url)) !== null;
  } catch {
    // Storage blocked: treat as seen rather than show it on every page.
    return true;
  }
}

function markSeen(url: string) {
  try {
    window.localStorage.setItem(seenKey(url), "1");
  } catch {
    // Nothing to do: the card just won't be remembered.
  }
}

export function NewPostToast({ post }: { post: NewPost }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // Touch screens have no hover, so they open the preview with a button.
  const [expanded, setExpanded] = useState(false);
  const previewId = useId();

  useEffect(() => {
    // Readers already on the blog don't need telling about it, and anyone who
    // has opened the post has seen what the card would point to.
    if (pathname.startsWith(post.url)) markSeen(post.url);
    if (pathname.startsWith("/blog")) return;
    const ageDays = (Date.now() - Date.parse(`${post.date}T00:00:00Z`)) / 86_400_000;
    if (!(ageDays >= 0 && ageDays <= NEW_FOR_DAYS)) return;
    if (!SHOW_EVERY_VISIT && alreadySeen(post.url)) return;
    const timer = window.setTimeout(() => {
      markSeen(post.url);
      setOpen(true);
    }, SHOW_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [pathname, post.date, post.url]);

  // On the blog there is nothing left to point at.
  if (!open || pathname.startsWith("/blog")) return null;

  const close = () => setOpen(false);

  return (
    <div
      role="status"
      data-expanded={expanded ? "" : undefined}
      className="pitchkit-announce fixed right-4 bottom-4 left-4 z-50 overflow-hidden rounded-xl border border-fd-border bg-fd-popover text-fd-popover-foreground shadow-lg print:hidden"
    >
      {/* Opens on hover or focus with a pointer, or with the button on touch. */}
      <div id={previewId} className="pitchkit-announce__preview">
        <div className="pitchkit-announce__preview-inner">
          {/* A second way into the post, so hidden from the tab order and screen
              readers: the title link below is the one they get. */}
          <Link href={post.url} onClick={close} tabIndex={-1} aria-hidden="true" className="block">
            {post.image ? (
              <img
                src={post.image}
                alt=""
                width={800}
                height={420}
                loading="lazy"
                decoding="async"
                className="aspect-[40/21] w-full border-b border-fd-border object-cover object-top"
              />
            ) : null}
            <span className="block px-4 pt-3 text-xs text-fd-muted-foreground">
              pitchkitjs.com · {post.dateLabel}
            </span>
          </Link>
        </div>
      </div>
      <div className="flex items-start gap-1 p-4 pr-2">
        <div className="min-w-0 flex-1 pr-1">
          <p className="pitchkit-announce__label text-xs font-medium tracking-wide text-fd-primary uppercase">
            New on the blog
          </p>
          <Link
            href={post.url}
            onClick={close}
            className="mt-1 block text-sm leading-snug font-medium hover:underline"
          >
            {post.title} <span aria-hidden="true">→</span>
          </Link>
          {post.description ? (
            <div className="pitchkit-announce__preview">
              <div className="pitchkit-announce__preview-inner">
                <p className="pt-2 text-xs leading-relaxed text-fd-muted-foreground">
                  {post.description}
                </p>
              </div>
            </div>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          aria-expanded={expanded}
          aria-controls={previewId}
          aria-label={expanded ? "Hide preview" : "Show preview"}
          className="pitchkit-announce__grow -mt-1 rounded-md p-1.5 text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-accent-foreground"
        >
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none">
            {expanded ? (
              <path
                d="M9.5 6.5L14 2M9.5 6.5V3M9.5 6.5H13M6.5 9.5L2 14M6.5 9.5V13M6.5 9.5H3"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            ) : (
              <path
                d="M10 2h4v4M14 2L9.5 6.5M6 14H2v-4M2 14l4.5-4.5"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            )}
          </svg>
        </button>
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="-mt-1 rounded-md p-1.5 text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-accent-foreground"
        >
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
            <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" fill="none" />
          </svg>
        </button>
      </div>
      {/* The timer is the animation itself: when the bar runs out, the card closes. */}
      <div
        aria-hidden="true"
        onAnimationEnd={close}
        className="pitchkit-announce__timer h-0.5 bg-fd-primary"
      />
    </div>
  );
}
