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
  // Client code that fetches files under public/ (e.g. the sql.js wasm
  // binary) needs this to resolve correctly under GitHub Pages' basePath.
  env: {
    NEXT_PUBLIC_BASE_PATH: isGhPages ? `/${repoName}` : "",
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
