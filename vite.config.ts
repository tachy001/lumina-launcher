import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 3000,
    strictPort: true,
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    target: "es2022",
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replace(/\\/g, "/");
          if (normalized.includes("/src/locales/") && normalized.endsWith(".json")) {
            const name = path.basename(normalized, ".json");
            return `locale-${name}`;
          }
          if (normalized.includes("node_modules/three") || normalized.includes("node_modules/skinview3d")) {
            return "vendor-3d";
          }
          if (normalized.includes("node_modules/framer-motion")) {
            return "vendor-motion";
          }
          if (normalized.includes("node_modules/react-icons")) {
            return "vendor-icons";
          }
          if (normalized.includes("node_modules/@tauri-apps")) {
            return "vendor-tauri";
          }
          if (normalized.includes("node_modules/")) {
            return "vendor-core";
          }
          return undefined;
        },
      },
    },
  },
});
