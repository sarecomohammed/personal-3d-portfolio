import type { NextConfig } from "next";
import {
  buildSecurityHeaders,
  toNextHeaderEntries,
} from "./src/server/security/headers";

const securityHeaders = toNextHeaderEntries(
  buildSecurityHeaders({ environment: "production" }),
);

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: true,
  poweredByHeader: false,
  typedRoutes: true,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
