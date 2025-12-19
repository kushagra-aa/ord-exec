import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import prettier from "eslint-config-prettier";
import importPlugin from "eslint-plugin-import";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import tseslint from "typescript-eslint";

export default defineConfig(
  {
    ignores: ["dist/**", "node_modules/**", "coverage/**"],
  },

  js.configs.recommended,

  ...tseslint.configs.recommendedTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,

  {
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.json"],
      },
    },

    plugins: {
      import: importPlugin,
      "simple-import-sort": simpleImportSort,
    },

    rules: {
      /* =====================
         Type Safety (Critical)
         ===================== */
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-misused-promises": "error",
      "@typescript-eslint/await-thenable": "error",

      /* =====================
         Code Quality
         ===================== */
      "no-console": "warn",

      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
        },
      ],

      /* =====================
         Imports
         ===================== */
      "import/no-unresolved": "off", // TS handles this better
      "import/order": "off",

      "simple-import-sort/imports": "error",
      "simple-import-sort/exports": "error",

      /* =====================
         Style (Prettier owns formatting)
         ===================== */
      "@typescript-eslint/explicit-function-return-type": "off",
      "@typescript-eslint/explicit-module-boundary-types": "off",
    },
  },

  // Disable ESLint formatting rules that conflict with Prettier
  prettier,
);
