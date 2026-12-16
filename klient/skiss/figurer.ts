// Sidan docs/skisser/figurer.html: figurerna ur Blender (docs/figurer-ur-blender.md)
// med spelets egen kod, så som kartan spelar dem. Den första gör dragen ett
// i taget, den i mitten faller och reser sig igen, och den till höger är
// klassens form i kod, som den var innan figurerna kom ur Blender.
import * as THREE from "three";
import * as G from "../src/modeller";
import * as T from "./modeller-tenn";
import type { Figur } from "../src/modeller";
import { KARTA_PPU, vy, starta } from "./scen";
import { RORELSE_MS, rorelse } from "../src/rorelser";

const FARG = "#ffcc66"; // den första färgen i PLAYER_COLORS (web/map.js)
const DOD_MS = 1300; // som i karta.ts
// Föremål på alla ställen fastPa sätter dem: huvudet, ryggen, bröstet, bältet
// fram och båda sidorna.
const FOREMAL = ["rostkrona", "skold", "amulett", "kompass", "vaska", "rep"];
const DRAG = ["anfall", "traffad", "garden", "ta", "sok", "drick", "fast"];
const VILA_MS = 900;
const RAD = 1.9; // avståndet längs bildens vågräta linje, (1, 0, -1) från kameran
const GA_MS = 1600;

const $ = (id: string) => document.getElementById(id);
const valj = $("f-klass") as HTMLSelectElement | null;
const klass = () => (valj ? valj.value : "legoknekt");

// Ett varv: vila, gång, sedan dragen med vila emellan.
const VARV: { slag: string; ms: number }[] = [{ slag: "vila", ms: VILA_MS }, { slag: "ga", ms: GA_MS }];
DRAG.forEach((d) => VARV.push({ slag: d, ms: RORELSE_MS[d] }, { slag: "vila", ms: VILA_MS }));
const VARV_MS = VARV.reduce((s, v) => s + v.ms, 0);

function iVarvet(t: number): { slag: string; f: number } {
  let r = t % VARV_MS;
  for (const v of VARV) {
    if (r < v.ms) return { slag: v.slag, f: r / v.ms };
    r -= v.ms;
  }
  return { slag: "vila", f: 0 };
}

// spela gör det kartan gör med en figur i en bildruta (rorFigurer och
// gorRorelse i karta.ts): steg, hela figurens rörelse om figuren inte har
// ett eget klipp, och gor.
function spela(f: Figur, t: number, slag: string, x: number): void {
  const m = f.grupp;
  m.position.set(x * RAD, 0, -x * RAD);
  m.rotation.set(0, Math.PI / 4, 0);
  f.steg(t, slag === "ga");
  if (slag === "vila" || slag === "ga") return;
  const fr = iVarvet(t).f;
  if (!f.klipp?.(slag)) rorelse(m, slag, fr, t);
  f.gor?.(slag, fr, t);
  if (fr > 0.97) f.gor?.(slag, 1, t);
}

const el = $("f-drag") as HTMLCanvasElement | null;
const etikett = $("f-slag");
if (el) {
  const v = vy(el, 960, 420, KARTA_PPU * 4, new THREE.Vector3(0, 0.8, 0));
  let figs: { glb: Figur; kod: Figur; dod: Figur } | null = null;
  let dodStart = 0;
  const bygg = () => {
    if (figs) [figs.glb, figs.kod, figs.dod].forEach((f) => v.scen.remove(f.grupp));
    const k = klass();
    const kod = T.miniatyr(T.vandrare(k, FARG, FOREMAL), FARG) as Figur;
    figs = { glb: G.vandrare(k, FARG, FOREMAL), dod: G.vandrare(k, FARG, FOREMAL), kod };
    [figs.glb, figs.kod, figs.dod].forEach((f) => v.scen.add(f.grupp));
    dodStart = -1;
  };
  G.laddaFigurer(bygg, "../../web/iso/modeller/");
  bygg();
  valj?.addEventListener("change", bygg);
  v.rita = (t) => {
    if (!figs) return;
    const { slag } = iVarvet(t);
    if (etikett) etikett.textContent = slag;
    spela(figs.glb, t, slag, -1);
    spela(figs.kod, t, slag, 1);
    // Den tredje faller (dor) och ligger kvar en stund innan den reser sig.
    const d = figs.dod;
    d.grupp.position.set(0, 0, 0);
    d.grupp.rotation.set(0, Math.PI / 4, 0);
    if (dodStart < 0) dodStart = t;
    const r = (t - dodStart) % (DOD_MS + 2600);
    if (r < 1300) {
      d.steg(t, false);
    } else {
      const f = Math.min(1, (r - 1300) / DOD_MS);
      d.steg(t, false);
      if (d.dor) d.dor(f);
      else {
        const e = 1 - Math.pow(1 - f, 3);
        d.grupp.rotation.x += e * Math.PI * 0.48;
      }
      if (r > DOD_MS + 2500) {
        // Börja om: en ny figur, som efter en ny runda i kartan.
        const ny = G.vandrare(klass(), FARG, FOREMAL);
        v.scen.remove(d.grupp);
        v.scen.add(ny.grupp);
        figs.dod = ny;
        dodStart = t;
      }
    }
  };
}
starta();
