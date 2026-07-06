import type { NextConfig } from "next";

// GitHub Pages serves the project at https://<user>.github.io/<repo>/.
// Apply basePath only during the GitHub Actions build so local `npm run dev`
// stays on "/". GITHUB_ACTIONS is set to "true" automatically on CI runners.
const isGitHubActions = process.env.GITHUB_ACTIONS === "true";
const repoName = "playlist-randomizer";
const basePath = isGitHubActions ? `/${repoName}` : "";

const nextConfig: NextConfig = {
  output: "export",
  // Serve under /playlist-randomizer/ on GitHub Pages. "" (omitted) on local dev.
  basePath: basePath || undefined,
  // Emit /route/index.html so GitHub Pages serves /route and /route/ both,
  // without relying on .html pretty-URL fallback behaviour.
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  // Exposed to the client so bare <img src> in effect components can prefix
  // public assets with basePath. next/link & next/image apply it automatically.
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
};

export default nextConfig;
