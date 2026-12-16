// Sidan docs/skisser/valt.html: det som är valt för vandrarnas grafik.
// Klasserna och varelserna byggs med spelets kod som den var innan klasserna
// kom ur Blender 2026-12-16 (modeller-tenn.ts).
import * as THREE from "three";
import * as G from "./modeller-tenn";
import { KARTA_PPU, vy, starta } from "./scen";
import { RORELSE_MS, rorelse, tillstandEffekter } from "../src/rorelser";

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

// Tillstånden på figuren: gift, ormens blick, det klingande guldet och
// alla tre.
const TILLSTAND = [["gift"], ["blick"], ["guld"], ["gift", "blick", "guld"]];
const trad = $("v-tillstand");
if (trad) {
  const v = vy(trad, 900, 260, KARTA_PPU * 1.9, new THREE.Vector3(0, 1.1, 0));
  const figs = TILLSTAND.map((vis, i) => {
    const k = KLASSER[i + 1];
    const f = G.miniatyr(G.vandrare(k, FARGER[i + 1]), FARGER[i + 1]);
    f.grupp.position.set((i - 1.5) * 2.0, 0, -(i - 1.5) * 2.0);
    f.grupp.rotation.y = 0.45;
    v.scen.add(f.grupp);
    return { f, vis, eff: undefined as THREE.Group | undefined };
  });
  v.rita = (t) =>
    figs.forEach((x) => {
      x.f.steg(t, false);
      x.eff = tillstandEffekter(x.f.grupp, x.eff, x.vis, t);
    });
}

// Varelserna i spelet nu. De står en stund, går en stund och dör, så att
// man ser deras egna dödsrörelser.
const VARELSER = ["krypare", "yngel", "fjallvakt", "gallgast", "benvaktare"];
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
  // Faserna: dyker upp, står, anfaller, blir träffad, är trött och dör.
  const FASER: [string, number][] = [["upp", 1300], ["står", 1200], ["anfall", 650], ["paus", 500], ["traffad", 520], ["trött", 1800], ["dör", 1700]];
  const VARV = FASER.reduce((n, [, ms]) => n + ms, 0);
  v.rita = (t) => {
    // Ett nytt varv bygger om dem, eftersom en död figur inte reser sig.
    const n = Math.floor(t / VARV);
    if (n !== varv) {
      varv = n;
      figs.forEach((f) => v.scen.remove(f.grupp));
      figs = VARELSER.map((typ, i) => bygg(typ, i));
    }
    let x = t % VARV;
    let fas = FASER[0][0], ms = FASER[0][1];
    for (const [namn, langd] of FASER) {
      if (x < langd) {
        fas = namn;
        ms = langd;
        break;
      }
      x -= langd;
    }
    const f = x / ms;
    const text = document.getElementById("v-varelser-fas");
    if (text && text.textContent !== fas) text.textContent = fas;
    figs.forEach((fig) => {
      const m = (fig.grupp.userData.modell as THREE.Object3D | undefined) || fig.grupp;
      m.position.set(0, G.SOCKEL, 0);
      m.rotation.set(0, 0, 0);
      if (fas === "dör") {
        fig.dor?.(Math.min(1, f / 0.8));
        return;
      }
      fig.steg(t, false);
      if (RORELSE_MS[fas]) {
        rorelse(m, fas, f, t);
        fig.gor?.(fas, f, t);
      }
      if (fas === "trött") {
        m.rotation.x += 0.16;
        m.position.y -= 0.03;
      }
    });
  };
}

starta();
