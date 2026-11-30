import { config } from "dotenv";
import { hash } from "@node-rs/argon2";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";

config({ path: ".env.local" });
config();

const connectionString =
  process.env.DIRECT_URL || process.env.DATABASE_URL || "";

if (!connectionString) {
  throw new Error("DIRECT_URL or DATABASE_URL must be set.");
}

const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const initialPassword = process.env.ADMIN_INITIAL_PASSWORD;

if (!adminEmail || !initialPassword) {
  throw new Error(
    "ADMIN_EMAIL and ADMIN_INITIAL_PASSWORD must be set in your local environment before running bootstrap.",
  );
}

if (
  initialPassword.includes("SET_A_NEW_STRONG_PASSWORD") ||
  initialPassword.length < 12
) {
  throw new Error(
    "ADMIN_INITIAL_PASSWORD must be replaced with a strong password of at least 12 characters.",
  );
}

const pool = new Pool({ connectionString });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

async function main() {
  const existingCount = await prisma.adminUser.count();
  if (existingCount > 0) {
    console.log(
      "Admin account already exists. Skipping initial bootstrap (use admin:reset-password for recovery).",
    );
    return;
  }

  const passwordHash = await hash(initialPassword!, {
    memoryCost: 19456,
    timeCost: 2,
    outputLen: 32,
    parallelism: 1,
  });

  const user = await prisma.adminUser.create({
    data: {
      email: adminEmail!,
      passwordHash,
      role: "SUPER_ADMIN",
      mustChangePassword: true,
    },
  });

  await prisma.auditLog.create({
    data: {
      adminUserId: user.id,
      action: "ADMIN_BOOTSTRAPPED",
      entityType: "AdminUser",
      entityId: user.id,
      metadata: { mustChangePassword: true },
    },
  });

  console.log(
    `Bootstrapped admin account (${user.email}) with forced password rotation on first login. Remove ADMIN_INITIAL_PASSWORD from your environment now.`,
  );
}

main()
  .catch((error) => {
    console.error("Admin bootstrap failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
