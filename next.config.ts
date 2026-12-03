import type { NextConfig } from "next";

const repoName = "nova-incident";
const isGhPages = process.env.DEPLOY_TARGET === "github-pages";

const nextConfig: NextConfig = {
  /* config options here */
  output: isGhPages ? "export" : undefined,
  basePath: isGhPages ? `/${repoName}` : undefined,
  assetPrefix: isGhPages ? `/${repoName}/` : undefined,
  trailingSlash: isGhPages ? true : undefined,
  images: {
    unoptimized: isGhPages ? true : undefined,
  },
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
