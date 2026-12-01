import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  eslint: { ignoreDuringBuilds: true },
  webpack: (config) => {
    // pdf.js (halaman admin Visual Polis) mencoba memuat modul "canvas" khusus Node; tidak dibutuhkan di browser.
    config.resolve.alias = { ...(config.resolve.alias ?? {}), canvas: false };
    return config;
  },
};

export default nextConfig;
