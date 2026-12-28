import { defineConfig } from "tsup"
import { copyFileSync, mkdirSync } from "node:fs"
import { dirname } from "node:path"

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  dts: { resolve: true },
  sourcemap: true,
  clean: true,
  external: ["react", "react-dom"],
  esbuildOptions(options) {
    options.banner = {
      js: '"use client";',
    }
  },
  async onSuccess() {
    mkdirSync("dist", { recursive: true })
    copyFileSync("src/styles/apna-select.css", "dist/styles.css")
  },
})
