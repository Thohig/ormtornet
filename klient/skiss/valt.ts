// Sidan docs/skisser/valt.html: det som är valt för vandrarnas grafik.
// Klasserna byggs med spelets egen kod (src/modeller.ts), som de ser ut i
// spelet nu, och varelserna i väg C ur skisserna (egna.ts), som de ska
// bli.
import * as THREE from "three";
import * as G from "../src/modeller";
import { NYA_VARELSER, morkVarelse } from "./egna";
import { KARTA_PPU, vy, starta } from "./scen";

const KLASSER = ["legoknekt", "tjuv", "ortkvinna", "kartritare", "ormtjusare", "pilgrim"];
const FARGER = ["#ffcc66", "#66e0ff", "#ff7a9a", "#9dff7a", "#c9a0ff", "#ff9a3c", "#3fd0b0", "#f2f2f2"]; // PLAYER_COLORS i web/map.js

// gar växlar mellan att stå och att gå, så att man ser båda.
const gar = (t: number) => Math.floor(t / 2600) % 2 === 1;

const $ = (id: string) => document.getElementById(id) as HTMLCanvasElement | null;

// Klasserna i spelet nu, i Mellan.
const rad = $("v-klasser");
if (rad) {
  const v = vy(rad, 900, 200, KARTA_PPU * 1.4, new THREE.Vector3(0, 0.7, 0));
  const figs = KLASSER.map((k, i) => {
    const f = G.miniatyr(G.vandrare(k, FARGER[i]), FARGER[i]);
    f.grupp.position.set((i - 2.5) * 1.7, 0, -(i - 2.5) * 1.7);
    f.grupp.rotation.y = 0.45;
    v.scen.add(f.grupp);
    return f;
  });
  v.rita = (t) => figs.forEach((f, i) => f.steg(t + i * 180, gar(t)));
}

// Varje klass i Nära, i två färger.
KLASSER.forEach((k, i) => {
  const el = $(`v-${k}`);
  if (!el) return;
  const v = vy(el, 220, 230, KARTA_PPU * 2.6, new THREE.Vector3(0, 0.8, 0));
  const figs = [FARGER[i], FARGER[(i + 3) % 8]].map((farg, j) => {
    const f = G.miniatyr(G.vandrare(k, farg), farg);
    f.grupp.position.set((j - 0.5) * 1.0, 0, -(j - 0.5) * 1.0);
    f.grupp.rotation.y = 0.45 + j * 0.9;
    v.scen.add(f.grupp);
    return f;
  });
  v.rita = (t) => figs.forEach((f, j) => f.steg(t + j * 400, gar(t)));
});

// Varelserna i väg C, som de ska bli.
const vrad = $("v-varelser");
if (vrad) {
  const v = vy(vrad, 900, 220, KARTA_PPU * 1.4, new THREE.Vector3(0, 0.8, 0));
  const figs = NYA_VARELSER.map(([typ, , gor], i) => {
    const f = morkVarelse(typ, gor);
    f.grupp.position.set((i - 2) * 2.1, 0, -(i - 2) * 2.1);
    f.grupp.rotation.y = 0.45;
    v.scen.add(f.grupp);
    return f;
  });
  v.rita = (t) => figs.forEach((f) => f.steg(t, false));
}

starta();
