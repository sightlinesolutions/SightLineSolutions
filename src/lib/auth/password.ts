import "server-only";
import { hash, verify } from "@node-rs/argon2";

// Tuned per OWASP Argon2id guidance for serverless memory ceilings (19 MiB)
const ARGON2_OPTIONS = {
  memoryCost: 19456,
  timeCost: 2,
  outputLen: 32,
  parallelism: 1,
} as const;

export async function hashPassword(password: string): Promise<string> {
  return hash(password, ARGON2_OPTIONS);
}

export async function verifyPassword(
  storedHash: string,
  candidatePassword: string,
): Promise<boolean> {
  if (!storedHash || !candidatePassword) {
    return false;
  }
  try {
    return await verify(storedHash, candidatePassword);
  } catch {
    return false;
  }
}
