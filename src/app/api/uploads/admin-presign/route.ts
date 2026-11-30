import { NextResponse } from "next/server";
import { z } from "zod";
import {
  AdminAuthError,
  assertSameOriginRequest,
  requireActiveAdmin,
} from "@/lib/auth/guard";
import {
  createPresignedUpload,
  isAnyStorageAvailable,
} from "@/lib/storage/s3";
import { validateDeclaredUpload } from "@/lib/storage/validation";

const adminPresignSchema = z.object({
  fileName: z.string().trim().min(1).max(200),
  mimeType: z.string().trim().min(1).max(120),
  sizeBytes: z.number().int().positive(),
});

export async function POST(request: Request) {
  try {
    await assertSameOriginRequest();
    await requireActiveAdmin();
  } catch (error) {
    if (error instanceof AdminAuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (!isAnyStorageAvailable()) {
    return NextResponse.json(
      { error: "Object storage is not configured." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = adminPresignSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid image metadata." }, { status: 400 });
  }

  const check = validateDeclaredUpload({
    ...parsed.data,
    purpose: "portfolio-image",
  });
  if (!check.ok) {
    return NextResponse.json({ error: check.error }, { status: 400 });
  }

  const result = await createPresignedUpload({
    ...parsed.data,
    purpose: "portfolio-image",
  });
  return NextResponse.json(result, { status: 200 });
}
