// Provsammanfattning: räknar ihop det provspelarna såg (raderna SÅG i
// loggen från verktyg/provspelare.mjs) och det de gjorde som människor
// (FELSTEG, STILLA, BORTA, SPRÅK, TILL SALEN, SEN, HANN INTE, HÖR), och
// säger vilka händelser, föremål och spelkort som aldrig syntes, alltså
// vad provet inte har provat. Se README, "Play-testing with robots", och
// docs/manskliga-provspelare.md.
//
//   node verktyg/provsammanfattning.mjs provlogg.txt [fler loggar]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rot = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const filer = process.argv.slice(2);
if (!filer.length) {
  console.error("Ge loggfilerna från provspelarna.");
  process.exit(1);
}

const lasJson = (f) => JSON.parse(fs.readFileSync(path.join(rot, f), "utf8"));
const handelser = lasJson("data/handelser.json").handelser.lista;
const foremal = lasJson("data/foremal.json").foremal.lista;
// Spelkortens motiv står i cardImages i spelkort.go.
const go = fs.readFileSync(path.join(rot, "spelkort.go"), "utf8");
const motivDel = go.slice(go.indexOf("var cardImages"), go.indexOf("}", go.indexOf("var cardImages")));
// Klasskorten visas i lobbyn och bland tecknen, inte som spelkort.
const klassbilder = new Set(lasJson("data/klasser.json").klasser.map((k) => k.bild));
// Några motiv är aldrig rundans kort: uppvaknandet visas som det stora
// kortet mitt på kartan, och fackla och andas står bara i berättelsen.
const andraKort = new Set(["vaknar", "fackla", "andas"]);
const motiv = [...motivDel.matchAll(/"([a-z_0-9]+)"/g)].map((m) => m[1]).filter((k) => !klassbilder.has(k) && !andraKort.has(k));

const raknare = () => new Map();
const oka = (m, k, n = 1) => m.set(k, (m.get(k) || 0) + n);
const kort = raknare(), tillstand = raknare(), sedda = raknare(), utfall = raknare(), lynnen = raknare();
const gjorde = raknare();
let vandringar = 0, kammaren = 0, vaknade = 0, misstankta = 0, avbrutna = 0;
const RADER = ["FELSTEG", "STILLA", "BORTA", "TILLBAKA", "SPRÅK", "TILL SALEN", "SEN", "HANN INTE", "HÖR", "KLASSVAL"];

for (const f of filer) {
  for (const rad of fs.readFileSync(f, "utf8").split("\n")) {
    const m = rad.match(/^\[[^\]]*\] (.*)$/);
    if (!m) continue;
    const text = m[1];
    if (text.includes("MISSTÄNKT")) misstankta++;
    // En robot som tappade tornet innan den var klar (provspelare.mjs).
    if (text.startsWith("AVBRUTEN ")) avbrutna++;
    if (text.startsWith("SÅG ")) {
      let s;
      try { s = JSON.parse(text.slice(4)); } catch { continue; }
      vandringar++;
      if (s.kammaren) kammaren++;
      if (s.vaknade) vaknade++;
      oka(utfall, s.utfall);
      oka(lynnen, s.lynne);
      for (const k of s.kort) oka(kort, k);
      for (const t of s.tillstand) oka(tillstand, t);
      for (const id of s.foremal) oka(sedda, id);
      continue;
    }
    for (const r of RADER) {
      if (text.startsWith(r + " ")) {
        const slag = r === "FELSTEG" ? `FELSTEG ${(text.match(/^FELSTEG r\d+ ([^:]+):/) || [])[1] || ""}` : r;
        oka(gjorde, slag.trim());
        break;
      }
    }
  }
}

const lista = (m) => [...m].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(", ") || "inget";
const procent = (n) => (vandringar ? Math.round((100 * n) / vandringar) : 0);

console.log(`Vandringar: ${vandringar} (${lista(lynnen)})`);
console.log(`Nådde kammaren: ${kammaren} (${procent(kammaren)} %), ormen vaknade: ${vaknade}`);
console.log(`Utfall: ${lista(utfall)}`);
console.log(`Misstänkta rader: ${misstankta}`);
if (avbrutna) console.log(`AVBRUTNA robotar: ${avbrutna} (tornet stängde eller dog innan de var klara)`);
console.log(`Som människor: ${lista(gjorde)}`);
console.log(`Tillstånd: ${lista(tillstand)}`);
console.log(`Spelkort: ${lista(kort)}`);
console.log("");
const aldrigH = handelser.filter((h) => !kort.has(h.bild)).map((h) => h.id);
const aldrigF = foremal.filter((f) => !sedda.has(f.id)).map((f) => f.id);
const aldrigK = motiv.filter((k) => !kort.has(k));
console.log(`Händelser som aldrig syntes (${aldrigH.length} av ${handelser.length}): ${aldrigH.join(", ") || "inga"}`);
console.log(`Föremål som ingen bar (${aldrigF.length} av ${foremal.length}): ${aldrigF.join(", ") || "inga"}`);
console.log(`Spelkort som aldrig visades (${aldrigK.length} av ${motiv.length}): ${aldrigK.join(", ") || "inga"}`);
