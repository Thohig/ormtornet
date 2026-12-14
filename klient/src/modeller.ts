// Modellerna på kartan snett ovanifrån: vandrarna med det deras klass bär,
// och varelserna. Allt är enkla low-poly-former byggda i kod. Varje modell
// tittar mot +z och står på golvet (y = 0); kartan vrider och flyttar den.
//
// Klasserna och varelserna hittas med sitt id i data/klasser.json och
// data/monster.json. En klass utan modell får en vanlig huva, och en
// varelse utan modell visas med sitt tecken (se karta.ts).
import * as THREE from "three";

export interface Figur {
  grupp: THREE.Group;
  // steg rör modellen varje bildruta: t är tiden i millisekunder och gar
  // sant medan figuren går.
  steg(t: number, gar: boolean): void;
  // dor låter figuren falla på sitt eget sätt: f går från 0 till 1 och står
  // sedan kvar på 1. En figur utan dor faller framåt (se karta.ts).
  dor?(f: number): void;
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
const KONTUR = new THREE.MeshBasicMaterial({ color: 0x16110c, side: THREE.BackSide });
KONTUR.onBeforeCompile = (s) => {
  s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n\ttransformed += normalize(normal) * 0.016;");
};

// konturer slår på eller av konturen kring alla figurer.
export function konturer(pa: boolean): void {
  KONTUR.visible = pa;
}

// konturera ger varje målad, ogenomskinlig del av o en kontur.
function konturera(o: THREE.Object3D): void {
  const delar: THREE.Mesh[] = [];
  o.traverse((m) => {
    if (m instanceof THREE.Mesh && m.material instanceof THREE.MeshLambertMaterial && !m.material.transparent) delar.push(m);
  });
  delar.forEach((m) => {
    const k = new THREE.Mesh(m.geometry, KONTUR);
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

// hangande ger en cylinder som hänger nedåt från sin övre ände, för ben och
// armar som svänger kring höften eller axeln.
function hangande(k: string, r1: number, r2: number, h: number, sidor = 6): THREE.BufferGeometry {
  return geo(k, () => {
    const g = new THREE.CylinderGeometry(r1, r2, h, sidor);
    g.translate(0, -h / 2, 0);
    return g;
  });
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
  return { grupp: g, steg: f.steg, dor: f.dor };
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
    const v = arm(b, N.jarn, 1, 0.5);
    const svard = new THREE.Group();
    svard.position.set(0, -0.5, 0.02);
    svard.rotation.x = 1.2;
    svard.add(d(lada(0.05, 0.62, 0.015), ton(0xc8ccd0), 0, 0.36, 0), d(lada(0.2, 0.035, 0.05), N.morkt, 0, 0.05, 0), d(cyl("fäste", 0.025, 0.025, 0.12, 5), N.lader, 0, -0.02, 0));
    v.add(svard);
    const sk = arm(b, N.jarn, -1, 0.9, 0.3, 0.46, 0.1);
    const skold = new THREE.Group();
    skold.position.set(0.02, -0.4, 0.12);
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
    k.rotation.x = 0.18;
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
      const a = arm(b, tunika, s, 0.8, 0.35, 0.42, 0.25);
      const dolk = d(lada(0.035, 0.26, 0.012), ton(0xd0d4d8), 0, -0.55, 0.12);
      dolk.rotation.x = 1.4;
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
    const flojt = d(cyl("flöjt", 0.022, 0.03, 0.44, 6), N.tra, 0, 1.26, 0.32);
    flojt.rotation.x = 1.25;
    k.add(flojt);
    const korg = new THREE.Group();
    korg.position.set(0.3, 0, 0.32);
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

// vandrare bygger en vandrare i färgen farg. klassFarg är färgen på något
// klassen bär (modell.farg i klasser.json), annars klassens egen.
export function vandrare(klass: string, farg: string, foremal: string[] = [], klassFarg?: string): Figur {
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
  };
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

// ut ger ett mjukt slut på en rörelse: f från 0 till 1.
function ut(f: number): number {
  return 1 - Math.pow(1 - Math.min(1, Math.max(0, f)), 3);
}

// varelse bygger varelsen typ, i färgen farg (modell.farg i monster.json)
// eller sin egen.
export function varelse(typ: string, farg?: string): Figur | null {
  switch (typ) {
    case "krypare":
      return krypare(farg);
    case "yngel":
      return yngel(farg);
    case "fjallvakt":
      return fjallvakt(farg);
    case "gallgast":
      return gallgast(farg);
    case "benvaktare":
      return benvaktare(farg);
  }
  return null;
}

// Blekkryparen: något blekt och mångbent, utan ögon.
function krypare(farg?: string): Figur {
  const g = new THREE.Group();
  const blek = lam(farg || 0xd8d0bf);
  const kropp = del(geo("kryparkropp", () => new THREE.SphereGeometry(0.5, 10, 6)), blek, 0, 0.26, 0);
  kropp.scale.set(0.75, 0.38, 1);
  g.add(kropp);
  const huvud = del(geo("kryparhuvud", () => new THREE.SphereGeometry(0.2, 8, 6)), blek, 0, 0.24, 0.5);
  huvud.scale.set(1, 0.65, 1);
  g.add(huvud);
  const ben: { b: THREE.Mesh; i: number; s: number }[] = [];
  [-1, 1].forEach((s) => {
    for (let i = 0; i < 3; i++) {
      const b = del(hangande("kryparben", 0.035, 0.03, 0.56, 4), blek, s * 0.3, 0.32, -0.28 + i * 0.27);
      b.rotation.z = s * 0.95;
      g.add(b);
      ben.push({ b, i, s });
    }
  });
  return {
    grupp: g,
    steg(t, gar) {
      const fart = gar ? 50 : 90;
      ben.forEach(({ b, i, s }) => (b.rotation.x = Math.sin(t / fart + i * 1.6 + (s > 0 ? Math.PI : 0)) * 0.25));
    },
    // Den sjunker ihop och viker in benen över sig.
    dor(f) {
      const e = ut(f);
      kropp.position.y = 0.26 - 0.15 * e;
      huvud.position.y = 0.24 - 0.14 * e;
      ben.forEach(({ b, s }) => {
        b.position.y = 0.32 - 0.15 * e;
        b.rotation.x = 0;
        b.rotation.z = s * (0.95 + 1.7 * e);
      });
    },
  };
}

// Ormynglet: långt som en man, rest ur dammet.
function yngel(farg?: string): Figur {
  const g = new THREE.Group();
  const fjall = lam(farg || 0x6d8040);
  const kurva = new THREE.CatmullRomCurve3(
    [[0, 0.09, -0.75], [0.38, 0.09, -0.38], [0, 0.1, 0], [-0.32, 0.12, 0.25], [-0.12, 0.45, 0.42], [0.04, 0.85, 0.32], [0.1, 1.06, 0.16]].map(
      ([x, y, z]) => new THREE.Vector3(x, y, z),
    ),
  );
  const kropp = new THREE.Group();
  g.add(kropp);
  kropp.add(del(geo("yngel", () => new THREE.TubeGeometry(kurva, 48, 0.1, 7)), fjall));
  const huvud = new THREE.Group();
  huvud.position.set(0.1, 1.1, 0.2);
  const h = del(geo("yngelhuvud", () => new THREE.SphereGeometry(0.16, 8, 6)), fjall);
  h.scale.set(1, 0.72, 1.45);
  huvud.add(h);
  [-1, 1].forEach((s) => huvud.add(del(geo("öga", () => new THREE.SphereGeometry(0.035, 6, 4)), lysande(0xffcc33), s * 0.09, 0.05, 0.14)));
  kropp.add(huvud);
  return {
    grupp: g,
    steg(t) {
      kropp.rotation.y = Math.sin(t / 650) * 0.25;
      huvud.position.y = 1.1 + Math.sin(t / 400) * 0.04;
    },
    // Den sjunker ner i dammet och huvudet faller fram.
    dor(f) {
      const e = ut(f);
      kropp.scale.y = 1 - 0.8 * e;
      huvud.rotation.x = 1.1 * e;
    },
  };
}

// Fjällvakten: en gestalt i rustning av fjäll, med en sköld framför sig.
function fjallvakt(farg?: string): Figur {
  const g = new THREE.Group();
  const bas = new THREE.Color(farg || 0x62897f);
  const fjall = lam(bas), mork = lam(bas.clone().multiplyScalar(0.64)), metall = lam(METALL);
  const ben = [-0.14, 0.14].map((x) => {
    const b = del(hangande("vaktben", 0.1, 0.09, 0.55), mork, x, 0.55, 0);
    g.add(b);
    return b;
  });
  const kropp = new THREE.Group();
  g.add(kropp);
  kropp.add(del(geo("vakttorso", () => new THREE.CylinderGeometry(0.26, 0.34, 0.8, 8)), fjall, 0, 0.95, 0));
  // Fjällen: rader av små plattor på bröstet.
  for (let r = 0; r < 3; r++) {
    for (let i = 0; i < 4; i++) {
      const p = del(geo("fjäll", () => new THREE.ConeGeometry(0.07, 0.1, 4)), mork, -0.15 + i * 0.1 + (r % 2) * 0.05, 1.18 - r * 0.15, 0.27 - r * 0.012);
      p.rotation.x = Math.PI;
      kropp.add(p);
    }
  }
  kropp.add(del(geo("vakthjälm", () => new THREE.CylinderGeometry(0.17, 0.2, 0.3, 8)), metall, 0, 1.52, 0));
  kropp.add(del(geo("vaktkam", () => new THREE.BoxGeometry(0.04, 0.12, 0.34)), fjall, 0, 1.72, 0));
  [-1, 1].forEach((s) => kropp.add(new THREE.Mesh(geo("vaktöga", () => new THREE.BoxGeometry(0.06, 0.03, 0.02)), lysande(0xffcc44)).translateX(s * 0.07).translateY(1.53).translateZ(0.2)));
  const skold = del(geo("vaktsköld", () => new THREE.BoxGeometry(0.62, 0.86, 0.07)), mork, -0.05, 0.92, 0.42);
  kropp.add(skold);
  const spjut = del(geo("spjut", () => new THREE.CylinderGeometry(0.025, 0.025, 2.0, 5)), lam(TRA), 0.4, 1.0, 0.15);
  kropp.add(spjut);
  const udd = del(geo("udd", () => new THREE.ConeGeometry(0.06, 0.22, 5)), metall, 0.4, 2.1, 0.15);
  kropp.add(udd);
  return {
    grupp: g,
    steg(t, gar) {
      const s = gar ? Math.sin(t / 140) : 0;
      ben[0].rotation.x = s * 0.45;
      ben[1].rotation.x = -s * 0.45;
      kropp.position.y = gar ? Math.abs(s) * 0.03 : 0;
      skold.position.z = 0.42 + Math.sin(t / 900) * 0.02;
    },
    // Den faller baklänges, och skölden glider av och blir liggande
    // bredvid den på golvet.
    dor(f) {
      const e = ut(f);
      g.rotation.x = -e * Math.PI * 0.47;
      g.position.y = e * 0.25;
      skold.position.set(-0.05 - 0.55 * e, 0.92, 0.42 - 0.64 * e);
      skold.rotation.z = 0.4 * e;
    },
  };
}

// Gallgasten: en grönaktig skepnad i trasor, som glider fram.
function gallgast(farg?: string): Figur {
  const g = new THREE.Group();
  const kropp = new THREE.Group();
  g.add(kropp);
  const dimma = lam(farg || 0x8ac77f, { opacity: 0.72, emissive: 0x1a3a18 });
  let egen: THREE.Material | null = null;
  kropp.add(del(geo("gastkåpa", () => new THREE.ConeGeometry(0.42, 1.25, 9, 1, true)), dimma, 0, 0.72, 0));
  kropp.add(del(geo("gasthuvud", () => new THREE.IcosahedronGeometry(0.18, 1)), dimma, 0, 1.45, 0));
  [-1, 1].forEach((s) => kropp.add(new THREE.Mesh(geo("gastöga", () => new THREE.SphereGeometry(0.035, 6, 4)), lysande(0xd8ffb0)).translateX(s * 0.07).translateY(1.47).translateZ(0.15)));
  const armar = [-1, 1].map((s) => {
    const a = del(hangande("gastarm", 0.05, 0.03, 0.55, 5), dimma, s * 0.24, 1.15, 0.05);
    a.rotation.x = -0.9;
    kropp.add(a);
    return a;
  });
  // Trasor som hänger från kåpans kant.
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const t = del(geo("trasa", () => new THREE.PlaneGeometry(0.16, 0.3)), dimma, Math.sin(a) * 0.4, 0.02, Math.cos(a) * 0.4);
    t.rotation.y = a;
    kropp.add(t);
  }
  return {
    grupp: g,
    steg(t) {
      kropp.position.y = 0.12 + Math.sin(t / 500) * 0.07;
      armar.forEach((a, i) => (a.rotation.x = -0.9 + Math.sin(t / 420 + i) * 0.12));
    },
    // Den stiger och bleknar bort. Den får ett eget material, så att inte
    // alla skepnader bleknar.
    dor(f) {
      if (!egen) {
        egen = dimma.clone();
        kropp.traverse((o) => {
          if (o instanceof THREE.Mesh && o.material === dimma) o.material = egen;
        });
      }
      const e = ut(f);
      kropp.position.y = 0.12 + e * 0.9;
      egen.opacity = 0.72 * (1 - e);
      kropp.traverse((o) => {
        if (o instanceof THREE.Mesh && o.material !== egen) o.visible = e < 0.5;
      });
    },
  };
}

// Benväktaren: byggd av böjda, vita ben, som revben från samma djur.
function benvaktare(farg?: string): Figur {
  const g = new THREE.Group();
  const ben = lam(farg || 0xe8e0cc);
  const kropp = new THREE.Group();
  g.add(kropp);
  let fore: { o: THREE.Object3D; p: THREE.Vector3; r: THREE.Euler }[] | null = null;
  for (let i = 0; i < 8; i++) kropp.add(del(geo("kota", () => new THREE.IcosahedronGeometry(0.065, 0)), ben, 0, 0.55 + i * 0.12, -0.08));
  for (let i = 0; i < 4; i++) {
    const r = 0.26 - i * 0.02;
    const rev = del(geo("revben" + i, () => new THREE.TorusGeometry(r, 0.025, 4, 12, Math.PI * 1.3)), ben, 0, 0.85 + i * 0.13, -0.08);
    rev.rotation.set(Math.PI / 2, 0, Math.PI * 0.5 - Math.PI * 0.65);
    kropp.add(rev);
  }
  const skalle = del(geo("skalle", () => new THREE.IcosahedronGeometry(0.17, 1)), ben, 0, 1.58, 0);
  skalle.scale.set(1, 1.05, 1.2);
  kropp.add(skalle);
  kropp.add(del(geo("käke", () => new THREE.BoxGeometry(0.18, 0.06, 0.16)), ben, 0, 1.44, 0.05));
  [-1, 1].forEach((s) => kropp.add(new THREE.Mesh(geo("benöga", () => new THREE.SphereGeometry(0.035, 6, 4)), lysande(0xff7a5a)).translateX(s * 0.07).translateY(1.6).translateZ(0.17)));
  const armar = [-1, 1].map((s) => {
    const a = del(hangande("benarm", 0.035, 0.025, 0.75, 5), ben, s * 0.3, 1.28, 0);
    a.rotation.z = s * 0.25;
    kropp.add(a);
    return a;
  });
  const lar = [-0.12, 0.12].map((x) => {
    const b = del(hangande("benlår", 0.04, 0.035, 0.56, 5), ben, x, 0.56, 0);
    g.add(b);
    return b;
  });
  return {
    grupp: g,
    steg(t, gar) {
      const s = gar ? Math.sin(t / 130) : 0;
      lar[0].rotation.x = s * 0.5;
      lar[1].rotation.x = -s * 0.5;
      kropp.rotation.z = Math.sin(t / 800) * 0.04;
      armar.forEach((a, i) => (a.rotation.x = -0.3 + Math.sin(t / 600 + i * 2) * 0.15));
    },
    // Den rasar ihop till en hög ben. De högre benen faller lite senare.
    dor(f) {
      if (!fore) fore = [...kropp.children, ...lar].map((o) => ({ o, p: o.position.clone(), r: o.rotation.clone() }));
      kropp.rotation.z = 0;
      fore.forEach(({ o, p, r }, i) => {
        const e = ut(f * 1.4 - (p.y / 1.7) * 0.4);
        const v = i * 2.39;
        o.position.set(p.x + Math.cos(v) * 0.22 * e, p.y + (0.06 + (i % 3) * 0.04 - p.y) * e, p.z + Math.sin(v) * 0.22 * e);
        o.rotation.set(r.x + (Math.PI / 2) * e, r.y + v * e, r.z + 0.6 * Math.sin(v) * e);
      });
    },
  };
}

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
      ringar.scale.set(1 + andas * mangd, 1 + andas * mangd * 1.6, 1 + andas * mangd);
      // Nästan vaken: huvudet rör sig oroligt i sömnen.
      const oro = sov === 2 ? Math.sin(t / 380) * 0.06 : 0;
      // Uppvaknandet: huvudet reser sig, munnen öppnas och tungan
      // smakar luften, och sedan lägger den sig igen.
      const f = vaken / VAKEN_MS;
      const lyft = f < 1 ? ut(f * 7) * (1 - ut((f - 0.75) * 4)) : 0;
      huvud.position.copy(vila).addScaledVector(fram, lyft * 0.15);
      huvud.position.y += 0.03 * andas + lyft * 0.85;
      huvud.rotation.set(-0.35 * lyft + oro * 0.5, Math.PI / 4 + oro, 0);
      riktning.copy(huvud.position).sub(hals);
      halsen.scale.set(1, riktning.length(), 1);
      halsen.quaternion.setFromUnitVectors(upp, riktning.normalize());
      kake.rotation.x = 0.55 * lyft;
      tunga.visible = lyft > 0.5 && Math.floor(t / 140) % 2 === 0;
      const ser = lyft > 0.15;
      slutna.forEach((o) => (o.visible = !ser));
      oppna.forEach((o) => (o.visible = ser));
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
