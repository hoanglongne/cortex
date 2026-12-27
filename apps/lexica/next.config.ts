import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { NextConfig } from "next";

// @ts-expect-error - next-pwa types are outdated for Next.js 16
import withPWA from "next-pwa";

// The packaged app (Capacitor, docs/LEXICA_NATIVE_APP_PLAN.md, way B) is a static export:
// `NATIVE_EXPORT=1 next build`. It has no server, so no redirects, headers or service worker.
const NATIVE = process.env.NATIVE_EXPORT === "1";

const nextConfig: NextConfig = {
  ...(NATIVE ? { output: "export" as const, trailingSlash: true, images: { unoptimized: true } } : {}),
  turbopack: {}, // Allow webpack config from next-pwa
  transpilePackages: ['@cortex/classroom', '@cortex/classroom-lexica', '@cortex/brand', "@cortex/events"],
  // The old link challenges (/challenge/<id>) are gone; their links land on the games
  // The speed lab needs cross-origin isolation (multi-threaded WASM); nothing else in the app does
  async headers() {
    if (NATIVE) return [];
    // Safe defaults for every page: no framing by other sites, no type sniffing, https only,
    // short referrers. (A full Content-Security-Policy comes later, report-only first.)
    const safe = [
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    ];
    return [{ source: '/:path*', headers: safe }, { source: '/tts-lab.html', headers: [{ key: 'Cross-Origin-Opener-Policy', value: 'same-origin' }, { key: 'Cross-Origin-Embedder-Policy', value: 'require-corp' }] }];
  },
  // The /dev tools answer 404 (the status, not only the words) on a production server unless NEXT_PUBLIC_DEV_PAGES=on.
  async rewrites() {
    if (NATIVE || process.env.NODE_ENV !== 'production' || process.env.NEXT_PUBLIC_DEV_PAGES === 'on') return [];
    return { beforeFiles: [{ source: '/dev/:path*', destination: '/not-a-page-404' }], afterFiles: [], fallback: [] };
  },
  async redirects() {
    if (NATIVE) return [];
    // Pages whose address held a code take it as a query now (the app is a static export); old links still work.
    return [
      { source: '/challenge/:id', destination: '/play', permanent: false },
      { source: '/story/:id', destination: '/read', permanent: false },
      { source: '/read/:id((?!view$)[^/]+)', destination: '/read/view?id=:id', permanent: false },
      { source: '/play/:game((?!game$)[^/]+)', destination: '/play/game?g=:game', permanent: false },
      { source: '/join/:code', destination: '/join?code=:code', permanent: false },
      { source: '/score/:code((?!view$)[^/]+)', destination: '/score/view?code=:code', permanent: false },
      { source: '/class/test/:id', destination: '/class/test?id=:id', permanent: false },
      { source: '/buddy/duel/:id', destination: '/buddy/duel?id=:id', permanent: false },
    ];
  },
};

/** Cached files change name (its revision) with their content. */
const revision = (file: string) => createHash("md5").update(readFileSync(join(process.cwd(), "public", file), "base64")).digest("hex");
/** All that is downloaded up front: the page shown when nothing else is there, and the icons of a notification. */
const PRECACHE = ["offline.html", "icon-192.png", "manifest.json"];

// Everything else is kept as it is used (app/lib/serviceWorker.ts keeps the first visit's files). The
// old way, all 183 files (7.6 MB) at the first visit, cost newcomers data and looked like a bot to the host.
const withPWAConfig = withPWA({
  dest: "public",
  register: false, // app/components/ServiceWorkerBoot.tsx does it
  skipWaiting: true,
  disable: process.env.NODE_ENV === "development" || NATIVE,
  cacheStartUrl: false,
  dynamicStartUrl: false,
  additionalManifestEntries: PRECACHE.map((f) => ({ url: `/${f}`, revision: revision(f) })),
  buildExcludes: [/./],
  runtimeCaching: [
    {
      // Named by their content, so never stale; kept across updates, so an open tab still finds its files.
      urlPattern: /^https?:\/\/[^/]+\/_next\/static\/.+/i,
      handler: "CacheFirst",
      options: { cacheName: "lexica-static", expiration: { maxEntries: 400, maxAgeSeconds: 30 * 86400 }, cacheableResponse: { statuses: [200] } },
    },
    {
      urlPattern: ({ url }: { url: URL }) => self.origin === url.origin && url.pathname.startsWith("/deck/"),
      handler: "NetworkFirst",
      options: { cacheName: "lexica-deck", networkTimeoutSeconds: 10, cacheableResponse: { statuses: [200] } },
    },
    {
      urlPattern: ({ url }: { url: URL }) => self.origin === url.origin && !url.pathname.startsWith("/_next/") && /\.(?:png|svg|ico|webp)$/.test(url.pathname),
      handler: "StaleWhileRevalidate",
      options: { cacheName: "lexica-images", expiration: { maxEntries: 60 }, cacheableResponse: { statuses: [200] } },
    },
    {
      // Pages: always the newest while there is a network. Kept without the query, which may hold a code.
      urlPattern: ({ request, url }: { request: Request; url: URL }) => request.mode === "navigate" && self.origin === url.origin && !url.pathname.startsWith("/api/"),
      handler: "NetworkFirst",
      options: {
        cacheName: "lexica-pages",
        expiration: { maxEntries: 60, maxAgeSeconds: 30 * 86400 },
        cacheableResponse: { statuses: [200] },
        plugins: [
          {
            cacheKeyWillBeUsed: async ({ request }: { request: Request }) => {
              const url = new URL(request.url);
              return url.origin + url.pathname;
            },
            handlerDidError: async () => caches.match("/offline.html", { ignoreSearch: true }),
          },
        ],
      },
    },
  ],
  // Push notifications: the handlers for "push" and "notificationclick" (docs/LEXICA_PUSH_SPEC.md)
  importScripts: ["/push-sw.js"],
});

export default withPWAConfig(nextConfig as Parameters<typeof withPWAConfig>[0]);
