#!/usr/bin/env node
/**
 * Bundle web/entry.ts for the dashboard: apps/dashboard/public/lexvid-web/lexvid.js (+ .css with the fonts).
 * Run after changing the studio: npm run build:web
 */
import { build } from 'esbuild';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, '../../../../apps/dashboard/public/lexvid-web');

await build({
    entryPoints: { lexvid: resolve(here, 'entry.ts') },
    outdir: out,
    bundle: true,
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    minify: true,
    legalComments: 'linked',
    jsx: 'automatic',
    define: { 'process.env.NODE_ENV': '"production"' },
    loader: { '.wav': 'dataurl', '.woff2': 'file', '.woff': 'file' },
    assetNames: 'fonts/[name]-[hash]',
    external: ['https://*'],
    logLevel: 'warning',
});
console.log(`✓ ${out}`);
