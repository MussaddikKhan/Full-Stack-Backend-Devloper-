// Produce a standalone reader for students without a web server or Node.js.
import { build } from "vite";
import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import react from "@vitejs/plugin-react";
import coreJava from "./coreJava.js";
import libraryLab from "./libraryLab.js";

const result = await build({
  configFile: false,
  plugins: [react(), libraryLab(), coreJava()],
  base: "./",
  build: {
    write: false,
    cssCodeSplit: false,
    modulePreload: false,
    rolldownOptions: { output: { codeSplitting: false } },
  },
});
const files = result.output;
const asset = (name) => files.find((file) => file.fileName === name)?.source;
const encoded = (mime, data) =>
  "data:" + mime + ";base64," + Buffer.from(data).toString("base64");
const local = (mime, name) => encoded(mime, readFileSync("public/" + name));
const icon = local("image/svg+xml", "mark.svg");
const template = files.find((f) => f.fileName.endsWith(".java"));
let js = files.find((f) => f.type === "chunk" && f.isEntry).code;
const css = files
  .find((f) => f.fileName.endsWith(".css"))
  .source.replace(/\.{1,2}\/(assets\/[\w-]+\.woff2)/g, (_, name) =>
    local("font/woff2", name),
  );
const licenses = ["icons", "dm-sans", "source-serif-4"]
  .map((n) => readFileSync("public/assets/" + n + ".txt", "utf8"))
  .join("\n");
js = js
  .replaceAll(
    "./core-java.zip",
    encoded("application/zip", asset("core-java.zip")),
  )
  .replaceAll("./mark.svg", icon)
  .replaceAll("./assets/desk.svg", local("image/svg+xml", "assets/desk.svg"))
  .replaceAll(
    "./practice.sql",
    local("application/octet-stream", "practice.sql"),
  )
  .replaceAll(
    "./LibraryLab.java",
    local("application/octet-stream", "LibraryLab.java"),
  )
  .replaceAll(
    "./library-api.zip",
    encoded("application/zip", asset("library-api.zip")),
  )
  .replace(
    /new URL\(.(?:assets\/)?Templates-[\w-]+\.java.,import.meta.url\)\.href/g,
    JSON.stringify(encoded("application/octet-stream", template.source)),
  )
  .replace(/<\/script/gi, "<\\/script");
if (js.includes(template.fileName.split("/").at(-1)) || css.includes(".woff2"))
  throw new Error("Unresolved offline resources");
const html = asset("index.html")
  .replace("./mark.svg", icon)
  .replace(/<script[^>]*src=[^>]*><\/script>/, "")
  .replace(/<link rel="stylesheet"[^>]+>/, () => "<style>" + css + "</style>")
  .replace(
    "</body>",
    () =>
      '<script type="module">' +
      js +
      "</script>\n<!-- " +
      licenses +
      " -->\n</body>",
  );
mkdirSync("offline", { recursive: true });
writeFileSync("offline/Prepare.html", html);
