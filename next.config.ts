import type { NextConfig } from "next";

/* Static export for Hostinger shared hosting: `next build` writes plain HTML/CSS/JS
   to out/, served by Apache next to the PHP API in /api (see backend/DEPLOY.md). */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,          // /about → /about/index.html, which Apache serves natively
  images: { unoptimized: true }, // no Node image optimiser on shared hosting
};

export default nextConfig;
