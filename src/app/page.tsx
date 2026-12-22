import Image from "next/image";
import type { ReactNode } from "react";

import { FaqSection } from "@/components/faq-section";
import { IntroSection } from "@/components/intro-section";
import { DaySection } from "@/components/landing/day-section";
import { HeroSection } from "@/components/landing/hero-section";
import { RsvpSection } from "@/components/landing/rsvp-section";
import { SectionRule } from "@/components/landing/section-rule";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteNav } from "@/components/landing/site-nav";
import { VenuesSection } from "@/components/landing/venues-section";
import { RenderedMarkdown } from "@/components/rendered-markdown";
import { Sprig } from "@/components/sprig";
import { TravelSection } from "@/components/travel-section";
import { loadLandingContent } from "@/lib/content/landing";
import { parseFaqMarkdown } from "@/lib/parse-faq-markdown";
import { getPrismaClient } from "@/server/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const defaultIntro = {
  locale: "en",
  markdown:
    "We are so glad you can be with us. This little site holds everything you need to know for the day.",
};

type LocalisedMarkdown = { locale: string; markdown: string };

export default async function LandingPage() {
  const content = await loadLandingContent(getPrismaClient());
  const { introByLocale } = content;
  return (
    <>
      <SiteNav logoText={content.logoText} />
      <HeroSection {...content} />
      <Intro
        contentByLocale={renderByLocale(
          introByLocale.length > 0 ? introByLocale : [defaultIntro],
        )}
      />
      <DaySection events={content.events} />
      <VenuesSection
        venues={content.venues}
        imagePaths={content.venueImagePaths}
      />
      <Travel
        imagePath={content.travelImagePath}
        contentByLocale={renderByLocale(content.travelByLocale)}
      />
      <Faq contentByLocale={renderFaqs(content.faqByLocale)} />
      <RsvpSection {...content} />
      <SiteFooter {...content} />
    </>
  );
}

function renderByLocale(content: LocalisedMarkdown[]) {
  return Object.fromEntries(
    content.map(({ locale, markdown }) => [
      locale,
      <RenderedMarkdown
        key={locale}
        source={markdown}
        className="markdown-content"
      />,
    ]),
  );
}

function renderFaqs(content: LocalisedMarkdown[]) {
  return Object.fromEntries(
    content.map(({ locale, markdown }) => [
      locale,
      parseFaqMarkdown(markdown).map((item, index) => ({
        question: item.question,
        answer: (
          <RenderedMarkdown
            key={index}
            source={item.answer}
            className="markdown-content"
          />
        ),
      })),
    ]),
  );
}

type IntroProps = { contentByLocale: Record<string, ReactNode> };

function Intro({ contentByLocale }: IntroProps) {
  return (
    <section
      className="py-[clamp(5rem,10vw,9rem)] text-center"
      style={{ background: "oklch(from var(--color-peach) l c h / 0.06)" }}
      aria-label="Introduction"
    >
      <div className="mx-auto max-w-[600px] px-[clamp(1.5rem,5vw,2rem)]">
        <div className="mb-8 flex justify-center">
          <Sprig variant="intro" />
        </div>
        <IntroSection contentByLocale={contentByLocale} />
      </div>
    </section>
  );
}

type TravelProps = {
  imagePath: string;
  contentByLocale: Record<string, ReactNode>;
};

function Travel({ imagePath, contentByLocale }: TravelProps) {
  return (
    <section
      id="travel"
      className="py-[clamp(5rem,9vw,9rem)]"
      aria-label="Travel and accommodation"
    >
      <div className="mx-auto max-w-[1140px] px-[clamp(1.5rem,5vw,4rem)]">
        <div className="landing-two-col items-center gap-[clamp(3rem,6vw,7rem)]">
          <div className="relative w-full" style={{ aspectRatio: "9/16" }}>
            <Image
              src={imagePath}
              alt="Travel photo"
              fill
              className="object-contain"
            />
          </div>
          <TravelSection contentByLocale={contentByLocale} />
        </div>
      </div>
    </section>
  );
}

type FaqProps = { contentByLocale: ReturnType<typeof renderFaqs> };

function Faq({ contentByLocale }: FaqProps) {
  const hasItems = Object.values(contentByLocale).some(
    (items) => items.length > 0,
  );
  if (!hasItems) return null;
  return (
    <section
      id="faq"
      className="py-[clamp(4rem,8vw,8rem)]"
      style={{ background: "var(--color-paper-mid)" }}
      aria-label="Frequently asked questions"
    >
      <div className="mx-auto max-w-[1140px] px-[clamp(1.5rem,5vw,4rem)]">
        <SectionRule label="FAQs" />
        <FaqSection contentByLocale={contentByLocale} />
      </div>
    </section>
  );
}
