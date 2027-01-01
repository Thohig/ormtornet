// Modellerna på kartan snett ovanifrån: vandrarna med det de bär, och
// varelserna. Vandrarna och varelserna är figurer ur Blender (glTF);
// föremålen, ormen, fällorna och tillfälliga former är enkla low-poly-former
// byggda i kod. Varje modell
// tittar mot +z och står på golvet (y = 0); kartan vrider och flyttar den.
//
// Klasserna och varelserna hittas med sitt id i data/klasser.json och
// data/monster.json. En klass utan figur får en vanlig huva, och en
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

// Så mycket större står figurerna på kartan än de är byggda, så att de syns
// bra mot rummet. Socklarna växer mindre, annars går de in i varandra och i
// möblerna. modell.storlek i datafilerna är storleken mot de andra figurerna.
export const FIGUR_SKALA = 1.35;
export const SOCKEL_SKALA = 1.15;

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
  fot.scale.setScalar(Math.max(0.85, Math.min(1.6, storlek)) * SOCKEL_SKALA);
  fot.children.forEach((o) => (o.receiveShadow = true));
  const modell = new THREE.Group();
  modell.add(f.grupp);
  modell.position.y = SOCKEL;
  modell.scale.setScalar(FIGUR_SKALA);
  g.add(fot, modell);
  g.userData.modell = modell;
  konturera(g);
  return { grupp: g, steg: f.steg, dor: f.dor, gor: f.gor, klipp: f.klipp };
}

// SOCKEL är sockelns höjd, där figuren står.
export const SOCKEL = 0.1 * SOCKEL_SKALA;

// ---- Vandrarna ----

// Vandrarna är figurerna ur Blender (längre ned). Delarna här bygger kåpan
// som står i stället tills en figur har laddats, i stil med de mörka
// tennfigurerna som klasserna var förut (väg C i docs/vandrarnas-grafik.md):
// lång och smal, lätt framåtlutad, med trasig fåll och ett svalt kantljus
// snett bakifrån.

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
// trasig är en rund form ur en profil [radie, höjd] nerifrån och upp, med en hackig nedre kant, som en sliten fåll.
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

// Tills figuren ur Blender har laddats, eller om den inte går att ladda,
// står en enkel kåpa med huva i vandrarens färg f (tonad).
function vanlig(b: Kropp, f: THREE.Color): void {
  benpar(b, ton(0x4a4038));
  const k = b.kropp;
  k.add(d(trasig("vanlig", [[0.34, 0.4], [0.28, 0.65], [0.2, 0.98], [0.1, 1.14]]), f));
  const h = huvud();
  h.add(d(kon(0.23, 0.42, 10, true), f, 0, 0.12, -0.04), d(klot(0.2, 10), f, 0, 0.02, -0.04));
  k.add(h);
  [-1, 1].forEach((s) => k.add(arm(b, f, s, 0.2, 0.18)));
}

// ---- Figurerna ur Blender ----
//
// Klasserna vars figur är modellerad i Blender och exporterad som glTF
// (modeller/figurer/, docs/figurer-ur-blender.md). Filerna ligger i
// klient/public/modeller/ och hamnar bredvid iso.js när det byggs. Tills en
// fil har laddats, eller om den saknas, står en enkel kåpa (vanlig).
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
      forbered(g, !UTAN_FRAMLJUS.has(fil));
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
  return nyckel(BLENDER[klass]);
}

function nyckel(fil: string | undefined): string {
  if (!fil) return "";
  hamta(fil);
  return glb.has(fil) ? "glb" : "";
}

// framljus lägger ett svagt ljus från kamerans håll på materialet, starkast
// där ytan vetter mot den som tittar, så att figurernas kläder och färger
// syns fast tornet omkring är mörkt. En kopia av materialet tappar det och
// måste få det igen (kopia).
const FRAMLJUS = 0.7;
const UTAN_FRAMLJUS = new Set(["ormen", "guldhogen", "moblerna"]);
function framljus(m: THREE.Material): void {
  m.userData.framljus = true;
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      "#include <opaque_fragment>",
      `outgoingLight += diffuseColor.rgb * ${FRAMLJUS.toFixed(2)} * (0.25 + 0.75 * clamp(normal.z, 0.0, 1.0));
      #include <opaque_fragment>`,
    );
  };
  m.customProgramCacheKey = () => "framljus";
}
function kopia<T extends THREE.Material>(m: T): T {
  const n = m.clone() as T;
  if (m.userData.framljus) framljus(n);
  return n;
}

// forbered byter glTF-materialen mot Lambert med samma bilder, som kartans
// andra figurer, och låter figuren kasta skugga (utom de genomskinliga delarna).
function forbered(g: GLTF, ljus: boolean): void {
  const byten = new Map<THREE.Material, THREE.Material>();
  g.scene.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.frustumCulled = false; // rörelserna går utanför vilans gränser
    const m = o.material as THREE.MeshStandardMaterial;
    // En genomskinlig del (spöket) kastar ingen skugga; skuggan blir annars hel.
    o.castShadow = !m.transparent;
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
      if (ljus) framljus(n);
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
function blenderFigur(g: GLTF, farg: string, foremal: string[], skala = BLENDER_SKALA, bleknar = false): Figur {
  const rot = SkeletonUtils.clone(g.scene);
  rot.scale.setScalar(skala);
  fastIFaste(rot, foremal);
  rot.traverse((o) => {
    if (o instanceof THREE.Mesh && o.material.name.endsWith(SPELARFARG)) {
      const m = kopia(o.material as THREE.MeshLambertMaterial);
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
  // En figur som bleknar när den dör får egna kopior av materialen, så att
  // inte alla av samma slag bleknar, med den genomskinlighet de hade.
  let bleka: [THREE.Material, number][] | null = null;
  const blekna = (f: number) => {
    if (!bleka) {
      bleka = [];
      rot.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        const m = kopia(o.material as THREE.Material);
        bleka!.push([m, m.opacity]);
        m.transparent = true;
        o.material = m;
        o.castShadow = false;
      });
    }
    // Den stiger först och bleknar sedan bort, under fallets sista två tredjedelar.
    const kvar = 1 - ut(Math.max(0, (f - 0.33) / 0.67));
    bleka.forEach(([m, o]) => (m.opacity = o * kvar));
    rot.visible = kvar > 0.01;
  };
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
      if (bleknar) blekna(f);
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

// vandrare bygger en vandrare i färgen farg: klassens figur ur Blender, eller
// en enkel kåpa tills den har laddats. Klassens egen färg (modell.farg i
// klasser.json) är bakad i figurens bild och används inte.
export function vandrare(klass: string, farg: string, foremal: string[] = []): Figur {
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
  vanlig(b, ton(farg, true));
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
    case "slagruta":
      satt(del(geo("slagruta", () => new THREE.CylinderGeometry(0.012, 0.012, 0.3, 5)), lam(0x8a6a40)), 0.18, 0.62, 0.24, 0, 0, 0.5);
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

// Varelserna ur Blender, med sitt id i data/monster.json. Figurerna är
// skulpterade i samma mått som vandrarna och skalas lika.
const BLENDER_VARELSER: Record<string, string> = {
  krypare: "blekkryparen",
  yngel: "ormynglet",
  fjallvakt: "fjallvakten",
  gallgast: "gallgasten",
  benvaktare: "benvaktaren",
  fladdrare: "fladdrarna",
  fjallhund: "fjallhunden",
  ruvare: "ruvaren",
  tjuvorm: "ormynglet", // lånar ynglets figur, mörkare (MORKA)
};

// Varelserna som bleknar bort när de dör, i stället för att bli liggande.
const BLEKNAR = new Set(["gallgast"]);

// Varelserna som lånar en annans figur och är mörkare, så att de går att
// skilja åt: hur mycket av färgen som är kvar.
const MORKA: Record<string, number> = { tjuvorm: 0.28 };
const morkade = new Map<THREE.Material, THREE.Material>();
function morkna(o: THREE.Object3D, kvar: number): void {
  o.traverse((d) => {
    if (!(d instanceof THREE.Mesh) || Array.isArray(d.material)) return;
    let m = morkade.get(d.material);
    if (!m) {
      m = kopia(d.material as THREE.Material);
      const farg = (m as THREE.MeshLambertMaterial).color;
      if (farg) farg.multiplyScalar(kvar);
      morkade.set(d.material, m);
    }
    d.material = m;
  });
}

// varelseNyckel är en del av nyckeln för en varelses figur, så att kartan
// bygger om figuren när filen har laddats. Den börjar också hämta filen.
export function varelseNyckel(typ: string): string {
  return nyckel(BLENDER_VARELSER[typ]);
}

// varelse bygger varelsen typ ur Blender, eller null om den inte har någon
// figur eller filen inte har laddats än (kartan visar då tecknet).
export function varelse(typ: string): Figur | null {
  const fil = BLENDER_VARELSER[typ];
  if (!fil) return null;
  hamta(fil);
  const ur = glb.get(fil);
  if (!ur) return null;
  const f = blenderFigur(ur, "", [], BLENDER_SKALA, BLEKNAR.has(typ));
  if (MORKA[typ]) morkna(f.grupp, MORKA[typ]);
  return f;
}

// ---- Guldhögen och möblerna ----

// rumsNyckel är en del av nyckeln för tornet, så att kartan bygger om det
// när filen (guldhogen eller moblerna) har laddats. Den börjar också hämta
// filen.
export function rumsNyckel(fil: string): string {
  return nyckel(fil);
}

// rumsdelar ger delarna som heter namn eller namn_glod i filen ur Blender
// (modeller/rummen/bygg.py), eller null om den inte har laddats eller inte
// har delen. Geometrin och bilden delas av alla rum.
export interface Rumsdel {
  geometri: THREE.BufferGeometry;
  bild: THREE.Texture | null;
  lyser: boolean;
}
export function rumsdelar(fil: string, namn: string): Rumsdel[] | null {
  const ut: Rumsdel[] = [];
  glb.get(fil)?.scene.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || (o.name !== namn && o.name !== namn + "_glod")) return;
    ut.push({ geometri: o.geometry, bild: (o.material as THREE.MeshLambertMaterial).map, lyser: o.name !== namn });
  });
  return ut.length ? ut : null;
}

// ---- Ormen ----

// ut ger ett mjukt slut på en rörelse: f från 0 till 1.
function ut(f: number): number {
  return 1 - Math.pow(1 - Math.min(1, Math.max(0, f)), 3);
}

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

const SEENDE = 0; // ögat som glipar i sömnen: det andra är blint

// ormDelar ger en egen uppsättning av ormens delar ur Blender, eller null
// om filen inte har laddats.
type OrmDel = "skalle" | "kake" | "tunga" | "oga0" | "oga1" | "lock0" | "lock1" | "kropp" | "pynt" | "hals";
let ogonMat: THREE.Material | null = null;
let halsMat: THREE.MeshLambertMaterial | null = null;
function ormDelar(): Record<OrmDel, THREE.Mesh> | null {
  const g = glb.get("ormen");
  if (!g) return null;
  const d = {} as Record<OrmDel, THREE.Mesh>;
  g.scene.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const namn = o.name.split("_").pop() as OrmDel;
    const m = new THREE.Mesh(o.geometry, o.material);
    m.castShadow = m.receiveShadow = true;
    if (namn === "oga0" || namn === "oga1") {
      // Ögonen lyser.
      ogonMat ??= new THREE.MeshBasicMaterial({ map: (o.material as THREE.MeshLambertMaterial).map });
      m.material = ogonMat;
      m.castShadow = false;
    }
    if (namn === "hals") {
      // Facklan står rakt ovanför, så halsens framsida får inget ljus när
      // den reser sig: den lyser lite själv.
      if (!halsMat) {
        halsMat = (o.material as THREE.MeshLambertMaterial).clone();
        halsMat.emissiveMap = halsMat.map;
        halsMat.emissive.set(0x8a7a66);
      }
      m.material = halsMat;
    }
    d[namn] = m;
  });
  return d;
}

// ormNyckel säger om ormen ur Blender har laddats, så att kartan bygger om
// kammaren när den är klar. Den börjar också hämta filen.
export function ormNyckel(): string {
  return nyckel("ormen");
}

// orm bygger ormen hoprullad uppe på guldhögen (guldhog i karta.ts), med
// mitten i origo och huvudet överst, vänt mot kameran (+x, +z). Ringarna
// följer högens sluttning från kanten och uppåt, så att leken och
// vandrarnas platser runt högen hålls fria. Formerna kommer ur Blender
// (modeller/ormen/bygg.py); tills filen har laddats ritas de här.
// Rörelserna är desamma för båda.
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
  const glbDelar = ormDelar();
  if (!glbDelar) ringar.add(del(geo("ormkropp", () => {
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
  for (let i = 3; i < 34 && !glbDelar; i++) {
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
  const halsen = glbDelar ? glbDelar.hals : del(geo("ormhals", () => {
    const c = new THREE.CylinderGeometry(0.1, 0.11, 1, 8);
    c.translate(0, 0.5, 0);
    return c;
  }), fjall);
  halsen.position.copy(hals);
  g.add(halsen);
  const upp = new THREE.Vector3(0, 1, 0), riktning = new THREE.Vector3();
  const kake = new THREE.Group();
  kake.position.set(0, -0.02, 0.02);
  huvud.add(kake);
  let tunga: THREE.Object3D;
  // Ögonen: slutna är de mörka springor, öppna lyser de.
  const slutna: THREE.Mesh[] = [], oppna: THREE.Mesh[] = [];
  if (glbDelar) {
    const d = glbDelar;
    ringar.add(d.kropp, d.pynt);
    huvud.add(d.skalle);
    kake.add(d.kake);
    konturera(g);
    // Tungan, ögonen och ögonlocken är för små för en kontur.
    tunga = new THREE.Group();
    tunga.position.set(0, -0.002, 0.34);
    tunga.add(d.tunga);
    huvud.add(tunga, d.lock0, d.lock1, d.oga0, d.oga1);
    slutna.push(d.lock0, d.lock1);
    oppna.push(d.oga0, d.oga1);
  } else {
    const skalle = del(geo("ormskalle", () => new THREE.SphereGeometry(0.2, 10, 7)), fjall, 0, 0.04, 0.16);
    skalle.scale.set(1, 0.55, 1.45);
    huvud.add(skalle);
    const underkake = del(geo("ormkäke", () => {
      const b = new THREE.BoxGeometry(0.24, 0.05, 0.36);
      b.translate(0, 0, 0.18);
      return b;
    }), buk);
    kake.add(underkake);
    tunga = del(geo("ormtunga", () => {
      const b = new THREE.BoxGeometry(0.03, 0.012, 0.22);
      b.translate(0, 0, 0.11);
      return b;
    }), lysande(0xb02a2a), 0, 0.01, 0.38);
    huvud.add(tunga);
    [-1, 1].forEach((s) => {
      const x = s * 0.13, y = 0.1, z = 0.24;
      const lock = del(geo("ormlock", () => new THREE.BoxGeometry(0.09, 0.02, 0.05)), lam(0x1d2614), x, y, z);
      lock.rotation.y = s * 0.4;
      slutna.push(lock);
      const oga = new THREE.Mesh(geo("ormöga", () => new THREE.SphereGeometry(0.055, 8, 6)), lysande(0xffe14a));
      oga.position.set(x, y + 0.01, z);
      oga.scale.set(1, 0.7, 1);
      oppna.push(oga);
      huvud.add(lock, oga);
    });
    konturera(g);
  }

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
      slutna.forEach((o, i) => (o.visible = !ser && !(glipar && i === SEENDE)));
      oppna.forEach((o, i) => {
        o.visible = ser || (glipar && i === SEENDE);
        if (!glbDelar) o.scale.set(1, glipar && !ser ? 0.35 : 0.7, 1);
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
