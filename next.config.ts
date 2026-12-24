import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Builds a self-contained server into .next/standalone; npm start runs it.
  output: "standalone",
  // Pin the project root so a stray lockfile in a parent folder isn't picked as the workspace root.
  outputFileTracingRoot: __dirname,
  turbopack: { root: __dirname },
  // Caps stale-while-revalidate at an hour; the default of a year lets CDNs serve a stale homepage for too long.
  expireTime: 3600,
  // PostHog reverse proxy. Its API paths end in a slash (`/e/`), so Next must not redirect them.
  skipTrailingSlashRedirect: true,
  poweredByHeader: false,
  // Puts metadata in <head> for every visitor. Streamed into <body>, AI crawlers, link unfurlers and Lighthouse can miss
  // the description and canonical. The pages await the same cached reads anyway.
  htmlLimitedBots: /.*/,
  // The whole stylesheet is ~12 KB gzipped, so it ships inside the HTML instead of as a render-blocking request.
  // isrFlushToDisk: keeps regenerated pages and cached reads in the 50 MB in-memory cache. Written to disk, they piled up
  // as ~370 MB of page cache that Railway bills as memory.
  experimental: { inlineCss: true, isrFlushToDisk: false },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // ponytail: no script-src yet; Next's inline scripts and PostHog need a nonce-based CSP to lock scripts down.
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
        ],
      },
      // The JSON the charts read stays crawlable so pages render, but is not a search result.
      { source: "/api/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
    ];
  },
  async redirects() {
    return [
      // The bare domain moves to www, the canonical host.
      { source: "/:path*", has: [{ type: "host", value: "ipomilega.in" }], destination: "https://www.ipomilega.in/:path*", permanent: true },
      // /analysis has no index page, so it redirects to /ipos. Each IPO keeps its page at /analysis/[slug].
      { source: "/analysis", destination: "/ipos", permanent: true },
      { source: "/:lang(hi|gu)/analysis", destination: "/:lang/ipos", permanent: true },
      // Old addresses of IPOs that now live at /analysis/<slug>.
      { source: "/analysis/:slug(dove-soft|vishal-nirmiti)-o", destination: "/analysis/:slug", permanent: true },
      { source: "/analysis/rkfashion-u", destination: "/analysis/rkfashion", permanent: true },
      { source: "/ipo/:slug(raksan-transformers|vama-wovenfab)-limited", destination: "/analysis/:slug", permanent: true },
      // The GMP accuracy tool has no replacement, so it goes to the tools hub.
      { source: "/tools/gmp-accuracy", destination: "/tools", permanent: true },
      { source: "/:lang(hi|gu)/tools/gmp-accuracy", destination: "/:lang/tools", permanent: true },
      // Each page has one preview image, in English at the bare path, so crawlers find one image URL per page.
      { source: "/:lang(en|hi|gu)?/:path*/twitter-image", destination: "/:path*/opengraph-image", permanent: true },
      { source: "/:lang(hi|gu)/:path*/opengraph-image", destination: "/:path*/opengraph-image", permanent: true },
      // English lives at the bare path; /en is only the internal route name.
      { source: "/en", destination: "/", permanent: true },
      { source: "/en/:path*", destination: "/:path*", permanent: true },
    ];
  },
  async rewrites() {
    return {
      // Sends /404 to the site's not-found page; Next's built-in one would answer it first.
      beforeFiles: [{ source: "/404", destination: "/en/404" }],
      // After static files and route handlers, so only page paths reach the [lang] segment.
      afterFiles: [
        { source: "/ingest/static/:path*", destination: "https://us-assets.i.posthog.com/static/:path*" },
        { source: "/ingest/array/:path*", destination: "https://us-assets.i.posthog.com/array/:path*" },
        { source: "/ingest/:path*", destination: "https://us.i.posthog.com/:path*" },
        { source: "/", destination: "/en" },
        { source: "/:path((?!api/|ingest/|_next/|sitemaps/|hi$|hi/|gu$|gu/).*)", destination: "/en/:path" },
      ],
      fallback: [],
    };
  },
  images: {
    // S3 objects send no Cache-Control and logos/covers are keyed by id, so cache them for 30 days.
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'ipomilega-assests.s3.ap-south-1.amazonaws.com',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
