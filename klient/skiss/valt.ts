// Sidan docs/skisser/valt.html: det som är valt för vandrarnas grafik.
// Klasserna och varelserna byggs med spelets egen kod (src/modeller.ts),
// som de ser ut i spelet nu.
import * as THREE from "three";
import * as G from "../src/modeller";
import { KARTA_PPU, vy, starta } from "./scen";
import { RORELSE_MS, rorelse } from "../src/rorelser";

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

// Rörelserna: varje klass gör dragen i tur och ordning, med hela figurens
// rörelse och armarnas, som på kartan.
const SLAG = ["anfall", "garden", "sok", "drick", "traffad", "fast"];
const rrad = $("v-rorelser");
if (rrad) {
  const v = vy(rrad, 900, 230, KARTA_PPU * 1.9, new THREE.Vector3(0, 0.8, 0));
  const figs = KLASSER.map((k, i) => {
    const f = G.miniatyr(G.vandrare(k, FARGER[i]), FARGER[i]);
    f.grupp.position.set((i - 2.5) * 1.5, 0, -(i - 2.5) * 1.5);
    f.grupp.rotation.y = 0.45;
    v.scen.add(f.grupp);
    return f;
  });
  const PAUS = 500;
  const varv = SLAG.reduce((n, s) => n + RORELSE_MS[s] + PAUS, 0);
  v.rita = (t) => {
    let x = t % varv;
    let slag = SLAG[0];
    for (const s of SLAG) {
      if (x < RORELSE_MS[s] + PAUS) {
        slag = s;
        break;
      }
      x -= RORELSE_MS[s] + PAUS;
    }
    const f = Math.min(1, x / RORELSE_MS[slag]);
    const text = document.getElementById("v-rorelser-fas");
    if (text && text.textContent !== slag) text.textContent = slag;
    figs.forEach((fig) => {
      const m = (fig.grupp.userData.modell as THREE.Object3D | undefined) || fig.grupp;
      m.position.set(0, fig.grupp.userData.modell ? G.SOCKEL : 0, 0);
      m.rotation.set(0, 0, 0);
      fig.steg(t, false);
      if (f < 1) {
        rorelse(m, slag, f, t);
        fig.gor?.(slag, f, t);
      }
    });
  };
}

// Varelserna i spelet nu. De står en stund, går en stund och dör, så att
// man ser deras egna dödsrörelser.
const VARELSER = ["krypare", "yngel", "fjallvakt", "gallgast", "benvaktare"];
const SLINGA = 9000;
const vrad = $("v-varelser");
if (vrad) {
  const v = vy(vrad, 900, 230, KARTA_PPU * 1.4, new THREE.Vector3(0, 0.8, 0));
  let figs = VARELSER.map((typ, i) => bygg(typ, i));
  let varv = 0;
  function bygg(typ: string, i: number) {
    const f = G.miniatyr(G.varelse(typ)!, "#7a2418");
    f.grupp.position.set((i - 2) * 2.1, 0, -(i - 2) * 2.1);
    f.grupp.rotation.y = 0.45;
    v.scen.add(f.grupp);
    return f;
  }
  v.rita = (t) => {
    // Ett nytt varv bygger om dem, eftersom en död figur inte reser sig.
    const n = Math.floor(t / SLINGA);
    if (n !== varv) {
      varv = n;
      figs.forEach((f) => v.scen.remove(f.grupp));
      figs = VARELSER.map((typ, i) => bygg(typ, i));
    }
    const x = t % SLINGA;
    const text = document.getElementById("v-varelser-fas");
    const fas = x < 3500 ? "står" : x < 6000 ? "går" : "dör";
    if (text && text.textContent !== fas) text.textContent = fas;
    figs.forEach((f) => {
      if (fas === "dör") f.dor?.(Math.min(1, (x - 6000) / 1300));
      else f.steg(t, fas === "går");
    });
  };
}

starta();
