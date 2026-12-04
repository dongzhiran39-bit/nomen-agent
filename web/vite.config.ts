import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

export default defineConfig({
  base: "./",
  build: { outDir: fileURLToPath(new URL("../dist-web", import.meta.url)), emptyOutDir: true },
  root: fileURLToPath(new URL("./", import.meta.url)),
  server: {
    host: "127.0.0.1",
    port: 5173,
  },
  resolve: {
    alias: {
      "@nomen": fileURLToPath(new URL("../src", import.meta.url)),
    },
  },
});
