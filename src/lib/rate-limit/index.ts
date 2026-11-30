import "server-only";
import { prisma } from "@/lib/db/prisma";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: Date;
}

async function checkUpstashRateLimit(input: {
  key: string;
  limit: number;
  windowSeconds: number;
}): Promise<RateLimitResult | null> {
  const restUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const restToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!restUrl || !restToken) {
    return null;
  }

  try {
    const windowBucket = Math.floor(Date.now() / (input.windowSeconds * 1000));
    const redisKey = `rl:${input.key}:${windowBucket}`;
    const res = await fetch(`${restUrl}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${restToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", redisKey],
        ["EXPIRE", redisKey, input.windowSeconds + 5],
      ]),
    });

    if (!res.ok) return null;
    const data = (await res.json()) as Array<{ result?: number }>;
    const count = Number(data?.[0]?.result ?? 1);
    const resetAt = new Date((windowBucket + 1) * input.windowSeconds * 1000);
    return {
      allowed: count <= input.limit,
      remaining: Math.max(0, input.limit - count),
      resetAt,
    };
  } catch {
    return null;
  }
}

export async function consumeRateLimit(input: {
  key: string;
  limit: number;
  windowSeconds: number;
}): Promise<RateLimitResult> {
  const upstash = await checkUpstashRateLimit(input);
  if (upstash) {
    return upstash;
  }

  const now = new Date();
  const nextReset = new Date(now.getTime() + input.windowSeconds * 1000);

  try {
    const bucket = await prisma.$transaction(async (tx) => {
      const existing = await tx.rateLimitBucket.findUnique({
        where: { key: input.key },
      });

      if (!existing || existing.resetAt <= now) {
        return tx.rateLimitBucket.upsert({
          where: { key: input.key },
          create: { key: input.key, count: 1, resetAt: nextReset },
          update: { count: 1, resetAt: nextReset },
        });
      }

      return tx.rateLimitBucket.update({
        where: { key: input.key },
        data: { count: { increment: 1 } },
      });
    });

    return {
      allowed: bucket.count <= input.limit,
      remaining: Math.max(0, input.limit - bucket.count),
      resetAt: bucket.resetAt,
    };
  } catch {
    // Do not hard-block forms if rate-limit store encounters a transient error
    return { allowed: true, remaining: 1, resetAt: nextReset };
  }
}

export async function clearRateLimit(key: string): Promise<void> {
  await prisma.rateLimitBucket.deleteMany({ where: { key } }).catch(() => {});
}
