export function normalizeWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) {
    return `91${digits}`;
  }
  return digits;
}

export function buildWhatsAppUrl(phoneDigits: string, message?: string): string {
  const normalized = normalizeWhatsAppNumber(phoneDigits);
  const base = `https://wa.me/${normalized}`;
  if (!message?.trim()) {
    return base;
  }
  return `${base}?text=${encodeURIComponent(message.trim())}`;
}

export function buildProjectEnquiryWhatsAppMessage(input: {
  referenceCode: string;
  name: string;
  domain: string;
  projectType: string;
  title: string;
  technologies?: string | null;
  deadline?: string | null;
}): string {
  const lines = [
    "Hello SightLine Solutions,",
    "",
    `I submitted a project enquiry (${input.referenceCode}).`,
    `Name: ${input.name}`,
    `Domain: ${input.domain}`,
    `Project Type: ${input.projectType}`,
    `Project Title: ${input.title}`,
  ];
  if (input.technologies?.trim()) {
    lines.push(`Technologies: ${input.technologies.trim()}`);
  }
  if (input.deadline?.trim()) {
    lines.push(`Target Timeline: ${input.deadline.trim()}`);
  }
  lines.push("", "Looking forward to discussing the requirements.");
  return lines.join("\n");
}

export function buildPortfolioRequestWhatsAppMessage(input: {
  referenceCode: string;
  name: string;
  projectTitle: string;
  intendedUse: string;
}): string {
  return [
    "Hello SightLine Solutions,",
    "",
    `I requested details on a listed portfolio project (${input.referenceCode}).`,
    `Name: ${input.name}`,
    `Selected Project: ${input.projectTitle}`,
    `Intended Use: ${input.intendedUse}`,
    "",
    "Please let me know about availability, scope, and next steps.",
  ].join("\n");
}
