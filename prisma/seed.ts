import { config } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";

config({ path: ".env.local" });
config();

const connectionString =
  process.env.DIRECT_URL || process.env.DATABASE_URL || "";

if (!connectionString) {
  throw new Error("DIRECT_URL or DATABASE_URL must be set to seed the database.");
}

const pool = new Pool({ connectionString });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

const INITIAL_CATEGORIES = [
  {
    name: "AI & Machine Learning",
    slug: "ai-machine-learning",
    description: "Machine learning, deep learning, NLP, and predictive modeling projects.",
    sortOrder: 1,
  },
  {
    name: "Data Science & Analytics",
    slug: "data-science-analytics",
    description: "Data pipelines, exploratory analytics, forecasting, and visualization systems.",
    sortOrder: 2,
  },
  {
    name: "Computer Vision",
    slug: "computer-vision",
    description: "Image classification, object detection, OCR, and real-time video analytics.",
    sortOrder: 3,
  },
  {
    name: "Web, Mobile & Python Software",
    slug: "web-mobile-software",
    description: "Full-stack web applications, mobile apps, APIs, and Python software tools.",
    sortOrder: 4,
  },
  {
    name: "Cyber Security",
    slug: "cyber-security",
    description: "Defensive security analysis, intrusion detection, cryptography, and app hardening.",
    sortOrder: 5,
  },
  {
    name: "IoT, Embedded & ECE",
    slug: "iot-embedded-ece",
    description: "Microcontroller systems, IoT telemetry, sensor networks, and ECE builds.",
    sortOrder: 6,
  },
];

const INITIAL_SETTINGS: Array<{ key: string; value: string }> = [
  {
    key: "contact_email",
    value: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "sightline.in@gmail.com",
  },
  {
    key: "call_phone",
    value: process.env.NEXT_PUBLIC_CALL_PHONE?.trim() || "+918086587478",
  },
  {
    key: "whatsapp_primary",
    value: process.env.NEXT_PUBLIC_WHATSAPP_PRIMARY?.trim() || "919188430145",
  },
  {
    key: "whatsapp_secondary",
    value: process.env.NEXT_PUBLIC_WHATSAPP_SECONDARY?.trim() || "919495181656",
  },
  {
    key: "instagram_url",
    value:
      process.env.NEXT_PUBLIC_INSTAGRAM_URL?.trim() ||
      "https://www.instagram.com/sightline.in/",
  },
  {
    key: "whatsapp_group_url",
    value: process.env.NEXT_PUBLIC_WHATSAPP_GROUP_URL?.trim() || "",
  },
  {
    key: "admin_notification_email",
    value: process.env.ADMIN_NOTIFICATION_EMAIL?.trim() || "sightline.in@gmail.com",
  },
  {
    key: "default_seo_title",
    value: "SightLine Solutions — Empowering Student Innovation",
  },
  {
    key: "default_seo_description",
    value:
      "Technical guidance and student project development across AI/ML, Data Science, Computer Vision, Web & Mobile Software, Cyber Security, IoT, Embedded Systems, and ECE.",
  },
  {
    key: "collaboration_open_note",
    value:
      "We welcome open collaboration profiles from student developers, embedded engineers, mentors, and technical writers. Submitting a profile does not imply a guaranteed paid vacancy.",
  },
  {
    key: "retention_days",
    value: "365",
  },
];

async function main() {
  for (const cat of INITIAL_CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      create: cat,
      update: {
        name: cat.name,
        description: cat.description,
        sortOrder: cat.sortOrder,
      },
    });
  }

  for (const setting of INITIAL_SETTINGS) {
    await prisma.siteSetting.upsert({
      where: { key: setting.key },
      create: setting,
      update: {},
    });
  }

  console.log(
    `Seeded ${INITIAL_CATEGORIES.length} service categories and ensured ${INITIAL_SETTINGS.length} site settings exist (zero mock portfolio or enquiry records created).`,
  );
}

main()
  .catch((error) => {
    console.error("Database seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
