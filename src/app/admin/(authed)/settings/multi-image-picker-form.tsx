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

export interface MultiImagePickerFormProps {
  settingKey: SiteSettingKey;
  label: string;
  description?: string;
  currentPaths: string[];
  initialAssets: ImageAssetRecord[];
  updatedAt: Date | null;
}

const initialState: SettingsFormState = {};

export function MultiImagePickerForm({
  settingKey,
  label,
  description,
  currentPaths,
  initialAssets,
  updatedAt,
}: MultiImagePickerFormProps) {
  const [selectedPaths, setSelectedPaths] = useState(currentPaths);
  const [state, formAction, isPending] = useActionState(
    saveSettingAction,
    initialState,
  );

  function addPath(path: string) {
    setSelectedPaths((previous) =>
      previous.includes(path) ? previous : [...previous, path],
    );
  }
  function removePath(path: string) {
    setSelectedPaths((previous) => previous.filter((other) => other !== path));
  }
  const library = useImageLibrary(initialAssets, addPath, removePath);

  return (
    <form
      action={formAction}
      className="rounded border border-[color:var(--color-ink)]/10 p-5"
    >
      <input type="hidden" name="key" value={settingKey} />
      {selectedPaths.map((path) => (
        <input key={path} type="hidden" name={settingKey} value={path} />
      ))}

      <div className="mb-1 block text-sm uppercase tracking-[0.2em] text-[color:var(--color-muted)]">
        {label}
      </div>
      {description && (
        <p className="mb-3 text-sm text-[color:var(--color-muted)]">
          {description}
        </p>
      )}

      <SelectedImages paths={selectedPaths} onRemove={removePath} />

      <LibraryGrid
        title="Library — click to add or remove"
        library={library}
        isSelected={(path) => selectedPaths.includes(path)}
        onPick={(path) =>
          selectedPaths.includes(path) ? removePath(path) : addPath(path)
        }
        showTicks
      />

      <UploadControls library={library}>
        <ManualPath onAdd={addPath} />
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

type SelectedImagesProps = {
  paths: string[];
  onRemove: (path: string) => void;
};

function SelectedImages({ paths, onRemove }: SelectedImagesProps) {
  if (paths.length === 0) return <NoImage>No images selected</NoImage>;
  return (
    <div className="mb-3 flex flex-wrap gap-2">
      {paths.map((path) => (
        <div
          key={path}
          className="group relative h-32 w-48 overflow-hidden rounded border border-[color:var(--color-ink)]/10"
        >
          <SettingImage src={path} alt="" />
          <button
            type="button"
            onClick={() => onRemove(path)}
            className="absolute right-1 top-1 rounded bg-black/60 px-1.5 text-sm text-white"
            title="Remove from slideshow"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}

function ManualPath({ onAdd }: { onAdd: (path: string) => void }) {
  const [path, setPath] = useState("");

  function add() {
    if (!path.trim()) return;
    onAdd(path.trim());
    setPath("");
  }

  return (
    <>
      <input
        value={path}
        onChange={(event) => setPath(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Enter") return;
          event.preventDefault();
          add();
        }}
        placeholder="or enter path / URL"
        className="min-w-0 flex-1 rounded border border-[color:var(--color-ink)]/20 bg-white px-3 py-1.5 text-sm"
      />
      <button
        type="button"
        onClick={add}
        className="shrink-0 rounded border border-[color:var(--color-ink)]/30 px-3 py-1.5 text-sm hover:bg-[color:var(--color-ink)]/5"
      >
        Add
      </button>
    </>
  );
}
