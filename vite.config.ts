import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        index: resolve(__dirname, "index.html"),
        poses: resolve(__dirname, "poses.html"),
        journey: resolve(__dirname, "journey.html"),
        breath: resolve(__dirname, "breath.html"),
        practice: resolve(__dirname, "practice.html"),
        find: resolve(__dirname, "find.html"),
        meditation: resolve(__dirname, "meditation.html"),
        channels: resolve(__dirname, "channels.html"),
        tantra: resolve(__dirname, "tantra.html"),
        quad: resolve(__dirname, "quad.html"),
      },
    },
  },
});
