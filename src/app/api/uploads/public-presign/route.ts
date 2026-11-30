import { NextResponse } from "next/server";
import { z } from "zod";
import { getRequestMetadata } from "@/lib/auth/session";
import { consumeRateLimit } from "@/lib/rate-limit";
import { verifyTurnstileToken } from "@/lib/rate-limit/turnstile";
import {
  createPresignedUpload,
  isAnyStorageAvailable,
} from "@/lib/storage/s3";
import { validateDeclaredUpload } from "@/lib/storage/validation";

const publicPresignSchema = z.object({
  purpose: z.enum(["enquiry-attachment", "idea-attachment", "application-resume"]),
  fileName: z.string().trim().min(1).max(200),
  mimeType: z.string().trim().min(1).max(120),
  sizeBytes: z.number().int().positive(),
  turnstileToken: z.string().optional(),
});

export async function POST(request: Request) {
  if (!isAnyStorageAvailable()) {
    return NextResponse.json(
      {
        error:
          "File attachments are unavailable because object storage is not configured yet. You may submit the form without an attachment.",
      },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = publicPresignSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid file metadata." },
      { status: 400 },
    );
  }

  const meta = await getRequestMetadata();
  const rate = await consumeRateLimit({
    key: `upload-presign:${meta.ipHash}`,
    limit: 20,
    windowSeconds: 15 * 60,
  });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many upload attempts. Please wait a few minutes." },
      { status: 429 },
    );
  }

  const turnstile = await verifyTurnstileToken({
    token: parsed.data.turnstileToken,
  });
  if (!turnstile.ok) {
    return NextResponse.json(
      { error: turnstile.error || "Verification failed." },
      { status: 400 },
    );
  }

  const check = validateDeclaredUpload(parsed.data);
  if (!check.ok) {
    return NextResponse.json({ error: check.error }, { status: 400 });
  }

  try {
    const result = await createPresignedUpload(parsed.data);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Could not initialize file upload.",
      },
      { status: 500 },
    );
  }
}
