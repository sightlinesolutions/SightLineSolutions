export interface ServiceCategorySpec {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  summary: string;
  highlights: string[];
  deliverables: string[];
  iconName:
    | "brain"
    | "eye"
    | "code"
    | "shield"
    | "cpu"
    | "file-text";
}

export const ALLOWED_PROJECT_DOMAINS = [
  "AI & Machine Learning",
  "Deep Learning",
  "Data Science & Analytics",
  "Computer Vision",
  "Python & Software Development",
  "Web & Mobile Applications",
  "Cyber Security",
  "IoT & Embedded Systems",
  "Microcontrollers & ECE",
  "IEEE & Research Implementation",
] as const;

export const PROJECT_TYPE_OPTIONS = [
  { value: "MINI", label: "Mini Project" },
  { value: "MAIN_FINAL_YEAR", label: "Main / Final Year Project" },
  { value: "IEEE", label: "IEEE Paper Implementation" },
  { value: "RESEARCH", label: "Research / Prototype" },
  { value: "OTHER", label: "Other Technical Build" },
] as const;

export const PROJECT_STAGE_OPTIONS = [
  { value: "COMPLETED", label: "Completed Build" },
  { value: "PROTOTYPE", label: "Working Prototype" },
  { value: "DEMO", label: "Interactive Demo" },
  { value: "CONCEPT", label: "Architecture Concept" },
] as const;

export const SERVICE_CATEGORIES: ServiceCategorySpec[] = [
  {
    id: "ai-ml-dl",
    slug: "ai-ml-data-science",
    title: "AI, Machine Learning & Data Science",
    shortTitle: "AI / ML & Data Science",
    summary:
      "End-to-end model training, dataset preparation, evaluation metrics, and reproducible Python notebooks tailored for student learning and academic evaluation.",
    highlights: [
      "Supervised & unsupervised ML pipelines",
      "Deep Learning architectures (CNN, RNN, Transformers)",
      "Exploratory data analysis & visualization dashboards",
      "Clean experiment tracking and baseline comparisons",
    ],
    deliverables: [
      "Commented Python source code",
      "Trained model & reproducible setup guide",
      "Evaluation charts & architecture explanation",
    ],
    iconName: "brain",
  },
  {
    id: "computer-vision",
    slug: "computer-vision",
    title: "Computer Vision Systems",
    shortTitle: "Computer Vision",
    summary:
      "Practical image and video analytics applications built with OpenCV, PyTorch, and modern detection or segmentation models with clear inference walkthroughs.",
    highlights: [
      "Object detection, tracking & classification",
      "OCR, document parsing & visual inspection",
      "Real-time webcam / edge-camera pipelines",
      "Lightweight model inference optimization",
    ],
    deliverables: [
      "Inference application & dataset structure",
      "Accuracy / confusion-matrix reporting",
      "Live demo walkthrough support",
    ],
    iconName: "eye",
  },
  {
    id: "software-web-mobile",
    slug: "software-web-mobile",
    title: "Python, Web & Mobile Applications",
    shortTitle: "Web, Mobile & Software",
    summary:
      "Full-stack software engineering using Python, React/Next.js, Node.js, relational databases, and cross-platform mobile tooling.",
    highlights: [
      "Python automation, APIs & desktop/CLI software",
      "Full-stack TypeScript / Next.js web apps",
      "REST/JSON backends with PostgreSQL or SQLite",
      "Cross-platform mobile apps & UI architecture",
    ],
    deliverables: [
      "Modular source repository & environment setup",
      "Database schema & API documentation",
      "Deployment & architecture walkthrough",
    ],
    iconName: "code",
  },
  {
    id: "cyber-security",
    slug: "cyber-security",
    title: "Cyber Security & Network Defense",
    shortTitle: "Cyber Security",
    summary:
      "Ethical, defensive security projects covering vulnerability analysis, intrusion detection concepts, cryptography, and secure application hardening.",
    highlights: [
      "Network traffic analysis & anomaly detection",
      "Authentication, encryption & access-control demos",
      "Static / OWASP security posture tooling",
      "Controlled lab-only defensive simulations",
    ],
    deliverables: [
      "Reproducible sandbox configuration",
      "Threat model & mitigation documentation",
      "Defensive validation walkthrough",
    ],
    iconName: "shield",
  },
  {
    id: "iot-embedded-ece",
    slug: "iot-embedded-ece",
    title: "IoT, Embedded Systems & ECE",
    shortTitle: "IoT, Embedded & ECE",
    summary:
      "Hardware-software co-design around microcontrollers, sensor interfacing, telemetry dashboards, and electronics engineering academic projects.",
    highlights: [
      "ESP32, Arduino, STM32 & Raspberry Pi builds",
      "Sensor telemetry & cloud/MQTT dashboards",
      "Signal processing & ECE communication systems",
      "Wiring schematics & firmware architecture",
    ],
    deliverables: [
      "Firmware source code & pinout schematics",
      "Component BOM & hardware testing notes",
      "End-to-end hardware + software explanation",
    ],
    iconName: "cpu",
  },
  {
    id: "academic-documentation",
    slug: "academic-ieee-documentation",
    title: "Academic, IEEE & Viva Preparation",
    shortTitle: "IEEE, Reports & Viva",
    summary:
      "Structured technical support for mini, main/final-year, IEEE, and research projects—including documentation, seminar reports, presentations, and viva mentoring.",
    highlights: [
      "IEEE paper understanding & baseline implementation",
      "Structured project reports & seminar documentation",
      "Review-ready presentation slide decks (PPT)",
      "One-on-one architecture & viva Q&A preparation",
    ],
    deliverables: [
      "Formatted report drafts & system diagrams",
      "Presentation deck aligned with code",
      "Guided Q&A preparation sessions",
    ],
    iconName: "file-text",
  },
];

export const PROCESS_STEPS = [
  {
    step: "01",
    title: "Enquiry",
    description:
      "Share your branch, topic idea, project type, and academic timeline through our enquiry form or WhatsApp.",
  },
  {
    step: "02",
    title: "Requirement Discussion",
    description:
      "We review feasibility, technical scope, hardware/software needs, and confirm realistic deliverables with you.",
  },
  {
    step: "03",
    title: "Architecture & Planning",
    description:
      "We define milestones, technology stack, dataset/component requirements, and documentation structure.",
  },
  {
    step: "04",
    title: "Development & Guidance",
    description:
      "The solution is built cleanly with iterative check-ins so you understand every module as it takes shape.",
  },
  {
    step: "05",
    title: "Delivery & Viva Support",
    description:
      "Receive organized code, setup instructions, documentation support, and walkthrough guidance for reviews.",
  },
] as const;

export const WHY_SIGHTLINE_PILLARS = [
  {
    title: "Hands-On Technical Guidance",
    description:
      "Every build is accompanied by clear architecture explanations so students genuinely understand how their project works.",
  },
  {
    title: "Documentation & Presentation Ready",
    description:
      "Support spans system diagrams, seminar reports, slide decks, and structured project documentation aligned with the codebase.",
  },
  {
    title: "Honest Engineering Scope",
    description:
      "We focus strictly on CS/IT, AI/Data Science, Cyber Security, and IoT/Embedded/ECE builds—never overclaiming or taking outside-scope work.",
  },
  {
    title: "Post-Delivery Clarification",
    description:
      "Need help running the setup locally or preparing for review questions? We provide clear post-delivery guidance.",
  },
] as const;

export const DOMAIN_EXCLUSION_NOTICE =
  "SightLine Solutions specializes strictly in Software, AI/ML, Data Science, Computer Vision, Cyber Security, IoT, Embedded Systems, and ECE projects. We do not undertake Civil or Mechanical engineering project development.";

export const ACADEMIC_INTEGRITY_NOTICE =
  "SightLine Solutions provides technical mentorship, implementation assistance, documentation guidance, and viva preparation. Academic grades, university approvals, journal acceptance, or employment outcomes depend on your institution and own presentation—we never promise guaranteed grades, publications, or placements.";
