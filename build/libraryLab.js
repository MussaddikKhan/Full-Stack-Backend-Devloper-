import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { zipSync } from "fflate";

// Package only teaching sources. Keep build output and developer settings private.
function archive() {
  const dir = fileURLToPath(new URL("../labs/library-api/", import.meta.url));
  const files = [
    "pom.xml",
    "README.md",
    ...readdirSync(join(dir, "src"), { recursive: true })
      .filter((f) => /\.(java|properties)$/.test(f))
      .map((f) => "src/" + f),
  ];
  const entries = files.map((file) => [
    "library-api/" + file.replaceAll("\\", "/"),
    readFileSync(join(dir, file)),
  ]);
  return zipSync(Object.fromEntries(entries), { mtime: new Date(2024, 0, 1) });
}
export default function libraryLab() {
  return {
    name: "library-lab",
    configureServer(server) {
      server.middlewares.use("/library-api.zip", (_, response) => {
        response.setHeader("Content-Type", "application/zip");
        response.end(archive());
      });
    },
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "library-api.zip",
        source: archive(),
      });
    },
  };
}
