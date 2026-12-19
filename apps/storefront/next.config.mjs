import createNextIntlPlugin from "next-intl/plugin";

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@repo/ui", "@repo/api-client", "@repo/config", "@repo/types"],
  images: { remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }] },
  // Single-origin access: /admin/* is proxied to the admin app (which uses
  // basePath=/admin), so the storefront stays at http://localhost:3000/.
  async rewrites() {
    const origin = process.env.ADMIN_ORIGIN ?? "http://localhost:3001";
    return [
      { source: "/admin", destination: `${origin}/admin` },
      { source: "/admin/:path*", destination: `${origin}/admin/:path*` },
    ];
  },
};

const withNextIntl = createNextIntlPlugin("./i18n.ts");
export default withNextIntl(nextConfig);
