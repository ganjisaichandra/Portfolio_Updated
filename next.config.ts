import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // let phones and tablets on the home network open the dev server (e.g. http://192.168.0.105:3001)
  allowedDevOrigins: ["192.168.*.*"],
  // the home page is now the bike ride, and each old section page is a city on it
  async redirects() {
    const city: Record<string, string> = {
      "/about": "about", "/experience": "hawky", "/work": "work",
      "/graphics": "graphics", "/skills": "skills", "/contact": "contact",
    };
    return Object.entries(city).map(([source, to]) => ({ source, destination: `/?to=${to}`, permanent: false }));
  },
  experimental: {
    agentUpgrade: "security",
  },
};

export default nextConfig;
