import React from "react";
import Link from "next/link";

interface BrandLogoProps {
  className?: string;
  showWordmark?: boolean;
}

export function BrandLogo({ className = "", showWordmark = true }: BrandLogoProps) {
  return (
    <Link
      href="/"
      className={`group flex items-center gap-2 focus:outline-none ${className}`}
      aria-label="Siddiq — Home"
    >
      {showWordmark ? (
        <span className="flex items-baseline gap-1.5 leading-none">
          <span className="font-fraunces text-[30px] font-semibold italic leading-none tracking-[-0.055em] text-current transition-colors duration-300 group-hover:text-accent">
            Siddiq
          </span>
          <span
            aria-hidden="true"
            className="mb-0.5 inline-block h-2 w-2 rounded-full bg-accent transition-transform duration-300 group-hover:scale-125"
          />
        </span>
      ) : (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="text-accent transition-transform duration-300 group-hover:scale-105"
          aria-hidden="true"
        >
          <path
            d="M 12 2.5 L 21.5 12 L 12 21.5 L 2.5 12 Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" />
        </svg>
      )}
    </Link>
  );
}
