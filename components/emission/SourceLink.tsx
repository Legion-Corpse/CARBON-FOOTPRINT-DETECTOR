"use client";

import * as React from "react";

const URL_RE = /(https?:\/\/[^\s)]+)/;

/**
 * Renders a required citation. If the source string contains a URL it becomes a
 * clickable link; otherwise the full text is shown. Citations are never hidden
 * or optional — every emission number must carry one.
 */
export function SourceLink({ source }: { source: string }) {
  const [open, setOpen] = React.useState(false);
  const match = source.match(URL_RE);
  const url = match?.[1];
  const label = url ? source.replace(url, "").replace(/[—–-]\s*$/, "").trim() : source;

  return (
    <span className="inline-flex flex-wrap items-baseline gap-1 text-xs text-muted-foreground">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="underline decoration-dotted underline-offset-2 hover:text-foreground"
        aria-expanded={open}
      >
        source
      </button>
      {open && (
        <span className="ml-1">
          {label}
          {url && (
            <>
              {" "}
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline underline-offset-2"
              >
                {url}
              </a>
            </>
          )}
        </span>
      )}
    </span>
  );
}
