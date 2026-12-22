// Provar att felet efter Starta ett nytt torn står kvar i salen när den
// ritas om, och att salen säger till när takten har stoppat frågan om
// tornen (429), mot ett låtsat DOM (web/salen.js):
//
//   node verktyg/salen.prov.mjs
//
// Körs också av go test (salen_fel_test.go) när node finns.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const els = new Map();
function mk(id) {
  return {
    id, hidden: false, disabled: false, textContent: "", dataset: {}, children: [], style: {},
    classList: { contains: (c) => id === "salen" && c === "active", toggle() {}, add() {}, remove() {} },
    focus() {}, append() {}, appendChild() {}, remove() {}, insertBefore() {}, setAttribute() {},
    querySelector: () => mk("x"),
  };
}
const document = {
  getElementById: (id) => {
    if (!els.has(id)) els.set(id, mk(id));
    return els.get(id);
  },
  createElement: () => mk("ny"),
};
const timers = [];
let nu = 1000000;
let svar = "for_manga";
// Det tornväktaren svarar på frågan om tornen: listan, for_manga när
// takten stoppade frågan (429, web/natet.js) eller null när den inte svarar.
let tornen = { torn: [], plats: 5 };
const ctx = {
  document, console, performance,
  Date: { now: () => nu },
  setInterval: (f, ms) => timers.push({ f, ms }),
  clearInterval() {},
  show() {}, t: (k) => k, UI: { sprak: "sv" }, state: null, joined: false, lobbyScene() {},
  PageLang: { onChange() {} }, MapView: { PLAYER_COLORS: [] },
};
ctx.window = { Natet: { kod: "", molnet: {
  salen: async () => tornen,
  senaste: () => "",
  nytt: async () => {
    if (svar) throw new Error(svar);
    return { kod: "abc", nyckel: "def" };
  },
  spela() {},
} } };
vm.createContext(ctx);
const fil = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "web", "salen.js");
vm.runInContext(fs.readFileSync(fil, "utf8") + "\nthis.Salen = Salen;", ctx);

let fel = 0;
const note = () => els.get("salenNote").textContent;
const tick = () => timers.findLast((x) => x.ms === 1000).f();
function ska(vad, fick, vill) {
  if (fick === vill) return;
  fel++;
  console.error(`FEL ${vad}: fick ${JSON.stringify(fick)}, väntade ${JSON.stringify(vill)}`);
}

ctx.Salen.open(true);
await new Promise((r) => setTimeout(r, 10));
for (const [kod, text] of [["for_manga", "intro_moln_for_manga"], ["start", "intro_moln_fel"], ["full", "salen_fullt"]]) {
  svar = kod;
  await els.get("salenNytt").onclick();
  ska(`${kod}, direkt`, note(), text);
  nu += 1000;
  tick();
  ska(`${kod}, efter en sekund`, note(), text);
  nu += 60000;
  tick();
  ska(`${kod}, efter en minut`, note(), "");
}
// Ett nytt försök tar bort det gamla felet.
svar = "for_manga";
await els.get("salenNytt").onclick();
svar = "";
await els.get("salenNytt").onclick();
tick();
ska("efter ett försök som gick", note(), "");

// Takten stoppar frågan om tornen (429): salen säger det, och inte att
// tornen inte svarar eller att det är fullt. Listan och platserna från
// förra svaret står kvar, och raden går bort när frågan går igen.
const fraga = async () => {
  timers.findLast((x) => x.ms === 5000).f();
  await new Promise((r) => setTimeout(r, 10));
};
nu += 60000;
tornen = { torn: [], plats: 0 };
await fraga();
ska("fullt", note(), "salen_fullt");
tornen = { torn: [], plats: 5 };
await fraga();
tornen = { for_manga: true };
await fraga();
ska("429 på frågan om tornen", note(), "natet_moln_for_manga");
tick();
ska("429, efter en omritning", note(), "natet_moln_for_manga");
// Felet efter Starta ett nytt torn går före, så länge det står.
svar = "start";
await els.get("salenNytt").onclick();
ska("429 och ett fel efter Starta", note(), "intro_moln_fel");
nu += 60000;
tick();
ska("429 när felet har gått ut", note(), "natet_moln_for_manga");
tornen = null;
await fraga();
ska("tornväktaren svarar inte", note(), "salen_svarar_inte");
tornen = { torn: [], plats: 5 };
await fraga();
ska("frågan går igen", note(), "");

if (fel) process.exit(1);
console.log("salen.prov: allt gick");
