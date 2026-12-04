import type { NextConfig } from 'next';

// GitHub Pages project sites are served under /<repo>. The deploy workflow sets
// PAGES_BASE_PATH (e.g. "/beekeeper-hub"); locally it is empty (served at /).
const basePath = process.env.PAGES_BASE_PATH || '';

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  basePath: basePath || undefined,
  assetPrefix: basePath || undefined,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
