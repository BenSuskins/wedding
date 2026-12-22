import Image from "next/image";

import { Countdown } from "@/components/countdown";
import { LongDate } from "@/components/landing/long-date";
import { Sprig } from "@/components/sprig";
import type { LandingContent } from "@/lib/content/landing";

type HeroSectionProps = Pick<
  LandingContent,
  "coupleNames" | "heroPretitle" | "weddingDate" | "heroImagePath" | "venues"
>;

export function HeroSection(props: HeroSectionProps) {
  return (
    <section className="landing-hero-grid min-h-[100svh]" aria-label="Hero">
      <HeroText {...props} />
      <HeroImage path={props.heroImagePath} />
    </section>
  );
}

function HeroText({
  coupleNames,
  heroPretitle,
  weddingDate,
  venues,
}: HeroSectionProps) {
  const [firstLine, ...nameParts] = coupleNames.split(/\s*&\s*/);
  const secondName = nameParts.join(" & ");
  return (
    <div
      className="flex flex-col justify-center"
      style={{
        padding:
          "clamp(6rem,12vw,10rem) clamp(1.5rem,5vw,5rem) clamp(4rem,6vw,6rem)",
      }}
    >
      <p
        className="mb-6 text-[length:clamp(0.75rem,0.7rem+0.25vw,0.875rem)] font-[500] tracking-[0.14em] text-[color:var(--color-cornflower)]"
        style={{ fontVariant: "small-caps", opacity: 0.7 }}
      >
        {heroPretitle}
      </p>

      <h1 className="mb-8 font-serif text-[length:clamp(3.5rem,2.4rem+5vw,7rem)] font-[300] italic leading-[1.05] tracking-[-0.01em] text-[color:var(--color-ink)]">
        {firstLine}
        <em className="block text-[0.55em] not-italic font-[400] tracking-[0.04em] text-[color:var(--color-muted)] my-[0.4em]">
          &amp;
        </em>
        <span style={{ fontSize: "0.92em" }}>{secondName}</span>
      </h1>

      {weddingDate ? (
        <p
          className="mb-8 text-[length:clamp(1rem,0.95rem+0.25vw,1.125rem)] font-[600] tracking-[0.1em] text-[color:var(--color-peach)]"
          style={{ fontVariant: "small-caps" }}
        >
          <LongDate date={weddingDate} />
        </p>
      ) : null}

      {weddingDate ? (
        <div className="mb-10">
          <Countdown targetIsoDate={weddingDate.toISOString()} />
        </div>
      ) : null}

      {venues.length > 0 ? (
        <p className="text-[length:clamp(0.75rem,0.7rem+0.25vw,0.875rem)] italic leading-[1.5] text-[color:var(--color-muted)]">
          {venues[0]?.name}
          {venues[1] ? (
            <>
              <br />
              followed by {venues[1].name}
            </>
          ) : null}
        </p>
      ) : null}

      <div className="mt-10">
        <Sprig variant="hero" />
      </div>
    </div>
  );
}

function HeroImage({ path }: { path: string | null }) {
  return (
    <div className="landing-hero-img-col relative overflow-hidden">
      {path ? (
        <div className="relative h-full min-h-[80svh]">
          <Image
            src={path}
            alt="Wedding bouquet"
            fill
            className="object-cover object-top"
            priority
          />
        </div>
      ) : (
        <div
          className="h-full min-h-[80svh] w-full"
          style={{ background: "var(--color-paper-mid)" }}
        />
      )}
    </div>
  );
}
