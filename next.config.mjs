/** @type {import('next').NextConfig} */
const CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

const nextConfig = {
  reactCompiler: true,

  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },

  // images are served from our own domain: /media/image/upload/... (Cloudinary URL stays hidden)
  async rewrites() {
    return CLOUD
      ? [
          {
            source: "/media/:type(image|video)/upload/:path*",
            destination: `https://res.cloudinary.com/${CLOUD}/:type/upload/:path*`,
          },
        ]
      : [];
  },
  async headers() {
    return [
      {
        source: "/media/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },

  async redirects() {
    return [
      { source: "/admin/site/hero", destination: "/admin/content/home", permanent: false },
      { source: "/admin/site/:section", destination: "/admin/content/:section", permanent: false },
    ];
  },
};

export default nextConfig;
