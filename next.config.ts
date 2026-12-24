import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Situs statis murni: `npm run build` menghasilkan folder `out/`.
  output: "export",
  images: { unoptimized: true },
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
