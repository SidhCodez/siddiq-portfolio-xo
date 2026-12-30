export const motionTokens = {
  ease: {
    enter: [0.16, 1, 0.3, 1] as const,
    standard: [0.22, 1, 0.36, 1] as const,
  },
  blur: { soft: 5, subtle: 2 },
  duration: { fast: 160, spring: 580 },
  spring: { snappy: { type: "spring", stiffness: 500, damping: 35 }, morph: { type: "spring", stiffness: 300, damping: 30 } },
};
