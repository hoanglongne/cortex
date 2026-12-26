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

const withPWAConfig = withPWA({
  dest: "public",
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === "development" || NATIVE,
  // The pronouncing dictionary loads when the speaking drill opens, and the
  // on-device scorer (onnxruntime) only when a tester downloads its pack:
  // neither belongs in the install-time precache. Listening clips load when a scene plays them.
  publicExcludes: ["!noprecache/**/*", "!pron/**/*", "!listen/**/*", "!tts-lab.html", "!device-voice-worker.js"],
  buildExcludes: [/middleware-manifest\.json$/, /\.wasm$/, /ort\.wasm/],
  // Push notifications: the handlers for "push" and "notificationclick" (docs/LEXICA_PUSH_SPEC.md)
  importScripts: ["/push-sw.js"],
});

export default withPWAConfig(nextConfig as Parameters<typeof withPWAConfig>[0]);
