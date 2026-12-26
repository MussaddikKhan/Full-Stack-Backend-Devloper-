import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import coreJava from "./build/coreJava.js";
import libraryLab from "./build/libraryLab.js";
export default defineConfig({
  plugins: [react(), libraryLab(), coreJava()],
  base: "./",
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "core-java",
              maxSize: 385000,
              test: /src[\\/]data[\\/]lessons[\\/]java[\\/]/,
              priority: 10,
            },
            { name: "curriculum", test: /src[\\/]data[\\/]lessons[\\/]/ },
            {
              name: "react",
              test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/,
            },
          ],
        },
      },
    },
  },
});
