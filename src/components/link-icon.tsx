"use client";

import * as React from "react";

function safeHttpUrl(value: string | undefined): string | null {
  if (!value) return null;

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

/** Favicon service fallback when a link has no custom icon. */
function faviconFor(url: string): string | null {
  try {
    const { hostname } = new URL(url);
    if (!hostname) return null;
    return `https://www.google.com/s2/favicons?sz=64&domain=${encodeURIComponent(
      hostname
    )}`;
  } catch {
    return null;
  }
}

export function LinkIcon({
  url,
  iconUrl,
  title,
  className = "",
}: {
  url: string;
  iconUrl?: string;
  title: string;
  className?: string;
}) {
  const src = safeHttpUrl(iconUrl) ?? faviconFor(url);
  const [failed, setFailed] = React.useState(false);

  if (!src || failed) {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[2px] border border-border-surface bg-bg font-mono text-[10px] text-muted ${className}`}
      >
        {title.trim().charAt(0).toUpperCase() || "•"}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- favicons come from arbitrary domains
    <img
      src={src}
      alt={title}
      width={20}
      height={20}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`h-5 w-5 shrink-0 rounded-[2px] border border-border-surface bg-bg object-contain p-0.5 ${className}`}
    />
  );
}
