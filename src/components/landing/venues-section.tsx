import Image from "next/image";

import { SectionRule } from "@/components/landing/section-rule";
import { Sprig } from "@/components/sprig";
import type { LandingContent, Venue } from "@/lib/content/landing";

type VenuesSectionProps = {
  venues: Venue[];
  imagePaths: LandingContent["venueImagePaths"];
};

export function VenuesSection({ venues, imagePaths }: VenuesSectionProps) {
  if (venues.length === 0) return null;
  return (
    <section
      id="venues"
      className="py-[clamp(4rem,8vw,8rem)]"
      style={{ background: "var(--color-paper-mid)" }}
      aria-label="Venue information"
    >
      <div className="mx-auto max-w-[1140px] px-[clamp(1.5rem,5vw,4rem)]">
        <SectionRule label="The Venues" />

        <div className="mb-12 flex justify-center">
          <Sprig variant="venues" />
        </div>

        <div className="landing-two-col gap-[clamp(2rem,4vw,4rem)] items-start">
          {venues.slice(0, 2).map((venue, index) => (
            <VenueCard
              key={venue.name}
              venue={venue}
              imagePath={imagePaths[venue.type]}
              isOffset={index === 1}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

type VenueCardProps = {
  venue: Venue;
  imagePath: string | null;
  isOffset: boolean;
};

function VenueCard({ venue, imagePath, isOffset }: VenueCardProps) {
  return (
    <article
      className={isOffset ? "landing-venue-offset" : undefined}
      style={isOffset ? { marginTop: "clamp(3rem,8vw,7rem)" } : undefined}
    >
      {imagePath ? (
        <div className="relative mb-6 w-full" style={{ aspectRatio: "4/5" }}>
          <Image
            src={imagePath}
            alt={venue.name}
            fill
            className="object-cover"
          />
        </div>
      ) : (
        <div
          className="mb-6 w-full"
          style={{
            aspectRatio: "4/5",
            background: "var(--color-paper)",
          }}
        />
      )}
      <p
        className="mb-2 text-[length:clamp(0.75rem,0.7rem+0.25vw,0.875rem)] font-[500] tracking-[0.12em] text-[color:var(--color-cornflower)]"
        style={{ fontVariant: "small-caps" }}
      >
        {venue.type}
      </p>
      <h3 className="mb-2 font-serif text-[length:clamp(1.5rem,1.3rem+1vw,2.1rem)] font-[400] leading-[1.2] transition-colors hover:text-[color:var(--color-cornflower)]">
        {venue.name}
      </h3>
      <address className="mb-4 text-[length:clamp(0.75rem,0.7rem+0.25vw,0.875rem)] italic leading-[1.6] text-[color:var(--color-muted)] not-italic">
        {venue.address}
      </address>
      {venue.mapUrl ? (
        <a
          href={venue.mapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[length:clamp(0.75rem,0.7rem+0.25vw,0.875rem)] tracking-[0.08em] text-[color:var(--color-peach)] underline underline-offset-[3px] no-underline hover:underline"
          style={{ fontVariant: "small-caps" }}
        >
          View on map →
        </a>
      ) : null}
    </article>
  );
}
