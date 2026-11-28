import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // garante que os dados de demonstração vão junto no deploy
  outputFileTracingIncludes: { "/**": ["./data/seed.json"] },
  experimental: {
    serverActions: { bodySizeLimit: "8mb" },
  },
};

export default nextConfig;
