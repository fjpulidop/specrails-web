import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { SCENES_BEFORE } from "./scripts/demo-scenes.mjs";

export default defineConfig({
  cacheDir: ".cache/vitest",
  plugins: [react()],
  // Every scene there is, whatever demo is in public/. A test of a site without one of them says so itself.
  define: { __DESKTOP_SCENES__: JSON.stringify([...SCENES_BEFORE, "cloud"]) },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "src/components/ui/**",
        "src/main.tsx",
        "src/test/**",
        "**/*.d.ts",
        "**/*.config.*",
      ],
      thresholds: {
        statements: 80,
        branches: 80,
        functions: 80,
        lines: 80,
      },
    },
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
});
