import { createMDX } from "fumadocs-mdx/next";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  outputFileTracingIncludes: {
    "/blog": ["./content/blog/**/*"],
    "/llm/**": ["./content/**/*"],
  },
  logging: {
    browserToTerminal: true,
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [60, 65, 75],
    dangerouslyAllowSVG: true,
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" },
    ],
  },
  // This ensures your database/prisma logic runs nicely if you use the nodejs_compat flag
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
  async rewrites() {
    return [
      {
        source: "/docs/:path*.md",
        destination: "/llm/:path*",
      },
      {
        source: "/study/:path*.md",
        destination: "/llm/:path*",
      },
      {
        source: "/blog/:path*.md",
        destination: "/llm/:path*",
      },
      {
        source: "/publications/:path*.md",
        destination: "/llm/:path*",
      },
      {
        source: "/projects/:path*.md",
        destination: "/llm/:path*",
      },
      {
        source: "/case-studies/:path*.md",
        destination: "/llm/:path*",
      },
      {
        source: "/reflections/:path*.md",
        destination: "/llm/:path*",
      },
      {
        source: "/authors/:path*.md",
        destination: "/llm/:path*",
      },
      {
        source: "/guides/:path*.md",
        destination: "/llm/:path*",
      },
      {
        source: "/rag/:path*.md",
        destination: "/llm/:path*",
      },
    ];

  },
  typescript: {
    ignoreBuildErrors: true,
  },
};

const withMDX = createMDX({});

export default withMDX(nextConfig);