import type { Metadata } from "next";
import { ColdEmailCrowdHero } from "@/components/ui/cold-email-crowd-hero";

export const metadata: Metadata = {
  title: "Signal Crowd Hero",
  description:
    "Preview of the signal-led crowd hero adapted for Siddiq's portfolio.",
  robots: { index: false, follow: false },
};

export default function HeroPreviewPage() {
  return <ColdEmailCrowdHero className="-mt-20 md:-mt-24" />;
}
