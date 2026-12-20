import type { NextConfig } from "next";

const APP_BASE = "https://app.hussainya.com";

// Sent on every page. The site loads nothing from other origins: fonts are
// bundled at build time (next/font), images are same-origin, the forms are
// Server Actions posting to this origin, and store/Instagram links are plain
// navigation. 'unsafe-inline' scripts cover Next.js's inline bootstrap and the
// JSON-LD blocks; 'unsafe-eval' is only for `next dev` (React Refresh).
const isDev = process.env.NODE_ENV === "development";
const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
      "frame-ancestors 'none'",
      `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
      "style-src 'self' 'unsafe-inline'",
      "font-src 'self'",
      "img-src 'self' data: blob:",
      `connect-src 'self'${isDev ? " ws:" : ""}`,
      "frame-src 'none'",
      "manifest-src 'self'",
      "worker-src 'self'",
      "upgrade-insecure-requests",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  // Don't advertise the framework (`X-Powered-By: Next.js`).
  poweredByHeader: false,
  // The consumer web app was retired (Hussainya is app-first). The old
  // browser-fallback redirects that forwarded /centers, /programs, /ibadah/*
  // etc. to app.hussainya.com are gone with it — those pages no longer exist.
  // What remains is host canonicalization and the OAuth callback handoff to
  // the backend (app.hussainya.com keeps /auth/callback). URL fragments (e.g.
  // `#access_token=...` from Supabase OAuth) are preserved across the redirect.
  async redirects() {
    return [
      // Canonical host: nginx proxies www and the apex to the same app with
      // the Host header intact, so the 301 to the apex happens here.
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.hussainya.com" }],
        destination: "https://hussainya.com/:path*",
        permanent: true,
      },
      { source: "/auth/callback", destination: `${APP_BASE}/auth/callback`, permanent: false },
    ];
  },
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      {
        // Apple's spec: no .json extension, but served as application/json.
        source: "/.well-known/apple-app-site-association",
        headers: [{ key: "Content-Type", value: "application/json" }],
      },
    ];
  },
};

export default nextConfig;
