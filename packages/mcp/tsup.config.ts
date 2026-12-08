import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/bin.ts", "src/server.ts"],
  format: ["esm"],
  dts: true,
  sourcemap: true,
  clean: true,
  banner: { js: "#!/usr/bin/env node" },
  external: ["@kotone/core", "@modelcontextprotocol/sdk"],
});
