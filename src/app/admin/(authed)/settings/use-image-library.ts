"use client";

import { useState } from "react";

import type { ImageAssetRecord } from "@/lib/content/image-asset";

type UploadedAsset = Omit<ImageAssetRecord, "createdAt"> & { path: string };

export function webPath(diskPath: string): string {
  return `/api/images/${diskPath}`;
}

export type ImageLibrary = ReturnType<typeof useImageLibrary>;

/** The uploaded images an admin can pick from, add to and delete. */
export function useImageLibrary(
  initialAssets: ImageAssetRecord[],
  onUploaded: (path: string) => void,
  onDeleted: (path: string) => void,
) {
  const [assets, setAssets] = useState(initialAssets);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function remove(asset: ImageAssetRecord) {
    const response = await fetch(`/api/admin/images/${asset.id}`, {
      method: "DELETE",
    });
    if (!response.ok) return;
    setAssets((previous) => previous.filter(({ id }) => id !== asset.id));
    onDeleted(webPath(asset.diskPath));
  }

  async function upload(file: File) {
    setUploading(true);
    setUploadError(null);
    const body = new FormData();
    body.append("file", file);
    try {
      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body,
      });
      if (!response.ok) {
        const { error } = (await response.json()) as { error?: string };
        setUploadError(error ?? "Upload failed");
        return;
      }
      const { path, ...asset } = (await response.json()) as UploadedAsset;
      setAssets((previous) => [
        { ...asset, createdAt: new Date() },
        ...previous,
      ]);
      onUploaded(path);
    } catch {
      setUploadError("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  return { assets, uploading, uploadError, upload, remove };
}
