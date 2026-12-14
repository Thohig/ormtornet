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

// ---- Ritningen ----

let sist = 0;
function ruta(t: number): void {
  requestAnimationFrame(ruta);
  if (t - sist < 30) return; // högst 33 bilder i sekunden räcker för skisser
  sist = t;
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
