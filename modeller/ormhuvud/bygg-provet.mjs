// Gör spelets orm (klient/src/modeller.ts) till en modul som provsidan kan
// läsa:  node modeller/ormhuvud/bygg-provet.mjs
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const har = path.dirname(fileURLToPath(import.meta.url));
const klient = path.resolve(har, "../../klient");
const { build } = await import(pathToFileURL(createRequire(path.join(klient, "x.js")).resolve("vite")).href);
await build({
  configFile: false, publicDir: false, root: klient, logLevel: "warn",
  build: {
    outDir: path.join(har, "bygge"), emptyOutDir: true, minify: false, target: "es2022",
    lib: { entry: "src/modeller.ts", formats: ["es"], fileName: () => "modeller.js" },
    rollupOptions: { external: [/^three/] },
  },
});
