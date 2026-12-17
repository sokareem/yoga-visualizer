import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        index: resolve(__dirname, "index.html"),
        poses: resolve(__dirname, "poses.html"),
        journey: resolve(__dirname, "journey.html"),
        channels: resolve(__dirname, "channels.html"),
        quad: resolve(__dirname, "quad.html"),
      },
    },
  },
});
