import { NextResponse } from "next/server";
import { AdminAuthError, requireActiveAdmin } from "@/lib/auth/guard";
import {
  isLocalDevStorageFallbackActive,
  writeLocalUploadBytes,
} from "@/lib/storage/s3";
import type { UploadPurpose } from "@/lib/storage/validation";

const VALID_PURPOSES = new Set<UploadPurpose>([
  "portfolio-image",
  "enquiry-attachment",
  "idea-attachment",
  "application-resume",
]);

export async function PUT(request: Request) {
  if (!isLocalDevStorageFallbackActive()) {
    return NextResponse.json({ error: "Not available." }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const key = searchParams.get("key") ?? "";
  const purpose = searchParams.get("purpose") as UploadPurpose;

  if (!key || !VALID_PURPOSES.has(purpose)) {
    return NextResponse.json({ error: "Invalid upload target." }, { status: 400 });
  }

  if (purpose === "portfolio-image") {
    try {
      await requireActiveAdmin();
    } catch (error) {
      if (error instanceof AdminAuthError) {
        return NextResponse.json({ error: error.message }, { status: error.status });
      }
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }
  }

  const arrayBuffer = await request.arrayBuffer();
  try {
    await writeLocalUploadBytes(key, Buffer.from(arrayBuffer), purpose);
    return NextResponse.json({ ok: true, key }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Local upload rejected.",
      },
      { status: 400 },
    );
  }
}
