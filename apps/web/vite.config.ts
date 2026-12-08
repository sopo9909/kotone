import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  base: process.env.KOTONE_BASE ?? "/",
  resolve: {
    alias: [
      { find: "@kotone/core", replacement: path.resolve(root, "../../packages/core/src/index.ts") },
      { find: /^node:fs$/, replacement: path.resolve(root, "src/shims/node-fs.ts") },
      { find: /^node:path$/, replacement: path.resolve(root, "src/shims/node-path.ts") },
      { find: /^node:url$/, replacement: path.resolve(root, "src/shims/node-url.ts") },
    ],
  },
  build: {
    outDir: "dist",
    sourcemap: true,
  },
});
