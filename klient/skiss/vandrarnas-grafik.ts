// Skisserna till docs/vandrarnas-grafik.md. Vandrarna byggs med spelets
// egen kod (vandrare och miniatyr i src/modeller.ts) och golvet med
// stengolv i src/krita.ts, i kartans vinkel och fackelljus. "I dag" är
// figuren som den är; "förslaget" ändrar den efteråt, så att spelet inte
// ändras. Inget här är byggt i spelet.
//
// Alla vyer ritas av en enda WebGLRenderer och kopieras till var sin
// canvas, så att sidan inte behöver en WebGL-kontext per vy.
import * as THREE from "three";
import * as M from "../src/modeller";
import * as K from "../src/krita";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const FARGER = ["#ffcc66", "#66e0ff", "#ff7a9a", "#9dff7a", "#c9a0ff", "#ff9a3c", "#3fd0b0", "#f2f2f2"]; // PLAYER_COLORS i web/map.js
const KLASSER = ["legoknekt", "tjuv", "ortkvinna", "kartritare", "ormtjusare", "pilgrim"];
const FRAN = new THREE.Vector3(30, 26, 30).normalize(); // kartans vinkel (karta.ts)
const HUVUD = 1.29;
const KARTA_PPU = 26; // punkter per enhet på zoomen Mellan, ungefär

// Klassens kännetecken, efter geometriernas namn i modeller.ts.
const KANNETECKEN: Record<string, string[]> = {
  legoknekt: ["storHjälm", "hjälmkant", "näsa", "axelskydd", "sköld", "buckla", "svärd"],
  tjuv: ["storHuva", "säck", "dolk"],
  ortkvinna: ["storHuva", "blomma", "korg"],
  kartritare: ["storHuva", "koger", "ryggrulle", "rulle"],
  ormtjusare: ["turban", "turbantopp", "axelorm", "flöjt"],
  pilgrim: ["brätte0.4", "kulle", "kalebass"],
};

// Huvan och turbanen sitter på det större huvudet och växer mindre.
const MINDRE: Record<string, number> = { storHuva: 1.12, turban: 1.2, turbantopp: 1.2, "brätte0.4": 1.15, storHjälm: 1.15, hjälmkant: 1.15 };

// ---- Figurerna ----

interface Byggd {
  rot: THREE.Group; // sockeln och figuren
  figur: M.Figur;
  kropp: THREE.Group;
  bar: THREE.Group; // armen med klassens föremål
  annan: THREE.Group;
  ben: THREE.Mesh[];
  material: THREE.MeshLambertMaterial[]; // figurens egna, när den är ändrad
}

interface Val {
  efter?: boolean; // förslaget (steg 1 och 2)
  synas?: boolean; // bara steg 1
  silhuett?: boolean; // bara steg 2
  egen?: number; // den egna vandraren: ljuspölen, med nivån
  vinkel?: number;
}

const namn = (o: THREE.Object3D): string => (o instanceof THREE.Mesh ? (o.geometry as THREE.BufferGeometry).name : "");

// Kantljuset: ett svalt ljus snett bakifrån, bara på figuren, räknat i
// samma shader som den målade ytan (malad i modeller.ts).
function medKantljus(m: THREE.MeshLambertMaterial, kant: boolean): THREE.MeshLambertMaterial {
  const n = m.clone();
  const forra = m.onBeforeCompile;
  n.onBeforeCompile = (s, r) => {
    forra.call(m, s, r);
    if (!kant) return;
    s.fragmentShader = s.fragmentShader.replace(
      "#include <opaque_fragment>",
      `{
        vec3 kV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);
        vec3 kL = normalize((viewMatrix * vec4(-0.7, 0.45, -0.7, 0.0)).xyz);
        float kKant = pow(1.0 - clamp(dot(normal, kV), 0.0, 1.0), 2.0);
        outgoingLight += vec3(0.55, 0.68, 0.95) * 1.15 * kKant * clamp(dot(normal, kL) + 0.35, 0.0, 1.0);
      }
      #include <opaque_fragment>`,
    );
  };
  n.customProgramCacheKey = () => (kant ? "maladKant" : "malad");
  return n;
}

const tjockKontur = new THREE.MeshBasicMaterial({ color: 0x0c0906, side: THREE.BackSide });
tjockKontur.onBeforeCompile = (s) => {
  s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n\ttransformed += normalize(normal) * 0.026;");
};

// mattad ger vandrarens färg mörkare och mättare för manteln, så att den
// skiljer sig från fackelljuset.
function mattad(farg: string): THREE.Color {
  const c = new THREE.Color(farg);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  return new THREE.Color().setHSL(hsl.h, Math.min(1, hsl.s * 1.3 + 0.1), hsl.l * 0.86);
}

function sken(farg: string): THREE.Texture {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, farg);
  g.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const POLSKEN = sken("rgba(255,255,255,1)");

function bygg(klass: string, farg: string, val: Val = {}): Byggd {
  const synas = val.synas ?? !!val.efter;
  const silhuett = val.silhuett ?? !!val.efter;
  const figur = M.miniatyr(M.vandrare(klass, farg), farg);
  const rot = figur.grupp;
  rot.rotation.y = val.vinkel ?? 0.45;
  let kropp: THREE.Group | null = null;
  const armar: THREE.Group[] = [];
  const ben: THREE.Mesh[] = [];
  rot.traverse((o) => {
    if (namn(o) === "ben") ben.push(o as THREE.Mesh);
    if (o instanceof THREE.Group && o.children.some((c) => namn(c) === "stortHuvud")) kropp = o;
    if (o instanceof THREE.Group && o.children.some((c) => namn(c) === "arm")) armar.push(o);
  });
  const k = kropp as unknown as THREE.Group;
  const bar = armar.find((a) => a.position.x > 0)!;
  const annan = armar.find((a) => a !== bar)!;

  // Varje figur får egna material, så att den kan ändras för sig.
  const mats: THREE.MeshLambertMaterial[] = [];
  const egna = new Map<THREE.Material, THREE.MeshLambertMaterial>();
  const fargen = new THREE.Color(farg);
  rot.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    if (o.userData.kontur) {
      if (synas) o.material = tjockKontur;
      return;
    }
    if (!(o.material instanceof THREE.MeshLambertMaterial)) return;
    let n = egna.get(o.material);
    if (!n) {
      n = medKantljus(o.material, synas);
      if (synas && o.material.color.equals(fargen) && !/sockel/.test(namn(o))) n.color.copy(mattad(farg));
      egna.set(o.material, n);
      mats.push(n);
    }
    o.material = n;
  });

  if (silhuett) {
    const stora = new Set(KANNETECKEN[klass] || []);
    k.traverse((o) => {
      const nm = namn(o);
      if (!nm) return;
      if (nm === "stortHuvud") o.scale.setScalar(1.2);
      else if (nm === "vandraröga") o.position.set(o.position.x * 1.25, o.position.y, o.position.z * 1.22);
      if (o.parent === k && o.position.y > HUVUD - 0.06 && nm !== "stortHuvud") o.position.y = HUVUD + (o.position.y - HUVUD) * 1.2;
      if (stora.has(nm) || nm.startsWith("stav")) {
        if (nm.startsWith("stav")) o.scale.set(1.25, 1, 1.25);
        else o.scale.multiplyScalar(MINDRE[nm] || 1.4);
      }
    });
    // Föremålen i handen sitter på staven: de följer med när den blir tjockare.
  }

  if (val.egen !== undefined) {
    const pol = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 3.4),
      new THREE.MeshBasicMaterial({ map: POLSKEN, color: val.egen >= 4 ? 0xff4a2a : 0xffb060, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    pol.rotation.x = -Math.PI / 2;
    pol.position.y = 0.015;
    rot.add(pol);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.56, 0.66, 40),
      new THREE.MeshBasicMaterial({ color: farg, transparent: true, opacity: 0.85 }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02;
    rot.add(ring);
  }
  return { rot, figur, kropp: k, bar, annan, ben, material: mats };
}

// ---- Scenerna ----

interface Vy {
  scen: THREE.Scene;
  kam: THREE.OrthographicCamera;
  ut: HTMLCanvasElement;
  w: number;
  h: number;
  fackla: THREE.PointLight;
  golv: THREE.MeshLambertMaterial;
  rita: (t: number) => void;
}
const vyer: Vy[] = [];

function vy(el: HTMLCanvasElement, w: number, h: number, ppu: number, mitt: THREE.Vector3, rita: (t: number) => void = () => {}): Vy {
  const scen = new THREE.Scene();
  // Golvet upprepas så att en sten är lika stor som i ett rum (S = 6).
  const tex = K.stengolv().clone();
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(40 / 6, 40 / 6);
  tex.needsUpdate = true;
  const golv = new THREE.MeshLambertMaterial({ map: tex });
  const g = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), golv);
  g.rotation.x = -Math.PI / 2;
  g.receiveShadow = true;
  scen.add(g);
  scen.add(new THREE.HemisphereLight(0x9a9284, 0x0c0a08, 0.8));
  const sol = new THREE.DirectionalLight(0xc8d2ea, 1.25);
  sol.position.set(-10, 22, -4).add(mitt);
  sol.target.position.copy(mitt);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  const sk = sol.shadow.camera;
  sk.left = sk.bottom = -12;
  sk.right = sk.top = 12;
  scen.add(sol, sol.target);
  const fackla = new THREE.PointLight(0xffa64a, 34, 12, 1.5);
  fackla.position.set(mitt.x, 2.6, mitt.z);
  scen.add(fackla);
  const kam = new THREE.OrthographicCamera(-w / 2 / ppu, w / 2 / ppu, h / 2 / ppu, -h / 2 / ppu, 1, 400);
  kam.position.copy(mitt).addScaledVector(FRAN, 150);
  kam.lookAt(mitt);
  el.width = w * DPR;
  el.height = h * DPR;
  el.style.width = w + "px";
  el.style.height = h + "px";
  const v = { scen, kam, ut: el, w, h, fackla, golv, rita };
  vyer.push(v);
  return v;
}

// niva ger vyn avslöjandets ljus: rött på nivå 4.
function niva(v: Vy, n: number): void {
  v.fackla.color.set(n >= 4 ? 0xff5a3a : 0xffa64a);
  v.golv.color.set(n >= 4 ? 0xd08878 : 0xffffff);
}

const DPR = Math.min(window.devicePixelRatio || 1, 2);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(DPR);
renderer.setClearColor(0x0f0c09);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.setSize(1400, 700);

const $ = (id: string) => document.getElementById(id) as HTMLCanvasElement;

// ---- 1. Synas mot golvet ----

function rad8(v: Vy, efter: boolean, nivaN: number): void {
  FARGER.forEach((f, i) => {
    const b = bygg(KLASSER[i % 6], f, { efter, synas: efter, silhuett: false, egen: i === 0 && efter ? nivaN : undefined });
    // Längs skärmens vågräta: kartans x och z åt var sitt håll.
    b.rot.position.set((i - 3.5) * 1.2, 0, (i - 3.5) * -1.2);
    if (i === 0 && !efter) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.56, 0.66, 40), new THREE.MeshBasicMaterial({ color: f, transparent: true, opacity: 0.85 }));
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.02;
      b.rot.add(ring);
    }
    v.scen.add(b.rot);
    const forra = v.rita;
    v.rita = (t) => {
      forra(t);
      b.figur.steg(t + i * 300, false);
    };
  });
}

const synas: Vy[] = [];
for (const [id, efter] of [["s1fore", false], ["s1efter", true]] as const) {
  for (const n of [1, 4]) {
    const v = vy($(id + n), 640, 170, KARTA_PPU * 1.5, new THREE.Vector3(0, 0.7, 0));
    niva(v, n);
    rad8(v, efter, n);
    synas.push(v);
  }
}

// ---- 2. Klassen i siluetten ----

for (const [id, efter, ppu] of [["s2fore", false, KARTA_PPU], ["s2efter", true, KARTA_PPU], ["s2foreN", false, KARTA_PPU * 2.1], ["s2efterN", true, KARTA_PPU * 2.1]] as const) {
  const stor = ppu > KARTA_PPU;
  const v = vy($(id), stor ? 640 : 330, stor ? 240 : 110, ppu, new THREE.Vector3(0, 0.7, 0));
  KLASSER.forEach((k, i) => {
    const b = bygg(k, FARGER[i], { efter, synas: false, silhuett: efter, vinkel: 0.25 });
    // Längs skärmens vågräta: kartans x och z åt var sitt håll.
    b.rot.position.set((i - 2.5) * 1.24, 0, (i - 2.5) * -1.24);
    v.scen.add(b.rot);
    const forra = v.rita;
    v.rita = (t) => {
      forra(t);
      b.figur.steg(t + i * 250, false);
    };
  });
}

// ---- 3. Rörelserna ----

// rorelse är kartans rörelser av hela figuren (rorelse i karta.ts).
function rorelse(m: THREE.Object3D, slag: string, f: number, t: number): void {
  const s = Math.sin(Math.PI * f);
  switch (slag) {
    case "anfall":
      m.position.z += 0.42 * s;
      m.rotation.x += 0.35 * s;
      break;
    case "traffad":
      m.position.z -= 0.2 * s;
      m.position.x += Math.sin(t / 22) * 0.035 * s;
      m.rotation.x -= 0.32 * s;
      break;
    case "sok":
      m.position.y -= 0.2 * s;
      m.rotation.x += 0.5 * s;
      break;
    case "drick":
      m.rotation.x -= 0.28 * s;
      break;
  }
}

const ease = (x: number) => x * x * (3 - 2 * x);
const lerp = (a: number, b: number, f: number) => a + (b - a) * f;

// armar är förslagets rörelser för armarna och benen, ovanpå kroppens.
function armar(b: Byggd, slag: string, f: number, t: number, flaska: THREE.Object3D): void {
  const s = Math.sin(Math.PI * f);
  flaska.visible = slag === "drick";
  switch (slag) {
    case "anfall": {
      // Upp och bakåt, sedan ett hugg ner framför kroppen.
      const upp = f < 0.42 ? ease(f / 0.42) : 1 - ease((f - 0.42) / 0.58);
      const ned = f < 0.42 ? 0 : Math.sin(Math.PI * (f - 0.42) / 0.58);
      b.bar.rotation.x = lerp(0, -2.7, upp) - 0.6 * ned;
      b.bar.rotation.z = 0.22 + 0.35 * upp;
      b.annan.rotation.x = 0.4 * s;
      break;
    }
    case "garden":
      // Vapnet framför kroppen så länge rundan varar.
      b.bar.rotation.x = -1.25 + Math.sin(t / 400) * 0.05;
      b.bar.rotation.z = -0.25;
      b.annan.rotation.x = -0.9 + Math.sin(t / 400) * 0.05;
      b.kropp.rotation.x = 0.08;
      break;
    case "sok":
      b.bar.rotation.x = -0.9 * s;
      b.annan.rotation.x = -0.5 * s;
      break;
    case "drick":
      b.bar.rotation.x = -2.35 * s;
      b.bar.rotation.z = 0.22 - 0.75 * s;
      break;
    case "traffad":
      b.bar.rotation.x = 0.5 * s;
      b.annan.rotation.x = 0.6 * s;
      b.material.forEach((m) => m.emissive.setRGB(0.55 * s, 0.05 * s, 0.03 * s));
      break;
    case "fast": {
      // Benen sliter, och kroppen rycker.
      const r = Math.sin(t / 70);
      b.ben[0].rotation.x = 0.35 * r;
      b.ben[1].rotation.x = -0.35 * r;
      b.ben[0].rotation.z = 0.1 * Math.sin(t / 53);
      b.kropp.rotation.z = 0.06 * Math.sin(t / 61);
      b.bar.rotation.x = 0.3 + 0.25 * Math.sin(t / 90);
      b.annan.rotation.x = 0.3 - 0.25 * Math.sin(t / 90);
      break;
    }
  }
}

const DRAG: [string, string, string][] = [
  ["anfall", "legoknekt", "#ffcc66"],
  ["garden", "legoknekt", "#ffcc66"],
  ["sok", "tjuv", "#66e0ff"],
  ["drick", "ortkvinna", "#ff7a9a"],
  ["traffad", "pilgrim", "#9dff7a"],
  ["fast", "kartritare", "#c9a0ff"],
];
const LANGD: Record<string, number> = { anfall: 900, sok: 1100, drick: 1100, traffad: 700 };

for (const efter of [false, true]) {
  DRAG.forEach(([slag, klass, farg]) => {
    const v = vy($("s3" + (efter ? "efter" : "fore") + "-" + slag), 150, 150, KARTA_PPU * 1.95, new THREE.Vector3(0, 0.85, 0));
    const b = bygg(klass, farg, { efter });
    v.scen.add(b.rot);
    const modell = b.rot.userData.modell as THREE.Group;
    const flaska = new THREE.Mesh(new THREE.IcosahedronGeometry(0.1, 0), new THREE.MeshLambertMaterial({ color: 0xb8282a, flatShading: true }));
    flaska.position.set(0, -0.5, 0.06);
    flaska.visible = false;
    b.bar.add(flaska);
    v.rita = (t) => {
      const ms = LANGD[slag] || 0;
      const period = ms + 900;
      const f = ms ? Math.min(1, (t % period) / ms) : 0;
      b.figur.steg(t, false);
      modell.position.set(0, M.SOCKEL, 0);
      modell.rotation.set(0, 0, 0);
      b.kropp.rotation.z = 0;
      b.bar.rotation.z = 0.22;
      b.material.forEach((m) => m.emissive.setRGB(0, 0, 0));
      if (ms) rorelse(modell, slag, f, t);
      if (efter) armar(b, slag, f, t, flaska);
    };
  });
}

// ---- 4. Tillstånden ----

function partiklar(antal: number, farg: number, storlek: number): THREE.Points {
  const pos = new Float32Array(antal * 3);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ color: farg, size: storlek, map: POLSKEN, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
}

const TILLSTAND: [string, string, string][] = [
  ["gift", "tjuv", "#66e0ff"],
  ["morker", "legoknekt", "#ffcc66"],
  ["blick", "ortkvinna", "#ff7a9a"],
  ["guld", "pilgrim", "#9dff7a"],
  ["lagt", "kartritare", "#c9a0ff"],
];
TILLSTAND.forEach(([slag, klass, farg], i) => {
  const v = vy($("s4-" + slag), 150, 150, KARTA_PPU * 1.95, new THREE.Vector3(0, 0.85, 0));
  const b = bygg(klass, farg, { efter: true, egen: slag === "morker" ? undefined : 1 });
  v.scen.add(b.rot);
  const modell = b.rot.userData.modell as THREE.Group;
  let p: THREE.Points | null = null;
  if (slag === "gift") {
    p = partiklar(14, 0x8adf5a, 0.16);
    b.material.forEach((m) => {
      if (m.color.getHex() === 0xe4cfb2) m.color.set(0xa8c890); // huden blir grön
    });
  }
  if (slag === "guld") p = partiklar(12, 0xffd860, 0.13);
  if (p) modell.add(p);
  if (slag === "morker") {
    b.material.forEach((m) => m.color.multiplyScalar(0.55));
    v.fackla.intensity = 6;
  }
  if (slag === "blick") {
    const oga = new THREE.Sprite(new THREE.SpriteMaterial({ map: POLSKEN, color: 0xffd84a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    oga.scale.set(0.7, 0.4, 1);
    oga.position.y = HUVUD + 0.75;
    modell.add(oga);
    const pupill = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2, 0.02), new THREE.MeshBasicMaterial({ color: 0x1a0c04 }));
    pupill.position.y = HUVUD + 0.75;
    modell.add(pupill);
    v.rita = (t) => {
      b.figur.steg(t, false);
      oga.material.opacity = 0.7 + 0.3 * Math.sin(t / 300);
      pupill.lookAt(v.kam.position);
    };
    return;
  }
  v.rita = (t) => {
    b.figur.steg(slag === "lagt" ? t * 0.5 : t + i * 200, false);
    if (slag === "lagt") {
      b.kropp.rotation.x = 0.28;
      b.kropp.rotation.z = 0.12 + Math.sin(t / 800) * 0.03;
    }
    if (p) {
      const a = p.geometry.getAttribute("position") as THREE.BufferAttribute;
      for (let j = 0; j < a.count; j++) {
        const fas = (t / (slag === "gift" ? 1600 : 900) + j / a.count) % 1;
        const vinkel = j * 2.4;
        if (slag === "gift") a.setXYZ(j, Math.cos(vinkel) * 0.22, HUVUD - 0.1 + fas * 0.9, Math.sin(vinkel) * 0.22 + 0.1);
        else a.setXYZ(j, Math.cos(vinkel + t / 700) * 0.32, 0.6 + Math.sin(j * 7.1 + t / 200) * 0.12, Math.sin(vinkel + t / 700) * 0.32);
      }
      a.needsUpdate = true;
      (p.material as THREE.PointsMaterial).opacity = slag === "gift" ? 0.8 : 0.5 + 0.5 * Math.abs(Math.sin(t / 120));
    }
  };
});

// ---- 5. Säcken ----

[0, 1, 2].forEach((steg) => {
  const v = vy($("s5-" + steg), 170, 150, KARTA_PPU * 1.95, new THREE.Vector3(0, 0.85, 0));
  const b = bygg("pilgrim", "#66e0ff", { efter: true, vinkel: Math.PI * 1.25 - 0.35 }); // ryggen mot kameran, ingen kappa som skymmer
  v.scen.add(b.rot);
  if (steg > 0) {
    const r = steg === 1 ? 0.2 : 0.32;
    const sack = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), new THREE.MeshLambertMaterial({ color: 0x6a5434, flatShading: true }));
    sack.position.set(0.05, 0.82 - (steg === 2 ? 0.04 : 0), -0.3 - r * 0.6);
    sack.castShadow = true;
    b.kropp.add(sack);
    for (let j = 0; j < steg * 3; j++) {
      const mynt = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.015, 10), new THREE.MeshLambertMaterial({ color: 0xe8b830, emissive: 0x3a2800 }));
      mynt.position.set(0.05 + Math.cos(j * 2.1) * r * 0.45, 0.82 + r * 0.9, -0.3 - r * 0.6 + Math.sin(j * 2.1) * r * 0.45);
      mynt.rotation.set(Math.cos(j) * 0.6, 0, Math.sin(j) * 0.6);
      b.kropp.add(mynt);
    }
  }
  v.rita = (t) => b.figur.steg(t + steg * 300, false);
});

// ---- 7. Varelserna ----

// En varelse visas i en slinga: den dyker upp, vilar, anfaller, blir
// träffad och blir trött. "I dag" är kartans rörelser (rorelse ovan);
// förslaget har en egen rörelse för varje varelse.
const FASER: [string, number][] = [
  ["dyker upp", 1300],
  ["vilar", 1100],
  ["anfaller", 950],
  ["vilar", 600],
  ["träffad", 750],
  ["trött", 1700],
];
const SLINGA = FASER.reduce((a, [, ms]) => a + ms, 0);
function fas(t: number): { namn: string; f: number } {
  let x = t % SLINGA;
  for (const [namn, ms] of FASER) {
    if (x < ms) return { namn, f: x / ms };
    x -= ms;
  }
  return { namn: "vilar", f: 0 };
}

const del = (rot: THREE.Object3D, nm: string): THREE.Mesh[] => {
  const ut: THREE.Mesh[] = [];
  rot.traverse((o) => {
    if (namn(o) === nm) ut.push(o as THREE.Mesh);
  });
  return ut;
};
const forälder = (rot: THREE.Object3D, nm: string): THREE.Object3D => del(rot, nm)[0].parent!;

interface Varelse {
  rot: THREE.Group;
  modell: THREE.Group;
  figur: M.Figur;
  material: THREE.MeshLambertMaterial[];
}

function byggVarelse(typ: string): Varelse {
  const figur = M.miniatyr(M.varelse(typ)!, "#7a2418");
  const rot = figur.grupp;
  rot.rotation.y = 0.55;
  const mats: THREE.MeshLambertMaterial[] = [];
  const egna = new Map<THREE.Material, THREE.MeshLambertMaterial>();
  rot.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || o.userData.kontur || !(o.material instanceof THREE.MeshLambertMaterial)) return;
    let n = egna.get(o.material);
    if (!n) {
      n = medKantljus(o.material, false);
      egna.set(o.material, n);
      mats.push(n);
    }
    o.material = n;
  });
  return { rot, modell: rot.userData.modell as THREE.Group, figur, material: mats };
}

// forslag ger varje varelse sina rörelser: fram när den dyker upp, och
// annars en funktion som får fasen och tiden efter figurens egen steg.
type Rorelse = (namn: string, f: number, t: number) => void;
function forslag(typ: string, v: Varelse): Rorelse {
  const s = (f: number) => Math.sin(Math.PI * f);
  const e = (f: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, f)), 3);
  const trott = (on: boolean, kropp: THREE.Object3D) => {
    if (on) kropp.rotation.x += 0.18;
  };
  switch (typ) {
    case "krypare": {
      // Kryper fram ur golvet, lyssnar efter en med huvudet, reser sig och
      // hugger med frambenen, och drar ihop sig när den blir träffad.
      const kropp = del(v.rot, "kryparkropp")[0];
      const huvud = del(v.rot, "kryparhuvud")[0];
      const ben = del(v.rot, "kryparben");
      const fram = ben.filter((b) => b.position.z > 0.1);
      return (namn, f, t) => {
        if (namn === "dyker upp") {
          v.figur.dor!(1 - e(f));
          v.modell.position.y = M.SOCKEL - 0.25 * (1 - e(f));
          return;
        }
        huvud.rotation.y = Math.sin(t / 700) * 0.35; // lyssnar, utan ögon
        if (namn === "anfaller") {
          const upp = s(f);
          v.modell.rotation.x -= 0.55 * upp;
          v.modell.position.z += 0.25 * Math.max(0, Math.sin(Math.PI * (f - 0.3) / 0.7));
          fram.forEach((b) => (b.rotation.x = -1.6 * upp + (f > 0.55 ? 0.9 * s((f - 0.55) / 0.45) : 0)));
        }
        if (namn === "träffad") {
          kropp.scale.set(0.75, 0.38 * (1 - 0.35 * s(f)), 1);
          ben.forEach((b) => (b.rotation.z = Math.sign(b.position.x) * (0.95 + 0.8 * s(f))));
        } else {
          kropp.scale.set(0.75, 0.38, 1);
          ben.forEach((b) => (b.rotation.z = Math.sign(b.position.x) * 0.95));
        }
        trott(namn.startsWith("trött"), v.modell);
      };
    }
    case "yngel": {
      // Reser sig ur dammet, smakar luften med tungan, drar huvudet bakåt
      // och slår, och vrider sig när den blir träffad.
      const huvud = forälder(v.rot, "yngelhuvud");
      const kropp = huvud.parent!;
      const tunga = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.01, 0.18), new THREE.MeshBasicMaterial({ color: 0xb02a2a }));
      tunga.position.set(0, -0.03, 0.27);
      huvud.add(tunga);
      const damm = partiklar(16, 0xb8a888, 0.22);
      v.modell.add(damm);
      return (namn, f, t) => {
        tunga.visible = namn !== "dyker upp" && Math.floor(t / 130) % 7 < 2;
        damm.visible = namn === "dyker upp";
        if (namn === "dyker upp") {
          v.figur.dor!(1 - e(f));
          const a = damm.geometry.getAttribute("position") as THREE.BufferAttribute;
          for (let j = 0; j < a.count; j++) {
            const r = 0.2 + f * 0.6 + (j % 3) * 0.08;
            a.setXYZ(j, Math.cos(j * 2.4) * r, 0.05 + Math.sin(f * Math.PI) * 0.25 * ((j % 4) / 4), Math.sin(j * 2.4) * r);
          }
          a.needsUpdate = true;
          (damm.material as THREE.PointsMaterial).opacity = 0.7 * (1 - f);
          return;
        }
        v.figur.dor!(0);
        if (namn === "anfaller") {
          const bak = f < 0.45 ? e(f / 0.45) : 1 - e((f - 0.45) / 0.25);
          const slag = f < 0.45 ? 0 : s(Math.min(1, (f - 0.45) / 0.55));
          huvud.position.set(0.1, 1.1 + 0.1 * bak - 0.35 * slag, 0.2 - 0.3 * bak + 0.6 * slag);
          huvud.rotation.x = -0.4 * bak + 0.5 * slag;
          kropp.rotation.x = -0.15 * bak + 0.25 * slag;
        } else {
          huvud.rotation.x = namn.startsWith("trött") ? 0.35 : 0;
          kropp.rotation.x = 0;
        }
        if (namn === "träffad") kropp.rotation.y += Math.sin(t / 30) * 0.3 * s(f);
      };
    }
    case "fjallvakt": {
      // Kliver fram med två tunga steg, väntar bakom skölden med fjällen
      // som andas, stöter med spjutet över skölden, och tar emot slaget
      // med skölden.
      const kropp = forälder(v.rot, "vakttorso");
      const skold = del(v.rot, "vaktsköld")[0];
      const spjut = del(v.rot, "spjut")[0];
      const udd = del(v.rot, "udd")[0];
      const fjall = del(v.rot, "fjäll");
      const ben = del(v.rot, "vaktben");
      const pivot = new THREE.Group();
      pivot.position.set(0.4, 1.05, 0.15);
      kropp.add(pivot);
      spjut.position.set(0, -0.05, 0);
      udd.position.set(0, 1.05, 0);
      pivot.add(spjut, udd);
      return (namn, f, t) => {
        fjall.forEach((p, i) => (p.rotation.x = Math.PI - 0.25 - 0.25 * Math.sin(t / 500 + i * 0.5)));
        pivot.rotation.x = 0;
        pivot.position.z = 0.15;
        kropp.rotation.x = 0;
        kropp.position.z = 0;
        if (namn === "dyker upp") {
          const steg = Math.floor(f * 2);
          const g = (f * 2) % 1;
          v.modell.position.z -= 0.9 * (1 - e(f));
          ben[steg % 2].rotation.x = -0.6 * s(g);
          v.modell.position.y += 0.06 * s(g);
          return;
        }
        if (namn === "anfaller") {
          const lyft = f < 0.35 ? e(f / 0.35) : 1;
          const stot = f < 0.35 ? 0 : s((f - 0.35) / 0.65);
          pivot.rotation.x = 1.35 * lyft;
          pivot.position.z = 0.15 - 0.25 * lyft + 0.7 * stot;
          kropp.position.z = 0.12 * stot;
        }
        if (namn === "träffad") {
          skold.position.z = 0.42 - 0.12 * s(f);
          skold.rotation.x = -0.25 * s(f);
          v.modell.position.z -= 0.12 * s(f);
        } else skold.rotation.x = 0;
        trott(namn.startsWith("trött"), kropp);
        if (namn.startsWith("trött")) skold.position.y = 0.8;
        else skold.position.y = 0.92;
      };
    }
    case "gallgast": {
      // Tonar fram ur luften, trasorna fladdrar, glider genom en med
      // armarna framsträckta, och flimrar när den blir träffad.
      const kropp = forälder(v.rot, "gastkåpa");
      const armar = del(v.rot, "gastarm");
      const trasor = del(v.rot, "trasa");
      const dimma = v.material.find((m) => m.transparent)!;
      return (namn, f, t) => {
        trasor.forEach((tr, i) => (tr.rotation.x = Math.sin(t / 180 + i * 1.3) * 0.45));
        dimma.opacity = 0.72;
        kropp.scale.set(1, 1, 1);
        if (namn === "dyker upp") {
          dimma.opacity = 0.72 * e(f);
          kropp.scale.set(1, 0.3 + 0.7 * e(f), 1);
          kropp.position.y = 0.12 + 0.5 * (1 - e(f));
          return;
        }
        if (namn === "anfaller") {
          const r = s(f);
          armar.forEach((a) => (a.rotation.x = -0.9 - 0.75 * r));
          v.modell.position.z += 0.55 * r;
          kropp.scale.set(1 - 0.15 * r, 1, 1 + 0.35 * r);
          dimma.opacity = 0.72 - 0.25 * r;
        }
        if (namn === "träffad") {
          dimma.opacity = Math.floor(t / 60) % 2 ? 0.2 : 0.72;
          kropp.position.x = Math.sin(t / 25) * 0.08 * s(f);
        } else kropp.position.x = 0;
        if (namn.startsWith("trött")) {
          kropp.position.y -= 0.08;
          dimma.opacity = 0.55;
        }
      };
    }
    case "benvaktare": {
      // Reser sig ur en hög ben, käken klapprar och kotorna rör sig var för
      // sig, slår ner med båda armarna, och tappar ben när den blir
      // träffad, som drar sig tillbaka.
      const kropp = forälder(v.rot, "skalle");
      const kake = del(v.rot, "käke")[0];
      const kotor = del(v.rot, "kota");
      const armar = del(v.rot, "benarm");
      return (namn, f, t) => {
        if (namn === "dyker upp") {
          v.figur.dor!(1 - e(f * 1.1));
          return;
        }
        v.figur.dor!(0);
        kake.position.y = 1.44 - 0.035 * Math.max(0, Math.sin(t / 70)) * (namn === "vilar" ? 1 : 0.3);
        kotor.forEach((k, i) => (k.position.x = Math.sin(t / 400 + i * 0.7) * 0.03));
        if (namn === "anfaller") {
          const upp = f < 0.5 ? e(f / 0.5) : 1 - e((f - 0.5) / 0.3);
          armar.forEach((a) => (a.rotation.x = -0.3 - 2.6 * upp + (f > 0.5 ? 0.6 * s((f - 0.5) / 0.5) : 0)));
          kropp.rotation.x = 0.2 * (f > 0.5 ? s((f - 0.5) / 0.5) : 0) - 0.1 * upp;
        } else kropp.rotation.x = 0;
        if (namn === "träffad") {
          kotor.forEach((k, i) => {
            const v2 = i * 2.39;
            k.position.x += Math.cos(v2) * 0.25 * s(f);
            k.position.z = -0.08 + Math.sin(v2) * 0.25 * s(f);
          });
        } else kotor.forEach((k) => (k.position.z = -0.08));
        trott(namn.startsWith("trött"), kropp);
      };
    }
  }
  return () => {};
}

const VARELSER: [string, string][] = [
  ["krypare", "Det bleka mångbenta"],
  ["yngel", "Det långa väsande"],
  ["fjallvakt", "Gestalten i fjällrustning"],
  ["gallgast", "Den grönaktiga skepnaden"],
  ["benvaktare", "Väsenet av vita ben"],
];
VARELSER.forEach(([typ]) => {
  for (const efter of [false, true]) {
    const el = $("s7" + (efter ? "efter" : "fore") + "-" + typ);
    const v = vy(el, 170, 170, KARTA_PPU * 1.95, new THREE.Vector3(0, 0.85, 0));
    const vr = byggVarelse(typ);
    v.scen.add(vr.rot);
    const etikett = document.getElementById(el.id + "-fas");
    const rorelseF = efter ? forslag(typ, vr) : null;
    v.rita = (t) => {
      const { namn: n, f } = fas(t);
      if (etikett && etikett.textContent !== n) etikett.textContent = n;
      vr.modell.position.set(0, M.SOCKEL, 0);
      vr.modell.rotation.set(0, 0, 0);
      const trott = n.startsWith("trött");
      vr.figur.steg(efter && trott ? t * 0.45 : t, false);
      if (!efter) {
        // I dag: varelsen står där direkt, och utfallet och rycket är
        // hela figurens.
        if (n === "anfaller") rorelse(vr.modell, "anfall", f, t);
        if (n === "träffad") rorelse(vr.modell, "traffad", f, t);
        return;
      }
      rorelseF!(n, f, t);
    };
  }
});

// ---- 8. Ormen ----

// Ormen på guldhögen: i dag andas den, rör sig oroligt när den nästan är
// vaken och reser sig när den vaknar. Förslaget: ett öga glipar när den
// sover lätt, tungan smakar luften när någon tar en näve, och när den
// vaknar drar ringarna ihop sig och huvudet sveper över rummet.
const ORMFASER: [string, number, number][] = [
  ["sover djupt", 2600, 0],
  ["sover lätt", 2600, 2],
  ["någon tar en näve", 1400, 2],
  ["vaknar", 3500, -2],
];
const ORMSLINGA = ORMFASER.reduce((a, [, ms]) => a + ms, 0);
function guldhog(): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color: 0xe8b84a, emissive: 0x2a1c00 });
  let s = 3;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let lager = 0; lager < 5; lager++) {
    const rad = 0.9 - lager * 0.17;
    for (let i = 0; i < 12 - lager * 2; i++) {
      const a = rnd() * Math.PI * 2, d = rnd() * rad;
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 10), mat);
      m.rotation.set((rnd() - 0.5) * 0.6, 0, (rnd() - 0.5) * 0.6);
      m.position.set(Math.cos(a) * d, 0.03 + lager * 0.08 + rnd() * 0.03, Math.sin(a) * d);
      g.add(m);
    }
  }
  return g;
}
for (const efter of [false, true]) {
  const el = $("s8" + (efter ? "efter" : "fore"));
  const v = vy(el, 340, 220, KARTA_PPU * 3.8, new THREE.Vector3(0, 0.6, 0));
  v.scen.add(guldhog());
  const orm = M.orm();
  v.scen.add(orm.grupp);
  const etikett = document.getElementById(el.id + "-fas");
  const huvud = forälder(orm.grupp, "ormskalle");
  const ringar = forälder(orm.grupp, "ormkropp");
  const lock = del(orm.grupp, "ormlock");
  const ogon = del(orm.grupp, "ormöga");
  const tunga = del(orm.grupp, "ormtunga")[0];
  v.rita = (t) => {
    let x = t % ORMSLINGA;
    let namnF = "", f = 0, sov = 0;
    for (const [n, ms, sv] of ORMFASER) {
      if (x < ms) {
        namnF = n;
        f = x / ms;
        sov = sv;
        break;
      }
      x -= ms;
    }
    if (etikett && etikett.textContent !== namnF) etikett.textContent = namnF;
    const vaken = sov === -2 ? f * 3500 : Infinity;
    orm.steg(t, sov === -2 ? 2 : sov, vaken);
    if (!efter) return;
    if (namnF === "sover lätt" && Math.sin(t / 900) > 0.6) {
      // Ett öga glipar.
      lock[0].visible = false;
      ogon[0].visible = true;
      ogon[0].scale.set(1, 0.25, 1);
    } else ogon.forEach((o) => o.scale.set(1, 0.7, 1));
    if (namnF === "någon tar en näve") {
      tunga.visible = Math.floor(t / 110) % 2 === 0;
      huvud.rotation.y += Math.sin(f * Math.PI) * 0.35;
    }
    if (namnF === "vaknar") {
      const dra = Math.sin(Math.PI * Math.min(1, f * 1.4));
      ringar.scale.multiplyScalar(1 - 0.06 * dra);
      if (f > 0.3 && f < 0.75) huvud.rotation.y += Math.sin(((f - 0.3) / 0.45) * Math.PI * 2) * 0.7;
    }
  };
}

// ---- 9. Fria modeller ----

// Modeller från KayKit och Quaternius (CC0, docs/fria-modeller.md), som
// inte ligger i repot: de hämtas från docs/skisser/modeller-prov, en länk
// till en mapp utanför repot. Finns de inte står en rad om det.
const PROV = "modeller-prov/";
const laddare = new GLTFLoader();
const laddat = new Map<string, Promise<import("three/examples/jsm/loaders/GLTFLoader.js").GLTF>>();
function hamta(fil: string) {
  let p = laddat.get(fil);
  if (!p) {
    p = laddare.loadAsync(PROV + fil);
    laddat.set(fil, p);
  }
  return p;
}

// maladKopia är malad i modeller.ts (som inte exporteras): kanterna
// mörknar, undersidan blir mörkare och topparna fångar ljuset.
function maladKopia(m: THREE.Material): void {
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      "#include <opaque_fragment>",
      `{
        vec3 mV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);
        float mKant = clamp(dot(normal, mV), 0.0, 1.0);
        float mUpp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
        outgoingLight *= mix(0.3, 1.0, smoothstep(0.12, 0.6, mKant));
        outgoingLight *= 1.0 - 0.4 * clamp(-mUpp, 0.0, 1.0);
        outgoingLight += diffuseColor.rgb * 0.28 * smoothstep(0.45, 0.9, mUpp);
      }
      #include <opaque_fragment>`,
    );
  };
  m.customProgramCacheKey = () => "malad";
}

// skinnadKontur är konturen för en skinnad modell: skalet sticker ut d i
// modellens egna enheter.
function skinnadKontur(d: number): THREE.MeshBasicMaterial {
  const k = new THREE.MeshBasicMaterial({ color: 0x0c0906, side: THREE.BackSide });
  k.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>\n\ttransformed += normalize(objectNormal) * ${d.toFixed(4)};`);
  };
  k.customProgramCacheKey = () => "skinnadKontur" + d.toFixed(4);
  return k;
}

interface Prov {
  fil: string;
  behall: RegExp; // delarna som hör till klassen; resten döljs
  mantel?: RegExp; // delen som får vandrarens färg
  mantelMaterial?: string; // eller materialet som får den
  farger?: Record<string, string>; // nya färger på namngivna material
  klipp: Record<string, string>; // fasen till klippet
  jamfor: string; // dagens klass eller varelse
  hojd: "hojd" | "langd"; // vad som ska bli lika stort som dagens
}
const PROVEN: Record<string, Prov> = {
  knight: {
    fil: "kaykit/Knight.glb",
    behall: /^(Knight_|1H_Sword$|Round_Shield)/,
    mantel: /Cape/,
    klipp: { vilar: "Idle", anfaller: "1H_Melee_Attack_Chop", "träffad": "Hit_A", "söker": "PickUp", "dör": "Death_A" },
    jamfor: "legoknekt",
    hojd: "hojd",
  },
  rogue: {
    fil: "kaykit/Rogue_Hooded.glb",
    behall: /^(Rogue_|Knife$)/,
    mantel: /Cape/,
    klipp: { vilar: "Idle", anfaller: "1H_Melee_Attack_Stab", "träffad": "Hit_A", "söker": "PickUp", "dör": "Death_A" },
    jamfor: "tjuv",
    hojd: "hojd",
  },
  mage: {
    fil: "kaykit/Mage.glb",
    behall: /^(Mage_|2H_Staff$)/,
    mantel: /Cape/,
    klipp: { vilar: "Idle", anfaller: "Spellcast_Shoot", "träffad": "Hit_A", "söker": "PickUp", "dör": "Death_A" },
    jamfor: "ormtjusare",
    hojd: "hojd",
  },
  knightA: {
    fil: "anpassad/Knight_ormtornet.glb",
    behall: /./,
    mantelMaterial: "mantel",
    klipp: { vilar: "Idle", anfaller: "1H_Melee_Attack_Chop", "träffad": "Hit_A", "söker": "PickUp", "dör": "Death_A" },
    jamfor: "legoknekt",
    hojd: "hojd",
  },
  snake: {
    fil: "quaternius/Snake.glb",
    behall: /./,
    farger: { DarkGreen: "#4f5e2c", LightGreen: "#8a9a52" },
    klipp: { vilar: "SnakeArmature|Snake_Idle", anfaller: "SnakeArmature|Snake_Attack", "träffad": "SnakeArmature|Snake_Jump", "söker": "SnakeArmature|Snake_Idle", "dör": "SnakeArmature|Snake_Idle" },
    jamfor: "yngel",
    hojd: "langd",
  },
};
const PROVFASER: [string, number][] = [
  ["vilar", 1500],
  ["anfaller", 1100],
  ["vilar", 700],
  ["träffad", 800],
  ["söker", 1300],
  ["dör", 1900],
];
const PROVSLINGA = PROVFASER.reduce((a, [, ms]) => a + ms, 0);
function provfas(t: number): { namn: string; ms: number; f: number } {
  let x = t % PROVSLINGA;
  for (const [namn, ms] of PROVFASER) {
    if (x < ms) return { namn, ms: x, f: x / ms };
    x -= ms;
  }
  return { namn: "vilar", ms: 0, f: 0 };
}

const PROVFARG = "#c0392b";

// dagens bygger dagens figur att jämföra med och ger dess storlek.
function dagens(typ: string): { fig: M.Figur; storlek: number; hojd: number } {
  const varelse = M.varelse(typ);
  const fig = varelse ? M.miniatyr(varelse, "#7a2418") : M.miniatyr(M.vandrare(typ, PROVFARG), PROVFARG);
  const modell = fig.grupp.userData.modell as THREE.Group;
  const b = new THREE.Box3().setFromObject(modell.children[0]);
  const st = b.getSize(new THREE.Vector3());
  return { fig, storlek: Math.max(st.x, st.z), hojd: st.y };
}

async function provmodell(namn: string, stil: boolean): Promise<{ rot: THREE.Group; spela: (fas: string, ms: number) => void } | null> {
  const p = PROVEN[namn];
  let gltf;
  try {
    gltf = await hamta(p.fil);
  } catch {
    return null;
  }
  // En egen kopia för varje vy: skelettet och klippen kan inte delas.
  const { clone } = await import("three/examples/jsm/utils/SkeletonUtils.js");
  const modell = clone(gltf.scene) as THREE.Group;
  modell.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    if (!p.behall.test(o.name)) o.visible = false;
    o.castShadow = true;
  });
  // Lika stor som dagens figur.
  const idag = dagens(p.jamfor);
  const b = new THREE.Box3();
  modell.updateMatrixWorld(true);
  modell.traverse((o) => {
    if (o instanceof THREE.Mesh && o.visible) b.expandByObject(o);
  });
  const st = b.getSize(new THREE.Vector3());
  const skala = p.hojd === "hojd" ? idag.hojd / st.y : (idag.storlek * 1.15) / Math.max(st.x, st.z);
  modell.scale.setScalar(skala);
  if (stil) {
    const nya = new Map<THREE.Material, THREE.MeshLambertMaterial>();
    const skins: THREE.SkinnedMesh[] = [];
    modell.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || !o.visible) return;
      const gammal = o.material as THREE.MeshStandardMaterial;
      const mantel = (p.mantel && p.mantel.test(o.name)) || (!!p.mantelMaterial && gammal.name === p.mantelMaterial);
      const nyckel = mantel ? null : gammal;
      let n = nyckel ? nya.get(nyckel) : undefined;
      if (!n) {
        const lam = new THREE.MeshLambertMaterial({ map: gammal.map, color: gammal.color.clone() });
        if (p.farger && p.farger[gammal.name]) lam.color.set(p.farger[gammal.name]);
        if (mantel) lam.color.copy(p.mantelMaterial ? new THREE.Color(PROVFARG) : mattad(PROVFARG).multiplyScalar(1.6));
        maladKopia(lam);
        n = medKantljus(lam, true);
        if (nyckel) nya.set(nyckel, n);
      }
      o.material = n;
      if (o instanceof THREE.SkinnedMesh) skins.push(o);
    });
    modell.updateMatrixWorld(true);
    skins.forEach((m) => {
      // Konturen räknas i delens egna enheter, och noderna kan ha egen skala.
      const ws = m.getWorldScale(new THREE.Vector3()).x;
      const k = new THREE.SkinnedMesh(m.geometry, skinnadKontur(0.026 / ws));
      k.bind(m.skeleton, m.bindMatrix);
      k.position.copy(m.position);
      k.quaternion.copy(m.quaternion);
      k.scale.copy(m.scale);
      m.parent!.add(k);
    });
  }
  // Sockeln är dagens.
  const sockel = M.miniatyr({ grupp: new THREE.Group(), steg() {} }, p.jamfor === "yngel" ? "#7a2418" : PROVFARG, p.jamfor === "yngel" ? 1 : 1);
  (sockel.grupp.userData.modell as THREE.Group).add(modell);
  const rot = sockel.grupp;
  rot.rotation.y = 0.45;
  const mixer = new THREE.AnimationMixer(modell);
  const handlingar = new Map<string, THREE.AnimationAction>();
  for (const c of gltf.animations) handlingar.set(c.name, mixer.clipAction(c));
  const spela = (fas: string, ms: number) => {
    const klipp = p.klipp[fas] || p.klipp.vilar;
    handlingar.forEach((a, k) => {
      if (k !== klipp) a.stop();
    });
    const a = handlingar.get(klipp);
    if (!a) return;
    a.play();
    const d = a.getClip().duration;
    const sek = ms / 1000;
    a.time = fas === "dör" || fas === "träffad" || fas === "anfaller" ? Math.min(sek, d - 0.001) : sek % d;
    mixer.update(0);
  };
  return { rot, spela };
}

Object.keys(PROVEN).forEach((namn) => {
  const p = PROVEN[namn];
  for (const [skala, nara] of [["mellan", false], ["nara", true]] as const) {
    for (const vad of ["idag", "orig", "stil"] as const) {
      const el = document.getElementById(`s9-${namn}-${skala}-${vad}`) as HTMLCanvasElement | null;
      if (!el) continue;
      const w = nara ? 200 : 110;
      const ppu = nara ? KARTA_PPU * 2.4 : KARTA_PPU;
      const v = vy(el, w, w, ppu, new THREE.Vector3(0, nara ? 0.8 : 0.6, 0));
      const etikett = document.getElementById(`s9-${namn}-fas`);
      if (vad === "idag") {
        const { fig } = dagens(p.jamfor);
        fig.grupp.rotation.y = 0.45;
        v.scen.add(fig.grupp);
        const modell = fig.grupp.userData.modell as THREE.Group;
        v.rita = (t) => {
          const { namn: n, f } = provfas(t);
          if (etikett && !nara && etikett.textContent !== n) etikett.textContent = n;
          modell.position.set(0, M.SOCKEL, 0);
          modell.rotation.set(0, 0, 0);
          fig.steg(t, false);
          if (n === "anfaller") rorelse(modell, "anfall", f, t);
          if (n === "träffad") rorelse(modell, "traffad", f, t);
          if (n === "söker") rorelse(modell, "sok", f, t);
          if (n === "dör") {
            const e = 1 - Math.pow(1 - Math.min(1, f * 1.6), 3);
            if (fig.dor) fig.dor(Math.min(1, f * 1.6));
            else {
              modell.rotation.x += e * Math.PI * 0.48;
              modell.position.y += e * 0.2;
            }
          } else if (fig.dor) fig.dor(0);
        };
        continue;
      }
      provmodell(namn, vad === "stil").then((r) => {
        if (!r) {
          el.replaceWith(Object.assign(document.createElement("p"), { className: "saknas", textContent: "Modellen finns inte här (se docs/fria-modeller.md)." }));
          return;
        }
        v.scen.add(r.rot);
        v.rita = (t) => {
          const { namn: n, ms } = provfas(t);
          r.spela(n, ms);
        };
      });
    }
  }
});

// ---- 10. Egna förslag ----

// Nya figurer ritade med spelets egen teknik (enkla former, målad yta,
// kontur och sockel), i tennfigurens proportioner: huvudet en femtedel av
// höjden, klassens kännetecken stora och vandrarens färg på det som syns
// mest uppifrån (manteln, sjalen, turbanen, kappan).
const NY = {
  hud: 0xeacfae,
  morkt: 0x4a4038,
  lader: 0x8a6440,
  tra: 0x9a7048,
  jarn: 0xb0b4b6,
  linne: 0xeee4cc,
  ort: 0x5f8a3e,
  guld: 0xc9a040,
};
function nyMat(c: THREE.ColorRepresentation): THREE.MeshLambertMaterial {
  const m = new THREE.MeshLambertMaterial({ color: c, flatShading: true });
  maladKopia(m);
  return m;
}
function d(g: THREE.BufferGeometry, c: THREE.ColorRepresentation | THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const o = new THREE.Mesh(g, c instanceof THREE.Material ? c : nyMat(c));
  o.position.set(x, y, z);
  o.castShadow = true;
  return o;
}
// lathe ger en rund form ur en profil [radie, höjd] nerifrån och upp.
function lathe(profil: [number, number][], sidor = 10): THREE.BufferGeometry {
  return new THREE.LatheGeometry(profil.map(([r, h]) => new THREE.Vector2(r, h)), sidor);
}
function cyl(rt: number, rb: number, h: number, n = 8): THREE.BufferGeometry {
  return new THREE.CylinderGeometry(rt, rb, h, n);
}
function klot(r: number, n = 10): THREE.BufferGeometry {
  return new THREE.SphereGeometry(r, n, Math.max(6, n - 3));
}
// arm hänger från axeln med armbågen böjd: vinkel framåt och ut åt sidan.
function arm(farg: THREE.ColorRepresentation, sida: number, fram: number, ut = 0.15, lang = 0.46): THREE.Group {
  const a = new THREE.Group();
  a.position.set(sida * 0.22, 1.08, 0);
  const o = d(cyl(0.06, 0.05, lang, 6), farg, 0, -lang / 2, 0);
  a.add(o);
  a.add(d(klot(0.055, 6), NY.hud, 0, -lang - 0.02, 0));
  a.rotation.set(-fram, 0, sida * ut);
  return a;
}
function huvud(): THREE.Group {
  const h = new THREE.Group();
  h.name = "huvud";
  h.position.y = 1.36;
  h.add(d(klot(0.17), NY.hud));
  h.add(d(klot(0.028, 5), NY.morkt, -0.06, 0.02, 0.15), d(klot(0.028, 5), NY.morkt, 0.06, 0.02, 0.15));
  return h;
}
function benpar(farg: THREE.ColorRepresentation, hojd = 0.56): THREE.Group {
  const g = new THREE.Group();
  [-1, 1].forEach((s) => {
    g.add(d(cyl(0.075, 0.065, hojd, 6), farg, s * 0.1, hojd / 2, 0));
    g.add(d(new THREE.BoxGeometry(0.13, 0.07, 0.2), NY.morkt, s * 0.1, 0.035, 0.03));
  });
  return g;
}

// Legoknekten: järnhatt med brätte, vapenrock i ens färg med ett kors,
// rund sköld i ens färg och ett kort svärd.
function nyLegoknekt(farg: string): THREE.Group {
  const g = new THREE.Group();
  g.add(benpar(NY.lader));
  g.add(d(lathe([[0.26, 0.5], [0.2, 1.0], [0.16, 1.12], [0.1, 1.16]]), NY.jarn));
  g.add(d(lathe([[0.36, 0.42], [0.3, 0.6], [0.22, 0.95], [0.17, 1.12], [0.1, 1.16]], 12), farg)); // vapenrocken
  g.add(d(new THREE.BoxGeometry(0.06, 0.4, 0.02), NY.linne, 0, 0.78, 0.3), d(new THREE.BoxGeometry(0.24, 0.06, 0.02), NY.linne, 0, 0.84, 0.29));
  const h = huvud();
  // Järnhatten: kulle och brett brätte, så att den syns uppifrån.
  h.add(d(klot(0.19, 10).scale(1, 0.8, 1), NY.jarn, 0, 0.06, 0));
  h.add(d(cyl(0.33, 0.33, 0.03, 14), NY.jarn, 0, 0.04, 0));
  g.add(h);
  const v = arm(NY.jarn, 1, 0.5);
  const svard = new THREE.Group();
  svard.position.set(0, -0.5, 0.02);
  svard.rotation.x = 1.2;
  svard.add(d(new THREE.BoxGeometry(0.05, 0.62, 0.015), 0xc8ccd0, 0, 0.36, 0), d(new THREE.BoxGeometry(0.2, 0.035, 0.05), NY.morkt, 0, 0.05, 0), d(cyl(0.025, 0.025, 0.12, 5), NY.lader, 0, -0.02, 0));
  v.add(svard);
  const sk = arm(NY.jarn, -1, 0.9, 0.3);
  const skold = new THREE.Group();
  skold.position.set(0.02, -0.4, 0.12);
  skold.rotation.x = Math.PI / 2 - 0.9;
  skold.add(d(cyl(0.27, 0.27, 0.05, 16), farg), d(cyl(0.29, 0.29, 0.035, 16), NY.tra, 0, -0.01, 0), d(klot(0.06, 8), NY.jarn, 0, 0.04, 0));
  sk.add(skold);
  g.add(v, sk);
  return g;
}

// Tjuven: huva och kort cape i ens färg, framåtlutad, dolk i varje hand
// och en pung vid bältet.
function nyTjuv(farg: string): THREE.Group {
  const g = new THREE.Group();
  g.add(benpar(NY.morkt, 0.52));
  const kropp = new THREE.Group();
  kropp.rotation.x = 0.18;
  kropp.position.z = -0.03;
  g.add(kropp);
  kropp.add(d(lathe([[0.25, 0.48], [0.2, 0.75], [0.16, 1.0], [0.1, 1.14]]), 0x6a6058));
  kropp.add(d(cyl(0.245, 0.245, 0.06, 10), NY.lader, 0, 0.62, 0), d(klot(0.07, 6), NY.lader, 0.17, 0.56, 0.12));
  // Capen och huvan i ett: en kon över axlarna och en spetsig huva.
  kropp.add(d(lathe([[0.4, 0.55], [0.32, 0.8], [0.22, 1.06], [0.12, 1.18]], 12), farg));
  const h = huvud();
  h.position.y = 1.32;
  h.add(d(new THREE.ConeGeometry(0.23, 0.42, 10, 1, true), farg, 0, 0.12, -0.04));
  h.add(d(klot(0.2, 10), farg, 0, 0.02, -0.04));
  h.children[0].scale.setScalar(0.92);
  kropp.add(h);
  [-1, 1].forEach((s) => {
    const a = arm(0x6a6058, s, 0.8, 0.35, 0.42);
    const dolk = d(new THREE.BoxGeometry(0.035, 0.26, 0.012), 0xd0d4d8, 0, -0.55, 0.12);
    dolk.rotation.x = 1.4;
    a.add(dolk);
    kropp.add(a);
  });
  return g;
}

// Örtkvinnan: lång kjol, sjal och huvudduk i ens färg, korg med örter på
// armen och en krokig stav med en knippa som hänger.
function nyOrtkvinna(farg: string): THREE.Group {
  const g = new THREE.Group();
  g.add(d(lathe([[0.42, 0.0], [0.36, 0.25], [0.26, 0.65], [0.18, 0.95], [0.1, 1.13]], 12), farg));
  // Sjalen: en vid kon över axlarna och en snibb bak.
  g.add(d(lathe([[0.36, 0.74], [0.28, 0.92], [0.18, 1.08], [0.1, 1.16]], 12), 0xc8b490));
  const snibb = d(new THREE.ConeGeometry(0.16, 0.36, 3), 0xc8b490, 0, 0.66, -0.22);
  snibb.rotation.x = Math.PI + 0.25;
  g.add(snibb);
  const h = huvud();
  h.add(d(klot(0.2, 10).scale(1, 1.05, 0.95), farg, 0, 0.04, -0.07));
  h.add(d(new THREE.ConeGeometry(0.09, 0.2, 4), farg, 0, -0.12, -0.17));
  g.add(h);
  const v = arm(farg, -1, 0.35, 0.35);
  const korg = new THREE.Group();
  korg.position.set(0.02, -0.5, 0.1);
  korg.rotation.x = 0.35;
  korg.add(d(cyl(0.16, 0.12, 0.16, 10), NY.tra));
  korg.add(d(new THREE.TorusGeometry(0.14, 0.018, 4, 10, Math.PI), NY.tra, 0, 0.08, 0));
  for (let i = 0; i < 5; i++) korg.add(d(new THREE.ConeGeometry(0.04, 0.16, 4), NY.ort, Math.cos(i * 1.3) * 0.08, 0.13, Math.sin(i * 1.3) * 0.08));
  v.add(korg);
  const h2 = arm(farg, 1, 0.4, 0.1);
  const stav = new THREE.Group();
  stav.position.set(0, -0.48, 0.05);
  stav.add(d(cyl(0.028, 0.032, 1.5, 5), NY.tra, 0, 0.3, 0));
  const krok = d(new THREE.TorusGeometry(0.1, 0.028, 4, 8, Math.PI * 1.2), NY.tra, -0.1, 1.05, 0);
  stav.add(krok);
  const knippa = d(new THREE.ConeGeometry(0.06, 0.2, 5), NY.ort, -0.19, 0.92, 0);
  knippa.rotation.x = Math.PI;
  stav.add(knippa);
  stav.rotation.x = 0.4;
  h2.add(stav);
  g.add(v, h2);
  return g;
}

// Kartritaren: lång rock i ens färg, platt mössa med en fjäder, kartor
// under armen, en kartrulle på ryggen och en fjäderpenna i handen.
function nyKartritare(farg: string): THREE.Group {
  const g = new THREE.Group();
  g.add(benpar(0x4a4038));
  g.add(d(lathe([[0.38, 0.28], [0.3, 0.6], [0.2, 0.98], [0.15, 1.1], [0.1, 1.15]], 12), farg));
  g.add(d(cyl(0.255, 0.27, 0.05, 10), NY.lader, 0, 0.78, 0));
  g.add(d(new THREE.BoxGeometry(0.1, 0.36, 0.02), NY.linne, 0, 0.88, 0.22)); // västen
  const rulle = d(cyl(0.08, 0.08, 0.72, 8), NY.lader, 0, 0.95, -0.27);
  rulle.rotation.z = 0.55;
  g.add(rulle, d(cyl(0.085, 0.085, 0.06, 8), NY.guld, 0.2, 1.24, -0.27));
  const h = huvud();
  // Platt mössa med brätte och en lång fjäder.
  h.add(d(cyl(0.19, 0.2, 0.09, 12), 0x5a4a3c, 0, 0.13, 0), d(cyl(0.27, 0.27, 0.025, 12), 0x5a4a3c, 0, 0.09, 0));
  const fjader = d(new THREE.ConeGeometry(0.04, 0.38, 4), 0xe8e0c8, 0.14, 0.28, -0.05);
  fjader.rotation.z = -0.6;
  h.add(fjader);
  g.add(h);
  const v = arm(farg, -1, 0.55, 0.25);
  const kartor = new THREE.Group();
  kartor.position.set(0.05, -0.38, 0.08);
  kartor.rotation.z = Math.PI / 2;
  for (let i = 0; i < 3; i++) kartor.add(d(cyl(0.045, 0.045, 0.4, 6), [NY.linne, 0xc8b890, NY.linne][i], 0, 0, i * 0.08 - 0.08));
  v.add(kartor);
  const h2 = arm(farg, 1, 0.9, 0.2);
  const penna = d(new THREE.ConeGeometry(0.03, 0.3, 4), 0xf0ead8, 0, -0.55, 0.1);
  penna.rotation.x = 1.0;
  h2.add(penna);
  g.add(v, h2);
  return g;
}

// Ormtjusaren: vida byxor, väst, stor turban i ens färg med en sten,
// flöjten mot munnen och korgen vid fötterna med ormen som reser sig.
function nyOrmtjusare(farg: string): THREE.Group {
  const g = new THREE.Group();
  [-1, 1].forEach((s) => g.add(d(lathe([[0.06, 0.0], [0.13, 0.1], [0.12, 0.4], [0.1, 0.56]], 8), NY.linne, s * 0.11, 0, 0)));
  g.add(d(lathe([[0.3, 0.5], [0.24, 0.75], [0.17, 1.02], [0.1, 1.14]], 10), farg));
  g.add(d(cyl(0.275, 0.28, 0.1, 10), NY.guld, 0, 0.62, 0)); // skärpet
  const h = huvud();
  // Turbanen: tre varv som växer uppåt, och en sten fram.
  for (let i = 0; i < 3; i++) h.add(d(new THREE.TorusGeometry(0.17 - i * 0.025, 0.07, 6, 12), farg, 0, 0.1 + i * 0.07, 0));
  h.children.slice(-3).forEach((o) => (o.rotation.x = Math.PI / 2));
  h.add(d(klot(0.13, 8), farg, 0, 0.24, 0), d(klot(0.04, 6), 0x3fc0a0, 0, 0.12, 0.2));
  g.add(h);
  // Flöjten hålls med båda händerna mot munnen.
  [-1, 1].forEach((s) => g.add(arm(0xb0703e, s, 1.45, 0.35, 0.42)));
  const flojt = d(cyl(0.022, 0.03, 0.44, 6), NY.tra, 0, 1.26, 0.32);
  flojt.rotation.x = 1.25;
  g.add(flojt);
  const korg = new THREE.Group();
  korg.position.set(0.3, 0, 0.32);
  korg.add(d(lathe([[0.1, 0], [0.15, 0.08], [0.13, 0.2], [0.1, 0.22]], 10), NY.tra));
  const kurva = new THREE.CatmullRomCurve3([[0, 0.18, 0], [0.02, 0.35, 0.03], [-0.03, 0.5, 0.0], [0.0, 0.58, 0.06]].map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  korg.add(d(new THREE.TubeGeometry(kurva, 16, 0.035, 6), 0x6d8040));
  korg.add(d(klot(0.05, 6).scale(1, 0.7, 1.4), 0x6d8040, 0.0, 0.6, 0.09));
  g.add(korg);
  return g;
}

// Pilgrimen: lång kåpa och axelkrage i ens färg, bred hatt med en
// pilgrimsmussla, hög stav med en kalebass och en väska på sidan.
function nyPilgrim(farg: string): THREE.Group {
  const g = new THREE.Group();
  g.add(d(lathe([[0.4, 0.0], [0.34, 0.3], [0.24, 0.72], [0.17, 1.0], [0.1, 1.12]], 12), farg));
  g.add(d(lathe([[0.34, 0.8], [0.26, 0.97], [0.16, 1.1], [0.1, 1.15]], 12), 0x8a7a64)); // axelkragen
  g.add(d(new THREE.BoxGeometry(0.16, 0.18, 0.08), NY.lader, -0.27, 0.62, 0.05));
  const rem = d(new THREE.BoxGeometry(0.04, 0.7, 0.02), NY.lader, -0.05, 0.9, 0.23);
  rem.rotation.z = -0.55;
  g.add(rem);
  const h = huvud();
  // Den breda hatten med uppvikt brätte fram och musslan.
  h.add(d(cyl(0.16, 0.19, 0.16, 12), 0x6a5a48, 0, 0.17, 0));
  const bratte = d(cyl(0.38, 0.38, 0.03, 16), 0x6a5a48, 0, 0.09, 0);
  bratte.rotation.x = -0.25;
  h.add(bratte);
  h.add(d(klot(0.06, 6).scale(1, 1, 0.4), 0xf0e6d0, 0, 0.2, 0.17));
  g.add(h);
  g.add(arm(0x8a7a64, -1, 0.2, 0.2));
  const v = arm(0x8a7a64, 1, 0.55, 0.15);
  const stav = new THREE.Group();
  stav.position.set(0, -0.48, 0.04);
  stav.rotation.x = 0.55;
  stav.add(d(cyl(0.03, 0.03, 1.9, 5), NY.tra, 0, 0.5, 0), d(klot(0.07, 8).scale(1, 1.3, 1), 0xb08a40, 0.07, 1.18, 0));
  v.add(stav);
  g.add(v);
  return g;
}

const NYA: [string, string, (f: string) => THREE.Group][] = [
  ["legoknekt", "Legoknekten", nyLegoknekt],
  ["tjuv", "Tjuven", nyTjuv],
  ["ortkvinna", "Örtkvinnan", nyOrtkvinna],
  ["kartritare", "Kartritaren", nyKartritare],
  ["ormtjusare", "Ormtjusaren", nyOrmtjusare],
  ["pilgrim", "Pilgrimen", nyPilgrim],
];
const NYFARGER = ["#c0392b", "#2f7fd0", "#3fa34d", "#e0a030", "#9b59b6", "#e07b39"];

function nyFigur(gor: (f: string) => THREE.Group, farg: string): M.Figur {
  const inre = gor(farg);
  const fig = M.miniatyr({ grupp: inre, steg: () => {} }, farg);
  return {
    grupp: fig.grupp,
    steg(t) {
      // Andningen, och en liten vaggning, som dagens figurer.
      inre.scale.y = 1 + Math.sin(t / 700) * 0.012;
      inre.rotation.z = Math.sin(t / 1300) * 0.02;
    },
  };
}

// Raden: alla sex i Mellan, i dag och förslaget.
for (const efter of [false, true]) {
  const el = document.getElementById(efter ? "s10efter" : "s10fore") as HTMLCanvasElement | null;
  if (el) {
    const v = vy(el, 640, 150, KARTA_PPU * 1.15, new THREE.Vector3(0, 0.6, 0));
    const figs: M.Figur[] = [];
    NYA.forEach(([klass, , gor], i) => {
      const f = efter ? nyFigur(gor, NYFARGER[i]) : M.miniatyr(M.vandrare(klass, NYFARGER[i]), NYFARGER[i]);
      f.grupp.position.set((i - 2.5) * 1.25, 0, -(i - 2.5) * 1.25);
      f.grupp.rotation.y = 0.45;
      v.scen.add(f.grupp);
      figs.push(f);
    });
    v.rita = (t) => figs.forEach((f) => f.steg(t, false));
  }
}
// Var och en i Nära, i dag och förslaget.
NYA.forEach(([klass, , gor], i) => {
  for (const efter of [false, true]) {
    const el = document.getElementById(`s10-${klass}-${efter ? "efter" : "fore"}`) as HTMLCanvasElement | null;
    if (!el) continue;
    const v = vy(el, 170, 190, KARTA_PPU * 2.5, new THREE.Vector3(0, 0.85, 0));
    const f = efter ? nyFigur(gor, NYFARGER[i]) : M.miniatyr(M.vandrare(klass, NYFARGER[i]), NYFARGER[i]);
    f.grupp.rotation.y = 0.45;
    v.scen.add(f.grupp);
    v.rita = (t) => f.steg(t, false);
  }
});

// ---- 11. Egna varelser ----

// Varelserna omritade efter samma regler som klasserna: former som lutar
// uppåt och fångar facklan, ljusa färger, och det texterna säger om dem
// stort: benen, att den reser sig ur dammet, fjällen och skölden,
// trasorna, revbenen.
function glod(farg: number, r = 0.035): THREE.Mesh {
  return new THREE.Mesh(klot(r, 6), new THREE.MeshBasicMaterial({ color: farg }));
}
// led ger ett ben i två delar: från roten ut och upp till ett knä, och
// ned till golvet.
function led(fran: THREE.Vector3, kna: THREE.Vector3, fot: THREE.Vector3, r: number, c: THREE.ColorRepresentation): THREE.Group {
  const g = new THREE.Group();
  const stav = (a: THREE.Vector3, b: THREE.Vector3, ra: number, rb: number) => {
    const l = a.distanceTo(b);
    const o = d(cyl(rb, ra, l, 5), c);
    o.position.copy(a).add(b).multiplyScalar(0.5);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    return o;
  };
  g.add(stav(fran, kna, r, r * 0.8), stav(kna, fot, r * 0.8, r * 0.35), d(klot(r * 0.9, 5), c, kna.x, kna.y, kna.z));
  return g;
}
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// Det bleka mångbenta: en ledad kropp i tre delar, åtta långa ben med
// knäna högt, och käkar i stället för ögon.
function nyKrypare(): THREE.Group {
  const g = new THREE.Group();
  const blek = 0xe8dfcb;
  const delar: [number, number, number][] = [[0.3, 0.32, -0.32], [0.26, 0.34, 0.02], [0.18, 0.3, 0.3]];
  delar.forEach(([r, y, z]) => g.add(d(klot(r, 10).scale(1, 0.62, 1.1), blek, 0, y, z)));
  // Ränder över ryggen, som leder.
  [-0.18, 0.12].forEach((z) => g.add(d(new THREE.TorusGeometry(0.22, 0.03, 4, 10, Math.PI), 0xcfc4ac, 0, 0.32, z)));
  g.children.slice(-2).forEach((o) => (o.rotation.y = Math.PI / 2));
  // Käkarna.
  [-1, 1].forEach((s) => {
    const k = d(new THREE.ConeGeometry(0.035, 0.2, 4), 0xb8a888, s * 0.07, 0.24, 0.48);
    k.rotation.set(Math.PI / 2, 0, -s * 0.5);
    g.add(k);
  });
  for (let i = 0; i < 4; i++) {
    const z = -0.3 + i * 0.2;
    [-1, 1].forEach((s) => {
      const spridd = (i - 1.5) * 0.35;
      g.add(led(V(s * 0.18, 0.34, z), V(s * 0.48, 0.62, z + spridd * 0.3), V(s * 0.72, 0.0, z + spridd * 0.6), 0.04, blek));
    });
  }
  return g;
}

// Det långa väsande: en ring av kropp i en hög av damm, och halsen som
// reser sig i ett S med en bred nacke och lysande ögon.
function nyYngel(): THREE.Group {
  const g = new THREE.Group();
  const fjall = 0x8aa050, buk = 0xd8d090;
  g.add(d(lathe([[0.62, 0.0], [0.5, 0.08], [0.25, 0.14], [0.0, 0.16]], 12), 0xa89878)); // dammet
  const ring = d(new THREE.TorusGeometry(0.34, 0.11, 6, 16, Math.PI * 1.7), fjall, 0, 0.16, 0);
  ring.rotation.x = Math.PI / 2;
  g.add(ring);
  const kurva = new THREE.CatmullRomCurve3([V(0.34, 0.16, 0.0), V(0.3, 0.45, 0.18), V(0.05, 0.75, 0.1), V(0.0, 1.0, -0.05), V(0.05, 1.22, 0.05)]);
  g.add(d(new THREE.TubeGeometry(kurva, 24, 0.1, 8), fjall));
  // Buken: en ljus rand fram på halsen.
  const bukKurva = new THREE.CatmullRomCurve3([V(0.36, 0.3, 0.12), V(0.2, 0.62, 0.22), V(0.06, 0.95, 0.07), V(0.07, 1.15, 0.12)]);
  g.add(d(new THREE.TubeGeometry(bukKurva, 16, 0.05, 6), buk));
  const huvud = new THREE.Group();
  huvud.name = "huvud";
  huvud.position.set(0.05, 1.28, 0.1);
  huvud.rotation.x = 0.35;
  // Nacken: en bred, platt skärm bakom huvudet.
  const skarm = d(klot(0.24, 10).scale(1, 1.15, 0.25), fjall, 0, -0.08, -0.08);
  huvud.add(skarm);
  huvud.add(d(klot(0.14, 8).scale(1, 0.6, 1.5), fjall, 0, 0, 0.08));
  [-1, 1].forEach((s) => huvud.add(glod(0xffcc33, 0.035).translateX(s * 0.08).translateY(0.05).translateZ(0.17)));
  const tunga = d(new THREE.BoxGeometry(0.02, 0.01, 0.16), 0xb02a2a, 0, -0.03, 0.3);
  huvud.add(tunga);
  g.add(huvud);
  return g;
}

// Gestalten i fjällrustning: rustningen i varv av fjäll som lutar utåt,
// en hjälm lång som en nos med en kam, en hög sköld och ett spjut med
// bladformad udd.
function nyFjallvakt(): THREE.Group {
  const g = new THREE.Group();
  const fjall = 0x7fae9c, mork = 0x4f7a6c, metall = 0xc0c4c0;
  g.add(benpar(mork, 0.5));
  // Varven: koner som vidgar sig nedåt, staplade som fjäll.
  for (let i = 0; i < 5; i++) {
    const y = 0.5 + i * 0.13, r = 0.34 - i * 0.035;
    g.add(d(new THREE.ConeGeometry(r, 0.2, 10, 1, true), i % 2 ? fjall : mork, 0, y + 0.1, 0));
  }
  g.add(d(klot(0.2, 8).scale(1.2, 0.6, 1), fjall, 0, 1.12, 0)); // axlarna
  const hjalm = new THREE.Group();
  hjalm.position.y = 1.36;
  hjalm.add(d(klot(0.17, 10).scale(1, 0.9, 1.45), metall, 0, 0, 0.05));
  hjalm.add(d(new THREE.BoxGeometry(0.04, 0.16, 0.42), fjall, 0, 0.16, -0.02));
  [-1, 1].forEach((s) => hjalm.add(glod(0xffcc44, 0.03).translateX(s * 0.08).translateY(0.0).translateZ(0.2)));
  g.add(hjalm);
  const sk = arm(mork, -1, 0.8, 0.25);
  const skold = new THREE.Group();
  skold.position.set(0.0, -0.4, 0.16);
  skold.rotation.x = -0.15;
  const form = new THREE.Shape();
  form.moveTo(0, 0.45); form.lineTo(0.24, 0.3); form.lineTo(0.2, -0.2); form.lineTo(0, -0.42); form.lineTo(-0.2, -0.2); form.lineTo(-0.24, 0.3); form.closePath();
  skold.add(d(new THREE.ExtrudeGeometry(form, { depth: 0.05, bevelEnabled: false }), mork));
  for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) {
    const f = d(new THREE.ConeGeometry(0.06, 0.1, 4), fjall, -0.11 + i * 0.11, 0.22 - r * 0.2, 0.07);
    f.rotation.x = Math.PI;
    skold.add(f);
  }
  sk.add(skold);
  const v = arm(mork, 1, 0.3, 0.15);
  const spjut = new THREE.Group();
  spjut.position.set(0, -0.48, 0.02);
  spjut.add(d(cyl(0.025, 0.025, 2.0, 5), NY.tra, 0, 0.5, 0));
  spjut.add(d(klot(0.07, 6).scale(0.6, 2.2, 0.25), metall, 0, 1.58, 0));
  v.add(spjut);
  g.add(sk, v);
  return g;
}

// Den grönaktiga skepnaden: en kåpa i trasor med taggig fåll, en huva
// utan ansikte med två lysande ögon, armarna framsträckta, och kvar av
// äventyraren ett bälte och ett avbrutet svärd.
function nyGallgast(): THREE.Group {
  const g = new THREE.Group();
  const dimma = new THREE.MeshLambertMaterial({ color: 0xa8e09a, emissive: 0x24502a, transparent: true, opacity: 0.72, flatShading: true });
  maladKopia(dimma);
  const kapa = new THREE.ConeGeometry(0.42, 1.25, 14, 3, true);
  const p = kapa.attributes.position;
  for (let i = 0; i < p.count; i++) {
    if (p.getY(i) < -0.6) {
      const a = Math.atan2(p.getX(i), p.getZ(i));
      p.setY(i, p.getY(i) + (Math.floor((a + Math.PI) * 14 / (Math.PI * 2)) % 2 ? 0.16 : 0));
    }
  }
  kapa.computeVertexNormals();
  const kropp = new THREE.Group();
  kropp.position.y = 0.16;
  kropp.add(d(kapa, dimma, 0, 0.62, 0));
  kropp.add(d(new THREE.ConeGeometry(0.22, 0.4, 10, 1, true), dimma, 0, 1.38, -0.02));
  kropp.add(d(klot(0.13, 8), new THREE.MeshBasicMaterial({ color: 0x0c1a0e }), 0, 1.28, 0.04));
  [-1, 1].forEach((s) => kropp.add(glod(0xe0ffc0, 0.035).translateX(s * 0.06).translateY(1.3).translateZ(0.15)));
  [-1, 1].forEach((s) => {
    const a = d(new THREE.ConeGeometry(0.09, 0.6, 6, 1, true), dimma, s * 0.24, 1.0, 0.25);
    a.rotation.x = Math.PI / 2 + 0.3;
    kropp.add(a);
  });
  kropp.add(d(cyl(0.3, 0.31, 0.05, 12), 0x6a5030, 0, 0.75, 0), d(new THREE.BoxGeometry(0.08, 0.08, 0.02), 0xc9a040, 0, 0.75, 0.31));
  const svard = d(new THREE.BoxGeometry(0.04, 0.3, 0.012), 0xa0a8a0, 0.28, 0.58, 0.12);
  svard.rotation.z = 0.25;
  kropp.add(svard, d(new THREE.BoxGeometry(0.16, 0.03, 0.04), 0x5a4a38, 0.25, 0.73, 0.12));
  g.add(kropp);
  return g;
}

// Väsenet av vita ben: en stor bröstkorg av revben, en böjd ryggrad, en
// lång skalle med käke, långa armar med klor och lysande ögon.
function nyBenvaktare(): THREE.Group {
  const g = new THREE.Group();
  const ben = 0xf2ead6;
  [-1, 1].forEach((s) => g.add(led(V(s * 0.12, 0.62, 0), V(s * 0.16, 0.34, 0.1), V(s * 0.14, 0.02, 0.02), 0.045, ben)));
  g.add(d(klot(0.14, 6).scale(1.4, 0.6, 1), ben, 0, 0.62, 0)); // höften
  for (let i = 0; i < 9; i++) g.add(d(klot(0.06, 5), ben, 0, 0.7 + i * 0.09, -0.14 + Math.sin(i / 3) * 0.04));
  for (let i = 0; i < 5; i++) {
    const r = 0.3 - Math.abs(i - 1.5) * 0.03;
    const rev = d(new THREE.TorusGeometry(r, 0.028, 4, 14, Math.PI * 1.45), ben, 0, 0.82 + i * 0.1, -0.1);
    rev.rotation.set(Math.PI / 2 - 0.25, 0, Math.PI * 0.5 - Math.PI * 0.725);
    g.add(rev);
  }
  const skalle = new THREE.Group();
  skalle.position.set(0, 1.42, 0.02);
  skalle.rotation.x = 0.25;
  skalle.add(d(klot(0.15, 8).scale(1, 0.9, 1.5), ben, 0, 0, 0.04));
  skalle.add(d(new THREE.BoxGeometry(0.16, 0.05, 0.28), ben, 0, -0.1, 0.12));
  [-1, 1].forEach((s) => skalle.add(glod(0xff6a4a, 0.035).translateX(s * 0.07).translateY(0.03).translateZ(0.18)));
  g.add(skalle);
  [-1, 1].forEach((s) => {
    g.add(led(V(s * 0.3, 1.22, -0.05), V(s * 0.42, 0.88, 0.18), V(s * 0.34, 0.6, 0.4), 0.035, ben));
    for (let k = -1; k <= 1; k++) {
      const klo = d(new THREE.ConeGeometry(0.018, 0.14, 4), ben, s * 0.34 + k * 0.04, 0.55, 0.44);
      klo.rotation.x = 2.4;
      g.add(klo);
    }
  });
  return g;
}

const NYA_VARELSER: [string, string, () => THREE.Group][] = [
  ["krypare", "Det bleka mångbenta", nyKrypare],
  ["yngel", "Det långa väsande", nyYngel],
  ["fjallvakt", "Gestalten i fjällrustning", nyFjallvakt],
  ["gallgast", "Den grönaktiga skepnaden", nyGallgast],
  ["benvaktare", "Väsenet av vita ben", nyBenvaktare],
];
function nyVarelse(gor: () => THREE.Group): M.Figur {
  const inre = gor();
  const fig = M.miniatyr({ grupp: inre, steg: () => {} }, "#7a2418");
  return {
    grupp: fig.grupp,
    steg(t) {
      inre.scale.y = 1 + Math.sin(t / 650) * 0.015;
      inre.position.y = inre.children.length && gor === nyGallgast ? Math.sin(t / 500) * 0.05 : 0;
    },
  };
}
for (const efter of [false, true]) {
  const el = document.getElementById(efter ? "s11efter" : "s11fore") as HTMLCanvasElement | null;
  if (!el) continue;
  const v = vy(el, 560, 150, KARTA_PPU * 1.15, new THREE.Vector3(0, 0.6, 0));
  const figs: M.Figur[] = [];
  NYA_VARELSER.forEach(([typ, , gor], i) => {
    const f = efter ? nyVarelse(gor) : M.miniatyr(M.varelse(typ)!, "#7a2418");
    f.grupp.position.set((i - 2) * 1.35, 0, -(i - 2) * 1.35);
    f.grupp.rotation.y = 0.45;
    v.scen.add(f.grupp);
    figs.push(f);
  });
  v.rita = (t) => figs.forEach((f) => f.steg(t, false));
}
NYA_VARELSER.forEach(([typ, , gor]) => {
  for (const efter of [false, true]) {
    const el = document.getElementById(`s11-${typ}-${efter ? "efter" : "fore"}`) as HTMLCanvasElement | null;
    if (!el) continue;
    const v = vy(el, 170, 190, KARTA_PPU * 2.4, new THREE.Vector3(0, 0.75, 0));
    const f = efter ? nyVarelse(gor) : M.miniatyr(M.varelse(typ)!, "#7a2418");
    f.grupp.rotation.y = 0.45;
    v.scen.add(f.grupp);
    v.rita = (t) => f.steg(t, false);
  }
});

// ---- 12. Mörkare mellanting ----

// Ett mellanting mellan dagens figurer och KayKit, men mörkare: KayKits
// tydliga kännetecken (figurerna i avsnitt 10 och 11), med längre och
// smalare kroppar, mindre huvuden, en framåtlutning, mattare och mörkare
// färger, blek hud, trasiga fållar, och varelserna större, med tänder,
// taggar och klor. Kantljuset från steg 1 håller dem synliga.
function dyster(c: THREE.Color, mork: number, matt: number): void {
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  c.setHSL(hsl.h, hsl.s * matt, hsl.l * mork);
}
const ARGT = new THREE.Color(0xff3a1a);

// morkna gör en figur ur avsnitt 10 eller 11 mörkare. farg är vandrarens
// färg, eller null för en varelse.
function morkna(inre: THREE.Group, farg: string | null): void {
  const egen = farg ? new THREE.Color(farg) : null;
  const hud = new THREE.Color(NY.hud);
  const glod: THREE.Mesh[] = [];
  inre.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    if (o.material instanceof THREE.MeshBasicMaterial) {
      glod.push(o);
      return;
    }
    const m = o.material as THREE.MeshLambertMaterial;
    const c = m.color;
    if (egen && c.equals(egen)) dyster(c, 0.72, 0.8);
    else if (c.equals(hud)) c.set(0xb4ad9c); // blek, gråaktig hud
    else dyster(c, farg ? 0.62 : 0.45, 0.5);
    // Trasiga fållar: den nedersta kanten på kläder i ens färg hackas.
    if (egen && c.getHex() !== 0 && o.geometry instanceof THREE.LatheGeometry && m.color.getHSL({ h: 0, s: 0, l: 0 }).s > 0.2) {
      const p = o.geometry.attributes.position;
      let lag = Infinity;
      for (let i = 0; i < p.count; i++) lag = Math.min(lag, p.getY(i));
      const geo = o.geometry.clone();
      const q = geo.attributes.position;
      for (let i = 0; i < q.count; i++) {
        if (q.getY(i) > lag + 0.001) continue;
        const a = Math.atan2(q.getX(i), q.getZ(i));
        q.setY(i, q.getY(i) + ((Math.floor((a + Math.PI) * 6) % 3) * 0.05));
      }
      geo.computeVertexNormals();
      o.geometry = geo;
    }
    o.material = medKantljus(m, true);
  });
  if (farg) {
    // Längre och smalare, mindre huvud, lätt framåtlutad.
    inre.scale.set(0.9, 1.1, 0.9);
    inre.rotation.x = 0.07;
    const h = inre.getObjectByName("huvud");
    if (h) h.scale.setScalar(0.82);
  } else {
    // Varelserna: större, mer framåtlutade, med argare ögon.
    inre.scale.setScalar(1.22);
    inre.rotation.x = 0.1;
    glod.forEach((o) => {
      const m = (o.material as THREE.MeshBasicMaterial).clone();
      const l = m.color.getHSL({ h: 0, s: 0, l: 0 }).l;
      if (l < 0.3) return; // gapen och ansiktet är mörka, inte glöd
      m.color.lerp(ARGT, 0.35);
      o.material = m;
      o.scale.multiplyScalar(1.3);
    });
  }
}

// Det som läggs till varelserna: tänder, taggar och klor.
const TAND = 0xe8e0c8;
function tagg(x: number, y: number, z: number, rx: number, rz: number, h = 0.16, r = 0.035, c: number = 0x2a2420): THREE.Mesh {
  const o = d(new THREE.ConeGeometry(r, h, 4), c, x, y, z);
  o.rotation.set(rx, 0, rz);
  return o;
}
const TILLAGG: Record<string, (g: THREE.Group) => void> = {
  krypare(g) {
    // Ett öppet gap med tänder under huvudet, och borst längs ryggen.
    g.add(d(klot(0.09, 8).scale(1, 0.6, 0.6), 0x2a0a08, 0, 0.24, 0.47));
    for (let i = -2; i <= 2; i++) g.add(tagg(i * 0.035, 0.27, 0.5, Math.PI, 0, 0.07, 0.014, TAND));
    for (let i = 0; i < 6; i++) g.add(tagg(0, 0.5, -0.38 + i * 0.13, -0.3, 0, 0.12, 0.02, 0x8a8070));
  },
  yngel(g) {
    const h = g.getObjectByName("huvud");
    if (!h) return;
    // Gapet öppet, med två huggtänder.
    h.add(d(new THREE.BoxGeometry(0.16, 0.03, 0.2), 0x3a0a08, 0, -0.06, 0.14));
    [-1, 1].forEach((s) => h.add(tagg(s * 0.05, -0.08, 0.2, Math.PI, 0, 0.1, 0.018, TAND)));
  },
  fjallvakt(g) {
    // Taggar på axlarna och längs hjälmens kam.
    [-1, 1].forEach((s) => {
      for (let i = 0; i < 3; i++) g.add(tagg(s * (0.22 + i * 0.06), 1.2 - i * 0.03, -0.02, 0, -s * (0.5 + i * 0.25)));
    });
    for (let i = 0; i < 4; i++) g.add(tagg(0, 1.56, -0.15 + i * 0.1, -0.2, 0, 0.12, 0.025));
  },
  gallgast(g) {
    // Klor ur ärmarna.
    [-1, 1].forEach((s) => {
      for (let k = -1; k <= 1; k++) g.add(tagg(s * 0.24 + k * 0.04, 1.1, 0.56, Math.PI / 2 + 0.5, 0, 0.18, 0.016, 0xc8e0b8));
    });
  },
  benvaktare(g) {
    // Taggar ur ryggraden och ett gap med tänder.
    for (let i = 0; i < 7; i++) g.add(tagg(0, 0.78 + i * 0.1, -0.24, -1.2, 0, 0.16, 0.025, 0xe0d4b8));
    for (let i = -2; i <= 2; i++) g.add(tagg(i * 0.035, 1.3, 0.2, Math.PI + 0.25, 0, 0.07, 0.013, TAND));
  },
};

function morkKlass(gor: (f: string) => THREE.Group, farg: string): M.Figur {
  const inre = gor(farg);
  morkna(inre, farg);
  const fig = M.miniatyr({ grupp: inre, steg: () => {} }, farg);
  return {
    grupp: fig.grupp,
    steg(t) {
      inre.scale.y = 1.1 * (1 + Math.sin(t / 800) * 0.01);
    },
  };
}
function morkVarelse(typ: string, gor: () => THREE.Group): M.Figur {
  const inre = gor();
  TILLAGG[typ]?.(inre);
  morkna(inre, null);
  const fig = M.miniatyr({ grupp: inre, steg: () => {} }, "#7a2418", 1.2);
  return {
    grupp: fig.grupp,
    steg(t) {
      inre.scale.y = 1.22 * (1 + Math.sin(t / 600) * 0.02);
      if (typ === "gallgast") inre.position.y = Math.sin(t / 500) * 0.05;
    },
  };
}

// Raderna i Mellan: i dag, egna (avsnitt 10 och 11) och mörkare.
for (const [id, slag] of [["s12klass-idag", 0], ["s12klass-egna", 1], ["s12klass-mork", 2]] as const) {
  const el = document.getElementById(id) as HTMLCanvasElement | null;
  if (!el) continue;
  const v = vy(el, 640, 150, KARTA_PPU * 1.15, new THREE.Vector3(0, 0.6, 0));
  const figs: M.Figur[] = [];
  NYA.forEach(([klass, , gor], i) => {
    const f = slag === 0 ? M.miniatyr(M.vandrare(klass, NYFARGER[i]), NYFARGER[i]) : slag === 1 ? nyFigur(gor, NYFARGER[i]) : morkKlass(gor, NYFARGER[i]);
    f.grupp.position.set((i - 2.5) * 1.25, 0, -(i - 2.5) * 1.25);
    f.grupp.rotation.y = 0.45;
    v.scen.add(f.grupp);
    figs.push(f);
  });
  v.rita = (t) => figs.forEach((f) => f.steg(t, false));
}
for (const [id, slag] of [["s12var-idag", 0], ["s12var-egna", 1], ["s12var-mork", 2]] as const) {
  const el = document.getElementById(id) as HTMLCanvasElement | null;
  if (!el) continue;
  const v = vy(el, 640, 170, KARTA_PPU * 1.15, new THREE.Vector3(0, 0.7, 0));
  const figs: M.Figur[] = [];
  NYA_VARELSER.forEach(([typ, , gor], i) => {
    const f = slag === 0 ? M.miniatyr(M.varelse(typ)!, "#7a2418") : slag === 1 ? nyVarelse(gor) : morkVarelse(typ, gor);
    f.grupp.position.set((i - 2) * 1.5, 0, -(i - 2) * 1.5);
    f.grupp.rotation.y = 0.45;
    v.scen.add(f.grupp);
    figs.push(f);
  });
  v.rita = (t) => figs.forEach((f) => f.steg(t, false));
}
// Var och en i Nära, mörkare.
NYA.forEach(([klass, , gor], i) => {
  const el = document.getElementById(`s12-${klass}`) as HTMLCanvasElement | null;
  if (!el) return;
  const v = vy(el, 150, 180, KARTA_PPU * 2.4, new THREE.Vector3(0, 0.85, 0));
  const f = morkKlass(gor, NYFARGER[i]);
  f.grupp.rotation.y = 0.45;
  v.scen.add(f.grupp);
  v.rita = (t) => f.steg(t, false);
});
NYA_VARELSER.forEach(([typ, , gor]) => {
  const el = document.getElementById(`s12-${typ}`) as HTMLCanvasElement | null;
  if (!el) return;
  const v = vy(el, 150, 180, KARTA_PPU * 2.0, new THREE.Vector3(0, 0.95, 0));
  const f = morkVarelse(typ, gor);
  f.grupp.rotation.y = 0.45;
  v.scen.add(f.grupp);
  v.rita = (t) => f.steg(t, false);
});

// ---- Vägarna framåt: en scen som byter väg ----

// Ett klick på A, B, C eller D (eller I dag) bygger om scenen: de sex
// klasserna framför och de fem varelserna bakom, i den valda vägen.
function kantljusPa(rot: THREE.Object3D): void {
  rot.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    if (o.userData.kontur) o.material = tjockKontur;
    else if (o.material instanceof THREE.MeshLambertMaterial) o.material = medKantljus(o.material, true);
  });
}
type Stalld = { grupp: THREE.Object3D; steg: (t: number) => void };
const VAG_TEXT: Record<string, string> = {
  idag: "I dag: figurerna som de är i spelet.",
  A: "A: dagens figurer med kantljus, tjockare kontur, mättare färg och större kännetecken. Den egna vandraren (längst till vänster) har ljuspölen.",
  B: "B: egna figurer, omritade med spelets teknik.",
  C: "C: egna figurer, mörkare: längre, smalare, blekare och trasigare, och varelserna med tänder, taggar och klor.",
  D: "D: fria modeller (KayKit och Quaternius) med spelets stil. Bara Legoknekten, Tjuven, Ormtjusaren och det långa väsande finns som modeller; de andra står som i dag, gråa. Modellerna har inte vandrarens färg utom Legoknekten.",
};
const D_MODELL: Record<string, string> = { legoknekt: "knightA", tjuv: "rogue", ormtjusare: "mage", yngel: "snake" };
const vagEl = document.getElementById("s0vag") as HTMLCanvasElement | null;
if (vagEl) {
  const v = vy(vagEl, 1000, 380, KARTA_PPU * 1.5, new THREE.Vector3(-0.3, 0.7, -0.3));
  const lager = new THREE.Group();
  v.scen.add(lager);
  let stallda: Stalld[] = [];
  let gen = 0;
  const klassPlats = (i: number) => new THREE.Vector3((i - 2.5) * 2.1 + 1.6, 0, -(i - 2.5) * 2.1 + 1.6);
  const varPlats = (i: number) => new THREE.Vector3((i - 2) * 2.6 - 2.2, 0, -(i - 2) * 2.6 - 2.2);
  const gra = (rot: THREE.Object3D) =>
    rot.traverse((o) => {
      if (o instanceof THREE.Mesh && o.material instanceof THREE.MeshLambertMaterial) {
        const m = o.material.clone();
        const l = m.color.getHSL({ h: 0, s: 0, l: 0 }).l;
        m.color.setHSL(0, 0, l * 0.7);
        m.transparent = true;
        m.opacity = 0.55;
        o.material = m;
      }
    });
  const stall = (st: Stalld, plats: THREE.Vector3) => {
    st.grupp.position.copy(plats);
    st.grupp.rotation.y = 0.45;
    lager.add(st.grupp);
    stallda.push(st);
  };
  const valj = (vag: string) => {
    gen++;
    const min = gen;
    lager.clear();
    stallda = [];
    document.querySelectorAll("[data-vag]").forEach((e) => e.classList.toggle("aktiv", (e as HTMLElement).dataset.vag === vag));
    const text = document.getElementById("s0vagtext");
    if (text) text.textContent = VAG_TEXT[vag];
    NYA.forEach(([klass, , gor], i) => {
      const farg = NYFARGER[i];
      let st: Stalld | null = null;
      if (vag === "idag") {
        const f = M.miniatyr(M.vandrare(klass, farg), farg);
        st = { grupp: f.grupp, steg: (t) => f.steg(t + i * 300, false) };
      } else if (vag === "A") {
        const b = bygg(klass, farg, { efter: true, egen: i === 0 ? 1 : undefined });
        st = { grupp: b.rot, steg: (t) => b.figur.steg(t + i * 300, false) };
      } else if (vag === "B") {
        const f = nyFigur(gor, farg);
        st = { grupp: f.grupp, steg: (t) => f.steg(t, false) };
      } else if (vag === "C") {
        const f = morkKlass(gor, farg);
        st = { grupp: f.grupp, steg: (t) => f.steg(t, false) };
      } else if (vag === "D") {
        const namn = D_MODELL[klass];
        if (namn) {
          provmodell(namn, true).then((r) => {
            if (!r || min !== gen) return;
            stall({ grupp: r.rot, steg: (t) => r.spela("vilar", t) }, klassPlats(i));
          });
        } else {
          const f = M.miniatyr(M.vandrare(klass, farg), farg);
          gra(f.grupp);
          st = { grupp: f.grupp, steg: (t) => f.steg(t + i * 300, false) };
        }
      }
      if (st) stall(st, klassPlats(i));
    });
    NYA_VARELSER.forEach(([typ, , gor], i) => {
      let st: Stalld | null = null;
      if (vag === "idag" || vag === "A" || (vag === "D" && !D_MODELL[typ])) {
        const f = M.miniatyr(M.varelse(typ)!, "#7a2418");
        if (vag === "A") kantljusPa(f.grupp);
        if (vag === "D") gra(f.grupp);
        st = { grupp: f.grupp, steg: (t) => f.steg(t + i * 400, false) };
      } else if (vag === "B") {
        const f = nyVarelse(gor);
        st = { grupp: f.grupp, steg: (t) => f.steg(t, false) };
      } else if (vag === "C") {
        const f = morkVarelse(typ, gor);
        st = { grupp: f.grupp, steg: (t) => f.steg(t, false) };
      } else if (vag === "D") {
        provmodell(D_MODELL[typ], true).then((r) => {
          if (!r || min !== gen) return;
          stall({ grupp: r.rot, steg: (t) => r.spela("vilar", t) }, varPlats(i));
        });
      }
      if (st) stall(st, varPlats(i));
    });
  };
  v.rita = (t) => stallda.forEach((s) => s.steg(t));
  document.querySelectorAll("[data-vag]").forEach((e) =>
    e.addEventListener("click", (ev) => {
      if ((ev.target as HTMLElement).tagName === "A") return;
      valj((e as HTMLElement).dataset.vag!);
      if ((e as HTMLElement).classList.contains("vag")) document.getElementById("s0vag")?.scrollIntoView({ behavior: "smooth", block: "center" });
    }),
  );
  valj("C");
}

// ---- Ritningen ----

// #t=1500 i adressen fryser tiden, för att granska en fas i taget.
const fryst = () => {
  const m = /t=(\d+)/.exec(location.hash);
  return m ? Number(m[1]) : null;
};
let sist = 0;
function ruta(t: number): void {
  requestAnimationFrame(ruta);
  if (t - sist < 30) return; // högst 33 bilder i sekunden räcker för skisser
  sist = t;
  const f = fryst();
  if (f !== null) t = f;
  for (const v of vyer) {
    if (!synlig(v.ut)) continue;
    v.rita(t);
    renderer.setViewport(0, 0, v.w, v.h);
    renderer.setScissor(0, 0, v.w, v.h);
    renderer.setScissorTest(true);
    renderer.render(v.scen, v.kam);
    const x = v.ut.getContext("2d")!;
    x.clearRect(0, 0, v.ut.width, v.ut.height);
    const H = renderer.domElement.height;
    x.drawImage(renderer.domElement, 0, H - v.h * DPR, v.w * DPR, v.h * DPR, 0, 0, v.ut.width, v.ut.height);
  }
}
function synlig(el: HTMLElement): boolean {
  const r = el.getBoundingClientRect();
  return r.bottom > -50 && r.top < window.innerHeight + 50;
}
requestAnimationFrame(ruta);
