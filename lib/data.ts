export const profile = {
  name: "G. S. V. Sai Chandra",
  short: "Sai Chandra",
  role: "AI Graphic & UI Designer",
  email: "saichandra38ganji@gmail.com",
  links: {
    linkedin: "https://www.linkedin.com/in/ganji-sri-vijaya-sai-chandra/",
    behance: "https://www.behance.net/saichandraganji1",
    figma: "https://www.figma.com/@Postify",
  },
};

export const experience: {
  company: string; role: string; date: string; current?: boolean;
  art?: "ai" | "fintech";
  image?: { src: string; alt: string; caption: string };
  points: string[];
}[] = [
  {
    company: "Hawky.ai",
    role: "Creative Strategist",
    date: "Aug 2026 — Present",
    current: true,
    art: "ai",
    points: [
      "Write LLM instructions for AI-driven creative workflows.",
      "Collaborate with Product & Marketing teams on creative concepts.",
      "Create scalable motion graphics using AI-assisted workflows.",
      "Integrate AI-generated creatives and motion assets into Hawky.",
    ],
  },
  {
    company: "Zanskar",
    role: "AI Product Focused UI/UX Designer",
    date: "Jan — Jul 2026",
    art: "fintech",
    points: [
      "Designed mobile, web and tablet experiences for a fintech trading platform — Orders, Wealth Dashboard, IPO, Mutual Funds and Commodities.",
      "Created wireframes, high-fidelity UI, prototypes, reusable design-system components and visual assets with PMs and developers.",
      "Improved user flows, information architecture and dashboards for usability, consistency and engagement.",
    ],
  },
  {
    company: "NIT Andhra Pradesh",
    role: "Mechanical Engineering",
    date: "Graduated 2026",
    image: { src: "/images/graduation.png", alt: "Sai Chandra receiving his degree certificate", caption: "Receiving my degree — NIT Andhra Pradesh, 2026" },
    points: [
      "Led design for the institute's official tech fest website, Techkriya.",
    ],
  },
];

export const projects = [
  {
    title: "CardLink",
    kicker: "Case study · Product Design + PM",
    desc: "A digital business card you share by QR, NFC tap, link or WhatsApp — the receiver saves it in one tap, no app needed.",
    tags: ["Product Design", "Product Management", "Mobile App"],
    href: "/work/cardlink", // internal case-study page
    visual: "cardlink",
    color: "#FF8A3D",
  },
  {
    title: "Fintech Trading Platform",
    kicker: "Zanskar · Product Design · 2026",
    desc: "Orders, Wealth Dashboard, IPO, Mutual Funds & Commodities across mobile, web and tablet — backed by a reusable design system.",
    tags: ["Product Design", "Design System", "Dashboards"],
    href: profile.links.behance,
    visual: "fintech",
    color: "#1B1736",
  },
  {
    title: "Techkriya Tech Fest",
    kicker: "NIT AP · UI/UX + Dev · 2025",
    desc: "Lead designer for the official tech fest website — hero sections, event cards, navigation flows and interaction animations.",
    tags: ["UI/UX", "Interaction", "Web"],
    href: profile.links.behance,
    visual: "fest",
    color: "#8E6BD8",
  },
  {
    title: "AI Creative Workflows",
    kicker: "Hawky.ai · AI Motion · 2026",
    desc: "Scalable motion graphics and AI-generated creatives powered by carefully engineered LLM instructions.",
    tags: ["AI", "Motion", "Prompting"],
    href: profile.links.figma,
    visual: "ai",
    color: "#8E6BD8",
  },
];

export const skills = {
  Design: [
    "Product Design", "UI/UX Design", "User Research", "Wireframing", "Prototyping",
    "Design Systems", "Interaction Design", "Information Architecture", "User Flows",
    "Visual Design", "Responsive Design", "Usability Testing", "Product Management",
  ],
  Tools: [
    "Figma", "FigJam", "Photoshop", "Illustrator", "Canva", "Framer", "Rive",
    "Cursor", "Claude", "Stitch", "Lovable", "Power BI",
  ],
  Development: [
    "HTML", "CSS", "JavaScript", "Python", "React.js", "Next.js", "Three.js", "Tailwind CSS", "GitHub", "Vercel",
  ],
};

export const sphereWords = [
  "Figma", "UI/UX", "Three.js", "Next.js", "React", "Framer", "Rive", "Prototyping",
  "Design Systems", "Motion", "Claude", "Cursor", "Photoshop", "Illustrator", "Wireframing",
  "User Research", "Tailwind", "Interaction", "Visual Design", "IA", "Lovable", "FigJam",
  "Canva", "GitHub", "Vercel", "User Flows", "Usability", "Responsive", "Stitch", "AI Workflows",
  "Python", "Power BI", "Product Mgmt",
];

// AI-generated graphic design samples (shown on the oval carousel)
export const graphics = [
  { src: "/images/graphics/burger.jpg", title: "Floating Double Cheeseburger", kind: "Food Advertising", alt: "Deconstructed double cheeseburger floating with flying ingredients on a dark backdrop" },
  { src: "/images/graphics/neural-core.jpg", title: "Luminous Neural Core", kind: "AI Tech Concept", alt: "Glowing glass sphere with neural filaments in a futuristic chamber" },
  { src: "/images/graphics/candlestick.jpg", title: "Neon Candlestick Sculpture", kind: "Fintech Visual", alt: "Glowing green 3D candlestick chart wrapped in a glass ribbon" },
  { src: "/images/graphics/geometric-flow.jpg", title: "Geometric Flow", kind: "Abstract Series", alt: "Isometric terracotta and stone architecture poster titled Geometric Flow" },
  { src: "/images/graphics/serum.jpg", title: "Luxury Serum Still Life", kind: "Beauty Product", alt: "Glass serum bottle on stone with white flowers and water ribbons" },
];

// Figma Community stats shown on the home grid and the Work page (components/FigmaStats.tsx).
// Update the numbers here when they grow. `top` is the most-viewed community file.
export const figmaCommunity = {
  profile: "https://www.figma.com/@Postify",
  handle: "@Postify",
  top: {
    title: "", // the file's name, e.g. "CardLink UI Kit" (leave empty to show "Top community file")
    url: "", // the file's Community link (falls back to the profile)
    views: 4800,
  },
};
