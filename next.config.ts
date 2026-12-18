import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async redirects() {
    return [{ source: "/admin/login", destination: "/login?next=/admin", permanent: false }];
  },
  experimental: {
    // Dish photos are uploaded through a server action (already shrunk in the browser).
    serverActions: { bodySizeLimit: "4mb" },
  },
};

export default nextConfig;
