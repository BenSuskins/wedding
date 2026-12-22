import { LongDate } from "@/components/landing/long-date";
import { Sprig } from "@/components/sprig";
import type { LandingContent } from "@/lib/content/landing";

type SiteFooterProps = Pick<LandingContent, "coupleNames" | "weddingDate">;

export function SiteFooter({ coupleNames, weddingDate }: SiteFooterProps) {
  return (
    <footer
      className="flex flex-col items-center gap-3 border-t border-[color:var(--color-ink)]/[0.12] py-10 text-center"
      style={{ padding: "2.5rem clamp(1.5rem,5vw,4rem)" }}
    >
      <Sprig variant="footer" />
      <span className="font-serif text-[length:clamp(1.2rem,1.1rem+0.5vw,1.5rem)] font-[300] italic text-[color:var(--color-cornflower)] opacity-60">
        {coupleNames}
      </span>
      {weddingDate ? (
        <span
          className="text-[length:clamp(0.75rem,0.7rem+0.25vw,0.875rem)] tracking-[0.1em] text-[color:var(--color-muted)]"
          style={{ fontVariant: "small-caps" }}
        >
          <LongDate date={weddingDate} />
        </span>
      ) : null}
    </footer>
  );
}
