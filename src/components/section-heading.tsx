import * as React from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  accent?: string;
  description?: React.ReactNode;
  align?: "left" | "center";
  className?: string;
}

/**
 * Editorial section masthead inspired by the dembrandt extraction:
 * short vermilion rule + tracked kicker, then a huge grotesque headline
 * with a light Fraunces accent phrase set in vermilion.
 */
export function SectionHeading({
  eyebrow,
  title,
  accent,
  description,
  align = "left",
  className,
}: SectionHeadingProps) {
  const centered = align === "center";

  return (
    <div
      className={cn(
        "max-w-4xl",
        centered && "mx-auto text-center",
        className,
      )}
    >
      <div
        className={cn(
          "flex items-center gap-3",
          centered && "justify-center",
        )}
      >
        <span className="h-px w-7 shrink-0 bg-accent" aria-hidden="true" />
        <span className="font-inter text-[11px] font-bold uppercase tracking-eyebrow text-accent">
          {eyebrow}
        </span>
      </div>

      <h2 className="mt-5 text-balance font-display text-[clamp(2.35rem,5.4vw,5rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.045em] text-ink">
        {title}
        {accent ? (
          <>
            {" "}
            <span className="serif-accent normal-case">{accent}</span>
          </>
        ) : null}
      </h2>

      {description ? (
        <p
          className={cn(
            "mt-6 max-w-[58ch] font-inter text-sm leading-relaxed text-muted sm:text-base",
            centered && "mx-auto",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
