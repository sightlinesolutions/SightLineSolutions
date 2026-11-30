import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const dbConfigured = Boolean(process.env.DATABASE_URL?.trim());
  if (!dbConfigured) {
    return NextResponse.json(
      { status: "degraded", dbConfigured: false, dbReachable: false },
      { status: 200 },
    );
  }

  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json(
      { status: "ok", dbConfigured: true, dbReachable: true },
      { status: 200 },
    );
  } catch {
    return NextResponse.json(
      { status: "error", dbConfigured: true, dbReachable: false },
      { status: 503 },
    );
  }
}
