import { NextResponse } from "next/server";
import { isS3StorageConfigured } from "@/lib/env";
import { readS3ObjectBytes } from "@/lib/storage/s3";

export async function GET(request: Request) {
  if (!isS3StorageConfigured()) {
    return NextResponse.json({ error: "Not available." }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const key = searchParams.get("key") ?? "";
  if (!key.startsWith("public/portfolio/")) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  try {
    const file = await readS3ObjectBytes({
      storageKey: key,
      visibility: "public",
    });
    return new NextResponse(Buffer.from(file.bytes), {
      status: 200,
      headers: {
        "Content-Type": file.contentType || "image/jpeg",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch {
    return NextResponse.json({ error: "Image not found." }, { status: 404 });
  }
}
