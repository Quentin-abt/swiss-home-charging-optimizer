import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // CLAUDE.md is the single source of instructions for AI assistants,
  // so we stop `next dev` from generating an extra AGENTS.md file.
  agentRules: false,
  // Tailwind CSS v4 is compiled by its dedicated Turbopack loader
  // (official create-next-app setup, no PostCSS config needed).
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
