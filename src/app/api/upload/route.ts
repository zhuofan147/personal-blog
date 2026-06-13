import { promises as fs } from "fs";
import path from "path";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const uploadDir = path.join(process.cwd(), "public", "uploads");
const allowedTypes = new Set([
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp",
  "video/mp4",
  "video/quicktime",
  "video/webm",
]);

function safeName(name: string) {
  const extension = path.extname(name).toLowerCase();
  const stem = path
    .basename(name, extension)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 48);

  return `${stem || "upload"}-${Date.now()}${extension}`;
}

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ message: "Missing file" }, { status: 400 });
  }

  if (!allowedTypes.has(file.type)) {
    return NextResponse.json(
      { message: "Unsupported file type" },
      { status: 415 },
    );
  }

  await fs.mkdir(uploadDir, { recursive: true });
  const fileName = safeName(file.name);
  const bytes = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(path.join(uploadDir, fileName), bytes);

  return NextResponse.json({
    url: `/uploads/${fileName}`,
    type: file.type.startsWith("video/") ? "video" : "image",
  });
}
