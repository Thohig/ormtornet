// Provar att felet efter Starta ett nytt torn står kvar i salen när den
// ritas om (web/salen.js), mot ett låtsat DOM:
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
const ctx = {
  document, console, performance,
  Date: { now: () => nu },
  setInterval: (f, ms) => timers.push({ f, ms }),
  clearInterval() {},
  show() {}, t: (k) => k, UI: { sprak: "sv" }, state: null, joined: false, lobbyScene() {},
  PageLang: { onChange() {} }, MapView: { PLAYER_COLORS: [] },
};
ctx.window = { Natet: { kod: "", molnet: {
  salen: async () => ({ torn: [], plats: 5 }),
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

if (fel) process.exit(1);
console.log("salen.prov: allt gick");
