import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@mitradesa/shared-types": path.resolve(__dirname, "../../packages/shared-types/src"),
      "@mitradesa/zod-schemas": path.resolve(__dirname, "../../packages/zod-schemas/src"),
    },
  },
  server: {
    port: 5173,
    proxy: {
      "/mcp": "http://localhost:3001",
      // FIX: tambah proxy /api agar download endpoint bisa diakses di dev server
      // Tanpa ini, window.open('/api/documents/download/:id') akan 404 di Vite dev
      "/api": "http://localhost:3001",
    },
  },
});
