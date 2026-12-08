import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  base: process.env.KOTONE_BASE ?? "/",
  resolve: {
    alias: {
      "@kotone/core": path.resolve(root, "../../packages/core/src/index.ts"),
    },
  },
  build: {
    outDir: "dist",
    sourcemap: true,
  },
});
