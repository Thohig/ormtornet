// Gör spelets karta (klient/src) till en modul som skissidan kan läsa:
//   node docs/skisser/grafik/bygg.mjs
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const har = path.dirname(fileURLToPath(import.meta.url));
const klient = path.resolve(har, "../../../klient");
const { build } = await import(pathToFileURL(createRequire(path.join(klient, "x.js")).resolve("vite")).href);
await build({
  configFile: false, publicDir: false, root: klient, logLevel: "warn",
  build: {
    outDir: path.join(har, "bygge"), emptyOutDir: true, minify: false, target: "es2022",
    lib: { entry: path.join(har, "ingang.ts"), formats: ["es"], fileName: () => "karta.js" },
    rollupOptions: { external: [/^three/] },
  },
});
