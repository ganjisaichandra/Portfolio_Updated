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
    color: "#F88041",
  },
  {
    title: "Fintech Trading Platform",
    kicker: "Zanskar · Product Design · 2026",
    desc: "Orders, Wealth Dashboard, IPO, Mutual Funds & Commodities across mobile, web and tablet — backed by a reusable design system.",
    tags: ["Product Design", "Design System", "Dashboards"],
    href: "/work/fintech", // internal case-study page
    visual: "fintech",
    color: "#2A0E14",
  },
  {
    title: "Techkriya Tech Fest",
    kicker: "NIT AP · UI/UX + Dev · 2025",
    desc: "Lead designer for the official tech fest website — hero sections, event cards, navigation flows and interaction animations.",
    tags: ["UI/UX", "Interaction", "Web"],
    href: profile.links.behance,
    visual: "fest",
    color: "#DB4264",
  },
  {
    title: "AI Creative Workflows",
    kicker: "Hawky.ai · AI Motion · 2026",
    desc: "Scalable motion graphics and AI-generated creatives powered by carefully engineered LLM instructions.",
    tags: ["AI", "Motion", "Prompting"],
    href: profile.links.figma,
    visual: "ai",
    color: "#DB4264",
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
  { src: "/images/graphics/mivi-m7-earbuds.jpg", w: 1254, h: 1254, title: "Mivi M7 Earbuds — Copper", kind: "Product Ad", alt: "Copper Mivi M7 earbuds and case floating above two open hands, with feature icons for 3D sound stage, noise cancellation and metallic design" },
  { src: "/images/graphics/mivi-s180-soundbar.jpg", w: 1600, h: 1600, title: "Mivi S180 Soundbar", kind: "Sale Campaign", alt: "Mivi S180 soundbar and subwoofer with a Big Savings Days badge and an up to 75% off offer" },
  { src: "/images/graphics/fashion-brand.jpg", w: 1080, h: 1080, title: "Fashion Brand Design", kind: "Brand Poster", alt: "Model in a red suit leaning across a warped green-and-white checkerboard, with bold red BRAND type" },
  { src: "/images/graphics/mivi-m7-earbuds-blue.jpg", w: 1254, h: 1254, title: "Mivi M7 Earbuds — Blue", kind: "Product Ad", alt: "Glossy blue Mivi M7 earbuds and case glowing against a deep blue backdrop, with feature icons for 3D sound stage, noise cancellation and metallic design" },
  { src: "/images/graphics/microsoft-student-chapter.jpg", w: 595, h: 842, title: "Microsoft Student Chapter Launch", kind: "Event Poster", alt: "Purple poster inviting students to the Microsoft Learn Student Chapter inauguration at NIT Andhra Pradesh" },
  { src: "/images/graphics/mivi-social-posts.jpg", w: 1440, h: 640, title: "Mivi Social Media Posts", kind: "Social Campaign", alt: "Three Mivi Big Savings Days social posts for a soundbar and two pairs of earbuds on a blue background" },
  { src: "/images/graphics/mivi-branding.jpg", w: 1440, h: 640, title: "Mivi Branding", kind: "Brand Identity", alt: "Mivi logo on a green badge between sound-wave bars, captioned A Small Branding Project" },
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
