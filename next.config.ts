import type { NextConfig } from "next";
import { catalogImagePatterns } from "./src/features/catalog/image-source";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [...catalogImagePatterns],
    qualities: [75],
  },
  experimental: {
    agentUpgrade: "security",
  },
};

export default nextConfig;
