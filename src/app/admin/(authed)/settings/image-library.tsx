"use client";

import { useRef, type ChangeEvent, type ReactNode } from "react";

import { webPath, type ImageLibrary } from "./use-image-library";

/** Admins can type any URL, so markup characters are escaped and existing escapes are kept. */
function encodedSource(source: string): string {
  return encodeURI(source).replaceAll("%25", "%");
}

export function SettingImage({ src, alt }: { src: string; alt: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- admins can enter any URL, and next/image only allows hosts set at build time
    <img
      src={encodedSource(src)}
      alt={alt}
      className="h-full w-full object-cover"
    />
  );
}

export function NoImage({ children }: { children: ReactNode }) {
  return (
    <div className="mb-3 flex h-32 w-48 items-center justify-center rounded border border-dashed border-[color:var(--color-ink)]/20 text-sm text-[color:var(--color-muted)]">
      {children}
    </div>
  );
}

type LibraryGridProps = {
  title: string;
  library: ImageLibrary;
  isSelected: (path: string) => boolean;
  onPick: (path: string) => void;
  /** Ticks the selected images, for settings that hold more than one. */
  showTicks?: boolean;
};

export function LibraryGrid({
  title,
  library,
  isSelected,
  onPick,
  showTicks = false,
}: LibraryGridProps) {
  if (library.assets.length === 0) return null;
  return (
    <div className="mb-3">
      <p className="mb-2 text-xs uppercase tracking-[0.15em] text-[color:var(--color-muted)]">
        {title}
      </p>
      <div className="flex flex-wrap gap-2">
        {library.assets.map((asset) => {
          const path = webPath(asset.diskPath);
          return (
            <LibraryImage
              key={asset.id}
              path={path}
              filename={asset.filename}
              isSelected={isSelected(path)}
              showTick={showTicks && isSelected(path)}
              onPick={() => onPick(path)}
              onDelete={() => void library.remove(asset)}
            />
          );
        })}
      </div>
    </div>
  );
}

type LibraryImageProps = {
  path: string;
  filename: string;
  isSelected: boolean;
  showTick: boolean;
  onPick: () => void;
  onDelete: () => void;
};

function LibraryImage({
  path,
  filename,
  isSelected,
  showTick,
  onPick,
  onDelete,
}: LibraryImageProps) {
  return (
    <div className="group relative h-16 w-16">
      <button
        type="button"
        onClick={onPick}
        className={`h-full w-full overflow-hidden rounded border-2 transition-colors ${
          isSelected
            ? "border-[color:var(--color-cornflower)]"
            : "border-transparent hover:border-[color:var(--color-ink)]/30"
        }`}
        title={filename}
      >
        <SettingImage src={path} alt={filename} />
      </button>
      {showTick && (
        <span className="pointer-events-none absolute left-0.5 top-0.5 rounded bg-[color:var(--color-cornflower)] px-1 text-xs text-white">
          ✓
        </span>
      )}
      <button
        type="button"
        onClick={onDelete}
        className="absolute right-0.5 top-0.5 hidden rounded bg-black/60 px-1 text-xs text-white group-hover:block"
        title="Delete image"
      >
        ×
      </button>
    </div>
  );
}

type UploadControlsProps = {
  library: ImageLibrary;
  /** The box for typing a path or URL, beside the upload button. */
  children: ReactNode;
};

export function UploadControls({ library, children }: UploadControlsProps) {
  const { uploading, uploadError, upload } = library;
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function uploadChosen(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    await upload(file);
    // Clearing the input lets the same file be chosen again.
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  return (
    <>
      <div className="mb-3 flex gap-3 items-center">
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          ref={fileInputRef}
          onChange={(event) => void uploadChosen(event)}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="shrink-0 rounded border border-[color:var(--color-ink)]/30 px-3 py-1.5 text-sm hover:bg-[color:var(--color-ink)]/5 disabled:opacity-50"
        >
          {uploading ? "Uploading…" : "Upload image"}
        </button>
        {children}
      </div>
      {uploadError && (
        <p className="mb-3 text-sm text-red-700">{uploadError}</p>
      )}
    </>
  );
}
