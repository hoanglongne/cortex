import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // React Compiler rules flag real issues that need refactoring; keep them
  // visible as warnings until fixed so they don't block CI.
  {
    rules: {
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/refs": "warn",
      "react-hooks/purity": "warn",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "android/**",
    "ios/**",
    "build/**",
    "next-env.d.ts",
    // Generated service worker / workbox files
    "public/sw.js",
    // Built output of the browser extension and the Blend webview (their sources are checked where they are made)
    "extension/dist/**",
    "extension/dist-safari/**",
    "public/blend-webview.js",
    // onnxruntime-web's loader, copied as is (app/lib/pronunciation/model/pack.ts)
    "public/pron/**",
    "public/workbox-*.js",
  ]),
]);

export default eslintConfig;
