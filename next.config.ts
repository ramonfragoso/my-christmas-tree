import type { NextConfig } from "next"

const GAME_PREVIEW_BRANCH = "game-preview"

const nextConfig: NextConfig = {
  async redirects() {
    if (process.env.VERCEL_GIT_COMMIT_REF !== GAME_PREVIEW_BRANCH) return []
    return [{ source: "/", destination: "/game-preview", permanent: false }]
  },
}

export default nextConfig
