import type { Metadata } from "next";
import { HeroSection } from "@/components/sections/hero-section";
import { GridVignetteBackground } from "@/components/ui/vignette-grid-background";
import { AboutSection } from "@/components/sections/about-section";
import { ProjectsSection } from "@/components/sections/projects-section";
import { SkillsSection } from "@/components/sections/skills-section";
import { ExperienceSection } from "@/components/sections/experience-section";
import { TalkResourcesSection } from "@/components/sections/talk-resources-section";
import { LinksSection } from "@/components/sections/links-section";
import { TestimonialsSection } from "@/components/sections/testimonials-section";
import { ContactSection } from "@/components/sections/contact-section";
import { getAllPostMeta } from "@/lib/blog";

export const metadata: Metadata = {
  title: { absolute: "Siddiq — Developer & UI Architect" },
  description:
    "Portfolio of Siddiq, a developer and UI architect building high-performance Next.js applications, disciplined design systems, and quiet digital interfaces.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    title: "Siddiq — Developer & UI Architect",
    description:
      "High-performance Next.js applications, disciplined design systems, and quiet digital interfaces.",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Siddiq — Developer & UI Architect",
    description:
      "High-performance Next.js applications, disciplined design systems, and quiet digital interfaces.",
    images: ["/opengraph-image"],
  },
};

export default function Home() {
  const posts = getAllPostMeta();

  return (
    <div className="relative flex flex-col w-full overflow-visible">
      {/* 01: Night-cover editorial hero */}
      <HeroSection />

      {/* Sections 02 through 08 with Vignette Grid Background */}
      <div className="relative isolate w-full">
        <GridVignetteBackground
          className="absolute inset-0 z-0 pointer-events-none opacity-50"
          size={180}
          x={50}
          y={50}
          horizontalVignetteSize={100}
          verticalVignetteSize={100}
          intensity={0}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 z-0 pointer-events-none folio-crosshairs opacity-40"
        />

        {/* 02: About & Philosophy Section */}
        <AboutSection />

        {/* 03: Projects Portfolio (SkillBridge, ColdCase, ResumeMind, Brain Dot) */}
        <ProjectsSection />

        {/* 04: Skills & Architecture Matrix */}
        <SkillsSection />

        {/* 05: Experience Timeline */}
        <ExperienceSection />

        {/* 06: Blogs */}
        <TalkResourcesSection posts={posts} />

        {/* 07: Link catalogue showcase (individual links live on /links) */}
        <LinksSection />

        {/* 08: Testimonials */}
        <TestimonialsSection />

        {/* 09: Contact & Inquiries */}
        <ContactSection />
      </div>
    </div>
  );
}
