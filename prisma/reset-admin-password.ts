import { config } from "dotenv";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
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

const pool = new Pool({ connectionString });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

async function main() {
  const rl = createInterface({ input, output });
  try {
    const emailArg =
      process.env.ADMIN_EMAIL?.trim().toLowerCase() ||
      (await rl.question("Admin email: ")).trim().toLowerCase();

    const admin = await prisma.adminUser.findUnique({
      where: { email: emailArg },
    });

    if (!admin) {
      throw new Error(`No admin account found for ${emailArg}.`);
    }

    const nextPassword =
      process.env.ADMIN_RECOVERY_PASSWORD ||
      (await rl.question(
        "New temporary or permanent password (min 12 chars, mixed case + digit + symbol): ",
      ));

    if (
      nextPassword.length < 12 ||
      !/[A-Z]/.test(nextPassword) ||
      !/[a-z]/.test(nextPassword) ||
      !/[0-9]/.test(nextPassword) ||
      !/[^A-Za-z0-9]/.test(nextPassword)
    ) {
      throw new Error("Password does not meet complexity requirements.");
    }

    const passwordHash = await hash(nextPassword, {
      memoryCost: 19456,
      timeCost: 2,
      outputLen: 32,
      parallelism: 1,
    });

    await prisma.$transaction([
      prisma.adminUser.update({
        where: { id: admin.id },
        data: {
          passwordHash,
          mustChangePassword: true,
          passwordChangedAt: new Date(),
        },
      }),
      prisma.adminSession.updateMany({
        where: { adminUserId: admin.id, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
      prisma.auditLog.create({
        data: {
          adminUserId: admin.id,
          action: "ADMIN_RECOVERY_PASSWORD_RESET",
          entityType: "AdminUser",
          entityId: admin.id,
          metadata: { sessionsRevoked: true },
        },
      }),
    ]);

    console.log(
      `Password reset for ${admin.email}. All existing sessions were revoked and password change is required at next login.`,
    );
  } finally {
    rl.close();
    await prisma.$disconnect();
    await pool.end();
  }
}

main().catch((error) => {
  console.error("Password reset failed:", error);
  process.exitCode = 1;
});
