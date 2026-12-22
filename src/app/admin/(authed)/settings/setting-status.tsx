import type { SiteSettingKey } from "@/lib/content/site-setting";

import type { SettingsFormState } from "./actions";

type SettingStatusProps = {
  settingKey: SiteSettingKey;
  updatedAt: Date | null;
  isPending: boolean;
  state: SettingsFormState;
};

/** The foot of a setting's form: when it last changed, Save, and the outcome. */
export function SettingStatus({
  settingKey,
  updatedAt,
  isPending,
  state,
}: SettingStatusProps) {
  const isAboutThisSetting =
    state.issues?.some((issue) => issue.path.includes(settingKey)) ||
    !state.updatedKey;
  return (
    <>
      <div className="mt-3 flex items-center justify-between text-sm">
        <div className="text-[color:var(--color-muted)]">
          {updatedAt
            ? `Last updated ${updatedAt.toLocaleString("en-GB")}`
            : "Never set"}
        </div>
        <button
          type="submit"
          disabled={isPending}
          className="rounded border border-[color:var(--color-ink)]/30 px-4 py-1.5 uppercase tracking-[0.2em] hover:bg-[color:var(--color-ink)]/5 disabled:opacity-50"
        >
          {isPending ? "Saving…" : "Save"}
        </button>
      </div>
      {state.updatedKey === settingKey ? (
        <p className="mt-2 text-xs text-green-700">Saved.</p>
      ) : null}
      {state.error && isAboutThisSetting ? (
        <div className="mt-2 rounded border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800">
          {state.error}
        </div>
      ) : null}
    </>
  );
}
