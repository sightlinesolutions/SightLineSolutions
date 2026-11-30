import "server-only";
import { isTurnstileConfigured } from "@/lib/env";

export async function verifyTurnstileToken(input: {
  token?: string;
  ip?: string | null;
}): Promise<{ ok: boolean; error?: string }> {
  if (!isTurnstileConfigured()) {
    return { ok: true };
  }

  const secret = process.env.TURNSTILE_SECRET_KEY!.trim();
  const token = input.token?.trim();
  if (!token) {
    return { ok: false, error: "Please complete the verification challenge." };
  }

  try {
    const body = new URLSearchParams({ secret, response: token });
    if (input.ip) {
      body.set("remoteip", input.ip);
    }
    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      },
    );
    if (!response.ok) {
      return { ok: false, error: "Verification service unreachable." };
    }
    const data = (await response.json()) as { success?: boolean };
    if (!data.success) {
      return { ok: false, error: "Verification check failed. Please try again." };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Unable to verify request." };
  }
}
