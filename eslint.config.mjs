import { defineConfig, globalIgnores } from "eslint/config"
import next from "eslint-config-next/core-web-vitals"
import globals from "globals"

export default defineConfig([
  globalIgnores([".next/**", ".next-dev/**", "out/**", "next-build/**", "ui/declarations/**", "src/declarations/**"]),
  ...next,
  {
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
    rules: {
      eqeqeq: "off",
      "no-await-in-loop": "error",
      "no-unused-vars": "error",
      "no-undef": "error",
      "no-throw-literal": "error",
      "prefer-const": "warn",
      // New React Compiler rules in eslint-plugin-react-hooks 7. The existing
      // code predates them; re-enable as the hooks are refactored.
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/refs": "off",
      "react-hooks/immutability": "off",
    },
  },
  {
    files: ["__tests__/**", "jest.setup.js"],
    languageOptions: { globals: globals.jest },
  },
])
