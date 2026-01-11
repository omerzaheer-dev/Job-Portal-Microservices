// // import js from "@eslint/js";
// // import globals from "globals";
// // import tseslint from "typescript-eslint";
// // import { defineConfig } from "eslint/config";

// // export default defineConfig([
// //   {
// //     ignores: ["dist", "node_modules", "coverage"],
// //     files: ["**/*.{js,mjs,cjs,ts,mts,cts}"],
// //     plugins: { js, "@typescript-eslint": tseslint },
// //     extends: ["js/recommended"],
// //     languageOptions: { globals: globals.browser },
// //   },
// //   tseslint.configs.recommended,
// //   rules: {
// //       semi: "error",
// //       "no-unused-vars": "off",
// //       "@typescript-eslint/no-unused-vars": [
// //         "warn",
// //         {
// //           vars: "all",
// //           args: "after-used",
// //           ignoreRestSiblings: true,
// //           argsIgnorePattern: "^_",
// //         },
// //       ],
// //     }
// // ]);

// import js from "@eslint/js";
// import globals from "globals";
// import tseslint from "typescript-eslint";
// import { defineConfig } from "eslint/config";

// export default defineConfig([
//   {
//     ignores: ["dist", "node_modules", "coverage"],
//     files: ["**/*.{js,mjs,cjs,ts,mts,cts}"],
//     plugins: {
//       js,
//       "@typescript-eslint": tseslint.plugin,
//     },
//     extends: [js.configs.recommended],
//     languageOptions: {
//       globals: globals.browser,
//       parser: tseslint.parser,
//       parserOptions: {
//         projectService: true,
//       },
//     },
//     rules: {
//       // "@typescript-eslint/no-explicit-any": "off",
//       semi: "error",
//       "no-unused-vars": "off",
//       "@typescript-eslint/no-unused-vars": [
//         "warn",
//         {
//           vars: "all",
//           args: "after-used",
//           ignoreRestSiblings: true,
//           argsIgnorePattern: "^_",
//         },
//       ],
//     },
//   },
//   tseslint.configs.recommended,
// ]);

import tseslint from "@typescript-eslint/eslint-plugin";
import tsParser from "@typescript-eslint/parser";

export default [
  {
    ignores: ["dist", "node_modules", "coverage"],
    files: ["**/*.ts", "**/*.js"],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
        project: "./tsconfig.json",
      },
    },
    plugins: {
      "@typescript-eslint": tseslint,
    },
    rules: {
      semi: "error",
      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          vars: "all",
          args: "after-used",
          ignoreRestSiblings: true,
          argsIgnorePattern: "^_",
        },
      ],
    },
  },
];
