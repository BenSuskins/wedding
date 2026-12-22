import fs from "node:fs/promises";
import path from "node:path";

import { NextResponse } from "next/server";

import { getPrismaClient } from "@/server/db";
import { auth } from "@/server/auth";

export const runtime = "nodejs";

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_EXTENSIONS: ReadonlySet<string> = new Set([
  "jpg",
  "jpeg",
  "png",
  "webp",
  "gif",
  "avif",
]);

function extensionOf(name: string): string {
  return name.split(".").pop()?.toLowerCase() ?? "";
}

function problemWith(file: File): string | null {
  const isImage =
    file.type.startsWith("image/") ||
    ALLOWED_EXTENSIONS.has(extensionOf(file.name));
  if (!isImage) return "Only image files are allowed";
  if (file.size > MAX_BYTES)
    return `File must be under ${MAX_BYTES / 1024 / 1024} MB`;
  return null;
}

function uniqueFilename(name: string): string {
  const rawExt = extensionOf(name);
  const base = sanitiseBasename(path.basename(name, `.${rawExt}`));
  const ext = ALLOWED_EXTENSIONS.has(rawExt) ? rawExt : "jpg";
  return `${crypto.randomUUID().slice(0, 8)}-${base}.${ext}`;
}

function sanitiseBasename(name: string): string {
  return name.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 40) || "upload";
}

function getUploadDir(): string {
  return (
    process.env.UPLOAD_DIR ?? path.join(process.cwd(), "public", "uploads")
  );
}

export async function POST(req: Request): Promise<NextResponse> {
  const session = await auth();
  if (!session?.user?.adminUserId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 },
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  const problem = problemWith(file);
  if (problem) {
    return NextResponse.json({ error: problem }, { status: 400 });
  }

  const filename = uniqueFilename(file.name);

  const uploadDir = getUploadDir();
  await fs.mkdir(uploadDir, { recursive: true });
  const fullPath = path.join(uploadDir, filename);

  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(fullPath, buffer);

  const prisma = getPrismaClient();
  const asset = await prisma.imageAsset.create({
    data: {
      filename: file.name,
      diskPath: filename,
      mime: file.type,
      bytes: file.size,
      uploadedBy: session.user.adminUserId,
    },
  });

  return NextResponse.json({
    id: asset.id,
    path: `/api/images/${filename}`,
    filename: asset.filename,
    diskPath: asset.diskPath,
    mime: asset.mime,
    bytes: asset.bytes,
  });
}
