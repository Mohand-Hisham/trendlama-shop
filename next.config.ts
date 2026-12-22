import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // The photos are 800px wide and never change, so a few sizes kept for a month are enough.
    deviceSizes: [640, 828, 1200],
    imageSizes: [64, 320, 480],
    minimumCacheTTL: 60 * 60 * 24 * 31,
  },
};

export default nextConfig;
