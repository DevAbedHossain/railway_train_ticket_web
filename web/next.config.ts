import type { NextConfig } from "next"

/**
 * Origin of the TypeScript API server (`api/`). Read from the environment so
 * Vercel can point at the deployed API project; the local default matches
 * `app.listen(5000)` in api/src/server.ts.
 */
const apiBaseUrl = process.env.API_BASE_URL ?? "http://localhost:5000"

const nextConfig: NextConfig = {
  experimental: {
    // The /api proxy drops requests after 30s by default; the chat assistant's
    // thinking model can take ~60s to answer, so allow up to 2 minutes.
    proxyTimeout: 120_000,
  },
  async rewrites() {
    // Same-origin-style routing for /api/v1 and the delegated Better Auth
    // /api/auth/* endpoints (SYSTEM_ARCHITECTURE.md section 4.2).
    return [
      {
        source: "/api/:path*",
        destination: `${apiBaseUrl}/api/:path*`,
      },
    ]
  },
}

export default nextConfig
