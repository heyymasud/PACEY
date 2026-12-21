// Linter resmi FSD (arsitektur § 3.5). Versi steiger & plugin di-pin di package.json.
import { defineConfig } from "steiger";
import fsd from "@feature-sliced/steiger-plugin";

export default defineConfig([
  ...fsd.configs.recommended,
  { rules: { "fsd/no-wildcard-exports": "error" } },
]);
