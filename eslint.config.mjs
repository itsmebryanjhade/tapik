import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Legacy fingerprint-auth code, replaced by build plan Tasks 7-9; lint it again once rewritten.
    "app/[[]locale]/settings/**",
    "app/[[]locale]/setup/**",
    "app/api/**",
    "lib/utils.ts",
  ]),
]);

export default eslintConfig;
