import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Tauri sets TAURI_DEV_HOST when running on a phone over Wi-Fi.
const host = process.env.TAURI_DEV_HOST;

export default defineConfig({
  plugins: [react()],
  // Only these .env variables reach the app. APIKEY is deliberately left out:
  // uploads use an unsigned preset, so no Cloudinary key ships inside the app.
  envPrefix: ["VITE_", "CLOUDNAME", "CLOUDINARY_"],
  clearScreen: false,
  build: { chunkSizeWarningLimit: 1200 }, // Firebase alone is ~700 kB; fine for a local app

  server: {
    port: 5173,
    strictPort: true,
    host: host || false,
    hmr: host ? { protocol: "ws", host, port: 5174 } : undefined,
    watch: { ignored: ["**/src-tauri/**", "**/moodboard/**"] },
  },
});
