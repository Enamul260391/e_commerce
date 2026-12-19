import createNextIntlPlugin from "next-intl/plugin";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // The admin app is served through the storefront origin at /admin.
  basePath: "/admin",
  transpilePackages: ["@repo/ui", "@repo/api-client", "@repo/config", "@repo/types"],
  images: { remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }] },
};

const withNextIntl = createNextIntlPlugin("./i18n.ts");
export default withNextIntl(nextConfig);
