// Bygger skisserna till docs/vandrarnas-grafik.md: klient/skiss/ till
// docs/skisser/vandrarnas-grafik/ (skiss.js för vandrarnas-grafik.html och
// valt.js för valt.html, figurer.js för figurer.html, med de delade delarna i egna filer). Skisserna bygger vandrarna med
// spelets egen kod (src/modeller.ts) och ändrar dem efteråt, så att
// spelet inte ändras. För att hitta delarna får varje geometri sitt namn
// (geo i modeller.ts) i skissens bygge, inte i spelets.
//
//   cd klient && npx vite build -c vite.skiss.config.ts
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    {
      name: "namngivna-delar",
      transform(code, id) {
        if (!/(src\/modeller|skiss\/modeller-forr|skiss\/modeller-tenn)\.ts$/.test(id)) return null;
        return code.replace("g = gor();", "g = gor();\n    g.name = k;");
      },
    },
  ],
  publicDir: false, // figurerna ur Blender läses ur web/iso/modeller/
  build: {
    outDir: "../docs/skisser/vandrarnas-grafik",
    emptyOutDir: true,
    target: "es2020",
    lib: {
      entry: { skiss: "skiss/vandrarnas-grafik.ts", valt: "skiss/valt.ts", figurer: "skiss/figurer.ts" },
      formats: ["es"],
      fileName: (_format, namn) => namn + ".js",
    },
    rollupOptions: { output: { chunkFileNames: "[name].js" } },
  },
});
