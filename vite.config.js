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
