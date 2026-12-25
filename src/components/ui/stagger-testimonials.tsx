"use client";

import * as React from "react";
import { CaretLeft, CaretRight, User } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

const SQRT_5000 = Math.sqrt(5000);

interface Testimonial {
  id: number;
  quote: string;
  author: string;
  role: string;
}

// Curated testimonial feedback
const TESTIMONIALS: Testimonial[] = [
  {
    id: 0,
    quote: "My favorite collaborator to work with. We shipped 5× faster with Siddiq.",
    author: "Alex",
    role: "CEO at TechCorp",
  },
  {
    id: 1,
    quote: "I'm confident our frontend is in safe hands with Siddiq. I can't say that about many engineers.",
    author: "Dan",
    role: "CTO at SecureNet",
  },
  {
    id: 2,
    quote: "I know it's cliché, but we were lost before we found Siddiq. Can't thank him enough.",
    author: "Stephanie",
    role: "COO at InnovateCo",
  },
  {
    id: 3,
    quote: "Siddiq's systems make planning for the future seamless. Can't recommend him enough.",
    author: "Marie",
    role: "CFO at FuturePlanning",
  },
  {
    id: 4,
    quote: "If I could give 11 stars, I'd give 12.",
    author: "Andre",
    role: "Head of Design at CreativeSolutions",
  },
  {
    id: 5,
    quote: "SO SO SO HAPPY WE FOUND HIM!!!! I'd bet he's saved us 100 hours so far.",
    author: "Jeremy",
    role: "Product Manager at TimeWise",
  },
  {
    id: 6,
    quote: "Took some convincing, but now that we work with Siddiq, we're never going back.",
    author: "Pam",
    role: "Marketing Director at BrandBuilders",
  },
];

interface TestimonialCardProps {
  position: number;
  testimonial: Testimonial;
  handleMove: (steps: number) => void;
  cardSize: number;
}

function TestimonialCard({
  position,
  testimonial,
  handleMove,
  cardSize,
}: TestimonialCardProps) {
  const isCenter = position === 0;

  return (
    <div
      onClick={() => handleMove(position)}
      className={cn(
        "absolute left-1/2 top-1/2 select-none border-2 p-6 sm:p-8 motion-reduce:transition-none",
        "cursor-pointer transition-all duration-500 ease-out",
        isCenter
          ? "z-10 border-accent bg-accent text-accent-ink"
          : "z-0 border-border-surface bg-surface text-ink hover:border-accent/50"
      )}
      style={{
        width: cardSize,
        height: cardSize,
        clipPath:
          "polygon(50px 0%, calc(100% - 50px) 0%, 100% 50px, 100% 100%, calc(100% - 50px) 100%, 50px 100%, 0 100%, 0 0)",
        transform: `
          translate(-50%, -50%)
          translateX(${(cardSize / 1.5) * position}px)
          translateY(${isCenter ? -65 : position % 2 ? 15 : -15}px)
          rotate(${isCenter ? 0 : position % 2 ? 2.5 : -2.5}deg)
        `,
        boxShadow: isCenter
          ? "0px 8px 0px 4px var(--border-surface)"
          : "0px 0px 0px 0px transparent",
      }}
    >
      <span
        className={cn(
          "absolute block origin-top-right rotate-45",
          isCenter ? "bg-bg/30" : "bg-border-surface"
        )}
        style={{ right: -2, top: 48, width: SQRT_5000, height: 2 }}
      />

      <div
        className={cn(
          "mb-3 flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center border",
          isCenter
            ? "border-bg/30 bg-bg text-accent"
            : "border-border-surface bg-bg text-muted"
        )}
        style={{ boxShadow: "3px 3px 0px var(--bg)" }}
        aria-hidden="true"
      >
        <User size={22} weight="regular" />
      </div>

      <blockquote
        className={cn(
          "font-inter text-sm font-medium leading-snug sm:text-xl",
          isCenter ? "text-accent-ink" : "text-ink"
        )}
      >
        &ldquo;{testimonial.quote}&rdquo;
      </blockquote>

      <p
        className={cn(
          "absolute bottom-6 left-6 right-6 font-inter text-xs italic sm:bottom-8 sm:left-8 sm:right-8 sm:text-sm",
          isCenter ? "text-accent-ink/80" : "text-muted"
        )}
      >
        — {testimonial.author}, {testimonial.role}
      </p>
    </div>
  );
}

export function StaggerTestimonials() {
  const [cardSize, setCardSize] = React.useState(365);
  const [items, setItems] = React.useState(TESTIMONIALS);

  const handleMove = (steps: number) => {
    const next = [...items];
    if (steps > 0) {
      for (let i = steps; i > 0; i--) {
        const item = next.shift();
        if (!item) return;
        next.push(item);
      }
    } else {
      for (let i = steps; i < 0; i++) {
        const item = next.pop();
        if (!item) return;
        next.unshift(item);
      }
    }
    setItems(next);
  };

  React.useEffect(() => {
    const updateSize = () => {
      const { matches } = window.matchMedia("(min-width: 640px)");
      setCardSize(matches ? 365 : 290);
    };

    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  return (
    <div className="relative w-full overflow-hidden" style={{ height: 600 }}>
      <div className="absolute inset-0 editorial-grid-lines opacity-20 pointer-events-none" />

      {TESTIMONIALS.map((testimonial) => {
        const index = items.findIndex((item) => item.id === testimonial.id);
        const position =
          items.length % 2
            ? index - (items.length + 1) / 2
            : index - items.length / 2;

        return (
          <TestimonialCard
            key={testimonial.id}
            testimonial={testimonial}
            handleMove={handleMove}
            position={position}
            cardSize={cardSize}
          />
        );
      })}

      <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 gap-2">
        <button
          type="button"
          onClick={() => handleMove(-1)}
          aria-label="Previous testimonial"
          className="flex h-11 w-11 items-center justify-center rounded-[8px] border border-border-surface bg-bg text-ink transition-colors hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <CaretLeft size={18} weight="bold" />
        </button>
        <button
          type="button"
          onClick={() => handleMove(1)}
          aria-label="Next testimonial"
          className="flex h-11 w-11 items-center justify-center rounded-[8px] border border-border-surface bg-bg text-ink transition-colors hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <CaretRight size={18} weight="bold" />
        </button>
      </div>
    </div>
  );
}
