import { NextResponse } from "next/server";
import {
  isLocalDevStorageFallbackActive,
  readLocalPublicFile,
} from "@/lib/storage/s3";

const EXT_TO_MIME: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
};

export async function GET(request: Request) {
  if (!isLocalDevStorageFallbackActive()) {
    return NextResponse.json({ error: "Not available." }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const key = searchParams.get("key") ?? "";
  if (!key) {
    return NextResponse.json({ error: "Missing key." }, { status: 400 });
  }

  try {
    const file = await readLocalPublicFile(key);
    return new NextResponse(new Uint8Array(file.buffer), {
      status: 200,
      headers: {
        "Content-Type": EXT_TO_MIME[file.ext] ?? "application/octet-stream",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch {
    return NextResponse.json({ error: "Image not found." }, { status: 404 });
  }
}
