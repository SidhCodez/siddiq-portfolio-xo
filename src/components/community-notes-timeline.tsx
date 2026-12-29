import {
  ProcessStepper,
  type ProcessStep,
} from "@/components/ui/process-stepper-line-art";
import {
  formatCommunityNoteDate,
  type CommunityNote,
} from "@/data/community-notes";

function toProcessStep(event: CommunityNote): ProcessStep {
  return {
    title: event.title,
    description: event.description,
    meta: [event.category, formatCommunityNoteDate(event.date)]
      .filter(Boolean)
      .join(" · "),
    linkUrl: event.linkUrl,
    linkLabel: event.linkLabel,
  };
}

/**
 * Every community note in one scroll-driven stepper. The line-art drawings
 * repeat by position when the admin adds more than five entries.
 */
export function CommunityNotesTimeline({ events }: { events: CommunityNote[] }) {
  if (events.length === 0) {
    return (
      <section className="grid min-h-[60svh] place-items-center px-5 py-24 text-center">
        <div>
          <h2 className="text-2xl font-medium text-ink">
            The next entry is still being built.
          </h2>
          <p className="mt-2 text-sm text-muted">
            Published events and hackathon write-ups will appear here.
          </p>
        </div>
      </section>
    );
  }

  return (
    <div className="w-full -mt-20 md:-mt-24">
      <ProcessStepper
        heading="Community notes"
        headingMuted="from the first hackathon to what's next"
        eyebrow="Community notes"
        steps={events.map(toProcessStep)}
        ariaLabel="Community notes journey"
        stepLength={60}
      />
    </div>
  );
}
