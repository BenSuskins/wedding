import { SectionRule } from "@/components/landing/section-rule";
import { Sprig } from "@/components/sprig";
import type { EventRecord } from "@/lib/content/event";

export function DaySection({ events }: { events: EventRecord[] }) {
  return (
    <section
      id="the-day"
      className="py-[clamp(4rem,8vw,8rem)]"
      style={{ background: "var(--color-paper)" }}
      aria-label="Order of the day"
    >
      <div className="mx-auto max-w-[1140px] px-[clamp(1.5rem,5vw,4rem)]">
        <SectionRule label="The Day" />

        <div className="mb-10 flex justify-center">
          <Sprig variant="schedule" />
        </div>

        <ol className="flex flex-col">
          {events.map((event) => (
            <ScheduleItem key={event.id} event={event} />
          ))}
        </ol>
      </div>
    </section>
  );
}

function ScheduleItem({ event }: { event: EventRecord }) {
  return (
    <li className="landing-schedule-item group border-b border-[color:var(--color-ink)]/10 py-10 first:border-t transition-colors hover:bg-[oklch(from_var(--color-peach)_l_c_h_/_0.05)]">
      <div>
        <h3 className="mb-[0.3rem] font-serif text-[length:clamp(1.5rem,1.3rem+1vw,2.1rem)] font-[400] leading-[1.15] transition-colors group-hover:text-[color:var(--color-cornflower)]">
          {event.title}
        </h3>
        <p className="mb-[0.6rem] text-[length:clamp(1rem,0.95rem+0.25vw,1.125rem)] italic text-[color:var(--color-muted)]">
          {event.locationName}
          {event.locationAddress
            ? `, ${event.locationAddress.split(",")[0]}`
            : ""}
        </p>
        {event.descriptionMarkdown ? (
          <p className="max-w-[52ch] text-[length:clamp(0.75rem,0.7rem+0.25vw,0.875rem)] leading-[1.6] text-[color:var(--color-muted)]">
            {event.descriptionMarkdown.replace(/^#+\s*/gm, "").trim()}
          </p>
        ) : null}
      </div>

      <div
        className="w-px self-stretch mt-[0.4rem] opacity-30"
        style={{ background: "var(--color-cornflower)" }}
        aria-hidden="true"
      />

      <span
        className="overflow-hidden break-words text-center text-[length:clamp(1.2rem,1.1rem+0.5vw,1.5rem)] font-[600] italic leading-[1.2] tracking-[0.02em] tabular"
        style={{
          color: "var(--color-cornflower)",
          opacity: 0.85,
          paddingTop: "0.1em",
        }}
      >
        {formatEventTime(event.startsAt)}
      </span>
    </li>
  );
}

function formatEventTime(date: Date): string {
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? "pm" : "am";
  const displayHours = hours % 12 || 12;
  const displayMinutes =
    minutes === 0 ? "" : `.${String(minutes).padStart(2, "0")}`;
  return `${displayHours}${displayMinutes}\u00a0${ampm}`;
}
