// Modellerna på kartan snett ovanifrån: vandrarna med det deras klass bär,
// och varelserna. Allt är enkla low-poly-former byggda i kod. Varje modell
// tittar mot +z och står på golvet (y = 0); kartan vrider och flyttar den.
//
// Klasserna och varelserna hittas med sitt id i data/klasser.json och
// data/monster.json. En klass utan modell får en vanlig huva, och en
// varelse utan modell visas med sitt tecken (se karta.ts).
import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";

export interface Figur {
  grupp: THREE.Group;
  // steg rör modellen varje bildruta: t är tiden i millisekunder och gar
  // sant medan figuren går.
  steg(t: number, gar: boolean): void;
  // dor låter figuren falla på sitt eget sätt: f går från 0 till 1 och står
  // sedan kvar på 1. En figur utan dor faller framåt (se karta.ts).
  dor?(f: number): void;
  // gor rör armarna, benen eller huvudet i en rörelse (anfall, traffad, ta,
  // sok, drick, garden, fast), efter steg och utöver hela figurens rörelse i
  // karta.ts. f går från 0 till 1 under rörelsen.
  gor?(slag: string, f: number, t: number): void;
  // klipp säger om figuren har en egen rörelse för slag (en figur ur
  // Blender). Då rör kartan inte hela figuren (rorelse i rorelser.ts).
  klipp?(slag: string): boolean;
}

// ---- Delade material och geometrier ----

const material = new Map<string, THREE.Material>();

function lam(farg: THREE.ColorRepresentation, extra: { emissive?: number; opacity?: number } = {}): THREE.Material {
  const c = new THREE.Color(farg);
  const k = c.getHexString() + JSON.stringify(extra);
  let m = material.get(k);
  if (!m) {
    m = new THREE.MeshLambertMaterial({
      color: c,
      flatShading: true,
      emissive: extra.emissive ?? 0,
      transparent: extra.opacity !== undefined,
      opacity: extra.opacity ?? 1,
      side: extra.opacity !== undefined ? THREE.DoubleSide : THREE.FrontSide,
    });
    malad(m);
    material.set(k, m);
  }
  return m;
}

// malad ger materialet ytan på en målad spelfigur: kanterna som vänder
// sig bort från kameran mörknar, som den tunna mörka linjen kring en målad
// figur; det som vetter nedåt får en mörkare ton, som färgen som har runnit
// ner i skrevorna; och det som vetter uppåt fångar ljuset, som när man
// drar en torr pensel över topparna. Allt räknas per bildpunkt i samma
// shader, så det kostar inget extra att rita.
function malad(m: THREE.Material): void {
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

// Konturen: varje målad del får ett mörkt skal som bara syns bakifrån och
// sticker ut en aning, så att det blir en tunn mörk linje kring figuren.
// Alla skal delar ett material, så att kartan kan slå av dem på en gång
// när den behöver gå lättare (konturer).
function konturMaterial(bredd: number): THREE.MeshBasicMaterial {
  const m = new THREE.MeshBasicMaterial({ color: 0x16110c, side: THREE.BackSide });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n\ttransformed += normalize(normal) * " + bredd.toFixed(4) + ";");
  };
  m.customProgramCacheKey = () => "kontur" + bredd;
  return m;
}
const KONTUR = konturMaterial(0.016);
// Figurerna ur Blender skalas med BLENDER_SKALA (0,7); skalet skjuts ut
// före skalningen och måste vara bredare för att linjen ska bli lika tunn.
const KONTUR_SKINN = konturMaterial(0.016 / 0.7); // 0,7 = BLENDER_SKALA

// konturer slår på eller av konturen kring alla figurer.
export function konturer(pa: boolean): void {
  KONTUR.visible = pa;
  KONTUR_SKINN.visible = pa;
}

// konturera ger varje målad, ogenomskinlig del av o en kontur.
function konturera(o: THREE.Object3D): void {
  const delar: THREE.Mesh[] = [];
  o.traverse((m) => {
    if (m instanceof THREE.Mesh && !m.userData.kontur && m.material instanceof THREE.MeshLambertMaterial && !m.material.transparent) delar.push(m);
  });
  delar.forEach((m) => {
    let k: THREE.Mesh;
    if (m instanceof THREE.SkinnedMesh) {
      // En figur ur Blender: skalet måste böjas med samma skelett, annars
      // står det kvar i vilan när figuren rör sig. Det sitter i delen och
      // har samma läge, så samma bindning gäller.
      const s = new THREE.SkinnedMesh(m.geometry, KONTUR_SKINN);
      s.bind(m.skeleton, m.bindMatrix);
      s.frustumCulled = false;
      k = s;
    } else k = new THREE.Mesh(m.geometry, KONTUR);
    k.userData.kontur = true;
    m.add(k);
  });
}

function lysande(farg: THREE.ColorRepresentation): THREE.Material {
  const k = "lys" + new THREE.Color(farg).getHexString();
  let m = material.get(k);
  if (!m) {
    m = new THREE.MeshBasicMaterial({ color: farg });
    material.set(k, m);
  }
  return m;
}

const geometrier = new Map<string, THREE.BufferGeometry>();
function geo(k: string, gor: () => THREE.BufferGeometry): THREE.BufferGeometry {
  let g = geometrier.get(k);
  if (!g) {
    g = gor();
    geometrier.set(k, g);
  }
  return g;
}

function del(g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const o = new THREE.Mesh(g, m);
  o.position.set(x, y, z);
  o.castShadow = true;
  return o;
}

// ---- Socklarna ----

// miniatyr ställer figuren på en rund sockel av tenn, som en målad
// spelfigur: en mörk fot, en kant målad i färgen kant och en jordfärgad
// ovansida. Själva modellen ligger i grupp.userData.modell, så att kartan
// kan lägga ner den när vandraren dör medan sockeln står kvar. storlek är
// figurens storlek (modell.storlek), och en stor figur får en större sockel.
export function miniatyr(f: Figur, kant: THREE.ColorRepresentation, storlek = 1): Figur {
  const g = new THREE.Group();
  const fot = new THREE.Group();
  fot.add(del(geo("sockel", () => new THREE.CylinderGeometry(0.45, 0.5, 0.09, 24)), lam(0x3b3733), 0, 0.045, 0));
  fot.add(del(geo("sockelkant", () => new THREE.CylinderGeometry(0.505, 0.505, 0.035, 24)), lam(kant), 0, 0.03, 0));
  fot.add(del(geo("sockeltopp", () => new THREE.CylinderGeometry(0.44, 0.44, 0.012, 24)), lam(0x4a4034), 0, 0.093, 0));
  fot.scale.setScalar(Math.max(0.85, Math.min(1.6, storlek)));
  fot.children.forEach((o) => (o.receiveShadow = true));
  const modell = new THREE.Group();
  modell.add(f.grupp);
  modell.position.y = SOCKEL;
  g.add(fot, modell);
  g.userData.modell = modell;
  konturera(g);
  return { grupp: g, steg: f.steg, dor: f.dor, gor: f.gor };
}

// SOCKEL är sockelns höjd, där figuren står.
export const SOCKEL = 0.1;

// ---- Vandrarna ----

// Vandrarna är mörka tennfigurer (väg C i docs/vandrarnas-grafik.md):
// långa och smala, med små huvuden och en lätt framåtlutning, blek hud,
// matta färger och trasiga fållar. Klassens kännetecken är stora, och
// vandrarens färg sitter på det största: kåpan, rocken, kjolen eller
// capen. Kläderna är koner som vidgar sig nedåt, så att de fångar
// facklan, som lyser uppifrån. Ett svalt kantljus snett bakifrån skiljer
// figuren från golvet.

const HUD = 0xb4ad9c; // blek och gråaktig
const TRA = 0x6b4f2e;
const METALL = 0x9a9a92;

// ton gör en färg mörkare och mattare. egen är vandrarens färg, som får
// behålla mer av sin ton.
function ton(c: THREE.ColorRepresentation, egen = false): THREE.Color {
  const f = new THREE.Color(c);
  const hsl = { h: 0, s: 0, l: 0 };
  f.getHSL(hsl);
  return egen ? f.setHSL(hsl.h, hsl.s * 0.8, hsl.l * 0.72) : f.setHSL(hsl.h, hsl.s * 0.55, hsl.l * 0.62);
}

// kant är lam med kantljuset: ett svalt ljus snett bakifrån, bara på
// figuren, räknat i samma shader som den målade ytan.
function kant(farg: THREE.ColorRepresentation): THREE.Material {
  const c = new THREE.Color(farg);
  const k = "kant" + c.getHexString();
  let m = material.get(k);
  if (!m) {
    const n = new THREE.MeshLambertMaterial({ color: c, flatShading: true });
    n.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace(
        "#include <opaque_fragment>",
        `{
        vec3 mV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);
        float mKant = clamp(dot(normal, mV), 0.0, 1.0);
        float mUpp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
        outgoingLight *= mix(0.3, 1.0, smoothstep(0.12, 0.6, mKant));
        outgoingLight *= 1.0 - 0.4 * clamp(-mUpp, 0.0, 1.0);
        outgoingLight += diffuseColor.rgb * 0.28 * smoothstep(0.45, 0.9, mUpp);
        vec3 kL = normalize((viewMatrix * vec4(-0.7, 0.45, -0.7, 0.0)).xyz);
        float kKant = pow(1.0 - mKant, 2.0);
        outgoingLight += vec3(0.55, 0.68, 0.95) * 1.15 * kKant * clamp(dot(normal, kL) + 0.35, 0.0, 1.0);
      }
      #include <opaque_fragment>`,
      );
    };
    n.customProgramCacheKey = () => "maladKant";
    m = n;
    material.set(k, m);
  }
  return m;
}

// d sätter en del i en färg som redan är tonad, på en plats.
function d(g: THREE.BufferGeometry, farg: THREE.ColorRepresentation | THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  return del(g, farg instanceof THREE.Material ? farg : kant(farg), x, y, z);
}
// lathe ger en rund form ur en profil [radie, höjd] nerifrån och upp.
function lathe(k: string, profil: [number, number][], sidor = 10): THREE.BufferGeometry {
  return geo("lathe" + k, () => new THREE.LatheGeometry(profil.map(([r, h]) => new THREE.Vector2(r, h)), sidor));
}
// trasig är lathe med en hackig nedre kant, som en sliten fåll.
function trasig(k: string, profil: [number, number][], sidor = 12): THREE.BufferGeometry {
  return geo("trasig" + k, () => {
    const g = new THREE.LatheGeometry(profil.map(([r, h]) => new THREE.Vector2(r, h)), sidor);
    const p = g.attributes.position;
    const lag = profil[0][1];
    for (let i = 0; i < p.count; i++) {
      if (p.getY(i) > lag + 0.001) continue;
      const a = Math.atan2(p.getX(i), p.getZ(i));
      p.setY(i, p.getY(i) + (Math.floor((a + Math.PI) * 6) % 3) * 0.05);
    }
    g.computeVertexNormals();
    return g;
  });
}
function cyl(k: string, rt: number, rb: number, h: number, n = 8): THREE.BufferGeometry {
  return geo(`cyl${k}|${rt}|${rb}|${h}|${n}`, () => new THREE.CylinderGeometry(rt, rb, h, n));
}
function klot(r: number, n = 10): THREE.BufferGeometry {
  return geo(`klot${r}|${n}`, () => new THREE.SphereGeometry(r, n, Math.max(6, n - 3)));
}
function lada(x: number, y: number, z: number): THREE.BufferGeometry {
  return geo(`låda${x}|${y}|${z}`, () => new THREE.BoxGeometry(x, y, z));
}
function kon(r: number, h: number, n: number, oppen = false): THREE.BufferGeometry {
  return geo(`kon${r}|${h}|${n}|${oppen}`, () => new THREE.ConeGeometry(r, h, n, 1, oppen));
}
function ring(r: number, t: number, n: number, m: number, bage = Math.PI * 2): THREE.BufferGeometry {
  return geo(`ring${r}|${t}|${n}|${m}|${bage}`, () => new THREE.TorusGeometry(r, t, n, m, bage));
}

// Kroppen som klasserna bygger på: armarna och benen rör sig när
// vandraren går, och huvudet sitter högst upp.
interface Kropp {
  g: THREE.Group; // allt som står på foten
  kropp: THREE.Group; // det som rör sig med andningen
  ben: THREE.Group[];
  armar: { a: THREE.Group; fram: number; svang: number }[];
}
// arm hänger från axeln med armbågen böjd: vinkel framåt och ut åt sidan.
// svang är hur mycket armen svänger när vandraren går.
function arm(b: Kropp, farg: THREE.ColorRepresentation, sida: number, fram: number, ut = 0.15, lang = 0.46, svang = 0.5): THREE.Group {
  const a = new THREE.Group();
  a.position.set(sida * 0.22, 1.08, 0);
  a.add(d(cyl("arm", 0.06, 0.05, lang, 6), farg, 0, -lang / 2, 0));
  a.add(d(klot(0.055, 6), HUD, 0, -lang - 0.02, 0));
  a.rotation.set(-fram, 0, sida * ut);
  b.armar.push({ a, fram: -fram, svang });
  return a;
}
function huvud(): THREE.Group {
  const h = new THREE.Group();
  h.position.y = 1.36;
  h.scale.setScalar(0.82);
  h.add(d(klot(0.17), HUD));
  h.add(d(klot(0.028, 5), 0x1a1410, -0.06, 0.02, 0.15), d(klot(0.028, 5), 0x1a1410, 0.06, 0.02, 0.15));
  return h;
}
// benpar ger två ben som svänger kring höften.
function benpar(b: Kropp, farg: THREE.ColorRepresentation, hojd = 0.56): void {
  const sko = ton(0x4a4038);
  [-1, 1].forEach((s) => {
    const ben = new THREE.Group();
    ben.position.set(s * 0.1, hojd, 0);
    ben.add(d(cyl("ben", 0.075, 0.065, hojd, 6), farg, 0, -hojd / 2, 0));
    ben.add(d(lada(0.13, 0.07, 0.2), sko, 0, -hojd + 0.035, 0.03));
    b.g.add(ben);
    b.ben.push(ben);
  });
}

// Klassernas egna delar. f är vandrarens färg (tonad), kf klassens färg
// ur data/klasser.json (tonad) eller klassens egen.
type Klass = (b: Kropp, f: THREE.Color, kf: (egen: number) => THREE.Color) => void;
const N = {
  morkt: ton(0x4a4038),
  lader: ton(0x8a6440),
  tra: ton(0x9a7048),
  jarn: ton(0xb0b4b6),
  linne: ton(0xeee4cc),
  ort: ton(0x5f8a3e),
  guld: ton(0xc9a040),
};

const KLASSER: Record<string, Klass> = {
  // Järnhatt med brätte, vapenrock i ens färg med ett kors, rund sköld i
  // ens färg och ett kort svärd.
  legoknekt(b, f, kf) {
    benpar(b, N.lader);
    const k = b.kropp;
    k.add(d(lathe("lk", [[0.26, 0.5], [0.2, 1.0], [0.16, 1.12], [0.1, 1.16]]), N.jarn));
    k.add(d(trasig("lk", [[0.36, 0.42], [0.3, 0.6], [0.22, 0.95], [0.17, 1.12], [0.1, 1.16]]), f));
    k.add(d(lada(0.06, 0.4, 0.02), N.linne, 0, 0.78, 0.3), d(lada(0.24, 0.06, 0.02), N.linne, 0, 0.84, 0.29));
    const h = huvud();
    h.add(d(geo("järnhatt", () => new THREE.SphereGeometry(0.19, 10, 7).scale(1, 0.8, 1)), N.jarn, 0, 0.06, 0));
    h.add(d(cyl("brätte", 0.33, 0.33, 0.03, 14), N.jarn, 0, 0.04, 0));
    k.add(h);
    const v = arm(b, N.jarn, 1, 0.35);
    const svard = new THREE.Group();
    svard.position.set(0, -0.5, 0.02);
    svard.rotation.x = 0.45;
    svard.add(d(lada(0.05, 0.62, 0.015), ton(0xc8ccd0), 0, 0.36, 0), d(lada(0.2, 0.035, 0.05), N.morkt, 0, 0.05, 0), d(cyl("fäste", 0.025, 0.025, 0.12, 5), N.lader, 0, -0.02, 0));
    v.add(svard);
    const sk = arm(b, N.jarn, -1, 0.55, 0.12, 0.46, 0.1);
    const skold = new THREE.Group();
    skold.position.set(0.02, -0.4, 0.04);
    skold.rotation.x = Math.PI / 2 - 0.9;
    skold.add(d(cyl("sköld", 0.27, 0.27, 0.05, 16), f), d(cyl("sköldkant", 0.29, 0.29, 0.035, 16), kf(0x9a7048), 0, -0.01, 0), d(klot(0.06, 8), N.jarn, 0, 0.04, 0));
    sk.add(skold);
    k.add(v, sk);
  },
  // Huva och kort cape i ens färg, framåtlutad, dolk i varje hand och en
  // pung vid bältet.
  tjuv(b, f, kf) {
    benpar(b, N.morkt, 0.52);
    const k = b.kropp;
    k.rotation.x = 0.12;
    k.position.z = -0.03;
    const tunika = ton(0x6a6058);
    k.add(d(lathe("tj", [[0.25, 0.48], [0.2, 0.75], [0.16, 1.0], [0.1, 1.14]]), tunika));
    k.add(d(cyl("bälte", 0.245, 0.245, 0.06, 10), N.lader, 0, 0.62, 0), d(klot(0.07, 6), kf(0x8a6440), 0.17, 0.56, 0.12));
    k.add(d(trasig("tj", [[0.4, 0.55], [0.32, 0.8], [0.22, 1.06], [0.12, 1.18]]), f));
    const h = huvud();
    h.position.y = 1.32;
    h.add(d(kon(0.23, 0.42, 10, true), f, 0, 0.12, -0.04));
    h.add(d(klot(0.2, 10), f, 0, 0.02, -0.04));
    k.add(h);
    [-1, 1].forEach((s) => {
      const a = arm(b, tunika, s, 0.45, 0.35, 0.42, 0.25);
      const dolk = d(lada(0.035, 0.26, 0.012), ton(0xd0d4d8), 0, -0.55, 0.03);
      dolk.rotation.x = 0.45;
      a.add(dolk);
      k.add(a);
    });
  },
  // Lång kjol och huvudduk i ens färg, ljus sjal, korg med örter på armen
  // och en krokig stav med en knippa som hänger.
  ortkvinna(b, f, kf) {
    const k = b.kropp;
    k.add(d(trasig("ok", [[0.42, 0.0], [0.36, 0.25], [0.26, 0.65], [0.18, 0.95], [0.1, 1.13]]), f));
    const sjal = ton(0xc8b490);
    k.add(d(lathe("oksjal", [[0.36, 0.74], [0.28, 0.92], [0.18, 1.08], [0.1, 1.16]], 12), sjal));
    const snibb = d(kon(0.16, 0.36, 3), sjal, 0, 0.66, -0.22);
    snibb.rotation.x = Math.PI + 0.25;
    k.add(snibb);
    const h = huvud();
    h.add(d(geo("huvudduk", () => new THREE.SphereGeometry(0.2, 10, 7).scale(1, 1.05, 0.95)), f, 0, 0.04, -0.07));
    h.add(d(kon(0.09, 0.2, 4), f, 0, -0.12, -0.17));
    k.add(h);
    const v = arm(b, f, -1, 0.35, 0.35, 0.46, 0.15);
    const korg = new THREE.Group();
    korg.position.set(0.02, -0.5, 0.1);
    korg.rotation.x = 0.35;
    korg.add(d(cyl("korg", 0.16, 0.12, 0.16, 10), N.tra));
    korg.add(d(ring(0.14, 0.018, 4, 10, Math.PI), N.tra, 0, 0.08, 0));
    for (let i = 0; i < 5; i++) korg.add(d(kon(0.04, 0.16, 4), N.ort, Math.cos(i * 1.3) * 0.08, 0.13, Math.sin(i * 1.3) * 0.08));
    v.add(korg);
    const h2 = arm(b, f, 1, 0.4, 0.1, 0.46, 0.15);
    const stav = new THREE.Group();
    stav.position.set(0, -0.48, 0.05);
    stav.add(d(cyl("okstav", 0.028, 0.032, 1.5, 5), N.tra, 0, 0.3, 0));
    stav.add(d(ring(0.1, 0.028, 4, 8, Math.PI * 1.2), N.tra, -0.1, 1.05, 0));
    const knippa = d(kon(0.06, 0.2, 5), kf(0x5f8a3e), -0.19, 0.92, 0);
    knippa.rotation.x = Math.PI;
    stav.add(knippa);
    stav.rotation.x = 0.4;
    h2.add(stav);
    k.add(v, h2);
  },
  // Lång rock i ens färg, platt mössa med en fjäder, kartor under armen,
  // en kartrulle på ryggen och en fjäderpenna i handen.
  kartritare(b, f, kf) {
    benpar(b, N.morkt);
    const k = b.kropp;
    k.add(d(trasig("kr", [[0.38, 0.28], [0.3, 0.6], [0.2, 0.98], [0.15, 1.1], [0.1, 1.15]]), f));
    k.add(d(cyl("krbälte", 0.255, 0.27, 0.05, 10), N.lader, 0, 0.78, 0));
    k.add(d(lada(0.1, 0.36, 0.02), N.linne, 0, 0.88, 0.22));
    const rulle = d(cyl("kartrulle", 0.08, 0.08, 0.72, 8), N.lader, 0, 0.95, -0.27);
    rulle.rotation.z = 0.55;
    k.add(rulle, d(cyl("rullock", 0.085, 0.085, 0.06, 8), N.guld, 0.2, 1.24, -0.27));
    const h = huvud();
    const mossa = ton(0x5a4a3c);
    h.add(d(cyl("mössa", 0.19, 0.2, 0.09, 12), mossa, 0, 0.13, 0), d(cyl("mössbrätte", 0.27, 0.27, 0.025, 12), mossa, 0, 0.09, 0));
    const fjader = d(kon(0.04, 0.38, 4), ton(0xe8e0c8), 0.14, 0.28, -0.05);
    fjader.rotation.z = -0.6;
    h.add(fjader);
    k.add(h);
    const v = arm(b, f, -1, 0.55, 0.25, 0.46, 0.15);
    const kartor = new THREE.Group();
    kartor.position.set(0.05, -0.38, 0.08);
    kartor.rotation.z = Math.PI / 2;
    const papper = kf(0xeee4cc);
    for (let i = 0; i < 3; i++) kartor.add(d(cyl("karta", 0.045, 0.045, 0.4, 6), i === 1 ? papper.clone().multiplyScalar(0.85) : papper, 0, 0, i * 0.08 - 0.08));
    v.add(kartor);
    const h2 = arm(b, f, 1, 0.9, 0.2, 0.46, 0.2);
    const penna = d(kon(0.03, 0.3, 4), ton(0xf0ead8), 0, -0.55, 0.1);
    penna.rotation.x = 1.0;
    h2.add(penna);
    k.add(v, h2);
  },
  // Vida byxor, väst och stor turban i ens färg med en sten, flöjten mot
  // munnen och korgen vid fötterna med ormen som reser sig.
  ormtjusare(b, f, kf) {
    const k = b.kropp;
    [-1, 1].forEach((s) => {
      const ben = new THREE.Group();
      ben.position.set(s * 0.11, 0.56, 0);
      const byxa = d(lathe("byxa", [[0.06, 0.0], [0.13, 0.1], [0.12, 0.4], [0.1, 0.56]], 8), N.linne, 0, -0.56, 0);
      ben.add(byxa);
      b.g.add(ben);
      b.ben.push(ben);
    });
    k.add(d(trasig("ot", [[0.3, 0.5], [0.24, 0.75], [0.17, 1.02], [0.1, 1.14]], 10), f));
    k.add(d(cyl("skärp", 0.275, 0.28, 0.1, 10), N.guld, 0, 0.62, 0));
    const h = huvud();
    for (let i = 0; i < 3; i++) {
      const varv = d(ring(0.17 - i * 0.025, 0.07, 6, 12), f, 0, 0.1 + i * 0.07, 0);
      varv.rotation.x = Math.PI / 2;
      h.add(varv);
    }
    h.add(d(klot(0.13, 8), f, 0, 0.24, 0), d(klot(0.04, 6), ton(0x3fc0a0), 0, 0.12, 0.2));
    k.add(h);
    [-1, 1].forEach((s) => k.add(arm(b, ton(0xb0703e), s, 1.45, 0.35, 0.42, 0.05)));
    const flojt = d(cyl("flöjt", 0.022, 0.03, 0.44, 6), N.tra, 0, 1.26, 0.26);
    flojt.rotation.x = 1.25;
    k.add(flojt);
    const korg = new THREE.Group();
    korg.position.set(0.22, 0, 0.16);
    korg.add(d(lathe("ormkorg", [[0.1, 0], [0.15, 0.08], [0.13, 0.2], [0.1, 0.22]], 10), N.tra));
    const orm = kf(0x6d8040);
    korg.add(d(geo("korgorm", () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.18, 0], [0.02, 0.35, 0.03], [-0.03, 0.5, 0.0], [0.0, 0.58, 0.06]].map(([x, y, z]) => new THREE.Vector3(x, y, z))), 16, 0.035, 6)), orm));
    korg.add(d(geo("korgormhuvud", () => new THREE.SphereGeometry(0.05, 6, 6).scale(1, 0.7, 1.4)), orm, 0.0, 0.6, 0.09));
    b.g.add(korg);
  },
  // Lång kåpa i ens färg, axelkrage, bred hatt med en pilgrimsmussla, hög
  // stav med en kalebass och en väska på sidan.
  pilgrim(b, f, kf) {
    const k = b.kropp;
    k.add(d(trasig("pg", [[0.4, 0.0], [0.34, 0.3], [0.24, 0.72], [0.17, 1.0], [0.1, 1.12]]), f));
    const krage = ton(0x8a7a64);
    k.add(d(lathe("pgkrage", [[0.34, 0.8], [0.26, 0.97], [0.16, 1.1], [0.1, 1.15]], 12), krage));
    k.add(d(lada(0.16, 0.18, 0.08), N.lader, -0.27, 0.62, 0.05));
    const rem = d(lada(0.04, 0.7, 0.02), N.lader, -0.05, 0.9, 0.23);
    rem.rotation.z = -0.55;
    k.add(rem);
    const h = huvud();
    const hatt = kf(0x6a5a48);
    h.add(d(cyl("pghatt", 0.16, 0.19, 0.16, 12), hatt, 0, 0.17, 0));
    const bratte = d(cyl("pgbrätte", 0.38, 0.38, 0.03, 16), hatt, 0, 0.09, 0);
    bratte.rotation.x = -0.25;
    h.add(bratte);
    h.add(d(geo("mussla", () => new THREE.SphereGeometry(0.06, 6, 6).scale(1, 1, 0.4)), ton(0xf0e6d0), 0, 0.2, 0.17));
    k.add(h);
    k.add(arm(b, krage, -1, 0.2, 0.2));
    const v = arm(b, krage, 1, 0.55, 0.15, 0.46, 0.1);
    const stav = new THREE.Group();
    stav.position.set(0, -0.48, 0.04);
    stav.rotation.x = 0.55;
    stav.add(d(cyl("pgstav", 0.03, 0.03, 1.9, 5), N.tra, 0, 0.5, 0), d(geo("kalebass", () => new THREE.SphereGeometry(0.07, 8, 6).scale(1, 1.3, 1)), ton(0xb08a40), 0.07, 1.18, 0));
    v.add(stav);
    k.add(v);
  },
};

// En klass utan egen form får en enkel kåpa med huva.
const VANLIG: Klass = (b, f) => {
  benpar(b, N.morkt);
  const k = b.kropp;
  k.add(d(trasig("vanlig", [[0.34, 0.4], [0.28, 0.65], [0.2, 0.98], [0.1, 1.14]]), f));
  const h = huvud();
  h.add(d(kon(0.23, 0.42, 10, true), f, 0, 0.12, -0.04), d(klot(0.2, 10), f, 0, 0.02, -0.04));
  k.add(h);
  [-1, 1].forEach((s) => k.add(arm(b, f, s, 0.2, 0.18)));
};

// ---- Figurerna ur Blender ----
//
// Klasserna vars figur är modellerad i Blender och exporterad som glTF
// (modeller/figurer/, docs/figurer-ur-blender.md). Filerna ligger i
// klient/public/modeller/ och hamnar bredvid iso.js när det byggs. Tills en
// fil har laddats, eller om den saknas, ritas klassens form i kod.
const BLENDER: Record<string, string> = {
  legoknekt: "legoknekten",
  tjuv: "tjuven",
  ortkvinna: "ortkvinnan",
  kartritare: "kartritaren",
  ormtjusare: "ormtjusaren",
  pilgrim: "pilgrimen",
};
// Figurerna i Blender är skulpterade i samma mått (Legoknekten 2,1 enheter
// med plymen, Tjuven 1,75); kartans vandrare är omkring 1,5. Alla skalas
// lika, så att skulpturernas storlek mot varandra står kvar.
const BLENDER_SKALA = 0.7;
// Normalkartan på full styrka gör tygen för mörka i rörelse.
const NORMALSKALA = 0.5;
const SPELARFARG = " spel spelarfarg"; // slutet på spelarfärgens material

// Var iso.js laddades ifrån: filerna ligger i modeller/ bredvid.
let bas = (() => {
  const s = typeof document !== "undefined" ? (document.currentScript as HTMLScriptElement | null) : null;
  return s && s.src ? new URL("modeller/", s.src).href : "iso/modeller/";
})();

const glb = new Map<string, GLTF>();
const hamtas = new Set<string>(); // filerna som har begärts
const vantar: (() => void)[] = [];
let laddare: GLTFLoader | null = null;

// laddaFigurer säger vem som ska få veta när en figur ur Blender har
// laddats: klar anropas varje gång en fil är klar, så att kartan kan bygga
// om figurerna. Filerna hämtas först när en klass behöver dem (figurNyckel
// och vandrare), så att ingen laddar ned klasser som inte är med. annan
// är mappen med filerna, om den inte ligger bredvid iso.js (skisserna).
export function laddaFigurer(klar: () => void, annan?: string): void {
  vantar.push(klar);
  if (annan) bas = annan;
}

// hamta börjar hämta filen för en klass, en gång.
function hamta(fil: string): void {
  if (hamtas.has(fil)) return;
  hamtas.add(fil);
  laddare ??= new GLTFLoader();
  laddare.load(
    bas + fil + ".glb",
    (g) => {
      forbered(g);
      glb.set(fil, g);
      vantar.forEach((f) => f());
    },
    undefined,
    (e) => console.warn("Figuren " + fil + " kunde inte laddas, en vanlig form används", e),
  );
}

// figurNyckel är en del av nyckeln för en vandrares figur, så att kartan
// bygger om figuren när filen har laddats. Den börjar också hämta filen.
export function figurNyckel(klass: string): string {
  const fil = BLENDER[klass];
  if (!fil) return "";
  hamta(fil);
  return glb.has(fil) ? "glb" : "";
}

// forbered byter glTF-materialen mot Lambert med samma bilder, som kartans
// andra figurer, och låter figuren kasta skugga.
function forbered(g: GLTF): void {
  const byten = new Map<THREE.Material, THREE.Material>();
  g.scene.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.castShadow = true;
    o.frustumCulled = false; // rörelserna går utanför vilans gränser
    const m = o.material as THREE.MeshStandardMaterial;
    let n = byten.get(m);
    if (!n) {
      n = new THREE.MeshLambertMaterial({
        name: m.name,
        map: m.map,
        normalMap: m.normalMap,
        normalScale: new THREE.Vector2(NORMALSKALA, NORMALSKALA),
        color: m.color.clone(),
        emissive: m.emissive.clone(),
        emissiveIntensity: m.emissiveIntensity,
        transparent: m.transparent,
        opacity: m.opacity,
        depthWrite: m.depthWrite,
      });
      byten.set(m, n);
    }
    o.material = n;
  });
}

// blenderFigur gör en Figur av en laddad figur: en egen kopia av skelettet,
// spelarfärgen i vandrarens färg, och rörelserna ur klippen. Vila och gång
// går av sig själva; dragen (gor) och fallet (dor) ställs på den tid i
// klippet som svarar mot hur långt rörelsen har kommit, så att de följer
// RORELSE_MS och DOD_MS i kartan oavsett hur långa klippen är.
function blenderFigur(g: GLTF, farg: string, foremal: string[]): Figur {
  const rot = SkeletonUtils.clone(g.scene);
  rot.scale.setScalar(BLENDER_SKALA);
  fastIFaste(rot, foremal);
  rot.traverse((o) => {
    if (o instanceof THREE.Mesh && o.material.name.endsWith(SPELARFARG)) {
      const m = (o.material as THREE.MeshLambertMaterial).clone();
      m.color.set(farg);
      o.material = m;
    }
  });
  const grupp = new THREE.Group();
  grupp.add(rot);
  const mixer = new THREE.AnimationMixer(rot);
  const klipp = new Map<string, THREE.AnimationAction>();
  g.animations.forEach((a) => {
    const h = mixer.clipAction(a);
    h.play();
    h.setEffectiveWeight(a.name === "vila" ? 1 : 0);
    // Dragen och fallet ställs för hand; vila och gång går av sig själva.
    if (a.name !== "vila" && a.name !== "ga") h.paused = true;
    klipp.set(a.name, h);
  });
  const vikt = new Map<string, number>([...klipp.keys()].map((k) => [k, k === "vila" ? 1 : 0]));
  const stall = (namn: string, f: number) => {
    const h = klipp.get(namn);
    if (h) h.time = Math.max(0, Math.min(1, f)) * h.getClip().duration * 0.999;
  };
  let forr = -1;
  let aktiv = ""; // draget som spelas just nu (gor)
  let dod = false;
  return {
    grupp,
    klipp: (slag) => klipp.has(slag),
    steg(t, gar) {
      const dt = forr < 0 ? 0 : Math.min(0.1, Math.max(0, (t - forr) / 1000));
      forr = t;
      if (dod) return;
      // Det figuren gör får vikten 1, med en kort övergång (0,15 s), så att
      // ett drag glider in från vilan och tillbaka.
      const mal = aktiv && klipp.has(aktiv) ? aktiv : gar && klipp.has("ga") ? "ga" : "vila";
      const k = Math.min(1, dt / 0.15);
      klipp.forEach((h, namn) => {
        const v = vikt.get(namn)! + ((namn === mal ? 1 : 0) - vikt.get(namn)!) * k;
        vikt.set(namn, v);
        h.setEffectiveWeight(v);
      });
      mixer.update(dt);
    },
    gor(slag, f) {
      if (!klipp.has(slag)) return;
      stall(slag, f);
      // Efter rörelsen står klippet kvar i sin sista bild medan det tonar ut.
      aktiv = f >= 1 ? "" : slag;
    },
    dor(f) {
      // Kartan säger f = 0 medan figuren väntar på att göra klart det den
      // gjorde; då får dragen spelas färdigt.
      if (f <= 0 || !klipp.has("dod")) return;
      dod = true;
      klipp.forEach((h, namn) => h.setEffectiveWeight(namn === "dod" ? 1 : 0));
      stall("dod", f);
      mixer.update(0);
    },
  };
}

// FASTEN säger var fastPa sätter föremålen på figurerna i kod (i kroppens
// mått, med midjan vid y 0,6) och vilket fäste i en figur ur Blender som
// svarar mot det. Ett föremål hamnar lika långt från fästet som det sitter
// från punkten på figuren i kod. Huvudena i Blender är mindre än det i kod,
// så det som sitter där görs mindre (skala).
const FASTEN: { ben: string; vid: [number, number, number]; nar: (p: THREE.Vector3) => boolean; skala?: number }[] = [
  { ben: "faste_huvud", vid: [0, 1.46, 0], nar: (p) => p.y > 1.2, skala: 0.75 },
  { ben: "faste_rygg", vid: [0, 0.86, -0.24], nar: (p) => p.z < -0.15 },
  { ben: "faste_brost", vid: [0, 0.9, 0.23], nar: (p) => p.z > 0.15 && p.y >= 0.75 },
  { ben: "faste_balte_fram", vid: [0, 0.6, 0.25], nar: (p) => p.z > 0.15 },
  { ben: "faste_balte_hoger", vid: [0.27, 0.6, 0], nar: (p) => p.x > 0 },
  { ben: "faste_balte_vanster", vid: [-0.27, 0.6, 0], nar: () => true },
];

// fastIFaste sätter föremålen vandraren bär i fästena på en figur ur
// Blender, så att de följer med i rörelserna. Fästena står rakt i vilan,
// som kroppen i kod, så föremålen behåller sin vridning.
function fastIFaste(rot: THREE.Object3D, foremal: string[]): void {
  if (!foremal.length) return;
  rot.updateMatrixWorld(true);
  const tmp = new THREE.Group();
  foremal.forEach((id) => fastPa(tmp, id));
  [...tmp.children].forEach((o) => {
    const f = FASTEN.find((f) => f.nar(o.position))!;
    const ben = rot.getObjectByName(f.ben);
    if (!ben) return;
    const fran = new THREE.Vector3(...f.vid);
    const till = new THREE.Vector3().setFromMatrixPosition(ben.matrixWorld);
    o.position.sub(fran).multiplyScalar(f.skala ?? 1).add(till);
    o.scale.multiplyScalar(f.skala ?? 1);
    o.updateMatrixWorld(true);
    ben.attach(o);
  });
}

// vandrare bygger en vandrare i färgen farg. klassFarg är färgen på något
// klassen bär (modell.farg i klasser.json), annars klassens egen.
export function vandrare(klass: string, farg: string, foremal: string[] = [], klassFarg?: string): Figur {
  const fil = BLENDER[klass];
  if (fil) hamta(fil);
  const ur = fil ? glb.get(fil) : undefined;
  if (ur) return blenderFigur(ur, farg, foremal);
  const g = new THREE.Group();
  const kropp = new THREE.Group();
  const b: Kropp = { g: new THREE.Group(), kropp, ben: [], armar: [] };
  // Längre och smalare än en vanlig figur, lätt framåtlutad.
  b.g.scale.set(0.9, 1.1, 0.9);
  b.g.rotation.x = 0.07;
  b.g.add(kropp);
  g.add(b.g);
  (KLASSER[klass] || VANLIG)(b, ton(farg, true), (egen) => ton(klassFarg || egen));
  const lut = kropp.rotation.x;
  foremal.forEach((id) => fastPa(kropp, id, 0.04));

  return {
    grupp: g,
    steg(t, gar) {
      const s = gar ? Math.sin(t / 115) : 0;
      b.ben.forEach((ben, i) => (ben.rotation.x = (i ? -s : s) * 0.6));
      b.armar.forEach(({ a, fram, svang }, i) => (a.rotation.x = fram + (i % 2 ? s : -s) * svang));
      kropp.position.y = gar ? Math.abs(s) * 0.04 : Math.sin(t / 800) * 0.01;
      kropp.rotation.x = lut + (gar ? 0.05 : 0);
    },
    gor(slag, f, t) {
      armRorelse(b, slag, f, t);
    },
  };
}

// armRorelse rör vandrarens armar och ben i en rörelse. Den högra armen
// (x > 0) bär vapnet eller staven, den vänstra skölden eller det andra.
function armRorelse(b: Kropp, slag: string, f: number, t: number): void {
  const s = Math.sin(Math.PI * f);
  const hela = Math.max(0, Math.min(1, f * 6, (1 - f) * 6));
  b.armar.forEach(({ a, fram }) => {
    const hoger = a.position.x > 0;
    switch (slag) {
      case "anfall": {
        // Upp och bakåt, sedan ett hugg framåt och ner.
        if (!hoger) {
          a.rotation.x = fram - 0.4 * s;
          break;
        }
        const upp = f < 0.45 ? f / 0.45 : 1 - (f - 0.45) / 0.55;
        const hugg = f < 0.45 ? 0 : Math.sin((Math.PI * (f - 0.45)) / 0.55);
        a.rotation.x = fram - 2.2 * upp - 0.6 * hugg;
        break;
      }
      case "garden": // vapnet och skölden höjs framför kroppen
        a.rotation.x = fram - (hoger ? 0.9 : 1.2) * hela;
        break;
      case "traffad": // armarna slängs bakåt
        a.rotation.x = fram + 0.5 * s;
        break;
      case "ta":
      case "sok": // handen sträcks mot golvet
        if (hoger) a.rotation.x = fram - 0.9 * s;
        break;
      case "drick": // handen upp till munnen
        if (hoger) a.rotation.x = fram - 2.4 * s;
        break;
      case "fast": // armarna far åt sidan för att hålla balansen
        a.rotation.x = fram + Math.sin(t / 90 + (hoger ? 0 : 2)) * 0.3 * hela;
        break;
    }
  });
  if (slag === "fast") {
    // Benen rycker var för sig, som om de satt fast i något.
    const h = Math.max(0, Math.min(1, f * 6, (1 - f) * 6));
    b.ben.forEach((ben, i) => (ben.rotation.x = Math.max(0, Math.sin(t / 60 + i * 2.1)) * 0.5 * h));
  }
}

// fastPa sätter ett föremål vandraren bär på kroppen: vid bältet, på bröstet,
// på ryggen eller på huvudet. Kroppen tittar mot +z; midjan är vid y 0,6.
// Föremål utan egen form syns inte.
//
// bredd är hur mycket bredare klassens bål är än den vanliga, så att det som
// sitter på bröstet eller ryggen hamnar utanpå.
function fastPa(kropp: THREE.Group, id: string, bredd = 0): void {
  const satt = (o: THREE.Object3D, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => {
    o.position.set(x, y, z + Math.sign(z) * bredd);
    o.rotation.set(rx, ry, rz);
    kropp.add(o);
  };
  switch (id) {
    case "rep":
      satt(del(geo("repring", () => new THREE.TorusGeometry(0.1, 0.03, 4, 10)), lam(0x9a7a4a)), -0.27, 0.6, 0.06, 0, Math.PI / 2, 0);
      break;
    case "amulett":
      satt(del(geo("amulett", () => new THREE.OctahedronGeometry(0.06, 0)), lam(0x5fb0a0, { emissive: 0x0a2a24 })), 0, 0.9, 0.23);
      break;
    case "veke":
      satt(del(geo("veke", () => new THREE.CylinderGeometry(0.02, 0.02, 0.16, 5)), lam(0xf0ead8)), 0.16, 0.6, 0.25, 0, 0, 0.4);
      break;
    case "skold":
      satt(del(geo("ryggsköld", () => new THREE.CylinderGeometry(0.24, 0.24, 0.05, 8)), lam(0x6a5030)), 0, 0.86, -0.3, Math.PI / 2, 0, 0);
      break;
    case "vaska":
      satt(del(geo("väska", () => new THREE.BoxGeometry(0.12, 0.18, 0.2)), lam(0x7a5a34)), 0.3, 0.56, 0);
      break;
    case "kompass":
      satt(del(geo("kompass", () => new THREE.CylinderGeometry(0.06, 0.06, 0.025, 10)), lam(0xc9a24f)), 0, 0.62, 0.27, Math.PI / 2, 0, 0);
      break;
    case "rokpulver":
      satt(del(geo("pung", () => new THREE.IcosahedronGeometry(0.07, 0)), lam(0x8a8a8a)), -0.24, 0.55, 0.14);
      break;
    case "spegel":
      satt(del(geo("skärva", () => new THREE.TetrahedronGeometry(0.07, 0)), lam(0xd8e6f2, { emissive: 0x1a2630 })), 0.2, 0.66, 0.22);
      break;
    case "kastkniv":
      satt(del(geo("kniv", () => new THREE.BoxGeometry(0.03, 0.2, 0.04)), lam(METALL)), -0.12, 0.6, 0.27, 0, 0, 0.5);
      break;
    case "benlur":
      // Ett krökt horn av ben vid höften.
      satt(del(geo("benlur", () => new THREE.TorusGeometry(0.09, 0.025, 5, 10, Math.PI)), lam(0xe8e0cc)), -0.22, 0.62, 0.18, 0, 0, 0.6);
      break;
    case "flojt":
      satt(del(geo("flöjt", () => new THREE.CylinderGeometry(0.025, 0.025, 0.36, 6)), lam(TRA)), 0.08, 0.95, -0.27, 0, 0, 0.8);
      break;
    case "timglas": {
      const g = new THREE.Group();
      const ben = lam(0xe8e0cc);
      const kon = geo("timglaskon", () => new THREE.ConeGeometry(0.05, 0.07, 6));
      const ovre = del(kon, ben, 0, 0.035, 0);
      ovre.rotation.x = Math.PI;
      g.add(ovre, del(kon, ben, 0, -0.035, 0));
      satt(g, -0.28, 0.62, 0.06);
      break;
    }
    case "svart_parla":
      satt(del(geo("pärla", () => new THREE.SphereGeometry(0.055, 10, 8)), lam(0x15151a)), 0.1, 0.88, 0.23);
      break;
    case "mynt_hal":
      satt(del(geo("myntring", () => new THREE.TorusGeometry(0.05, 0.02, 4, 10)), lam(0xe8b84a)), -0.1, 0.88, 0.23);
      break;
    case "rostkrona": {
      const g = new THREE.Group();
      const rost = lam(0xa0522d);
      g.add(del(geo("kronring", () => new THREE.CylinderGeometry(0.15, 0.16, 0.08, 8, 1, true)), rost));
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        g.add(del(geo("kronudd", () => new THREE.ConeGeometry(0.03, 0.08, 4)), rost, Math.sin(a) * 0.15, 0.08, Math.cos(a) * 0.15));
      }
      satt(g, 0, 1.46, 0);
      break;
    }
  }
}

// ---- Varelserna ----

// Varelserna är mörka tennfigurer som vandrarna (väg C i
// docs/vandrarnas-grafik.md): större än en vandrare, framåtlutade, matta
// och mörka, med ögon som glöder åt rött, och med det texterna säger om
// dem stort: benen, gapet, fjällen och skölden, trasorna, revbenen. Varje
// varelse dör på sitt eget sätt.

// ut ger ett mjukt slut på en rörelse: f från 0 till 1.
function ut(f: number): number {
  return 1 - Math.pow(1 - Math.min(1, Math.max(0, f)), 3);
}

const ARGT = new THREE.Color(0xff3a1a);
const TAND = 0xe8e0c8;

// mork gör en varelses färg mörk och matt. De bleka (benen, kryparen)
// blir smutsigare, så att de är mörka även nära facklan.
function mork(c: THREE.ColorRepresentation, smuts = false): THREE.Color {
  const f = new THREE.Color(c);
  if (smuts) f.lerp(new THREE.Color(0x6a5a40), 0.25);
  const hsl = { h: 0, s: 0, l: 0 };
  f.getHSL(hsl);
  return f.setHSL(hsl.h, hsl.s * 0.5, hsl.l * (smuts ? 0.4 : 0.45));
}
// oga är ett glödande öga som drar åt rött.
function oga(farg: number, r: number): THREE.Mesh {
  return new THREE.Mesh(klot(r * 1.3, 6), lysande(new THREE.Color(farg).lerp(ARGT, 0.35)));
}
// tagg är en tagg, en tand eller en klo.
function tagg(c: THREE.ColorRepresentation, x: number, y: number, z: number, rx: number, rz: number, h = 0.16, r = 0.035): THREE.Mesh {
  const o = d(kon(r, h, 4), c, x, y, z);
  o.rotation.set(rx, 0, rz);
  return o;
}
// stav är en del mellan två punkter.
function stav(a: THREE.Vector3, b: THREE.Vector3, ra: number, rb: number, c: THREE.ColorRepresentation): THREE.Mesh {
  const o = d(cyl("stav", rb, ra, a.distanceTo(b), 5), c);
  o.position.copy(a).add(b).multiplyScalar(0.5);
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  return o;
}
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
// led är ett ben i två delar som sitter i fran: ut och upp till ett knä,
// och ned till foten. Gruppen vrids kring fran.
function led(fran: THREE.Vector3, kna: THREE.Vector3, fot: THREE.Vector3, r: number, c: THREE.ColorRepresentation): THREE.Group {
  const g = new THREE.Group();
  g.position.copy(fran);
  const k = kna.clone().sub(fran), f = fot.clone().sub(fran);
  g.add(stav(V(0, 0, 0), k, r, r * 0.8, c), stav(k, f, r * 0.8, r * 0.35, c), d(klot(r * 0.9, 5), c, k.x, k.y, k.z));
  return g;
}

// varelse bygger varelsen typ, i färgen farg (modell.farg i monster.json)
// eller sin egen.
export function varelse(typ: string, farg?: string): Figur | null {
  const bygg = VARELSER[typ];
  if (!bygg) return null;
  const inre = new THREE.Group();
  const fig = bygg(inre, new THREE.Color(farg || FARG[typ]));
  // Större och framåtlutad.
  inre.scale.setScalar(1.12);
  inre.rotation.x = 0.1;
  const g = new THREE.Group();
  g.add(inre);
  return { grupp: g, steg: fig.steg, dor: fig.dor, gor: fig.gor && ((slag, f, t) => fig.gor!.call(fig, slag, f, t)) };
}

const FARG: Record<string, number> = { krypare: 0xd8d0bf, yngel: 0x6d8040, fjallvakt: 0x62897f, gallgast: 0x8ac77f, benvaktare: 0xe8e0cc };

type Bygg = (g: THREE.Group, c: THREE.Color) => { steg: Figur["steg"]; dor: (f: number) => void; gor?: Figur["gor"] };

const VARELSER: Record<string, Bygg> = {
  // Det bleka mångbenta: en ledad kropp i tre delar med ränder, åtta
  // långa ben med knäna högt, ett gap med tänder och borst längs ryggen.
  // Den dör genom att sjunka ihop och vika in benen över sig.
  krypare(g, c) {
    const blek = mork(c, true), rand = mork(c.clone().multiplyScalar(0.88), true);
    const kropp = new THREE.Group();
    g.add(kropp);
    const delar: [number, number, number][] = [[0.3, 0.32, -0.32], [0.26, 0.34, 0.02], [0.18, 0.3, 0.3]];
    delar.forEach(([r, y, z]) => kropp.add(d(geo("kryparled" + r, () => new THREE.SphereGeometry(r, 10, 7).scale(1, 0.62, 1.1)), blek, 0, y, z)));
    [-0.18, 0.12].forEach((z) => {
      const o = d(ring(0.22, 0.03, 4, 10, Math.PI), rand, 0, 0.32, z);
      o.rotation.y = Math.PI / 2;
      kropp.add(o);
    });
    [-1, 1].forEach((s) => {
      const k = d(kon(0.035, 0.2, 4), mork(c.clone().multiplyScalar(0.8), true), s * 0.07, 0.24, 0.48);
      k.rotation.set(Math.PI / 2, 0, -s * 0.5);
      kropp.add(k);
    });
    kropp.add(d(geo("kryparmun", () => new THREE.SphereGeometry(0.09, 8, 6).scale(1, 0.6, 0.6)), 0x1a0806, 0, 0.24, 0.47));
    for (let i = -2; i <= 2; i++) kropp.add(tagg(mork(TAND), i * 0.035, 0.27, 0.5, Math.PI, 0, 0.07, 0.014));
    for (let i = 0; i < 6; i++) kropp.add(tagg(mork(0x8a8070), 0, 0.5, -0.38 + i * 0.13, -0.3, 0, 0.12, 0.02));
    const ben: { b: THREE.Group; i: number; s: number }[] = [];
    for (let i = 0; i < 4; i++) {
      const z = -0.3 + i * 0.2;
      const spridd = (i - 1.5) * 0.35;
      [-1, 1].forEach((s) => {
        const b = led(V(s * 0.18, 0.34, z), V(s * 0.42, 0.6, z + spridd * 0.25), V(s * 0.6, 0.0, z + spridd * 0.45), 0.04, blek);
        g.add(b);
        ben.push({ b, i, s });
      });
    }
    return {
      steg(t, gar) {
        const fart = gar ? 50 : 160;
        ben.forEach(({ b, i, s }) => {
          b.rotation.y = Math.sin(t / fart + i * 1.6 + (s > 0 ? Math.PI : 0)) * (gar ? 0.25 : 0.05);
          b.rotation.z = 0;
        });
        kropp.position.y = gar ? 0 : Math.sin(t / 600) * 0.01;
      },
      dor(f) {
        const e = ut(f);
        kropp.position.y = -0.16 * e;
        ben.forEach(({ b, s }) => {
          b.position.y = 0.34 - 0.16 * e;
          b.rotation.y = 0;
          b.rotation.z = s * 1.5 * e;
        });
      },
      gor(slag, f) {
        const s = Math.sin(Math.PI * f);
        if (slag === "upp") this.dor(1 - f); // kryper upp ur golvet: döden baklänges
        else if (slag === "anfall") {
          // Reser framkroppen och hugger med frambenen.
          kropp.rotation.x = -0.5 * s;
          ben.forEach(({ b, i, s: sida }) => {
            if (i === 3) b.rotation.z = -sida * 0.9 * s;
          });
        } else if (slag === "traffad") {
          // Drar ihop sig, benen in.
          kropp.scale.set(1 - 0.12 * s, 1, 1 - 0.12 * s);
          ben.forEach(({ b, s: sida }) => (b.rotation.z = sida * 0.5 * s));
        }
      },
    };
  },
  // Det långa väsande: en ring av kroppen i en hög av damm, halsen i ett
  // S med en ljus buk, en bred nacke, glödande ögon och ett öppet gap med
  // huggtänder. Den dör genom att sjunka ner i dammet.
  yngel(g, c) {
    const fjall = mork(c.clone().multiplyScalar(1.25)), buk = mork(c.clone().lerp(new THREE.Color(0xd8d090), 0.6));
    g.add(d(lathe("damm", [[0.56, 0.0], [0.45, 0.08], [0.22, 0.14], [0.0, 0.16]], 12), mork(0xa89878)));
    const ringen = d(ring(0.34, 0.11, 6, 16, Math.PI * 1.7), fjall, 0, 0.16, 0);
    ringen.rotation.x = Math.PI / 2;
    g.add(ringen);
    const hals = new THREE.Group();
    g.add(hals);
    const kurva = (p: number[][]) => new THREE.CatmullRomCurve3(p.map(([x, y, z]) => V(x, y, z)));
    hals.add(d(geo("yngelhals", () => new THREE.TubeGeometry(kurva([[0.34, 0.16, 0.0], [0.3, 0.45, 0.18], [0.05, 0.75, 0.1], [0.0, 1.0, -0.05], [0.05, 1.22, 0.05]]), 24, 0.1, 8)), fjall));
    hals.add(d(geo("yngelbuk", () => new THREE.TubeGeometry(kurva([[0.36, 0.3, 0.12], [0.2, 0.62, 0.22], [0.06, 0.95, 0.07], [0.07, 1.15, 0.12]]), 16, 0.05, 6)), buk));
    const huvud = new THREE.Group();
    huvud.position.set(0.05, 1.28, 0.1);
    huvud.rotation.x = 0.35;
    huvud.add(d(geo("yngelnacke", () => new THREE.SphereGeometry(0.24, 10, 7).scale(1, 1.15, 0.25)), fjall, 0, -0.08, -0.08));
    huvud.add(d(geo("yngelhuvud", () => new THREE.SphereGeometry(0.14, 8, 6).scale(1, 0.6, 1.5)), fjall, 0, 0, 0.08));
    [-1, 1].forEach((s) => huvud.add(oga(0xffcc33, 0.035).translateX(s * 0.08).translateY(0.05).translateZ(0.17)));
    huvud.add(d(lada(0.16, 0.03, 0.2), 0x2a0806, 0, -0.06, 0.14));
    [-1, 1].forEach((s) => huvud.add(tagg(mork(TAND), s * 0.05, -0.08, 0.2, Math.PI, 0, 0.1, 0.018)));
    const tunga = d(lada(0.02, 0.01, 0.16), 0x8a2020, 0, -0.03, 0.3);
    huvud.add(tunga);
    hals.add(huvud);
    return {
      steg(t) {
        hals.rotation.y = Math.sin(t / 650) * 0.18;
        huvud.position.y = 1.28 + Math.sin(t / 400) * 0.03;
        tunga.visible = Math.sin(t / 300) > 0.3;
      },
      dor(f) {
        const e = ut(f);
        hals.scale.y = 1 - 0.8 * e;
        huvud.rotation.x = 0.35 + 1.1 * e;
        tunga.visible = false;
      },
      gor(slag, f) {
        const s = Math.sin(Math.PI * f);
        if (slag === "upp") {
          // Reser sig ur en virvel av damm.
          this.dor(1 - f);
          hals.rotation.y += (1 - f) * 2.5;
        } else if (slag === "anfall") {
          // Drar huvudet bakåt och slår.
          const bak = f < 0.45 ? f / 0.45 : 0;
          const slag_ = f < 0.45 ? 0 : Math.sin((Math.PI * (f - 0.45)) / 0.55);
          hals.rotation.x = -0.35 * bak + 0.55 * slag_;
          huvud.position.z = 0.1 + 0.15 * slag_;
          tunga.visible = false;
        } else if (slag === "traffad") hals.rotation.y = Math.sin(f * Math.PI * 3) * 0.4 * s; // vrider sig
      },
    };
  },
  // Gestalten i fjällrustning: rustningen i varv av fjäll som vidgar sig
  // nedåt, en hjälm lång som en nos med en kam, taggar på axlarna, en hög
  // sköld med fjällmönster och ett spjut. Den faller baklänges och
  // skölden glider av.
  fjallvakt(g, c) {
    const fjall = mork(c.clone().multiplyScalar(1.3)), morkt = mork(c.clone().multiplyScalar(0.8)), metall = mork(0xc0c4c0), tagg_ = mork(0x2a2420);
    const kropp = new THREE.Group();
    g.add(kropp);
    const ben = [-1, 1].map((s) => {
      const b = new THREE.Group();
      b.position.set(s * 0.1, 0.5, 0);
      b.add(d(cyl("vaktben", 0.075, 0.065, 0.5, 6), morkt, 0, -0.25, 0), d(lada(0.13, 0.07, 0.2), morkt, 0, -0.465, 0.03));
      g.add(b);
      return b;
    });
    for (let i = 0; i < 5; i++) kropp.add(d(kon(0.34 - i * 0.035, 0.2, 10, true), i % 2 ? fjall : morkt, 0, 0.6 + i * 0.13, 0));
    kropp.add(d(geo("vaktaxlar", () => new THREE.SphereGeometry(0.2, 8, 6).scale(1.2, 0.6, 1)), fjall, 0, 1.12, 0));
    [-1, 1].forEach((s) => {
      for (let i = 0; i < 3; i++) kropp.add(tagg(tagg_, s * (0.22 + i * 0.06), 1.2 - i * 0.03, -0.02, 0, -s * (0.5 + i * 0.25)));
    });
    const hjalm = new THREE.Group();
    hjalm.position.y = 1.36;
    hjalm.add(d(geo("vakthjälm", () => new THREE.SphereGeometry(0.17, 10, 7).scale(1, 0.9, 1.45)), metall, 0, 0, 0.05));
    hjalm.add(d(lada(0.04, 0.16, 0.42), fjall, 0, 0.16, -0.02));
    for (let i = 0; i < 4; i++) hjalm.add(tagg(tagg_, 0, 0.2, -0.15 + i * 0.1, -0.2, 0, 0.12, 0.025));
    [-1, 1].forEach((s) => hjalm.add(oga(0xffcc44, 0.03).translateX(s * 0.08).translateZ(0.2)));
    kropp.add(hjalm);
    const sk = new THREE.Group();
    sk.position.set(-0.22, 1.08, 0);
    sk.add(d(cyl("vaktarm", 0.06, 0.05, 0.46, 6), morkt, 0, -0.23, 0));
    sk.rotation.set(-0.4, 0, -0.08);
    const skold = new THREE.Group();
    skold.position.set(0.0, -0.4, 0.06);
    skold.rotation.x = -0.15;
    skold.add(d(geo("vaktsköld", () => {
      const form = new THREE.Shape();
      form.moveTo(0, 0.45); form.lineTo(0.24, 0.3); form.lineTo(0.2, -0.2); form.lineTo(0, -0.42); form.lineTo(-0.2, -0.2); form.lineTo(-0.24, 0.3); form.closePath();
      return new THREE.ExtrudeGeometry(form, { depth: 0.05, bevelEnabled: false });
    }), morkt));
    for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) skold.add(tagg(fjall, -0.11 + i * 0.11, 0.22 - r * 0.2, 0.07, Math.PI, 0, 0.1, 0.06));
    sk.add(skold);
    const v = new THREE.Group();
    v.position.set(0.22, 1.08, 0);
    v.add(d(cyl("vaktarm", 0.06, 0.05, 0.46, 6), morkt, 0, -0.23, 0));
    v.rotation.set(-0.12, 0, 0.15);
    const spjut = new THREE.Group();
    spjut.position.set(0, -0.48, 0.02);
    spjut.add(d(cyl("vaktspjut", 0.025, 0.025, 2.0, 5), mork(0x9a7048), 0, 0.5, 0));
    spjut.add(d(geo("spjutudd", () => new THREE.SphereGeometry(0.07, 6, 6).scale(0.6, 2.2, 0.25)), metall, 0, 1.58, 0));
    v.add(spjut);
    kropp.add(sk, v);
    return {
      steg(t, gar) {
        const s = gar ? Math.sin(t / 140) : 0;
        ben[0].rotation.x = s * 0.45;
        ben[1].rotation.x = -s * 0.45;
        kropp.position.y = gar ? Math.abs(s) * 0.03 : Math.sin(t / 900) * 0.008;
      },
      dor(f) {
        const e = ut(f);
        g.rotation.x = 0.1 - e * Math.PI * 0.47;
        g.position.y = e * 0.3;
        sk.rotation.z = -0.08 - 1.2 * e;
        skold.position.y = -0.4 - 0.3 * e;
      },
      gor(slag, f) {
        const s = Math.sin(Math.PI * f);
        if (slag === "upp") {
          // Kliver fram med två tunga steg.
          const steg = Math.sin(f * Math.PI * 2);
          g.position.z = -0.9 * (1 - ut(f));
          ben[0].rotation.x = steg * 0.5;
          ben[1].rotation.x = -steg * 0.5;
          kropp.position.y = Math.abs(steg) * 0.05;
        } else if (slag === "anfall") {
          // Stöter med spjutet över skölden.
          v.rotation.x = -0.12 - 1.3 * s;
          spjut.position.z = 0.02 + 0.25 * s;
        } else if (slag === "traffad" || slag === "garden") {
          // Tar emot slaget med skölden.
          sk.rotation.x = -0.4 - 0.5 * s;
        }
      },
    };
  },
  // Den grönaktiga skepnaden: en genomskinlig kåpa med taggig fåll, en
  // huva utan ansikte med två glödande ögon, framsträckta ärmar med klor,
  // och kvar av äventyraren ett bälte och ett avbrutet svärd. Den stiger
  // och bleknar bort.
  gallgast(g, c) {
    const dimma = new THREE.MeshLambertMaterial({ color: mork(c.clone().multiplyScalar(1.2)), emissive: 0x24502a, transparent: true, opacity: 0.72, flatShading: true });
    malad(dimma);
    let egen: THREE.MeshLambertMaterial | null = null;
    const kropp = new THREE.Group();
    kropp.position.y = 0.16;
    g.add(kropp);
    kropp.add(del(geo("gastkåpa", () => {
      const k = new THREE.ConeGeometry(0.42, 1.25, 14, 3, true);
      const p = k.attributes.position;
      for (let i = 0; i < p.count; i++) {
        if (p.getY(i) < -0.6) {
          const a = Math.atan2(p.getX(i), p.getZ(i));
          p.setY(i, p.getY(i) + (Math.floor(((a + Math.PI) * 14) / (Math.PI * 2)) % 2 ? 0.16 : 0));
        }
      }
      k.computeVertexNormals();
      return k;
    }), dimma, 0, 0.62, 0));
    kropp.add(del(kon(0.22, 0.4, 10, true), dimma, 0, 1.38, -0.02));
    kropp.add(new THREE.Mesh(klot(0.13, 8), lysande(0x0c1a0e)).translateY(1.28).translateZ(0.04));
    [-1, 1].forEach((s) => kropp.add(oga(0xe0ffc0, 0.035).translateX(s * 0.06).translateY(1.3).translateZ(0.15)));
    const armar = [-1, 1].map((s) => {
      const a = new THREE.Group();
      a.position.set(s * 0.24, 1.0, 0.12);
      const arm = del(kon(0.09, 0.45, 6, true), dimma);
      arm.rotation.x = Math.PI / 2 + 0.7;
      a.add(arm);
      for (let k = -1; k <= 1; k++) a.add(tagg(mork(0xc8e0b8), k * 0.04, -0.12, 0.2, Math.PI / 2 + 0.9, 0, 0.16, 0.016));
      kropp.add(a);
      return a;
    });
    kropp.add(d(cyl("gastbälte", 0.3, 0.31, 0.05, 12), mork(0x6a5030), 0, 0.75, 0), d(lada(0.08, 0.08, 0.02), mork(0xc9a040), 0, 0.75, 0.31));
    const svard = d(lada(0.04, 0.3, 0.012), mork(0xa0a8a0), 0.28, 0.58, 0.12);
    svard.rotation.z = 0.25;
    kropp.add(svard, d(lada(0.16, 0.03, 0.04), mork(0x5a4a38), 0.25, 0.73, 0.12));
    return {
      steg(t) {
        kropp.position.y = 0.16 + Math.sin(t / 500) * 0.05;
        armar.forEach((a, i) => (a.rotation.x = Math.sin(t / 420 + i) * 0.12));
      },
      // Den får ett eget material, så att inte alla skepnader bleknar.
      dor(f) {
        if (!egen) {
          const m = dimma.clone();
          m.onBeforeCompile = dimma.onBeforeCompile;
          egen = m;
          kropp.traverse((o) => {
            if (o instanceof THREE.Mesh && o.material === dimma) o.material = m;
          });
        }
        const e = ut(f);
        kropp.position.y = 0.16 + e * 0.9;
        egen.opacity = 0.72 * (1 - e);
        kropp.traverse((o) => {
          if (o instanceof THREE.Mesh && o.material !== egen) o.visible = e < 0.5;
        });
      },
      gor(slag, f, t) {
        const s = Math.sin(Math.PI * f);
        if (slag === "upp") this.dor(1 - f); // tonar fram ur luften
        else if (slag === "anfall") {
          // Glider fram med armarna framsträckta, tunnare.
          kropp.position.z = 0.35 * s;
          kropp.scale.set(1 - 0.25 * s, 1 + 0.1 * s, 1 - 0.25 * s);
          armar.forEach((a) => (a.rotation.x = -0.6 * s));
        } else if (slag === "traffad") {
          // Flimrar och skakar.
          kropp.visible = s < 0.05 || Math.sin(t / 30) > -0.6 * s;
          kropp.position.x = Math.sin(t / 25) * 0.05 * s;
        }
        if (slag !== "traffad") kropp.visible = true;
      },
    };
  },
  // Väsenet av vita ben: en stor bröstkorg av revben, en böjd ryggrad med
  // taggar, en lång skalle med käke och tänder, långa armar med klor och
  // glödande ögon. Det rasar ihop till en hög ben.
  benvaktare(g, c) {
    const ben = mork(c, true);
    const lar = [-1, 1].map((s) => {
      const b = led(V(s * 0.12, 0.62, 0), V(s * 0.16, 0.34, 0.1), V(s * 0.14, 0.02, 0.02), 0.045, ben);
      g.add(b);
      return b;
    });
    g.add(d(geo("höft", () => new THREE.SphereGeometry(0.14, 6, 6).scale(1.4, 0.6, 1)), ben, 0, 0.62, 0));
    for (let i = 0; i < 9; i++) g.add(d(klot(0.06, 5), ben, 0, 0.7 + i * 0.09, -0.14 + Math.sin(i / 3) * 0.04));
    for (let i = 0; i < 5; i++) {
      const r = 0.3 - Math.abs(i - 1.5) * 0.03;
      const rev = d(ring(r, 0.028, 4, 14, Math.PI * 1.45), ben, 0, 0.82 + i * 0.1, -0.1);
      rev.rotation.set(Math.PI / 2 - 0.25, 0, Math.PI * 0.5 - Math.PI * 0.725);
      g.add(rev);
    }
    for (let i = 0; i < 7; i++) g.add(tagg(ben, 0, 0.78 + i * 0.1, -0.24, -1.2, 0, 0.16, 0.025));
    const skalle = new THREE.Group();
    skalle.position.set(0, 1.42, 0.02);
    skalle.rotation.x = 0.25;
    skalle.add(d(geo("skalle", () => new THREE.SphereGeometry(0.15, 8, 6).scale(1, 0.9, 1.5)), ben, 0, 0, 0.04));
    skalle.add(d(lada(0.16, 0.05, 0.28), ben, 0, -0.1, 0.12));
    [-1, 1].forEach((s) => skalle.add(oga(0xff6a4a, 0.035).translateX(s * 0.07).translateY(0.03).translateZ(0.18)));
    g.add(skalle);
    for (let i = -2; i <= 2; i++) g.add(tagg(mork(TAND), i * 0.035, 1.3, 0.2, Math.PI + 0.25, 0, 0.07, 0.013));
    const armar = [-1, 1].map((s) => {
      const a = led(V(s * 0.3, 1.22, -0.05), V(s * 0.4, 0.88, 0.12), V(s * 0.34, 0.6, 0.26), 0.035, ben);
      for (let k = -1; k <= 1; k++) a.add(tagg(ben, s * 0.04 + k * 0.04, -0.67, 0.35, 2.4, 0, 0.14, 0.018));
      g.add(a);
      return a;
    });
    let fore: { o: THREE.Object3D; p: THREE.Vector3; r: THREE.Euler }[] | null = null;
    return {
      steg(t, gar) {
        const s = gar ? Math.sin(t / 130) : 0;
        lar[0].rotation.x = s * 0.5;
        lar[1].rotation.x = -s * 0.5;
        armar.forEach((a, i) => (a.rotation.x = Math.sin(t / 600 + i * 2) * 0.12));
        skalle.rotation.z = Math.sin(t / 800) * 0.06;
      },
      // De högre benen faller lite senare.
      dor(f) {
        if (!fore) fore = g.children.map((o) => ({ o, p: o.position.clone(), r: o.rotation.clone() }));
        fore.forEach(({ o, p, r }, i) => {
          const e = ut(f * 1.4 - (p.y / 1.7) * 0.4);
          const v = i * 2.39;
          o.position.set(p.x + Math.cos(v) * 0.22 * e, p.y + (0.06 + (i % 3) * 0.04 - p.y) * e, p.z + Math.sin(v) * 0.22 * e);
          o.rotation.set(r.x + (Math.PI / 2) * e, r.y + v * e, r.z + 0.6 * Math.sin(v) * e);
        });
      },
      gor(slag, f) {
        const s = Math.sin(Math.PI * f);
        if (slag === "upp") this.dor(1 - f); // reser sig ur högen av ben
        else if (slag === "anfall") {
          // Höjer båda armarna och slår ner.
          const upp = f < 0.5 ? f / 0.5 : 1 - (f - 0.5) / 0.5;
          armar.forEach((a) => (a.rotation.x = -1.6 * upp + 0.4 * (f > 0.5 ? s : 0)));
        } else if (slag === "traffad") {
          // Kotorna far isär och dras tillbaka.
          skalle.position.y = 1.42 + 0.12 * s;
          armar.forEach((a, i) => (a.position.x = (i ? 1 : -1) * (0.3 + 0.1 * s)));
        }
      },
    };
  },
};

// ---- Ormen ----

export interface Orm {
  grupp: THREE.Group;
  // steg rör ormen: t är tiden i millisekunder, sov hur djupt den sover
  // (0 djupt till 2 nästan vaken, -1 när den som tittar inte står i
  // kammaren) och vaken hur länge sedan den vaknade (Infinity om den inte
  // har vaknat nyss).
  steg(t: number, sov: number, vaken: number): void;
}

// Andningen: hur lång tid ett andetag tar och hur mycket ringarna sväller,
// för sov 0, 1, 2 och för den som inte står i kammaren.
const ANDNING: Record<number, [number, number]> = { 0: [4200, 0.018], 1: [3000, 0.03], 2: [1700, 0.05], [-1]: [3600, 0.022] };
const VAKEN_MS = 3500;

// orm bygger ormen hoprullad uppe på guldhögen (guldhog i karta.ts), med
// mitten i origo och huvudet överst, vänt mot kameran (+x, +z). Ringarna
// följer högens sluttning från kanten och uppåt, så att leken och
// vandrarnas platser runt högen hålls fria.
export function orm(): Orm {
  const g = new THREE.Group();
  const fjall = lam(0x4a5e2e);
  const buk = lam(0x8a8a52);

  // Högens höjd på avståndet r från mitten.
  const hog = (r: number) => 0.03 + Math.max(0, 0.47 * (0.92 - r));
  const varv = 2; // hela varv, så att huvudet hamnar framtill, mot kameran
  const punkt = (u: number) => {
    const r = 0.98 - 0.62 * u;
    const a = Math.PI * 0.25 + u * varv * Math.PI * 2;
    return new THREE.Vector3(Math.sin(a) * r, hog(r) + 0.12, Math.cos(a) * r);
  };
  const kurva = new THREE.CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => punkt(i / 39)));
  // Svansen är tunn och kroppen tjockast en bit upp, mot halsen smalare.
  const tjock = (u: number) => 0.2 + 0.8 * Math.sin(Math.min(1, u * 1.6) * Math.PI * 0.5) - 0.15 * Math.max(0, u - 0.8) / 0.2;
  const ringar = new THREE.Group();
  g.add(ringar);
  ringar.add(del(geo("ormkropp", () => {
    const segment = 180, sidor = 8;
    const t = new THREE.TubeGeometry(kurva, segment, 0.13, sidor);
    const p = t.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i <= segment; i++) {
      const c = kurva.getPointAt(i / segment);
      const k = tjock(i / segment);
      for (let j = 0; j <= sidor; j++) {
        const n = i * (sidor + 1) + j;
        v.fromBufferAttribute(p, n).sub(c).multiplyScalar(k);
        // Lite platt, som en orm som vilar.
        v.y *= 0.8;
        p.setXYZ(n, c.x + v.x, c.y + v.y, c.z + v.z);
      }
    }
    t.computeVertexNormals();
    return t;
  }), fjall));
  // En kam av fjäll längs ryggen.
  for (let i = 3; i < 34; i++) {
    const u = i / 38;
    const c = kurva.getPointAt(u);
    const k = del(geo("ormkam", () => new THREE.ConeGeometry(0.045, 0.09, 4)), buk, c.x, c.y + 0.1 * tjock(u), c.z);
    k.rotation.y = u * 9;
    ringar.add(k);
  }

  // Huvudet vilar överst på ringarna och tittar mot kameran. Halsen går
  // från ringarnas ände till huvudet och sträcks när huvudet reser sig.
  const hals = kurva.getPointAt(1);
  const fram = new THREE.Vector3(Math.SQRT1_2, 0, Math.SQRT1_2);
  const vila = hals.clone().addScaledVector(fram, 0.12);
  const huvud = new THREE.Group();
  huvud.position.copy(vila);
  huvud.rotation.y = Math.PI / 4;
  g.add(huvud);
  const halsen = del(geo("ormhals", () => {
    const c = new THREE.CylinderGeometry(0.1, 0.11, 1, 8);
    c.translate(0, 0.5, 0);
    return c;
  }), fjall);
  halsen.position.copy(hals);
  g.add(halsen);
  const upp = new THREE.Vector3(0, 1, 0), riktning = new THREE.Vector3();
  const skalle = del(geo("ormskalle", () => new THREE.SphereGeometry(0.2, 10, 7)), fjall, 0, 0.04, 0.16);
  skalle.scale.set(1, 0.55, 1.45);
  huvud.add(skalle);
  const kake = new THREE.Group();
  kake.position.set(0, -0.02, 0.02);
  const underkake = del(geo("ormkäke", () => {
    const b = new THREE.BoxGeometry(0.24, 0.05, 0.36);
    b.translate(0, 0, 0.18);
    return b;
  }), buk);
  kake.add(underkake);
  huvud.add(kake);
  const tunga = del(geo("ormtunga", () => {
    const b = new THREE.BoxGeometry(0.03, 0.012, 0.22);
    b.translate(0, 0, 0.11);
    return b;
  }), lysande(0xb02a2a), 0, 0.01, 0.38);
  tunga.visible = false;
  huvud.add(tunga);
  // Ögonen: slutna är de mörka springor, öppna lyser de.
  const slutna: THREE.Mesh[] = [], oppna: THREE.Mesh[] = [];
  [-1, 1].forEach((s) => {
    const x = s * 0.13, y = 0.1, z = 0.24;
    const lock = del(geo("ormlock", () => new THREE.BoxGeometry(0.09, 0.02, 0.05)), lam(0x1d2614), x, y, z);
    lock.rotation.y = s * 0.4;
    slutna.push(lock);
    const oga = new THREE.Mesh(geo("ormöga", () => new THREE.SphereGeometry(0.055, 8, 6)), lysande(0xffe14a));
    oga.position.set(x, y + 0.01, z);
    oga.scale.set(1, 0.7, 1);
    oga.visible = false;
    oppna.push(oga);
    huvud.add(lock, oga);
  });

  konturera(g);

  return {
    grupp: g,
    steg(t, sov, vaken) {
      const [period, mangd] = ANDNING[sov] || ANDNING[-1];
      const andas = Math.sin((t / period) * Math.PI * 2);
      // När den vaknar drar ringarna ihop sig.
      const f0 = vaken / VAKEN_MS;
      const drag = f0 < 1 ? Math.sin(Math.PI * Math.min(1, f0 * 1.5)) * 0.07 : 0;
      ringar.scale.set(1 + andas * mangd - drag, 1 + andas * mangd * 1.6 + drag, 1 + andas * mangd - drag);
      // Nästan vaken: huvudet rör sig oroligt i sömnen.
      const oro = sov === 2 ? Math.sin(t / 380) * 0.06 : 0;
      // Uppvaknandet: huvudet reser sig, munnen öppnas och tungan
      // smakar luften, och sedan lägger den sig igen.
      const f = vaken / VAKEN_MS;
      const lyft = f < 1 ? ut(f * 7) * (1 - ut((f - 0.75) * 4)) : 0;
      huvud.position.copy(vila).addScaledVector(fram, lyft * 0.15);
      huvud.position.y += 0.03 * andas + lyft * 0.85;
      // Vaken sveper huvudet över kammaren.
      const svep = lyft > 0.5 ? Math.sin(f * Math.PI * 3) * 0.6 * lyft : 0;
      huvud.rotation.set(-0.35 * lyft + oro * 0.5, Math.PI / 4 + oro + svep, 0);
      riktning.copy(huvud.position).sub(hals);
      halsen.scale.set(1, riktning.length(), 1);
      halsen.quaternion.setFromUnitVectors(upp, riktning.normalize());
      kake.rotation.x = 0.55 * lyft;
      // I lätt sömn smakar tungan luften ibland, och ett öga glipar.
      const smakar = sov >= 1 && t % 5200 < 700;
      tunga.visible = (lyft > 0.5 || smakar) && Math.floor(t / 140) % 2 === 0;
      tunga.scale.setScalar(smakar && lyft <= 0.5 ? 1.5 : 1);
      const ser = lyft > 0.15;
      const glipar = !ser && sov === 2 && t % 7300 < 900;
      slutna.forEach((o, i) => (o.visible = !ser && !(glipar && i === 1)));
      oppna.forEach((o, i) => {
        o.visible = ser || (glipar && i === 1);
        o.scale.set(1, glipar && !ser ? 0.35 : 0.7, 1);
      });
    },
  };
}

// ---- Fällorna ----

// falla bygger fällan id (id i data/fallor.json) som den ser ut när den
// har slagit till, med mitten i origo. En fälla utan modell visas med sitt
// tecken i krita (se karta.ts).
export function falla(id: string): THREE.Group | null {
  const g = new THREE.Group();
  const jarn = lam(0x4a4744);
  const hal = lam(0x060504);
  const sten = lam(0x6e665a);
  switch (id) {
    case "fallgaller": {
      // Ett galler av spetsiga järnstänger som har rasat ner.
      [-1, 1].forEach((s) => g.add(del(geo("gallerstolpe", () => new THREE.BoxGeometry(0.09, 1.15, 0.09)), jarn, s * 0.62, 0.575, 0)));
      g.add(del(geo("galleroverstang", () => new THREE.BoxGeometry(1.33, 0.09, 0.09)), jarn, 0, 1.12, 0));
      g.add(del(geo("gallertvarstang", () => new THREE.BoxGeometry(1.25, 0.05, 0.05)), jarn, 0, 0.55, 0));
      for (let i = 0; i < 6; i++) {
        const x = -0.45 + i * 0.18;
        g.add(del(geo("gallerstang", () => new THREE.CylinderGeometry(0.025, 0.025, 1.0, 5)), jarn, x, 0.6, 0));
        const spets = del(geo("gallerspets", () => new THREE.ConeGeometry(0.04, 0.12, 5)), jarn, x, 0.06, 0);
        spets.rotation.x = Math.PI;
        g.add(spets);
      }
      break;
    }
    case "rasande_golv": {
      // Ett hål i golvet, med lösa plattor runt kanten.
      g.add(del(geo("hal", () => new THREE.CylinderGeometry(0.62, 0.62, 0.02, 18)), hal, 0, 0.012, 0));
      for (let i = 0; i < 6; i++) {
        const a = i * 1.05 + 0.3;
        const p = del(geo("platta", () => new THREE.BoxGeometry(0.34, 0.07, 0.26)), sten, Math.cos(a) * 0.72, 0.05, Math.sin(a) * 0.72);
        p.rotation.set(0.25 * Math.sin(i * 2.1), a, 0.3 * Math.cos(i * 1.7));
        g.add(p);
      }
      break;
    }
    case "roterande": {
      // En stor kvarnsten i golvet som har vridit sig.
      g.add(del(geo("kvarnsten", () => new THREE.CylinderGeometry(0.8, 0.82, 0.08, 22)), lam(0x7d756a), 0, 0.04, 0));
      g.add(del(geo("kvarnnav", () => new THREE.CylinderGeometry(0.13, 0.13, 0.14, 10)), jarn, 0, 0.08, 0));
      for (let i = 0; i < 6; i++) {
        const r = del(geo("kvarnranna", () => new THREE.BoxGeometry(0.62, 0.02, 0.05)), hal, 0, 0.085, 0);
        r.rotation.y = (i * Math.PI) / 3;
        r.translateX(0.42);
        g.add(r);
      }
      break;
    }
    case "pilar": {
      // Benvita pilar som sitter i golvet.
      const ben = lam(0xe8e0cc);
      [[-0.35, -0.2, 0.3, 0.2], [0.25, -0.35, -0.4, 0.1], [0.1, 0.3, 0.2, -0.3], [-0.4, 0.35, -0.2, -0.2], [0.45, 0.15, 0.35, 0.25]].forEach(([x, z, rx, rz]) => {
        const pil = new THREE.Group();
        pil.add(del(geo("pilskaft", () => new THREE.CylinderGeometry(0.018, 0.018, 0.55, 5)), ben, 0, 0.27, 0));
        pil.add(del(geo("pilfjader", () => new THREE.BoxGeometry(0.1, 0.12, 0.01)), lam(0x8a2a22), 0, 0.5, 0));
        pil.position.set(x, 0, z);
        pil.rotation.set(rx, 0, rz);
        g.add(pil);
      });
      break;
    }
    case "dimma": {
      // Gulgrön dimma som ligger kvar över golvet.
      const dimma = lam(0xa8cf5a, { emissive: 0x1e2a08, opacity: 0.38 });
      [[0, 0.22, 0, 0.55], [0.4, 0.18, 0.25, 0.4], [-0.35, 0.16, -0.2, 0.42], [0.1, 0.32, -0.35, 0.33]].forEach(([x, y, z, r]) => {
        const m = new THREE.Mesh(geo("dimboll", () => new THREE.IcosahedronGeometry(1, 1)), dimma);
        m.scale.set(r, r * 0.45, r);
        m.position.set(x, y, z);
        g.add(m);
      });
      break;
    }
    case "ormgrop": {
      // En grop full av små ormar.
      g.add(del(geo("hal", () => new THREE.CylinderGeometry(0.62, 0.62, 0.02, 18)), hal, 0, 0.012, 0));
      const orm = lam(0x5a7a34);
      for (let i = 0; i < 5; i++) {
        const o = del(geo("smaorm", () => new THREE.TorusGeometry(0.13, 0.028, 4, 10, Math.PI * 1.5)), orm, Math.cos(i * 1.3) * 0.35, 0.04, Math.sin(i * 1.3) * 0.32);
        o.rotation.set(Math.PI / 2, 0, i * 1.1);
        g.add(o);
      }
      break;
    }
    case "skinn": {
      // Ett ömsat ormskinn, blekt och genomskinligt.
      const skinn = lam(0xd8d2b8, { opacity: 0.7 });
      const s = del(geo("ormskinn", () => new THREE.TorusGeometry(0.45, 0.1, 6, 18, Math.PI * 1.6)), skinn, 0, 0.06, 0);
      s.rotation.x = Math.PI / 2;
      s.scale.set(1, 1, 0.5);
      g.add(s);
      break;
    }
    case "klocka": {
      // En klocka i en ställning av trä.
      const tra = lam(TRA);
      [-1, 1].forEach((s) => g.add(del(geo("klockstolpe", () => new THREE.BoxGeometry(0.09, 1.45, 0.09)), tra, s * 0.5, 0.72, 0)));
      g.add(del(geo("klockbjalke", () => new THREE.BoxGeometry(1.15, 0.1, 0.12)), tra, 0, 1.45, 0));
      g.add(del(geo("klocka", () => new THREE.CylinderGeometry(0.12, 0.34, 0.45, 14)), lam(0xb0803a), 0, 1.15, 0));
      g.add(del(geo("kolv", () => new THREE.SphereGeometry(0.07, 8, 6)), jarn, 0, 0.9, 0));
      break;
    }
    case "morker": {
      // Svart rök som har släckt ljuset.
      const rok = lam(0x0a0908, { opacity: 0.72 });
      [[0, 0.3, 0, 0.45], [0.3, 0.55, 0.15, 0.32], [-0.25, 0.5, -0.1, 0.35], [0.05, 0.8, -0.05, 0.25]].forEach(([x, y, z, r]) => {
        const m = new THREE.Mesh(geo("rokboll", () => new THREE.IcosahedronGeometry(1, 1)), rok);
        m.scale.setScalar(r);
        m.position.set(x, y, z);
        g.add(m);
      });
      break;
    }
    case "eko": {
      // Ringar i golvet, som ljudet som sprider sig.
      const ring = lam(0xc8c0b0, { opacity: 0.6 });
      [0.3, 0.55, 0.8].forEach((r, i) => {
        const m = new THREE.Mesh(geo("ekoring" + i, () => new THREE.TorusGeometry(r, 0.025, 4, 28)), ring);
        m.rotation.x = Math.PI / 2;
        m.position.y = 0.03;
        g.add(m);
      });
      break;
    }
    default:
      return null;
  }
  return g;
}
