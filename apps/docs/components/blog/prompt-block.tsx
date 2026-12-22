"use client";

import { CodeBlock, Pre } from "fumadocs-ui/components/codeblock";
import { type ComponentProps, useId, useRef, useState } from "react";

/**
 * A prompt to paste into a coding agent.
 *
 * Prompts are prose: they wrap instead of scrolling sideways on a phone, and are
 * set in the body font. Long ones start folded to four lines so they don't bury
 * the article. Folding only clips them: the whole prompt stays in the page, so
 * the copy button and screen readers always get all of it.
 */
export function PromptBlock({
  foldable,
  children,
  ...props
}: ComponentProps<typeof CodeBlock> & { foldable: boolean }) {
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const id = useId();
  const folded = foldable && !open;

  function toggle() {
    setOpen(!open);
    // Folding a long prompt from its end would leave the reader further down the article.
    if (open && wrapper.current && wrapper.current.getBoundingClientRect().top < 0) {
      wrapper.current.scrollIntoView({ block: "start" });
    }
  }

  return (
    <div
      ref={wrapper}
      className="not-prose my-4 scroll-mt-20 overflow-hidden rounded-xl border border-fd-border bg-fd-card shadow-sm"
    >
      <CodeBlock
        {...props}
        className="my-0 rounded-none border-0 shadow-none"
        viewportProps={{
          id,
          className: folded
            ? "max-h-28 overflow-hidden mask-b-from-50% print:max-h-none print:mask-none"
            : "max-h-none",
        }}
      >
        <Pre className="w-full font-sans text-[15px] leading-relaxed break-words whitespace-pre-wrap [&_code]:font-sans">
          {children}
        </Pre>
      </CodeBlock>
      {foldable ? (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={toggle}
          className="w-full cursor-pointer border-t border-fd-border px-4 py-3 text-left text-sm font-medium text-fd-foreground hover:bg-fd-accent focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:outline-none focus-visible:ring-inset print:hidden"
        >
          {open ? "Show less" : "Show full prompt"}
        </button>
      ) : null}
    </div>
  );
}
