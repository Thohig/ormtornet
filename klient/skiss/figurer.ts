// Sidan docs/skisser/figurer.html: figurerna ur Blender (docs/figurer-ur-blender.md)
// med spelets egen kod, så som kartan spelar dem. Den första gör dragen ett
// i taget, den i mitten faller och reser sig igen, och den till höger är
// formen i kod, som den var innan figurerna kom ur Blender. Väljaren tar
// både klasserna och varelserna (värden som börjar med v:).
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
// Varelserna har bara stridens drag, och upp när de dyker upp.
const VARELSEDRAG = ["upp", "anfall", "traffad", "garden"];
// Formen i kod (färgen och den lånade formen, som modell i data/monster.json
// var innan figurerna kom ur Blender) och storleken.
const VARELSER: Record<string, { farg: string; form?: string; storlek: number }> = {
  krypare: { farg: "#d8d0bf", storlek: 1 },
  yngel: { farg: "#6d8040", storlek: 1 },
  fjallvakt: { farg: "#62897f", storlek: 1 },
  gallgast: { farg: "#8ac77f", storlek: 1 },
  benvaktare: { farg: "#e8e0cc", storlek: 1 },
  fladdrare: { form: "gallgast", farg: "#5a5040", storlek: 1 },
  fjallhund: { form: "krypare", farg: "#6a7a58", storlek: 1 },
  ruvare: { form: "yngel", farg: "#7a6040", storlek: 1.4 },
};
const KANT_VARELSE = "#7a2418"; // som i karta.ts
const VILA_MS = 900;
const RAD = 1.9; // avståndet längs bildens vågräta linje, (1, 0, -1) från kameran
const GA_MS = 1600;

const $ = (id: string) => document.getElementById(id);
const valj = $("f-klass") as HTMLSelectElement | null;
const klass = () => (valj ? valj.value : "legoknekt");
const arVarelse = () => klass().startsWith("v:");

// Ett varv: vila, gång, sedan dragen med vila emellan.
function varv(drag: string[]): { slag: string; ms: number }[] {
  const v: { slag: string; ms: number }[] = [{ slag: "vila", ms: VILA_MS }, { slag: "ga", ms: GA_MS }];
  drag.forEach((d) => v.push({ slag: d, ms: RORELSE_MS[d] || 900 }, { slag: "vila", ms: VILA_MS }));
  return v;
}
const VARV = varv(DRAG), VARV_V = varv(VARELSEDRAG);
const langd = (v: { ms: number }[]) => v.reduce((s, x) => s + x.ms, 0);

function iVarvet(t: number): { slag: string; f: number } {
  const vv = arVarelse() ? VARV_V : VARV;
  let r = t % langd(vv);
  for (const v of vv) {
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
  // ny bygger figuren ur Blender: en vandrare, eller en varelse i sin
  // storlek på sockeln, som på kartan.
  const ny = (): Figur => {
    const k = klass();
    if (!k.startsWith("v:")) return G.vandrare(k, FARG, FOREMAL);
    const typ = k.slice(2), m = VARELSER[typ];
    // Tills filen har laddats står en tom figur på sockeln.
    const f = G.varelse(typ) || { grupp: new THREE.Group(), steg: () => {} };
    f.grupp.scale.setScalar(m.storlek);
    return G.miniatyr(f, KANT_VARELSE, m.storlek);
  };
  const bygg = () => {
    if (figs) [figs.glb, figs.kod, figs.dod].forEach((f) => v.scen.remove(f.grupp));
    const k = klass();
    let kod: Figur;
    if (k.startsWith("v:")) {
      const m = VARELSER[k.slice(2)];
      const f = T.varelse(m.form || k.slice(2), m.farg)!;
      f.grupp.scale.setScalar(m.storlek);
      kod = T.miniatyr(f, KANT_VARELSE, m.storlek);
    } else kod = T.miniatyr(T.vandrare(k, FARG, FOREMAL), FARG) as Figur;
    figs = { glb: ny(), dod: ny(), kod };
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
        const n = ny();
        v.scen.remove(d.grupp);
        v.scen.add(n.grupp);
        figs.dod = n;
        dodStart = t;
      }
    }
  };
}
starta();
