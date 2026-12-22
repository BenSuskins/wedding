import { listImageAssets } from "@/lib/content/image-asset";
import {
  listSiteSettings,
  type SiteSettingKey,
  type SiteSettingRecord,
} from "@/lib/content/site-setting";
import { getPrismaClient } from "@/server/db";

import { ImagePickerForm } from "./image-picker-form";
import { MultiImagePickerForm } from "./multi-image-picker-form";
import { SettingForm } from "./setting-form";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function toDatetimeLocal(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return "";
  const tzOffsetMinutes = parsed.getTimezoneOffset();
  const local = new Date(parsed.getTime() - tzOffsetMinutes * 60_000);
  return local.toISOString().slice(0, 16);
}

function SectionHeader({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="border-b border-[color:var(--color-ink)]/10 pb-2">
      <h3 className="font-serif text-lg">{title}</h3>
      {description && (
        <p className="mt-0.5 text-sm text-[color:var(--color-muted)]">
          {description}
        </p>
      )}
    </div>
  );
}

type TextField = {
  settingKey: SiteSettingKey;
  label: string;
  inputType: "text" | "datetime-local";
};

const keyDetails: TextField[] = [
  {
    settingKey: "site_title",
    label: "Couple names (site title)",
    inputType: "text",
  },
  { settingKey: "logo_text", label: "Nav logo text", inputType: "text" },
  {
    settingKey: "wedding_date",
    label: "Wedding date",
    inputType: "datetime-local",
  },
  {
    settingKey: "rsvp_deadline",
    label: "RSVP deadline",
    inputType: "datetime-local",
  },
];

const advanced: TextField[] = [
  { settingKey: "page_title", label: "Browser tab title", inputType: "text" },
  {
    settingKey: "meta_description",
    label: "Meta description",
    inputType: "text",
  },
  {
    settingKey: "hero_pretitle",
    label: "Hero pre-title text",
    inputType: "text",
  },
  {
    settingKey: "rsvp_heading",
    label: "RSVP section heading",
    inputType: "text",
  },
];

const sectionImages: { settingKey: SiteSettingKey; label: string }[] = [
  { settingKey: "ceremony_image_path", label: "Ceremony venue image" },
  { settingKey: "reception_image_path", label: "Reception venue image" },
  { settingKey: "travel_image_path", label: "Travel section image" },
];

type Settings = Map<string, SiteSettingRecord>;

export default async function AdminSettingsPage() {
  const prisma = getPrismaClient();
  const [settingsResult, assetsResult] = await Promise.all([
    listSiteSettings(prisma),
    listImageAssets(prisma),
  ]);
  if (settingsResult.isErr()) {
    throw new Error(`Failed to load settings: ${settingsResult.error.kind}`);
  }
  const settings: Settings = new Map(
    settingsResult.value.map((row) => [row.key, row]),
  );
  const assets = assetsResult.isOk() ? assetsResult.value : [];

  return (
    <section className="max-w-3xl space-y-10">
      <header>
        <h2 className="font-serif text-3xl">Settings</h2>
      </header>

      <div className="space-y-4">
        <SectionHeader
          title="Key details"
          description="Couple names, dates, and the nav logo shown across the site."
        />
        <TextFields fields={keyDetails} settings={settings} />
      </div>

      <div className="space-y-4">
        <SectionHeader
          title="Images"
          description="Photos used on the public site. Upload new images or enter a URL."
        />
        <MultiImagePickerForm
          settingKey="hero_image_paths"
          label="Hero images (slideshow)"
          description="One image is shown at random on each page load. With a single image selected, it always shows that one."
          currentPaths={heroImagePaths(settings)}
          initialAssets={assets}
          updatedAt={settings.get("hero_image_paths")?.updatedAt ?? null}
        />
        {sectionImages.map(({ settingKey, label }) => (
          <ImagePickerForm
            key={settingKey}
            settingKey={settingKey}
            label={label}
            currentPath={currentText(settings.get(settingKey))}
            initialAssets={assets}
            updatedAt={settings.get(settingKey)?.updatedAt ?? null}
          />
        ))}
      </div>

      <div className="space-y-4">
        <SectionHeader
          title="Advanced"
          description="Browser tab, SEO meta tags, and page copy."
        />
        <TextFields fields={advanced} settings={settings} />
      </div>
    </section>
  );
}

function TextFields({
  fields,
  settings,
}: {
  fields: TextField[];
  settings: Settings;
}) {
  return fields.map((field) => {
    const row = settings.get(field.settingKey);
    return (
      <SettingForm
        key={field.settingKey}
        {...field}
        currentValue={currentText(row)}
        updatedAt={row?.updatedAt ?? null}
      />
    );
  });
}

/** A setting as the text its form field starts with. */
function currentText(row: SiteSettingRecord | undefined): string {
  if (!row) return "";
  const { value } = row;
  if ("isoDate" in value) return toDatetimeLocal(value.isoDate);
  if ("title" in value) return value.title;
  if ("text" in value) return value.text;
  if ("description" in value) return value.description;
  return "path" in value ? value.path : "";
}

/** The slideshow, or the single hero image that was set before it existed. */
function heroImagePaths(settings: Settings): string[] {
  const slideshow = settings.get("hero_image_paths");
  if (slideshow && "paths" in slideshow.value) return slideshow.value.paths;
  const single = currentText(settings.get("hero_image_path"));
  return single ? [single] : [];
}
