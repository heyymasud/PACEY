// Guardrail kode (arsitektur § 3.5, Pedoman FSD § 6–7). Perubahan hanya lewat task tersendiri yang disetujui pemilik.
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import checkFile from "eslint-plugin-check-file";

const HEX = "/#[0-9a-fA-F]{3,8}\\b/";
const SERVER_IMPORT = { group: ["@server/*", "**/server", "**/server/*"], message: "src/ tidak boleh mengimpor server/ (kecuali src/_app/api-routes/**)." };
const SRC_IMPORT = { group: ["@/*", "**/src", "**/src/*"], message: "server/ dan worker/ tidak boleh mengimpor src/." };

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", "node_modules/**", "next-env.d.ts", "server/db/types.ts"]),
  {
    plugins: { "check-file": checkFile },
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/ban-ts-comment": ["error", { "ts-expect-error": "allow-with-description", "ts-ignore": true, "ts-nocheck": true }],
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "no-console": "error",
      "react-hooks/exhaustive-deps": "error",
    },
  },
  {
    files: ["**/*.test.ts", "**/*.test.tsx"],
    rules: { "no-console": "off" },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/_app/api-routes/**"],
    rules: { "no-restricted-imports": ["error", { patterns: [SERVER_IMPORT] }] },
  },
  {
    files: ["server/**/*.ts", "worker/**/*.ts"],
    rules: { "no-restricted-imports": ["error", { patterns: [SRC_IMPORT] }] },
  },
  {
    files: ["src/**/*.tsx"],
    rules: {
      "no-restricted-syntax": [
        "error",
        { selector: `Literal[value=${HEX}]`, message: "Dilarang hex warna; pakai token dari src/_app/styles/tokens.css." },
        { selector: `TemplateElement[value.raw=${HEX}]`, message: "Dilarang hex warna; pakai token dari src/_app/styles/tokens.css." },
        { selector: "Literal[value=/-\\[#/]", message: "Dilarang kelas arbitrary warna (mis. bg-[#…]); pakai token." },
        { selector: "TemplateElement[value.raw=/-\\[#/]", message: "Dilarang kelas arbitrary warna (mis. bg-[#…]); pakai token." },
      ],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "check-file/folder-naming-convention": ["error", { "src/**/": "KEBAB_CASE" }, { ignoreWords: ["_app", "_pages", "@x"] }],
      "check-file/filename-naming-convention": [
        "error",
        { "src/**/ui/**/*.tsx": "PASCAL_CASE", "src/**/*.ts": "KEBAB_CASE" },
        { ignoreMiddleExtensions: true },
      ],
    },
  },
]);
