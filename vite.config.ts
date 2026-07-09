import { defineConfig } from "vite";

export default defineConfig({
  server: {
    host: "127.0.0.1",
    port: 3000,
    preTransformRequests: false
  },
  optimizeDeps: {
    noDiscovery: true
  },
  preview: {
    host: "127.0.0.1",
    port: 4173
  },
  resolve: {
    alias: {
      "@": new URL(".", import.meta.url).pathname
    }
  }
});
