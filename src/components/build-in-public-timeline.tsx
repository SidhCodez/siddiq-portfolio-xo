import {
  ProcessStepper,
  type ProcessStep,
} from "@/components/ui/process-stepper-line-art";
import {
  formatBuildEventDate,
  type BuildEvent,
  type BuildEventStatus,
} from "@/data/build-in-public";

const STATUS_LABEL: Record<BuildEventStatus, string> = {
  Completed: "Completed",
  Ongoing: "In progress",
  Upcoming: "Upcoming",
};

function toProcessStep(event: BuildEvent): ProcessStep {
  return {
    title: event.title,
    description: event.description,
    meta: [
      event.category,
      formatBuildEventDate(event.date),
      STATUS_LABEL[event.status],
    ]
      .filter(Boolean)
      .join(" · "),
    linkUrl: event.linkUrl,
    linkLabel: event.linkLabel,
  };
}

/**
 * Every build-log event in one scroll-driven stepper. The line-art drawings
 * repeat by position when the admin adds more than five entries.
 */
export function BuildInPublicTimeline({ events }: { events: BuildEvent[] }) {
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
        heading="Build in public"
        headingMuted="from the first hackathon to what's next"
        eyebrow="Build log"
        steps={events.map(toProcessStep)}
        ariaLabel="Build in public journey"
        stepLength={60}
      />
    </div>
  );
}
