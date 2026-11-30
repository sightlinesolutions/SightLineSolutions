import { randomBytes } from "node:crypto";

const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export type ReferencePrefix = "ENQ" | "REQ" | "IDA" | "WRK";

export function generateReferenceCode(prefix: ReferencePrefix): string {
  const bytes = randomBytes(6);
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += ALPHABET[bytes[i] % ALPHABET.length];
  }
  const year = new Date().getUTCFullYear();
  return `SL-${prefix}-${year}-${code}`;
}
