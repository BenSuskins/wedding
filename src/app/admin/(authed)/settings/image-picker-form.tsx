"use client";

import { useActionState, useState } from "react";

import type { ImageAssetRecord } from "@/lib/content/image-asset";
import type { SiteSettingKey } from "@/lib/content/site-setting";

import { saveSettingAction, type SettingsFormState } from "./actions";
import {
  LibraryGrid,
  NoImage,
  SettingImage,
  UploadControls,
} from "./image-library";
import { SettingStatus } from "./setting-status";
import { useImageLibrary } from "./use-image-library";

export interface ImagePickerFormProps {
  settingKey: SiteSettingKey;
  label: string;
  currentPath: string;
  initialAssets: ImageAssetRecord[];
  updatedAt: Date | null;
}

const initialState: SettingsFormState = {};

export function ImagePickerForm({
  settingKey,
  label,
  currentPath,
  initialAssets,
  updatedAt,
}: ImagePickerFormProps) {
  const [selected, setSelected] = useState(currentPath);
  const [state, formAction, isPending] = useActionState(
    saveSettingAction,
    initialState,
  );
  const library = useImageLibrary(initialAssets, setSelected, (deleted) =>
    setSelected((current) => (current === deleted ? "" : current)),
  );

  return (
    <form
      action={formAction}
      className="rounded border border-[color:var(--color-ink)]/10 p-5"
    >
      <input type="hidden" name="key" value={settingKey} />

      <div className="mb-3 block text-sm uppercase tracking-[0.2em] text-[color:var(--color-muted)]">
        {label}
      </div>

      {selected ? (
        <div className="mb-3 relative h-32 w-48 overflow-hidden rounded border border-[color:var(--color-ink)]/10">
          <SettingImage src={selected} alt="" />
        </div>
      ) : (
        <NoImage>No image set</NoImage>
      )}

      <LibraryGrid
        title="Library"
        library={library}
        isSelected={(path) => path === selected}
        onPick={setSelected}
      />

      <UploadControls library={library}>
        <input
          name={settingKey}
          value={selected}
          onChange={(event) => setSelected(event.target.value)}
          placeholder="or enter path / URL"
          className="min-w-0 flex-1 rounded border border-[color:var(--color-ink)]/20 bg-white px-3 py-1.5 text-sm"
        />
      </UploadControls>

      <SettingStatus
        settingKey={settingKey}
        updatedAt={updatedAt}
        isPending={isPending}
        state={state}
      />
    </form>
  );
}
