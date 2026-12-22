import { LongDate } from "@/components/landing/long-date";
import { Sprig } from "@/components/sprig";
import type { LandingContent } from "@/lib/content/landing";

type RsvpSectionProps = Pick<LandingContent, "rsvpHeading" | "rsvpDeadline">;

export function RsvpSection({ rsvpHeading, rsvpDeadline }: RsvpSectionProps) {
  return (
    <section
      className="py-[clamp(5rem,10vw,10rem)] text-center"
      style={{
        background: "oklch(from var(--color-cornflower) l c h / 0.05)",
      }}
      aria-label="RSVP"
    >
      <div className="mx-auto max-w-[1140px] px-[clamp(1.5rem,5vw,4rem)]">
        <div className="mb-10 flex justify-center">
          <Sprig variant="rsvp" />
        </div>
        <h2 className="mb-5 font-serif text-[length:clamp(2.8rem,2rem+3.5vw,5rem)] font-[300] italic leading-[1.1] text-[color:var(--color-ink)]">
          {rsvpHeading}
        </h2>
        {rsvpDeadline ? (
          <p className="mx-auto mb-10 max-w-[42ch] leading-[1.65] text-[color:var(--color-muted)]">
            Please reply by <LongDate date={rsvpDeadline} />. Use the personal
            link in your invitation to let us know you are coming.
          </p>
        ) : (
          <p className="mx-auto mb-10 max-w-[42ch] leading-[1.65] text-[color:var(--color-muted)]">
            Use the personal link in your invitation to let us know you are
            coming.
          </p>
        )}
        <p className="mt-5 text-[length:clamp(0.75rem,0.7rem+0.25vw,0.875rem)] italic text-[color:var(--color-muted)] opacity-70">
          The RSVP form is linked to your invitation. If you have lost your
          link, please get in touch directly.
        </p>
      </div>
    </section>
  );
}
