import type { PrismaClient } from "@prisma/client";

import {
  listContentBlocks,
  type ContentBlockRecord,
} from "@/lib/content/content-block";
import { listEvents, type EventRecord } from "@/lib/content/event";
import { chooseHeroImagePath } from "@/lib/content/hero-image";
import {
  getSiteSetting,
  type SiteSettingKey,
  type SiteSettingValue,
} from "@/lib/content/site-setting";

export interface Venue {
  name: string;
  address: string;
  mapUrl: string | null;
  type: "Ceremony" | "Reception";
}

export type LandingContent = Awaited<ReturnType<typeof loadLandingContent>>;

/** Everything the home page shows. A part that fails to load uses its default. */
export async function loadLandingContent(prisma: PrismaClient) {
  const [text, dates, images, eventsResult, blocksResult] = await Promise.all([
    loadText(prisma),
    loadDates(prisma),
    loadImages(prisma),
    listEvents(prisma),
    listContentBlocks(prisma),
  ]);
  const events = eventsResult.isOk() ? eventsResult.value : [];
  const blocks = blocksResult.isOk() ? blocksResult.value : [];
  return {
    ...text,
    ...dates,
    ...images,
    events,
    venues: venuesOf(events),
    introByLocale: markdownByLocale(blocks, "hero"),
    travelByLocale: markdownByLocale(blocks, "travel"),
    faqByLocale: markdownByLocale(blocks, "faq"),
  };
}

async function settingOr<Key extends SiteSettingKey, Value, Fallback>(
  prisma: PrismaClient,
  key: Key,
  read: (value: SiteSettingValue<Key>) => Value,
  fallback: Fallback,
): Promise<Value | Fallback> {
  const result = await getSiteSetting(prisma, key);
  return result.isOk() ? read(result.value.value) : fallback;
}

async function loadText(prisma: PrismaClient) {
  const [coupleNames, logoText, heroPretitle, rsvpHeading] = await Promise.all([
    settingOr(prisma, "site_title", ({ title }) => title, "Our Wedding"),
    settingOr(prisma, "logo_text", ({ text }) => text, null),
    settingOr(
      prisma,
      "hero_pretitle",
      ({ text }) => text,
      "You are warmly invited to celebrate the marriage of",
    ),
    settingOr(prisma, "rsvp_heading", ({ text }) => text, "Will you join us?"),
  ]);
  return {
    coupleNames,
    logoText: logoText ?? coupleNames,
    heroPretitle,
    rsvpHeading,
  };
}

async function loadDates(prisma: PrismaClient) {
  const toDate = ({ isoDate }: { isoDate: string }) => new Date(isoDate);
  const [weddingDate, rsvpDeadline] = await Promise.all([
    settingOr(prisma, "wedding_date", toDate, null),
    settingOr(prisma, "rsvp_deadline", toDate, null),
  ]);
  return { weddingDate, rsvpDeadline };
}

async function loadImages(prisma: PrismaClient) {
  const toPath = ({ path }: { path: string }) => path;
  const [heroPaths, heroPath, ceremony, reception, travelImagePath] =
    await Promise.all([
      settingOr(prisma, "hero_image_paths", ({ paths }) => paths, []),
      settingOr(prisma, "hero_image_path", toPath, null),
      settingOr(prisma, "ceremony_image_path", toPath, null),
      settingOr(prisma, "reception_image_path", toPath, null),
      settingOr(prisma, "travel_image_path", toPath, "/images/country.jpg"),
    ]);
  return {
    heroImagePath: chooseHeroImagePath(heroPaths, heroPath),
    venueImagePaths: { Ceremony: ceremony, Reception: reception },
    travelImagePath,
  };
}

function markdownByLocale(blocks: ContentBlockRecord[], key: string) {
  return blocks
    .filter((block) => block.key === key)
    .map((block) => ({
      locale: block.locale,
      markdown: block.bodyMarkdown,
    }));
}

/** Events in the same place share a venue. The first venue is the ceremony. */
function venuesOf(events: EventRecord[]): Venue[] {
  const venues: Venue[] = [];
  for (const event of events) {
    if (venues.some((venue) => venue.name === event.locationName)) continue;
    venues.push({
      name: event.locationName,
      address: event.locationAddress,
      mapUrl: event.locationMapUrl,
      type: venues.length === 0 ? "Ceremony" : "Reception",
    });
  }
  return venues;
}
