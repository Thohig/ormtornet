// Kartan snett ovanifrån. Tornet byggs av golv, låga väggar och portar, och
// vandrarna är små figurer i sin färg. Kameran är ortografisk och vrids
// aldrig: norr pekar upp åt höger. Utsnittet, zoomen och teckenförklaringen
// räknas ut i web/map.js, som den här kartan läser utsnittet från.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import * as I from "./inredning";
import * as K from "./krita";
import * as M from "./modeller";
import { RORELSE_MS, rorelse, tillstandEffekter } from "./rorelser";
import type { Figur } from "./modeller";
import type { Rum, Tillstand, Utsnitt, Val } from "./typer";

const S = 6; // ett rum i världen
const VH = 0.8; // murarnas höjd
const VT = 0.4; // murarnas tjocklek
const LUCKA = 1.9; // dörrarnas bredd

// Ett rum delas i celler, 7 på bredden och 4 på höjden, för vandrarnas
// platser i rummet. Cellerna kommer från den platta kartan som fanns förut.
const RW = 7;
const RH = 4;
// Plats 4 och 6 står ut mot östra muren, så att den fjärde vandraren inte
// skymmer varelsen eller ormens huvud.
const SLOTS = [[2, 1], [5, 1], [2, 3], [6, 2.63], [1, 2], [6, 1.75], [3, 1], [4, 3]];
// Platserna bakom guldhögen: åt vilket håll vandrarens form ligger i kammaren.
const FORM_SIDA: Record<number, number> = { 0: -1, 6: 1 };
// Varelsen står mellan cellerna, snett framför mitten. Kameran tittar längs
// diagonalen, så i (4, 2) stod den precis framför vandraren i (2, 1) och
// skymde henom helt. Härifrån står ingen vandrare rakt bakom den.
const VARELSE = [3.5, 2.5];
// I rummet med kistan med två lås står kistan där: varelsen står bredvid den.
const VARELSE_KISTA = [2.2, 2.3];

const FARG = {
  okand: "#6a6e76",
  port: "#d8cfbf",
  stangd: "#d0503a",
  guld: "#ffd36b",
  forlorad: "#a04a3c",
  mark: "#ff8a6a",
  varelse: "#ff7a5a",
  vald: "#ffe14a",
  krita: "#f2f0e8",
  borta: "#5a5d63",
  vagg: "#c9c6bc",
  jarn: "#2e2a27",
};
const KANT_VARELSE = "#7a2418"; // varelsernas socklar har en mörkröd kant
const RING = ["#c9a24f", "#c9a24f", "#c9a24f", "#c98a5a", "#c4483a"]; // per nivå
// Ljuspölen kring den egna vandraren, per nivå: varm, och svagt rödare på
// nivå 3 och 4, som om ens egen lykta också förändras.
const POL = [0xffb060, 0xffb060, 0xffb060, 0xff9a58, 0xff7448];

// Avslöjandet: tornets utseende följer nivån. På
// nivå 2 andas kritan, på nivå 3 syns revbenen och hjärtslagen, på nivå 4
// är det kött och tänder. vagg och hi är väggens färg i vila och i slaget,
// golv golvets ton, period hur länge ett andetag eller hjärtslag tar och
// revben hur tydliga revbenen på golvet är.
const LOOK: Record<number, { vagg: number[]; hi: number[]; golv: number[]; period: number; revben: number }> = {
  1: { vagg: [236, 228, 214], hi: [236, 228, 214], golv: [255, 255, 255], period: 0, revben: 0 },
  2: { vagg: [228, 220, 206], hi: [255, 246, 230], golv: [255, 248, 236], period: 4200, revben: 0 },
  3: { vagg: [220, 172, 152], hi: [255, 182, 152], golv: [230, 170, 160], period: 1250, revben: 0.35 },
  4: { vagg: [196, 102, 84], hi: [255, 118, 88], golv: [210, 130, 120], period: 950, revben: 0.55 },
};
const PORT_KOTT = "#a4483a";
const MS_PER_ENHET = 16; // hjärtslaget sprider sig från tornets mitt så här fort

// puls ger slaget just nu, 0–1, för en punkt dist enheter från mitten.
// Samma form som pulse i web/map.js. Väggarna räknar ut samma sak i sin
// shader (se vaggMaterial).
function puls(niva: number, t: number, dist: number): number {
  const look = LOOK[niva];
  if (!look.period) return 0;
  const tt = t - dist * MS_PER_ENHET;
  if (niva === 2) return 0.5 + 0.5 * Math.sin((2 * Math.PI * tt) / look.period);
  const ph = (((tt % look.period) + look.period) % look.period) / look.period;
  const g = (c: number) => Math.exp(-(((ph - c) / 0.07) ** 2));
  return Math.max(g(0), 0.7 * g(0.22), g(1));
}

function srgb(c: number[]): THREE.Color {
  return new THREE.Color().setRGB(c[0] / 255, c[1] / 255, c[2] / 255, THREE.SRGBColorSpace);
}
const EKO_MS = 4500;
const LANDA_MS = 650; // så länge en ny bricka faller
const BRICKA = 0.3; // brickans tjocklek
// Den som har bett om mindre rörelse får rummen utan fallande brickor.
const LUGN = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const FART = 3.4; // så fort figurerna går, i världens enheter per sekund
const FRAMFOR = 1.1; // figurerna går rakt genom dörrarna från så här långt in
// Dörröppningen på golvet, och rummet bakom den, för dörren mot norr: punkter
// från rummets hörn. De andra hållen är samma punkter vridna (vridDorr).
const DORREN = [[2.05, -0.35], [3.95, -0.35], [3.95, 0.95], [2.05, 0.95]];
const BAKOM = [[0, -6], [6, -6], [6, 0], [4.2, 0], [4.2, 1.4], [1.8, 1.4], [1.8, 0], [0, 0]];
const VAKEN_MS = 3500;

// Svaga datorer: kartan ritar högst 60 bilder i sekunden, och går det för
// trögt slår den av skuggorna och figurernas kontur och ritar med lägre
// upplösning (sankKvalitet). Adressen kan tvinga fram det med
// ?kvalitet=lag, för att prova.
const MAX_BILDER = 60;
const TROGT_MS = 30; // medianen för en bildruta som räknas som trög
const MATT_RUTOR = 90; // så många bildrutor mäts innan kartan bestämmer sig

// Kameran tittar från sydost, snett uppifrån.
const FRAN = new THREE.Vector3(30, 26, 30).normalize();
const LUTNING = FRAN.y; // hur mycket golvet trycks ihop på höjden
const SOL = new THREE.Vector3(-10, 22, -4);

// plats ger punkten i världen för cellen (cx, cy) i rummet (rx, ry), med
// rummets celler: 1–6 på bredden och 1–3 på höjden.
function plats(rx: number, ry: number, cx: number, cy: number): [number, number] {
  return [rx * S + S * (0.1 + (0.8 * (cx - 0.5)) / (RW - 1)), ry * S + S * (0.1 + (0.8 * (cy - 0.5)) / (RH - 1))];
}

// vridDorr vrider en punkt vid dörren mot norr till dörren åt hållet d (0–3).
function vridDorr(d: number, x: number, z: number): [number, number] {
  for (let i = 0; i < d; i++) [x, z] = [S - z, x];
  return [x, z];
}

// En figur på kartan: en vandrare eller en varelse. Den står kvar mellan
// tillstånden och går dit den ska i stället för att hoppa.
interface Aktor {
  hall: THREE.Group; // platsen och riktningen
  fig: Figur;
  nyckel: string; // modellen: byts den, byggs figuren om
  rum: [number, number];
  vag: THREE.Vector3[]; // punkterna den går mot
  vinkel: number;
  dod: boolean;
  // dodStart är när figuren började falla: -1 medan den väntar på att gå
  // klart och göra det den gjorde, -Infinity om den redan låg när kartan
  // fick se den.
  dodStart: number;
  varDod: boolean; // figuren var död i förra tillståndet
  skapad: boolean; // figuren kom till i det här tillståndet
  // Det figuren gjorde under rundan, i tur och ordning, och när det första
  // började (-1 medan figuren fortfarande går).
  rorelser: string[];
  rorelseStart: number;
  blixt?: THREE.Mesh; // den röda ringen när figuren blir träffad
  blixtStart?: number;
  ring?: THREE.Mesh; // den egna vandrarens ring
  form?: THREE.Group; // vandrarens form på golvet framför figuren
  pol?: THREE.Mesh; // ljuspölen kring den egna vandraren
  trott?: boolean; // varelsen är trött efter en lång strid och lutar sig fram
  tillstand?: string[]; // det som syns på figuren (gift, morker, blick, guld)
  effekter?: THREE.Group; // bubblorna, blicken och gnistorna
  damm?: Damm; // dammet när en varelse dyker upp
}

const DOD_MS = 1300;

// Dammet och gruset som yr upp kring en varelse som dyker upp. Kornen delar
// geometri och material, och dammet bleknar tillsammans.
interface Damm {
  grupp: THREE.Group;
  start: number;
  moln: THREE.MeshLambertMaterial;
}
const DAMM_MS = 1500;
const GRUS = new THREE.MeshLambertMaterial({ color: 0x6d665c, flatShading: true });
const GRUS_GEO = new THREE.IcosahedronGeometry(0.055, 0);
const MOLN_GEO = new THREE.IcosahedronGeometry(0.15, 1);
function nyttDamm(t: number): Damm {
  const grupp = new THREE.Group();
  const moln = new THREE.MeshLambertMaterial({ color: 0x8a7c68, transparent: true, depthWrite: false });
  for (let i = 0; i < 30; i++) {
    const grus = i % 3 === 0;
    const m = new THREE.Mesh(grus ? GRUS_GEO : MOLN_GEO, grus ? GRUS : moln);
    m.userData = { vinkel: i * 2.4, fart: 0.5 + ((i * 7) % 10) / 14, grus };
    grupp.add(m);
  }
  return { grupp, start: t, moln };
}
function yrDamm(d: Damm, f: number): void {
  const bort = 1 - (1 - f) * (1 - f); // fort i början
  d.moln.opacity = 0.5 * (1 - f);
  d.grupp.children.forEach((m) => {
    const { vinkel, fart, grus } = m.userData as { vinkel: number; fart: number; grus: boolean };
    const ut = 0.35 + fart * bort;
    m.position.set(Math.cos(vinkel) * ut, grus ? 0.05 + fart * 3.2 * f * (1 - f) : 0.1 + 0.45 * fart * f, Math.sin(vinkel) * ut);
    if (!grus) m.scale.setScalar(0.6 + 1.5 * f);
  });
}

// kompassSvg ritar ett N med en pil åt det håll norr ligger på skärmen,
// räknat från kamerans vinkel.
function kompassSvg(): string {
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  cam.position.copy(FRAN);
  cam.lookAt(0, 0, 0);
  cam.updateMatrixWorld();
  const a = new THREE.Vector3(0, 0, 0).project(cam);
  const b = new THREE.Vector3(0, 0, -1).project(cam);
  const vx = b.x - a.x, vy = b.y - a.y;
  const l = Math.hypot(vx, vy);
  const ux = vx / l, uy = -vy / l; // på skärmen, y nedåt
  const c = 22;
  const tx = c + ux * 6, ty = c + uy * 6, fx = c - ux * 13, fy = c - uy * 13;
  const px = -uy, py = ux; // vinkelrätt, för pilens hullingar
  const h1x = tx - ux * 5 + px * 4, h1y = ty - uy * 5 + py * 4, h2x = tx - ux * 5 - px * 4, h2y = ty - uy * 5 - py * 4;
  const f = (n: number) => n.toFixed(1);
  return `<svg viewBox="0 0 44 44" width="44" height="44">
<circle cx="${c}" cy="${c}" r="19" fill="none" stroke="currentColor" stroke-opacity="0.25"/>
<path d="M${f(fx)} ${f(fy)}L${f(tx)} ${f(ty)}M${f(h1x)} ${f(h1y)}L${f(tx)} ${f(ty)}L${f(h2x)} ${f(h2y)}" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<text x="${f(c + ux * 13)}" y="${f(c + uy * 13 + 4)}" font-size="11" text-anchor="middle" fill="currentColor">N</text>
</svg>`;
}

// skala gör figuren storlek gånger större (modell.storlek i datafilerna).
function skala(f: Figur, storlek?: number): Figur {
  if (storlek && storlek > 0) f.grupp.scale.setScalar(storlek);
  return f;
}

// guldhog är kammarens hög av mynt tills den ur Blender har laddats, med
// mitten i origo.
function guldhog(): THREE.Mesh {
  const mynt: THREE.BufferGeometry[] = [];
  let s = 3;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let lager = 0; lager < 5; lager++) {
    const rad = 0.9 - lager * 0.17;
    for (let i = 0; i < 12 - lager * 2; i++) {
      const a = rnd() * Math.PI * 2, d = rnd() * rad;
      const g = new THREE.CylinderGeometry(0.16, 0.16, 0.05, 10);
      g.rotateX((rnd() - 0.5) * 0.6);
      g.rotateZ((rnd() - 0.5) * 0.6);
      g.translate(Math.cos(a) * d, 0.03 + lager * 0.08 + rnd() * 0.03, Math.sin(a) * d);
      mynt.push(g);
    }
  }
  const hog = new THREE.Mesh(mergeGeometries(mynt), new THREE.MeshLambertMaterial({ color: 0xe8b84a, emissive: 0x2a1c00 }));
  mynt.forEach((g) => g.dispose());
  hog.castShadow = true;
  return hog;
}

// En port i ytterväggen är ett portvalv: två torn med spetsiga tak, en
// överliggare med krön och två dörrar av trä. Öppen står dörrarna utåt;
// stängd fyller de valvet, med röda järnband. portGeometri bygger den med
// mitten i origo, längs x, och utsidan åt -z.
interface PortDelar {
  sten: THREE.BufferGeometry[];
  tra: THREE.BufferGeometry[];
  jarn: THREE.BufferGeometry[];
  rott: THREE.BufferGeometry[];
}
function portGeometri(stangd: boolean): PortDelar {
  const d: PortDelar = { sten: [], tra: [], jarn: [], rott: [] };
  const lada = (lista: THREE.BufferGeometry[], w: number, h: number, dj: number, x: number, y: number, z: number) => {
    const g = new THREE.BoxGeometry(w, h, dj);
    g.translate(x, y, z);
    lista.push(g);
  };
  const torn = LUCKA / 2 + 0.35;
  [-1, 1].forEach((s) => {
    lada(d.sten, 0.7, 1.9, 0.75, s * torn, 0.95, 0);
    const tak = new THREE.ConeGeometry(0.52, 0.55, 4);
    tak.rotateY(Math.PI / 4);
    tak.translate(s * torn, 2.17, 0);
    d.sten.push(tak);
  });
  lada(d.sten, LUCKA + 0.2, 0.45, 0.6, 0, 1.55, 0);
  [-0.6, 0, 0.6].forEach((x) => lada(d.sten, 0.3, 0.22, 0.6, x, 1.885, 0));
  if (stangd) {
    lada(d.tra, LUCKA, 1.3, 0.12, 0, 0.65, 0);
    [0.3, 1.0].forEach((y) => lada(d.rott, LUCKA + 0.02, 0.1, 0.18, 0, y, 0));
  } else {
    [-1, 1].forEach((s) => {
      const x = s * (LUCKA / 2 - 0.04), z = -(0.38 + LUCKA / 4);
      lada(d.tra, 0.08, 1.3, LUCKA / 2, x, 0.65, z);
      [0.3, 1.0].forEach((y) => lada(d.jarn, 0.11, 0.08, LUCKA / 2, x, y, z));
    });
  }
  return d;
}

// dunklaShader gör en shader mörkare ju längre bort från fokus den ritar:
// rummet kartan följer ligger i facklans sken, grannrummen i dunkel och
// rummen längre bort nästan i mörker.
function dunklaShader(sh: THREE.WebGLProgramParametersWithUniforms, u: { uFokus: { value: THREE.Vector2 }; uRadie: { value: number } }): void {
  Object.assign(sh.uniforms, u);
  sh.vertexShader = sh.vertexShader
    .replace("#include <common>", "#include <common>\nvarying vec3 vDunk;")
    .replace("#include <begin_vertex>", "#include <begin_vertex>\nvDunk = (modelMatrix * vec4(transformed, 1.0)).xyz;");
  sh.fragmentShader = sh.fragmentShader
    .replace("#include <common>", "#include <common>\nvarying vec3 vDunk;\nuniform vec2 uFokus;\nuniform float uRadie;")
    .replace(
      "#include <dithering_fragment>",
      "gl_FragColor.rgb *= mix(1.0, 0.22, smoothstep(uRadie * 0.7, uRadie * 2.4, distance(vDunk.xz, uFokus)));\n#include <dithering_fragment>",
    );
}

// varldsUv låter en shader läsa sin textur efter platsen i världen i stället
// för efter ytans egna koordinater, så att murverket har lika stora block
// på alla murar, oavsett hur långa de är. skala är hur många enheter ett
// helt mönster täcker.
function varldsUv(sh: THREE.WebGLProgramParametersWithUniforms, skala: number): void {
  sh.vertexShader = sh.vertexShader
    .replace("#include <common>", "#include <common>\nvarying vec3 vVarld;\nvarying vec3 vNormV;")
    .replace("#include <begin_vertex>", "#include <begin_vertex>\nvVarld = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvNormV = normalize(mat3(modelMatrix) * objectNormal);");
  sh.fragmentShader = sh.fragmentShader
    .replace("#include <common>", "#include <common>\nvarying vec3 vVarld;\nvarying vec3 vNormV;")
    .replace(
      "#include <map_fragment>",
      `vec2 wuv = abs(vNormV.y) > 0.5 ? vVarld.xz : vec2(abs(vNormV.x) > 0.5 ? vVarld.z : vVarld.x, vVarld.y);
diffuseColor *= texture2D(map, wuv / ${skala.toFixed(2)});`,
    );
}

export class IsoKarta {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 400);
  private sol = new THREE.DirectionalLight(0xc8d2ea, 1.25); // svagt månljus genom gluggarna
  // Facklan i rummet kartan följer: ett varmt, fladdrande ljus.
  private fackla = new THREE.PointLight(0xffa64a, 0, 12, 1.5);
  private himmel = new THREE.HemisphereLight(0x9a9284, 0x0c0a08, 0.8);
  // Rum längre bort från rummet kartan följer ligger i dunkel (dunkla).
  private dunkel = { uFokus: { value: new THREE.Vector2() }, uRadie: { value: 1e5 } };
  private ram: HTMLDivElement; // pergamentkanten runt kartan
  private torn = new THREE.Group(); // golv, väggar och portar
  private rorligt = new THREE.Group(); // allt som ändras med varje tillstånd
  private ekon = new THREE.Group();
  private figurer = new THREE.Group();
  private aktorer = new Map<string, Aktor>();
  private tornNyckel = "";
  // Brickorna: rummen som har upptäckts, och de som faller just nu.
  private kanda = new Set<string>();
  private kandaStorlek = 0;
  private landar = new Map<string, { at: number; bricka: THREE.Group }>();
  private brickor = new THREE.Group();
  private brickGeo: THREE.BoxGeometry | null = null;
  // Ormleken bredvid guldhögen: leken med baksidan upp och de dragna korten
  // med framsidan upp (byggLeken).
  private leken = new THREE.Group();
  private lekNyckel = "";
  private lekNiva = -1;
  private lekDragna: THREE.Mesh[] = [];
  private lekTopp = new THREE.Vector3();
  private blandar = -Infinity;
  private state: Tillstand | null = null;
  private storleken = 0;
  private aktiv = false;
  private bredd = 0;
  private hojd = 0;
  private tackt = 0; // den del av bredden som loggen täcker (Val.tackt)
  private tacktH = 0; // den del av bredden som spelkortet täcker (Val.tacktHoger)
  private ringar: THREE.MeshBasicMaterial[] = [];
  private munnar: { upper: THREE.Group; lower: THREE.Group }[] = [];
  private ormar: M.Orm[] = []; // ormen i varje kammare
  private guldljus: THREE.PointLight | null = null;
  private harKammare = false; // tornet som det är byggt nu har en kammare man känner till
  private revbenMat = new THREE.MeshBasicMaterial({ map: K.revben(), color: 0xa03a2c, transparent: true, opacity: 0, depthWrite: false });
  // Väggarnas shader läser de här värdena varje bildruta.
  private vaggar = {
    uTid: { value: 0 },
    uPeriod: { value: 0 },
    uNiva: { value: 1 },
    uVagg: { value: srgb(LOOK[1].vagg) },
    uHi: { value: srgb(LOOK[1].hi) },
    uMitt: { value: new THREE.Vector2() },
  };
  private vaknade = -Infinity;
  private lag = false; // lägre kvalitet: inga skuggor och lägre upplösning
  private rutor: number[] = [];
  private senasteRuta = 0;
  private mitten: THREE.Vector3 | null = null; // kamerans mitt, som glider efter
  private senast = 0;
  private material = new Map<string, THREE.Material>();
  private plan = new Map<number, THREE.PlaneGeometry>();
  private canvas: HTMLCanvasElement;
  private val: Val;
  private kompass: HTMLDivElement; // N och en pil i hörnet nere till vänster
  private kant: HTMLDivElement; // pilarna vid kanten för det som ligger utanför
  private kantPilar: HTMLDivElement[] = [];
  // Dörrarna ur rummet vandraren står i: skenet på golvet, och ytorna man
  // trycker på för att gå dit, dörren och rummet bakom den.
  private dorrar: { lager: SVGSVGElement; ytor: SVGPolygonElement[] };
  private bakom: { lager: SVGSVGElement; ytor: SVGPolygonElement[] };
  private sken: THREE.Mesh[] = [];
  private pekas = -1; // hållet musen är över
  private dorrRum: { x: number; y: number; oppen: boolean[]; vald: number; farg: string; trevar: boolean } | null = null;

  constructor(canvas: HTMLCanvasElement, val: Val) {
    this.canvas = canvas;
    this.val = val;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setClearColor(0x0f0c09);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.scene.add(this.himmel, this.fackla);
    this.sol.castShadow = true;
    this.sol.shadow.mapSize.set(2048, 2048);
    this.sol.shadow.bias = -0.0006;
    this.scene.add(this.sol, this.sol.target, this.torn, this.rorligt, this.ekon, this.figurer, this.brickor, this.leken);
    // Figurerna ur Blender: när en fil har laddats byggs figurerna om.
    M.laddaFigurer(() => {
      if (!this.state) return;
      this.byggOm();
      this.byggRorligt(this.state);
    });

    this.kompass = document.createElement("div");
    this.kompass.className = "isokompass";
    this.kompass.setAttribute("aria-hidden", "true");
    this.kompass.hidden = true;
    this.kompass.innerHTML = kompassSvg();
    this.kant = document.createElement("div");
    this.kant.className = "isokant";
    this.kant.setAttribute("aria-hidden", "true");
    this.kant.hidden = true;
    this.bakom = this.ytor("isobakom");
    this.dorrar = this.ytor("isodorrar");
    for (let d = 0; d < 4; d++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.6), new THREE.MeshBasicMaterial({ map: K.sken(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      m.rotation.set(-Math.PI / 2, 0, (-d * Math.PI) / 2);
      m.renderOrder = 2;
      m.visible = false;
      this.sken.push(m);
      this.scene.add(m);
    }
    this.ram = document.createElement("div");
    this.ram.className = "isoram";
    this.ram.setAttribute("aria-hidden", "true");
    this.ram.hidden = true;
    canvas.after(this.ram, this.kompass, this.kant, this.bakom.lager, this.dorrar.lager);

    new ResizeObserver(() => this.anpassa()).observe(canvas.parentElement!);
    const nav = navigator as Navigator & { deviceMemory?: number };
    const tvinga = new URLSearchParams(location.search).get("kvalitet") === "lag";
    if (tvinga || (nav.hardwareConcurrency || 8) <= 2 || (nav.deviceMemory || 8) <= 2) this.sankKvalitet();
    const loop = (t: number) => {
      this.rita(t);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  // visa slår på eller av kartan.
  visa(pa: boolean): void {
    this.aktiv = pa;
    this.canvas.hidden = !pa;
    this.kompass.hidden = !pa;
    this.ram.hidden = !pa;
    this.kant.hidden = !pa;
    for (const { lager } of [this.dorrar, this.bakom]) lager.toggleAttribute("hidden", !pa);
    if (pa) this.anpassa();
  }

  storlek(n: number): void {
    this.storleken = n;
    this.tornNyckel = "";
    this.mitten = null; // kameran glider inte in från förra tornets plats
  }

  anpassa(): void {
    const box = this.canvas.parentElement!.getBoundingClientRect();
    this.bredd = Math.floor(box.width);
    this.hojd = Math.floor(box.height);
    // Förhållandet mellan punkter och pixlar ändras när webbläsaren zoomas
    // eller fönstret flyttas till en annan skärm.
    if (!this.lag) this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    if (this.bredd > 0 && this.hojd > 0) this.renderer.setSize(this.bredd, this.hojd);
  }

  // visaTillstand bygger om det som har ändrats sedan förra tillståndet.
  visaTillstand(state: Tillstand): void {
    this.state = state;
    if (state.size) this.storleken = state.size;

    // Nya rum läggs som brickor (laggBricka). Ett nytt torn, eller många
    // rum på en gång, som när vandringen är slut och allt syns, läggs utan.
    const nu = new Set(state.rooms.map((r) => r.x + "," + r.y));
    const nyttTorn = this.kandaStorlek !== this.storleken || [...this.kanda].some((k) => !nu.has(k));
    if (nyttTorn) {
      this.kanda.clear();
      this.landar.forEach((l) => this.brickor.remove(l.bricka));
      this.landar.clear();
      this.kandaStorlek = this.storleken;
    }
    const nya = state.rooms.filter((r) => !this.kanda.has(r.x + "," + r.y));
    const lagg = !nyttTorn && this.kanda.size > 0 && nya.length <= 3 && !LUGN;
    nya.forEach((r) => {
      this.kanda.add(r.x + "," + r.y);
      if (lagg) this.laggBricka(r);
    });
    this.byggOm();
    this.byggRorligt(state);
  }

  // byggOm bygger tornet på nytt om något har ändrats, utan rummen vars
  // brickor ännu inte har landat.
  private byggOm(): void {
    const state = this.state;
    if (!state) return;
    const niva = this.niva();
    const slutet = niva === 4 && state.phase === "slut";
    const rum = state.rooms.filter((r) => !this.landar.has(r.x + "," + r.y));
    const jag = state.players.find((p) => p.id === state.you);
    const morker = (state.dark || 0) > 0 && !state.morkerDorrar && jag && state.phase === "spel" ? jag.x + "," + jag.y : "";
    // Ormens och guldhögens filer hämtas när vandringen börjar, så att de
    // finns när någon når kammaren. Kommer de senare byggs kammaren om.
    const orm = state.phase === "spel" || state.phase === "slut" ? M.ormNyckel() + M.rumsNyckel("guldhogen") : "";
    // Möblerna likaså. Bara ett torn som har någon av dem byggs om.
    const urBlender = state.phase === "spel" || state.phase === "slut" ? M.rumsNyckel("moblerna") : "";
    const mobler = rum.some((r) => (r.in || []).some((n) => I.UR_BLENDER.has(n))) ? urBlender : "";
    const nyckel = this.storleken + "|" + mobler + "|" + (slutet ? 1 : 0) + "|" + morker + "|" + (rum.some((r) => r.k === "kammare") ? orm : "") + "|" +
      rum.map((r) => [r.x, r.y, r.d.map(Number).join(""), r.k, r.exit, r.stangd ? 1 : 0, (r.in || []).join("+"), r.kista ? 1 : 0, r.rasat ? 1 : 0].join(",")).join(";");
    if (nyckel !== this.tornNyckel) {
      this.tornNyckel = nyckel;
      this.byggTorn({ ...state, rooms: rum }, slutet);
    }
  }

  // laggBricka låter ett nytt rum falla ner som en spelbricka: den kommer
  // uppifrån med baksidan upp, vänds i luften och landar på sin plats. När
  // den har landat byggs rummet, med murar och inredning.
  private laggBricka(r: Rum): void {
    const g = this.brickGeo || (this.brickGeo = new THREE.BoxGeometry(S * 0.98, BRICKA, S * 0.98));
    const kant = this.enkelt("brickkant", "#3a2c20");
    const bak = this.enkelt("brickbak", "#c9b48a");
    // Lådans sidor: +x, -x, +y (ovansidan), -y (baksidan), +z, -z.
    const m = new THREE.Mesh(g, [kant, kant, this.golvMaterial(), bak, kant, kant]);
    m.castShadow = true;
    const bricka = new THREE.Group();
    bricka.add(m);
    bricka.position.set(r.x * S + S / 2, 6, r.y * S + S / 2);
    bricka.rotation.x = Math.PI;
    this.brickor.add(bricka);
    this.landar.set(r.x + "," + r.y, { at: performance.now(), bricka });
  }

  // landa flyttar brickorna som faller, och bygger rummen vars brickor har landat.
  private landa(t: number): void {
    if (!this.landar.size) return;
    let klara = false;
    this.landar.forEach((l, k) => {
      const f = Math.min(1, (t - l.at) / LANDA_MS);
      if (f >= 1) {
        this.brickor.remove(l.bricka);
        this.landar.delete(k);
        klara = true;
        return;
      }
      const fall = f * f; // faller fortare och fortare
      l.bricka.position.y = 6 * (1 - fall) - BRICKA / 2 * fall;
      l.bricka.rotation.x = Math.PI * (1 - Math.min(1, f * 1.4)); // vänds innan den landar
    });
    if (klara && this.state) {
      this.byggOm();
      this.byggRorligt(this.state);
    }
  }

  eko(x: number, y: number, slot: number): void {
    const m = new THREE.Mesh(this.yta(S * 0.96), new THREE.MeshBasicMaterial({
      color: this.val.farger[slot] || "#ffffff", transparent: true, opacity: 0.22, depthWrite: false,
    }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(x * S + S / 2, 0.02, y * S + S / 2);
    m.userData.at = performance.now();
    this.ekon.add(m);
  }

  vakna(): void {
    this.vaknade = performance.now();
    // De dragna korten flyger tillbaka in i leken, som blandas om.
    if (this.lekDragna.length && this.lekNiva >= 0) this.blandar = this.vaknade;
  }

  private niva(): number {
    const s = this.state;
    return s && s.reveal ? Math.min(4, Math.max(1, s.level || 1)) : 1;
  }

  // ytor ger ett lager över kartan med en yta att trycka på åt varje håll.
  // data-key är tangenten som går dit, så att ett tryck gör samma sak.
  private ytor(klass: string): { lager: SVGSVGElement; ytor: SVGPolygonElement[] } {
    const ns = "http://www.w3.org/2000/svg";
    const lager = document.createElementNS(ns, "svg");
    lager.setAttribute("class", klass);
    lager.setAttribute("aria-hidden", "true"); // piltangenterna gör samma sak
    lager.toggleAttribute("hidden", true);
    const ytor = ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"].map((tangent, d) => {
      const p = document.createElementNS(ns, "polygon");
      p.dataset.key = tangent;
      p.toggleAttribute("hidden", true);
      p.addEventListener("pointerenter", (e) => {
        if (e.pointerType === "mouse") this.pekas = d;
      });
      p.addEventListener("pointerleave", () => {
        if (this.pekas === d) this.pekas = -1;
      });
      lager.appendChild(p);
      return p;
    });
    return { lager, ytor };
  }

  // ---- Delade geometrier och material ----

  private yta(storlek: number): THREE.PlaneGeometry {
    let g = this.plan.get(storlek);
    if (!g) {
      g = new THREE.PlaneGeometry(storlek, storlek);
      this.plan.set(storlek, g);
    }
    return g;
  }

  private kritMaterial(tex: THREE.Texture, farg: string, nyckel: string, opacity: number): THREE.Material {
    const k = nyckel + farg + opacity;
    let m = this.material.get(k);
    if (!m) {
      m = new THREE.MeshBasicMaterial({ map: tex, color: farg, transparent: true, opacity, depthWrite: false });
      this.material.set(k, m);
    }
    return m;
  }

  // golvkrita lägger en textur platt på golvet, vriden vinkel radianer från
  // öster mot norr.
  private golvkrita(grupp: THREE.Group, tex: THREE.Texture, nyckel: string, farg: string, storlek: number, x: number, z: number, vinkel = 0, y = 0.016, opacity = 1): THREE.Mesh {
    const m = new THREE.Mesh(this.yta(storlek), this.kritMaterial(tex, farg, nyckel, opacity));
    m.rotation.set(-Math.PI / 2, 0, vinkel);
    m.position.set(x, y, z);
    m.renderOrder = 1;
    grupp.add(m);
    return m;
  }

  // ---- Tornet ----

  private byggTorn(state: Tillstand, slutet: boolean): void {
    this.torn.traverse((o) => {
      if (o instanceof THREE.Mesh && o.userData.egen) o.geometry.dispose();
    });
    this.torn.clear();
    this.harKammare = false;
    this.ringar = [];
    this.munnar = [];
    this.ormar = [];

    const golv: THREE.BufferGeometry[] = [];
    const vaggar: THREE.BufferGeometry[] = [];
    const portar: THREE.BufferGeometry[] = [];
    const stangda: THREE.BufferGeometry[] = [];
    const tra: THREE.BufferGeometry[] = [];
    const jarn: THREE.BufferGeometry[] = [];
    const flammor: THREE.BufferGeometry[] = [];
    const inredning = new Map<string, THREE.BufferGeometry[]>();
    const inreda: I.Lagg = (m, g) => {
      const l = inredning.get(m);
      if (l) l.push(g);
      else inredning.set(m, [g]);
    };
    const sken: THREE.BufferGeometry[] = [];
    // En fackla på muren vid (x, z), som pekar in i rummet åt (nx, nz):
    // ett järnfäste, en käpp, en låga och ett sken på golvet.
    const fackla = (x: number, z: number, nx: number, nz: number) => {
      const b = new THREE.BoxGeometry(0.13, 0.13, 0.13);
      b.translate(x + nx * 0.05, 0.95, z + nz * 0.05);
      jarn.push(b);
      const st = new THREE.CylinderGeometry(0.04, 0.028, 0.4, 6);
      if (nz) st.rotateX(0.4 * nz);
      else st.rotateZ(-0.4 * nx);
      st.translate(x + nx * 0.14, 1.12, z + nz * 0.14);
      tra.push(st);
      const fl = new THREE.ConeGeometry(0.1, 0.32, 7);
      fl.translate(x + nx * 0.22, 1.46, z + nz * 0.22);
      flammor.push(fl);
      const p = new THREE.PlaneGeometry(2.8, 2.8);
      p.rotateX(-Math.PI / 2);
      p.translate(x + nx * 1.1, 0.03, z + nz * 1.1);
      sken.push(p);
    };
    const kanter = new Map<string, { oppen: boolean; port: boolean; stangd: boolean; h: boolean; x: number; z: number }>();

    // I mörkret syns inte rummets murar: man trevar sig fram, så kanterna
    // runt det egna rummet ritas inte alls (docs/smasakerna.md).
    const jag = state.players.find((p) => p.id === state.you);
    const morker = new Set<string>();
    if ((state.dark || 0) > 0 && !state.morkerDorrar && jag && jag.x >= 0 && state.phase === "spel") {
      morker.add("h" + jag.x + "," + jag.y);
      morker.add("v" + (jag.x + 1) + "," + jag.y);
      morker.add("h" + jag.x + "," + (jag.y + 1));
      morker.add("v" + jag.x + "," + jag.y);
    }
    const kant = (nyckel: string, h: boolean, x: number, z: number) => {
      let k = kanter.get(nyckel);
      if (!k) {
        k = { oppen: false, port: false, stangd: false, h, x, z };
        kanter.set(nyckel, k);
      }
      return k;
    };

    state.rooms.forEach((r: Rum) => {
      const g = new THREE.PlaneGeometry(S, S);
      g.rotateX(-Math.PI / 2);
      g.rotateY(((r.x * 7 + r.y * 3) % 4) * (Math.PI / 2)); // plattorna ligger olika i olika rum
      g.translate(r.x * S + S / 2, 0, r.y * S + S / 2);
      golv.push(g);
      // Revbenen syns genom golvet från nivå 3.
      if (r.k !== "kammare") {
        const rev = new THREE.Mesh(this.yta(S * 0.8), this.revbenMat);
        rev.rotation.set(-Math.PI / 2, 0, (r.x + r.y) % 2 ? 0.3 : -0.4);
        rev.position.set(r.x * S + S / 2, 0.008, r.y * S + S / 2);
        this.torn.add(rev);
      }
      // Sidorna: N, Ö, S, V.
      const sidor = [
        kant("h" + r.x + "," + r.y, true, r.x * S, r.y * S),
        kant("v" + (r.x + 1) + "," + r.y, false, (r.x + 1) * S, r.y * S),
        kant("h" + r.x + "," + (r.y + 1), true, r.x * S, (r.y + 1) * S),
        kant("v" + r.x + "," + r.y, false, r.x * S, r.y * S),
      ];
      sidor.forEach((k, i) => {
        if (r.d[i]) k.oppen = true;
        if (r.exit === i) {
          k.port = true;
          k.stangd = !!r.stangd || slutet;
        }
      });
      if (r.k === "kammare") this.byggKammare(r);
      (r.in || []).forEach((namn) => this.urBlender("moblerna", namn, r.x * S, r.y * S, 0x15130f) || I.bygg(namn, inreda, r.x * S, r.y * S, S, r.x * 31 + r.y * 17 + 1));
      // Kistan med två lås och ett ras syns på kartan (docs/smasakerna.md).
      if (r.kista) I.bygg("kista", inreda, r.x * S, r.y * S, S, r.x * 13 + r.y * 7 + 3);
      if (r.rasat) I.bygg("ras", inreda, r.x * S, r.y * S, S, r.x * 11 + r.y * 5 + 2);
      // Facklorna sitter på murarna som vetter mot kameran, norra och västra,
      // men inte i mörkret, där murarna inte syns.
      if (!morker.has("h" + r.x + "," + r.y)) fackla(r.x * S + S * 0.22, r.y * S + VT / 2, 0, 1);
      if (!morker.has("v" + r.x + "," + r.y)) fackla(r.x * S + VT / 2, r.y * S + S * 0.78, 1, 0);
    });

    const lada = (lista: THREE.BufferGeometry[], w: number, h: number, d: number, x: number, y: number, z: number) => {
      const g = new THREE.BoxGeometry(w, h, d);
      g.translate(x, y, z);
      lista.push(g);
    };
    // at lägger en låda längs kanten k: u längs muren (0 till S), v ut från
    // den, åt -z eller -x.
    const at = (k: { h: boolean; x: number; z: number }, lista: THREE.BufferGeometry[], u: number, y: number, w: number, h: number, d: number, v = 0) =>
      k.h ? lada(lista, w, h, d, k.x + u, y, k.z + v) : lada(lista, d, h, w, k.x + v, y, k.z + u);
    // Ett murstycke längs kanten från a till b, med krön ovanpå.
    const stycke = (k: { h: boolean; x: number; z: number }, a: number, b: number) => {
      const len = b - a + VT;
      at(k, vaggar, (a + b) / 2, VH / 2, len, VH, VT);
      const antal = Math.floor((len - 0.2) / 0.9);
      for (let i = 0; i < antal; i++) at(k, vaggar, a - VT / 2 + 0.35 + i * 0.9 + (len - 0.2 - antal * 0.9) / 2, VH + 0.11, 0.42, 0.22, VT);
    };
    kanter.forEach((k, nyckel) => {
      if (morker.has(nyckel)) return;
      if (!k.oppen && !k.port) {
        stycke(k, 0, S);
        return;
      }
      stycke(k, 0, S / 2 - LUCKA / 2);
      stycke(k, S / 2 + LUCKA / 2, S);
      if (!k.port) {
        // En dörr mellan två rum: dörrposter, och en dörr av trä som står
        // uppslagen mot muren i det ena rummet.
        [-1, 1].forEach((sida) => at(k, vaggar, S / 2 + sida * (LUCKA / 2 + 0.06), (VH + 0.3) / 2, 0.3, VH + 0.3, VT + 0.12));
        let h = 0;
        for (const c of nyckel) h = (h * 31 + c.charCodeAt(0)) | 0;
        const sida = h & 1 ? 1 : -1;
        const u = S / 2 + LUCKA / 2 + 0.25 + 0.85;
        at(k, tra, u, 0.39, 1.7, 0.78, 0.07, sida * (VT / 2 + 0.05));
        [0.2, 0.6].forEach((y) => at(k, jarn, u, y, 1.7, 0.07, 0.03, sida * (VT / 2 + 0.1)));
        return;
      }
      // Porten: ett portvalv med dörrar av trä, se portGeometri.
      const d = portGeometri(k.stangd);
      const ut = k.h ? (k.z === 0 ? 0 : Math.PI) : k.x === 0 ? Math.PI / 2 : -Math.PI / 2;
      const flytta = (lista: THREE.BufferGeometry[], till: THREE.BufferGeometry[]) =>
        lista.forEach((g) => {
          g.rotateY(ut);
          g.translate(k.h ? k.x + S / 2 : k.x, 0, k.h ? k.z : k.z + S / 2);
          till.push(g);
        });
      flytta(d.sten, portar);
      flytta(d.tra, tra);
      flytta(d.jarn, jarn);
      flytta(d.rott, stangda);
      if (!k.stangd) this.mun(k);
    });

    const lagg = (lista: THREE.BufferGeometry[], mat: THREE.Material, skugga: boolean) => {
      if (!lista.length) return;
      const m = new THREE.Mesh(mergeGeometries(lista), mat);
      lista.forEach((g) => g.dispose());
      m.userData.egen = true;
      m.castShadow = skugga;
      m.receiveShadow = true;
      this.torn.add(m);
    };
    lagg(golv, this.golvMaterial(), false);
    lagg(vaggar, this.vaggMaterial(), true);
    lagg(portar, this.stenMaterial("port", FARG.port), true);
    lagg(stangda, this.enkelt("stangd", FARG.stangd), true);
    lagg(tra, this.traMaterial(), true);
    lagg(jarn, this.enkelt("jarn", FARG.jarn), true);
    lagg(flammor, this.flammaMaterial, false);
    inredning.forEach((lista, m) => {
      if (m === "lys") lagg(lista, this.flammaMaterial, false);
      else if (m === "sten") lagg(lista, this.stenMaterial("inredning", "#cfc6b4"), true);
      else if (m === "tra") lagg(lista, this.traMaterial(), true);
      else if (m === "jarn") lagg(lista, this.enkelt("jarn", FARG.jarn), true);
      else lagg(lista, this.enkelt("f" + m, m), true);
    });
    lagg(sken, this.skenMaterial, false);
    this.torn.children.forEach((o) => {
      if (o instanceof THREE.Mesh && o.material === this.skenMaterial) o.renderOrder = 1;
    });
  }

  // mun ger en öppen port tänder, som syns och tuggar på nivå 4.
  private mun(k: { h: boolean; x: number; z: number }): void {
    const mun = new THREE.Group();
    mun.position.set(k.h ? k.x + S / 2 : k.x, 0, k.h ? k.z : k.z + S / 2);
    if (!k.h) mun.rotation.y = Math.PI / 2;
    const tand = this.tandGeo || (this.tandGeo = new THREE.ConeGeometry(0.1, 0.36, 5));
    const mat = this.enkelt("tand", "#eadfc8");
    const upper = new THREE.Group(), lower = new THREE.Group();
    for (let i = 0; i < 5; i++) {
      const u = new THREE.Mesh(tand, mat);
      u.rotation.x = Math.PI;
      u.position.set(-0.7 + i * 0.35, 1.17, 0);
      upper.add(u);
      const d = new THREE.Mesh(tand, mat);
      d.position.set(-0.53 + i * 0.35, 0.18, 0);
      lower.add(d);
    }
    mun.add(upper, lower);
    mun.visible = false;
    this.torn.add(mun);
    this.munnar.push({ upper, lower });
  }
  private tandGeo: THREE.ConeGeometry | null = null;
  private flammaMaterial = new THREE.MeshBasicMaterial({ color: 0xffb04a });
  private skenMaterial = new THREE.MeshBasicMaterial({
    map: K.sken(), color: 0xff8a30, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending,
  });

  private golvMaterial(): THREE.Material {
    let m = this.material.get("golv");
    if (!m) {
      const mat = new THREE.MeshLambertMaterial({ map: K.stengolv() });
      mat.onBeforeCompile = (sh) => dunklaShader(sh, this.dunkel);
      m = mat;
      this.material.set("golv", m);
    }
    return m;
  }

  private vaggMaterial(): THREE.Material {
    let m = this.material.get("vagg");
    if (!m) {
      // Väggarnas färg räknas ut i shadern, så att hjärtslaget kan gå som en
      // våg från tornets mitt: samma puls som i puls(), för varje punkt.
      const mat = new THREE.MeshLambertMaterial({ map: K.murverk(), color: FARG.vagg });
      const u = this.vaggar;
      mat.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, u);
        sh.fragmentShader = sh.fragmentShader
          .replace(
            "#include <common>",
            `#include <common>
uniform float uTid;
uniform float uPeriod;
uniform float uNiva;
uniform vec3 uVagg;
uniform vec3 uHi;
uniform vec2 uMitt;
float g(float ph, float c) { float d = (ph - c) / 0.07; return exp(-d * d); }
float puls() {
  if (uPeriod <= 0.0) return 0.0;
  float t = uTid - length(vVarld.xz - uMitt) * ${MS_PER_ENHET.toFixed(1)};
  if (uNiva < 2.5) return 0.5 + 0.5 * sin(6.2831853 * t / uPeriod);
  float ph = mod(t, uPeriod) / uPeriod;
  return max(max(g(ph, 0.0), 0.7 * g(ph, 0.22)), g(ph, 1.0));
}`,
          )
          .replace("vec4 diffuseColor = vec4( diffuse, opacity );", "vec4 diffuseColor = vec4( mix(uVagg, uHi, puls()), opacity );");
        varldsUv(sh, 1.6); // efter, så att vVarld står först
        dunklaShader(sh, this.dunkel);
      };
      m = mat;
      this.material.set("vagg", m);
    }
    return m;
  }

  // stenMaterial är murverk i färgen farg, för portvalven.
  private stenMaterial(nyckel: string, farg: string): THREE.Material {
    let m = this.material.get(nyckel);
    if (!m) {
      const mat = new THREE.MeshLambertMaterial({ map: K.murverk(), color: farg });
      mat.onBeforeCompile = (sh) => {
        varldsUv(sh, 1.6);
        dunklaShader(sh, this.dunkel);
      };
      m = mat;
      this.material.set(nyckel, m);
    }
    return m;
  }

  private traMaterial(): THREE.Material {
    let m = this.material.get("tra");
    if (!m) {
      const mat = new THREE.MeshLambertMaterial({ map: K.tra() });
      mat.onBeforeCompile = (sh) => dunklaShader(sh, this.dunkel);
      m = mat;
      this.material.set("tra", m);
    }
    return m;
  }

  private enkelt(nyckel: string, farg: string): THREE.Material {
    let m = this.material.get(nyckel);
    if (!m) {
      const mat = new THREE.MeshLambertMaterial({ color: farg });
      mat.onBeforeCompile = (sh) => dunklaShader(sh, this.dunkel);
      m = mat;
      this.material.set(nyckel, m);
    }
    return m;
  }

  // urBlender ställer delen namn ur filen fil i tornet vid (x, z), eller
  // svarar nej om den inte har laddats. sken är hur mycket den lyser själv.
  private urBlender(fil: string, namn: string, x: number, z: number, sken: number): boolean {
    const delar = M.rumsdelar(fil, namn);
    if (!delar) return false;
    delar.forEach((d) => {
      const nyckel = "blender" + fil + (d.lyser ? "glod" : "");
      let mat = this.material.get(nyckel);
      if (!mat) {
        mat = d.lyser
          ? new THREE.MeshBasicMaterial({ map: d.bild })
          : new THREE.MeshLambertMaterial({ map: d.bild, emissiveMap: d.bild, emissive: sken });
        mat.onBeforeCompile = (sh) => dunklaShader(sh, this.dunkel);
        this.material.set(nyckel, mat);
      }
      const m = new THREE.Mesh(d.geometri, mat);
      m.position.set(x, 0, z);
      m.castShadow = !d.lyser;
      m.receiveShadow = true;
      this.torn.add(m);
    });
    return true;
  }

  // Kammaren: en kritring kring en hög av guld, med ormen på.
  private byggKammare(r: Rum): void {
    const cx = r.x * S + S / 2, cz = r.y * S + S / 2;
    const ringMat = new THREE.MeshBasicMaterial({ map: K.ring(), color: RING[this.niva()], transparent: true, depthWrite: false });
    const ring = new THREE.Mesh(this.yta(S * 0.75), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(cx, 0.012, cz);
    this.torn.add(ring);
    this.ringar.push(ringMat);

    // Ormen ligger hoprullad på guldet. Den andas i takt med hur djupt den
    // sover, och när den vaknar reser den huvudet med lysande ögon.
    const orm = M.orm();
    orm.grupp.position.set(cx, 0, cz);
    this.torn.add(orm.grupp);
    this.ormar.push(orm);
    if (!this.guldljus) {
      this.guldljus = new THREE.PointLight(0xffc94a, 0, 10, 2);
      this.scene.add(this.guldljus);
    }
    this.guldljus.position.set(cx, 1.6, cz);
    this.harKammare = true;

    if (this.urBlender("guldhogen", "hog", cx, cz, 0x4a4030)) return;
    const hog = guldhog();
    hog.position.set(cx, 0, cz);
    hog.userData.egen = true;
    this.torn.add(hog);
  }

  // ---- Ormleken ----

  // byggLeken lägger ormleken bredvid guldhögen. Den som står i kammaren
  // (niva 0–2, hur djupt ormen sover) ser leken krympa och de dragna korten
  // växa, i tre steg som sömnmätaren, så att högarna inte avslöjar mer än
  // den. Andra ser en hög som inte ändras.
  private byggLeken(r: Rum | undefined, niva: number): void {
    const nyckel = r ? r.x + "," + r.y + "," + niva : "";
    if (nyckel === this.lekNyckel || this.blandar > -Infinity) return;
    this.lekNyckel = nyckel;
    this.lekNiva = niva;
    this.leken.clear();
    this.lekDragna = [];
    if (!r) return;
    const cx = r.x * S + S / 2, cz = r.y * S + S / 2;
    const lek = niva < 0 ? 8 : [14, 8, 3][Math.min(2, niva)];
    const dragna = niva < 0 ? 3 : [2, 7, 12][Math.min(2, niva)];
    const kort = this.kortGeo || (this.kortGeo = new THREE.BoxGeometry(0.66, 0.028, 0.94));
    const kant = this.enkelt("kortkant", "#d8c8a0");
    const bak = this.material.get("kortbak") || new THREE.MeshLambertMaterial({ map: K.kortbaksida() });
    const fram = this.material.get("kortfram") || new THREE.MeshLambertMaterial({ map: K.kortframsida() });
    this.material.set("kortbak", bak);
    this.material.set("kortfram", fram);
    const lagg = (n: number, x: number, z: number, topp: THREE.Material, dragen: boolean) => {
      let s = (x * 13 + z * 7) | 0;
      const rnd = () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
      for (let i = 0; i < n; i++) {
        // Lådans sidor: +x, -x, +y (ovansidan), -y, +z, -z.
        const m = new THREE.Mesh(kort, [kant, kant, i === n - 1 || dragen ? topp : bak, kant, kant, kant]);
        m.position.set(x + (rnd() - 0.5) * 0.05, 0.015 + i * 0.03, z + (rnd() - 0.5) * 0.05);
        m.rotation.y = Math.PI / 4 + (rnd() - 0.5) * (dragen ? 0.5 : 0.08);
        m.castShadow = i === n - 1;
        this.leken.add(m);
        if (dragen) this.lekDragna.push(m);
      }
      return new THREE.Vector3(x, 0.015 + n * 0.03, z);
    };
    this.lekTopp = lagg(lek, cx - 0.7, cz + 1.35, bak, false);
    lagg(dragna, cx + 0.75, cz + 1.35, fram, true);
  }
  private kortGeo: THREE.BoxGeometry | null = null;

  // blanda låter de dragna korten flyga i en båge tillbaka in i leken när
  // ormen har vaknat. Sedan byggs högarna om efter den nya leken.
  private blanda(t: number): void {
    if (this.blandar === -Infinity) return;
    const tid = t - this.blandar;
    const n = this.lekDragna.length;
    this.lekDragna.forEach((m, i) => {
      if (!m.userData.fran) m.userData.fran = m.position.clone();
      const f = Math.max(0, Math.min(1, (tid - (n - 1 - i) * 60) / 450));
      const fran = m.userData.fran as THREE.Vector3;
      m.position.lerpVectors(fran, this.lekTopp, f);
      m.position.y += Math.sin(f * Math.PI) * 0.8;
      m.rotation.z = f * Math.PI;
    });
    if (tid > (n - 1) * 60 + 500) {
      this.blandar = -Infinity;
      this.lekNyckel = "";
      if (this.state) this.byggRorligt(this.state);
    }
  }

  // ---- Det som rör sig ----

  private byggRorligt(state: Tillstand): void {
    this.rorligt.clear();
    const g = this.rorligt;
    const kammare = state.rooms.find((r) => r.k === "kammare" && !this.landar.has(r.x + "," + r.y));
    this.byggLeken(kammare, state.sleep ?? -1);
    const landar = (r: Rum) => this.landar.has(r.x + "," + r.y);
    const kanda = new Set(state.rooms.map((r) => r.x + "," + r.y));

    // Okända rum är en svag prick. En vandrare ser bara prickarna bredvid
    // rummen den känner till, så att kartan inte avslöjar mer.
    const nara = (x: number, y: number) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => kanda.has(x + dx + "," + (y + dy)));
    for (let y = 0; y < state.size; y++) {
      for (let x = 0; x < state.size; x++) {
        if (kanda.has(x + "," + y) || (state.you && !nara(x, y))) continue;
        const mitt = x === Math.floor(state.size / 2) && y === x;
        this.golvkrita(g, mitt ? K.liten() : K.prick(), mitt ? "liten" : "prick", FARG.okand, mitt ? 1.1 : 0.8, x * S + S / 2, y * S + S / 2);
      }
    }

    state.rooms.forEach((r) => {
      if (landar(r)) return; // brickan har inte landat än
      if (r.mark) {
        // En fälla som har slagit till syns som en modell, eller som sitt
        // tecken i krita om den saknar modell.
        const [x, z] = plats(r.x, r.y, 3, 2);
        const modell = r.marki ? M.falla(r.marki) : null;
        if (modell) {
          modell.position.set(x, 0, z);
          modell.rotation.y = Math.PI / 4;
          g.add(modell);
        } else this.golvkrita(g, K.tecken(r.mark), "t" + r.mark, FARG.mark, 1.5, x, z);
      }
      if (r.f) {
        const [x, z] = plats(r.x, r.y, RW - 1, 1);
        this.golvkrita(g, K.tecken("+"), "t+", FARG.guld, 0.9, x, z);
      }
    });

    // Rummet vandraren står i: ljusare golv
    // och en ram i vandrarens färg.
    const jag = state.players.find((p) => p.id === state.you);
    if (jag && jag.status === "inne" && !jag.hidden && jag.x >= 0) {
      const farg = this.val.farger[jag.slot] || "#ffffff";
      this.golvkrita(g, K.ram(), "ram", farg, S * 0.94, jag.x * S + S / 2, jag.y * S + S / 2, 0, 0.011);
    }

    // Där en dold vandrare sågs senast står en svag ring i dess färg.
    state.players.forEach((p) => {
      const sedd = state.lastSeen && state.lastSeen[p.id];
      if (!sedd || !p.hidden) return;
      const [sx, sy] = SLOTS[sedd.slot] || SLOTS[0];
      const [x, z] = plats(sedd.x, sedd.y, sx, sy);
      const farg = this.val.farger[sedd.slot] || "#ffffff";
      this.golvkrita(g, K.liten(), "liten", farg, 0.8, x, z, 0, 0.016, 0.45);
      this.golvkrita(g, K.form(this.val.former[sedd.slot] || this.val.former[0]), "form" + sedd.slot, farg, 0.42, x, z, Math.PI / 4, 0.016, 0.45);
    });

    // Vandrarna och varelserna. De döda ligger kvar, med ett x i krita.
    const sedda = new Set<string>();
    state.players.forEach((p) => {
      if (p.status === "ute" || p.hidden || p.x < 0) return;
      const [sx, sy] = SLOTS[p.slot] || SLOTS[0];
      const [x, z] = plats(p.x, p.y, sx, sy);
      const dod = p.status === "forlorad" || p.status === "dod";
      if (dod) this.golvkrita(g, K.tecken("x"), "tx", FARG.forlorad, 0.9, x, z);
      const farg = p.online && !dod ? this.val.farger[p.slot] || "#ffffff" : FARG.borta;
      const klass = p.klassId || "";
      // Föremålen syns bara på den egna figuren. Andras väskor är hemliga.
      const foremal = p.id === state.you ? (state.foremal || []).map((f) => f.id) : [];
      const km = p.klassModell || {};
      const a = this.flytta(
        "v" + p.id,
        klass + farg + "|" + foremal.join(",") + "|" + (km.storlek || 1) + "|" + M.figurNyckel(klass),
        () => M.miniatyr(skala(M.vandrare(klass, farg, foremal), km.storlek), farg, km.storlek),
        p.x, p.y, x, z,
      );
      a.dod = dod;
      a.tillstand = p.tillstand || [];
      this.formen(a, p.slot, farg, !!state.rooms.find((r) => r.x === p.x && r.y === p.y && r.k === "kammare"));
      // I mörkret har man ingen ljuspöl: ens lykta har slocknat.
      this.egenRing(a, p.id === state.you && !dod && !a.tillstand.includes("morker") ? farg : "");
      sedda.add("v" + p.id);
    });
    const kistor = new Set(state.rooms.filter((r) => r.kista).map((r) => r.x + "," + r.y));
    const varelsePlats = (m: { x: number; y: number }): [number, number] => {
      const c = kistor.has(m.x + "," + m.y) ? VARELSE_KISTA : VARELSE;
      return plats(m.x, m.y, c[0], c[1]);
    };
    (state.monsters || []).forEach((m) => {
      const [x, z] = varelsePlats(m);
      const typ = m.typ || "";
      const mm = m.modell || {};
      this.flytta(
        "m" + m.id,
        "m" + typ + m.glyph + "|" + (mm.storlek || 1) + "|" + M.varelseNyckel(typ),
        () => M.miniatyr(skala(M.varelse(typ) || this.tecknad(m.glyph), mm.storlek), KANT_VARELSE, mm.storlek),
        m.x, m.y, x, z,
      );
      sedda.add("m" + m.id);
    });
    // Varelserna som föll under rundan står kvar tills de har fallit.
    (state.fallna || []).forEach((m) => {
      const [x, z] = varelsePlats(m);
      const typ = m.typ || "";
      const mm = m.modell || {};
      const a = this.flytta(
        "m" + m.id,
        "m" + typ + m.glyph + "|" + (mm.storlek || 1) + "|" + M.varelseNyckel(typ),
        () => M.miniatyr(skala(M.varelse(typ) || this.tecknad(m.glyph), mm.storlek), KANT_VARELSE, mm.storlek),
        m.x, m.y, x, z,
      );
      a.dod = true;
      sedda.add("m" + m.id);
    });
    this.nyaRorelser(state);
    this.aktorer.forEach((a, id) => {
      if (sedda.has(id)) return;
      this.figurer.remove(a.hall);
      // Pölen och blixten har egna material; effekterna delar sina
      // (tillstandEffekter i rorelser.ts).
      if (a.pol) (a.pol.material as THREE.Material).dispose();
      if (a.blixt) (a.blixt.material as THREE.Material).dispose();
      a.damm?.moln.dispose();
      this.aktorer.delete(id);
    });

    const riktning: Record<string, number> = { N: 0, E: 1, S: 2, W: 3 };
    // Det egna draget visas på dörren (ritaDorrar).
    const d = state.action ? riktning[state.action] : undefined;
    const rum = jag && jag.status === "inne" && !jag.hidden && jag.x >= 0 && state.phase === "spel"
      ? state.rooms.find((r) => r.x === jag.x && r.y === jag.y)
      : undefined;
    // I mörkret syns inga dörrar: då lyser det svagt vid varje vägg,
    // och man trevar sig fram (en vägg utan dörr ger en stöt i muren).
    const trevar = (state.dark || 0) > 0 && !state.morkerDorrar;
    this.dorrRum = rum && jag
      ? {
          x: rum.x,
          y: rum.y,
          oppen: [0, 1, 2, 3].map((i) => trevar || rum.d[i] || (rum.exit === i && !rum.stangd)),
          trevar,
          vald: d === undefined ? -1 : d,
          farg: this.val.farger[jag.slot] || "#ffffff",
        }
      : null;
  }

  // flytta ser till att figuren id finns och går mot (x, z) i rummet
  // (rx, ry). Till ett rum bredvid går den genom dörren; längre bort, som
  // ur källarvalven, står den bara där.
  private flytta(id: string, nyckel: string, gor: () => Figur, rx: number, ry: number, x: number, z: number): Aktor {
    const mal = new THREE.Vector3(x, 0, z);
    let a = this.aktorer.get(id);
    if (a && a.nyckel !== nyckel) {
      const fig = gor();
      a.hall.remove(a.fig.grupp);
      a.hall.add(fig.grupp);
      a.fig = fig;
      a.nyckel = nyckel;
    }
    if (!a) {
      const hall = new THREE.Group();
      const fig = gor();
      hall.add(fig.grupp);
      hall.position.copy(mal);
      const vinkel = Math.PI / 4; // mot kameran
      hall.rotation.y = vinkel;
      this.figurer.add(hall);
      a = { hall, fig, nyckel, rum: [rx, ry], vag: [], vinkel, dod: false, dodStart: -Infinity, varDod: false, skapad: true, rorelser: [], rorelseStart: -1 };
      this.aktorer.set(id, a);
      return a;
    }
    const [ox, oy] = a.rum;
    // Är figuren fortfarande på väg, går den klart till rummet den var på
    // väg till och fortsätter därifrån. Annars skulle den gå rakt mot nästa
    // dörr från där den står och skära genom murarna. Platsen den skulle
    // stå på i det rummet behövs inte, om den går vidare.
    const kvar = a.vag.length > 1 ? a.vag.slice(0, -1) : [];
    const granne = Math.abs(ox - rx) + Math.abs(oy - ry) === 1;
    if (ox === rx && oy === ry) {
      if (a.hall.position.distanceTo(mal) > 0.01 || a.vag.length) a.vag = [...kvar, mal];
    } else if (granne && this.dorrMellan(ox, oy, rx, ry)) {
      // Genom dörren rakt: till en punkt framför den, genom den och till en
      // punkt framför den på andra sidan, så att figuren inte går snett
      // in i dörrposterna.
      const dx = rx - ox, dy = ry - oy;
      const dorr = new THREE.Vector3(((ox + rx + 1) / 2) * S, 0, ((oy + ry + 1) / 2) * S);
      const fore = dorr.clone().add(new THREE.Vector3(-dx * FRAMFOR, 0, -dy * FRAMFOR));
      const efter = dorr.clone().add(new THREE.Vector3(dx * FRAMFOR, 0, dy * FRAMFOR));
      a.vag = [...kvar, fore, dorr, efter, mal];
    } else {
      // Inget att gå genom: ett ras, att dras tillbaka in eller ett rum
      // utan dörr dit. Figuren står där direkt.
      a.hall.position.copy(mal);
      a.vag = [];
    }
    a.rum = [rx, ry];
    return a;
  }

  // figurTillstand visar tillstånden på figuren (tillstandEffekter i
  // rorelser.ts).
  private figurTillstand(a: Aktor, t: number): void {
    a.effekter = tillstandEffekter(a.hall, a.effekter, a.dod ? [] : a.tillstand || [], t);
  }

  // dorrMellan säger om det finns en dörr mellan grannrummen (ox, oy) och
  // (rx, ry), sett från något av dem.
  private dorrMellan(ox: number, oy: number, rx: number, ry: number): boolean {
    const rum = this.state?.rooms || [];
    // Sidorna: N, Ö, S, V.
    const sida = (dx: number, dy: number) => (dy < 0 ? 0 : dx > 0 ? 1 : dy > 0 ? 2 : 3);
    const fran = rum.find((r) => r.x === ox && r.y === oy);
    const till = rum.find((r) => r.x === rx && r.y === ry);
    return !!((fran && fran.d[sida(rx - ox, ry - oy)]) || (till && till.d[sida(ox - rx, oy - ry)]));
  }

  // formen lägger vandrarens form på golvet framför figuren, mot kameran
  // (docs/fem-ideer.md). Den vrider sig inte med figuren (rorFigurer). I
  // kammaren ligger guldhögen framför två av platserna (FORM_SIDA), och där
  // läggs formen bredvid figuren, så att den inte ligger över ormen.
  private formen(a: Aktor, slot: number, farg: string, kammaren: boolean): void {
    const bana = this.val.former[slot] || this.val.former[0];
    const mat = this.kritMaterial(K.form(bana), farg, "form" + slot, 1);
    mat.depthTest = false; // den låga muren framför rummet döljer den inte
    const fram = 0.78 * M.SOCKEL_SKALA, sida = (kammaren && FORM_SIDA[slot]) || 0;
    const plats = (m: THREE.Object3D) => m.position.set(sida * fram, 0.022, sida ? 0.1 : fram);
    if (a.form) {
      (a.form.children[0] as THREE.Mesh).material = mat;
      plats(a.form.children[0]);
      return;
    }
    const m = new THREE.Mesh(this.yta(0.5), mat);
    m.rotation.x = -Math.PI / 2;
    m.scale.y = 1.35; // kameran ser golvet snett och trycker ihop det
    plats(m);
    m.renderOrder = 2;
    a.form = new THREE.Group();
    a.form.add(m);
    a.hall.add(a.form);
  }

  // egenRing ger den egna vandraren en ring i sin färg, eller tar bort den.
  private egenRing(a: Aktor, farg: string): void {
    if (a.ring && (!farg || (a.ring.material as THREE.MeshBasicMaterial).color.getStyle() !== new THREE.Color(farg).getStyle())) {
      a.hall.remove(a.ring);
      a.ring = undefined;
    }
    if (a.pol && !farg) {
      a.hall.remove(a.pol);
      (a.pol.material as THREE.Material).dispose();
      a.pol = undefined;
    }
    if (farg && !a.pol) {
      // Ljuspölen: en mjuk, varm fläck på golvet, så att man hittar sig själv.
      a.pol = new THREE.Mesh(
        this.yta(3.2),
        new THREE.MeshBasicMaterial({ map: K.sken(), color: POL[this.niva()], transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }),
      );
      a.pol.rotation.x = -Math.PI / 2;
      a.pol.position.y = 0.012;
      a.pol.renderOrder = 1;
      a.hall.add(a.pol);
    }
    if (a.pol) (a.pol.material as THREE.MeshBasicMaterial).color.setHex(POL[this.niva()]);
    if (!farg || a.ring) return;
    a.ring = new THREE.Mesh(this.yta(1.05 * M.SOCKEL_SKALA), this.kritMaterial(K.liten(), farg, "liten", 1));
    a.ring.rotation.x = -Math.PI / 2;
    a.ring.position.y = 0.02;
    a.ring.renderOrder = 1;
    a.hall.add(a.ring);
  }

  // tecknad är en varelse utan modell: dess tecken i krita, stående.
  private tecknad(glyph: string): Figur {
    const g = new THREE.Group();
    const sp = new THREE.Sprite(this.spriteMaterial(glyph, FARG.varelse));
    sp.center.set(0.5, 0.08);
    sp.scale.set(1.5, 1.5, 1);
    g.add(sp);
    const sk = new THREE.Mesh(this.yta(1.1), this.kritMaterial(K.skugga(), "#ffffff", "skugga", 1));
    sk.rotation.x = -Math.PI / 2;
    sk.position.y = 0.01;
    g.add(sk);
    return { grupp: g, steg: () => {} };
  }

  // figurerna går, vänder sig och lägger sig när de dör.
  private rorFigurer(t: number, dt: number): void {
    const p = 1 + 0.12 * Math.sin(t / 260);
    this.aktorer.forEach((a) => {
      let gar = false;
      // Har figuren mer än ett rum kvar att gå, går den fortare och hinner ikapp.
      let kvar = (FART * dt * (a.vag.length > 4 ? 2 : 1)) / 1000;
      while (a.vag.length && kvar > 0) {
        const mal = a.vag[0];
        const d = mal.clone().sub(a.hall.position);
        const l = d.length();
        if (l > 0.001) a.vinkel = Math.atan2(d.x, d.z);
        if (l <= kvar) {
          a.hall.position.copy(mal);
          a.vag.shift();
          kvar -= l;
        } else {
          a.hall.position.addScaledVector(d, kvar / l);
          kvar = 0;
        }
        gar = true;
      }
      let dv = a.vinkel - a.hall.rotation.y;
      dv = Math.atan2(Math.sin(dv), Math.cos(dv));
      a.hall.rotation.y += dv * Math.min(1, dt / 90);
      const modell = (a.fig.grupp.userData.modell as THREE.Object3D | undefined) || a.fig.grupp;
      const y0 = a.fig.grupp.userData.modell ? M.SOCKEL : 0;
      modell.position.set(0, y0, 0);
      modell.rotation.set(0, 0, 0);
      if (!a.dod || a.dodStart !== -Infinity) a.fig.steg(t, gar);
      this.gorRorelse(a, modell, t, gar);
      this.figurTillstand(a, t);
      if (a.trott && !a.dod) {
        // Trött efter en lång strid: lutar sig fram och sjunker lite.
        modell.rotation.x += 0.16;
        modell.position.y -= 0.03;
      }
      if (a.dod) {
        // Den döda faller när den har gjort det den gjorde. En figur med
        // en egen död (varelserna) faller på sitt sätt; de andra faller
        // framåt och blir liggande på sockeln.
        if (a.dodStart === -1 && !gar && !a.rorelser.length) a.dodStart = t;
        const f = a.dodStart === -1 ? 0 : Math.min(1, (t - a.dodStart) / DOD_MS);
        const e = 1 - Math.pow(1 - f, 3);
        if (a.fig.dor) a.fig.dor(f);
        else {
          modell.rotation.x += e * Math.PI * 0.48;
          modell.position.y += e * 0.2;
        }
      }
      if (a.ring) a.ring.scale.set(p, p, 1);
      if (a.form) a.form.rotation.y = Math.PI / 4 - a.hall.rotation.y;
    });
  }

  // nyaRorelser ger figurerna det de gjorde under rundan, när en ny runda
  // har börjat. Den som slåss vänder sig mot den den slåss mot. En figur
  // som just har dött faller när den har gjort klart.
  private runda: number | undefined;
  private nyaRorelser(state: Tillstand): void {
    const ny = state.round !== undefined && this.runda !== undefined && state.round !== this.runda;
    const forsta = this.runda === undefined;
    this.runda = state.round;
    const levande = (state.monsters || []).map((m) => ({ id: "m" + m.id, x: m.x, y: m.y, gjorde: m.gjorde, traffad: m.traffad, ny: m.ny, trott: m.trott }));
    const fallna = (state.fallna || []).map((m) => ({ id: "m" + m.id, x: m.x, y: m.y, gjorde: m.gjorde, traffad: m.traffad }));
    const vandrare = state.players
      .filter((p) => !(p.status === "ute" || p.hidden || p.x < 0))
      .map((p) => ({ id: "v" + p.id, x: p.x, y: p.y, gjorde: p.gjorde, traffad: p.traffad, ny: false, trott: false }));
    const alla: { id: string; x: number; y: number; gjorde?: string; traffad?: boolean; ny?: boolean; trott?: boolean }[] = [...vandrare, ...levande, ...fallna];
    alla.forEach((f) => {
      const a = this.aktorer.get(f.id);
      if (!a) return;
      // Bara en figur som kartan såg leva faller; den som redan låg när
      // kartan kom dit ligger bara där.
      if (a.dod && !a.varDod) a.dodStart = forsta || a.skapad ? -Infinity : -1;
      if (!a.dod) a.dodStart = -Infinity;
      a.varDod = a.dod;
      a.trott = !!f.trott;
      const nyFigur = a.skapad;
      a.skapad = false;
      if (!ny) return;
      a.rorelser = [f.gjorde || "", f.traffad ? "traffad" : ""].filter((s) => s && RORELSE_MS[s]);
      // En varelse som dök upp när man kom in kryper fram, reser sig eller
      // tonar fram först (Figur.gor i modeller.ts).
      if (f.ny && nyFigur && a.fig.gor) a.rorelser.unshift("upp");
      a.rorelseStart = -1;
      if (!a.rorelser.some((s) => s === "anfall" || s === "traffad" || s === "garden")) return;
      // Vänd figuren mot den den slåss med: en vandrare mot varelsen i
      // rummet, annars mot en annan vandrare där; en varelse mot vandrarna.
      const motstandare = (f.id[0] === "v" ? [...levande, ...fallna, ...vandrare] : vandrare)
        .find((o) => o.id !== f.id && o.x === f.x && o.y === f.y);
      const b = motstandare && this.aktorer.get(motstandare.id);
      if (!b) return;
      const fran = a.vag[a.vag.length - 1] || a.hall.position;
      const till = b.vag[b.vag.length - 1] || b.hall.position;
      const d = till.clone().sub(fran);
      if (d.lengthSq() > 0.0001) a.vinkel = Math.atan2(d.x, d.z);
    });
  }

  // gorRorelse spelar figurens rörelser efter varandra, när den har gått
  // klart, och den röda ringen när den blir träffad.
  private gorRorelse(a: Aktor, modell: THREE.Object3D, t: number, gar: boolean): void {
    if (a.rorelser.length && !gar) {
      if (a.rorelseStart < 0) {
        a.rorelseStart = t;
        if (a.rorelser[0] === "traffad") this.blixt(a, t);
        if (a.rorelser[0] === "upp" && !LUGN && !a.damm) {
          a.damm = nyttDamm(t);
          a.hall.add(a.damm.grupp);
        }
      }
      const slag = a.rorelser[0];
      const f = (t - a.rorelseStart) / RORELSE_MS[slag];
      if (f >= 1) {
        // Ställ armarna och delarna som de var efter rörelsen.
        a.fig.gor?.(slag, 1, t);
        a.rorelser.shift();
        a.rorelseStart = -1;
      } else {
        if (!a.fig.klipp?.(slag)) rorelse(modell, slag, f, t);
        a.fig.gor?.(slag, f, t);
      }
    }
    if (a.damm) {
      const f = (t - a.damm.start) / DAMM_MS;
      if (f < 1) yrDamm(a.damm, f);
      else {
        a.hall.remove(a.damm.grupp);
        a.damm.moln.dispose();
        a.damm = undefined;
      }
    }
    if (a.blixt && a.blixtStart !== undefined) {
      const f = (t - a.blixtStart) / 600;
      if (f >= 1) {
        a.hall.remove(a.blixt);
        (a.blixt.material as THREE.Material).dispose();
        a.blixt = undefined;
      } else {
        a.blixt.scale.setScalar(0.6 + f * 0.9);
        (a.blixt.material as THREE.MeshBasicMaterial).opacity = 0.85 * (1 - f);
      }
    }
  }

  private blixtGeo: THREE.BufferGeometry | null = null;
  private blixt(a: Aktor, t: number): void {
    if (a.blixt) a.hall.remove(a.blixt);
    const geo = this.blixtGeo || (this.blixtGeo = new THREE.RingGeometry(0.48 * M.SOCKEL_SKALA, 0.62 * M.SOCKEL_SKALA, 32));
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xd8382a, transparent: true, opacity: 0.85, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.03;
    m.renderOrder = 2;
    a.hall.add(m);
    a.blixt = m;
    a.blixtStart = t;
  }

  private spriteMaterial(ch: string, farg: string): THREE.SpriteMaterial {
    const k = "sprite" + ch + farg;
    let m = this.material.get(k) as THREE.SpriteMaterial | undefined;
    if (!m) {
      m = new THREE.SpriteMaterial({ map: K.tecken(ch), color: farg, transparent: true });
      this.material.set(k, m);
    }
    return m;
  }

  // avslojande ger tornet nivåns utseende: väggarna andas eller slår,
  // golvet mörknar mot kött, revbenen syns och portarna blir munnar.
  private avslojande(t: number): void {
    const niva = this.niva();
    const look = LOOK[niva];
    const n = this.storleken || 9;
    const u = this.vaggar;
    u.uTid.value = t;
    u.uPeriod.value = look.period;
    u.uNiva.value = niva;
    u.uVagg.value.copy(srgb(look.vagg));
    u.uHi.value.copy(srgb(look.hi));
    u.uMitt.value.set((n * S) / 2, (n * S) / 2);

    // Golvet och revbenen slår i takt med väggarna, mätt vid kameran.
    const p = niva >= 3 && this.mitten ? puls(niva, t, Math.hypot(this.mitten.x - (n * S) / 2, this.mitten.z - (n * S) / 2)) : 0;
    const f = niva >= 3 ? 0.75 + 0.25 * p : 1;
    (this.golvMaterial() as THREE.MeshLambertMaterial).color.copy(srgb(look.golv)).multiplyScalar(f);
    this.revbenMat.opacity = look.revben * (niva >= 3 ? 0.7 + 0.3 * p : 1);
    this.revbenMat.visible = look.revben > 0;

    (this.stenMaterial("port", FARG.port) as THREE.MeshLambertMaterial).color.set(niva === 4 ? PORT_KOTT : FARG.port);
    const tugga = (Math.sin(t / 260) + 1) / 2;
    this.munnar.forEach(({ upper, lower }) => {
      upper.parent!.visible = niva === 4;
      upper.position.y = -tugga * 0.22;
      lower.position.y = tugga * 0.12;
    });
  }

  // ---- Varje bildruta ----

  // sankKvalitet slår av skuggorna och ritar med en pixel per punkt.
  private sankKvalitet(): void {
    if (this.lag) return;
    this.lag = true;
    this.sol.castShadow = false;
    M.konturer(false);
    this.renderer.setPixelRatio(1);
    this.anpassa();
    console.info("Kartan snett ovanifrån ritas med lägre kvalitet: inga skuggor och lägre upplösning.");
  }

  // matRuta räknar hur lång tid bildrutorna tar och sänker kvaliteten om
  // kartan går trögt.
  private matRuta(ram: number): void {
    if (this.lag || ram > 500) return; // en lång paus är en dold flik, inte trögt
    this.rutor.push(ram);
    if (this.rutor.length < MATT_RUTOR) return;
    const sorterade = this.rutor.sort((a, b) => a - b);
    const median = sorterade[Math.floor(sorterade.length / 2)];
    this.rutor = [];
    if (median > TROGT_MS) this.sankKvalitet();
  }

  private rita(t: number): void {
    if (!this.aktiv || !this.bredd || !this.hojd || this.canvas.offsetParent === null) return;
    // Tre fjärdedelar av rutans tid: på en skärm med 75 Hz kommer rutorna
    // med 13 ms mellanrum, och en snävare gräns hoppade över varannan.
    if (t - this.senasteRuta < (1000 / MAX_BILDER) * 0.75) return;
    this.matRuta(t - this.senasteRuta);
    this.senasteRuta = t;
    const n = this.storleken || 9;
    const u: Utsnitt = this.val.utsnitt() || { x: 0, y: 0, w: n, h: n };

    // Kameran: rummet kartan följer står i mitten, annars utsnittets mitt.
    // Utsnittet är en romb på skärmen, och när kartan följer någon får
    // hörnen skäras av, så att rummen närmast blir större. Mitten glider
    // efter när vandraren byter rum.
    // Trailerläget kan ställa kameran själv (Val.mitt och Val.glid).
    const f = this.val.fokus();
    const m = this.val.mitt ? this.val.mitt() : null;
    const mal = m
      ? new THREE.Vector3(m.x * S, 0.3, m.y * S)
      : f
        ? new THREE.Vector3((f.x + 0.5) * S, 0.3, (f.y + 0.5) * S)
        : new THREE.Vector3((u.x + u.w / 2) * S, 0.3, (u.y + u.h / 2) * S);
    const dt = Math.min(200, t - this.senast);
    this.senast = t;
    const glid = this.val.glid ? this.val.glid() : 160;
    if (!this.mitten) this.mitten = mal.clone();
    else this.mitten.lerp(mal, 1 - Math.exp(-dt / glid));
    const mitt = this.mitten;
    this.cam.position.copy(mitt).addScaledVector(FRAN, 150);
    this.cam.lookAt(mitt);
    const diag = ((u.w + u.h) * S) / Math.SQRT2;
    // Nära (3 rum) går lite närmare än de andra nivåerna, så att rummet man
    // står i fyller mer av en smal skärm.
    const skarp = f ? 0.6 + 0.12 * Math.min(1, Math.max(0, (Math.min(u.w, u.h) - 3) / 2)) : 1.03;
    let hw = (diag / 2) * skarp;
    let hh = (diag / 2) * LUTNING * skarp + 1.2;
    // Täcker loggen kartans vänstra del, och spelkortet den högra, ställs
    // utsnittet i den del som syns mellan dem: kartan ritas bredare och
    // flyttas dit.
    const tackt = Math.max(0, Math.min(0.5, this.val.tackt ? this.val.tackt() : 0));
    const tacktH = Math.max(0, Math.min(0.3, this.val.tacktHoger ? this.val.tacktHoger() : 0));
    this.tackt = tackt;
    this.tacktH = tacktH;
    const fri = 1 - tackt - tacktH;
    const asp = (this.bredd * fri) / this.hojd;
    // En smal, hög karta (telefonen) går närmare när den följer någon:
    // rummet får mer av bredden, och rombens sidor skärs av.
    if (f && asp < 1) {
      const k = Math.max(0.75, Math.min(1, 0.45 + 0.55 * asp));
      hw *= k;
      hh *= k;
    }
    if (hw / hh > asp) hh = hw / asp;
    else hw = hh * asp;
    // Hela bredden är 2 * hel, och utsnittets mitt står mitt i den fria
    // delen, vid c av bredden från vänster.
    const hel = hw / fri;
    const c = (tackt + 1 - tacktH) / 2;
    Object.assign(this.cam, { left: -2 * hel * c, right: 2 * hel * (1 - c), top: hh, bottom: -hh });
    this.cam.updateProjectionMatrix();

    // Solen följer kameran, så att skuggorna är skarpa där man tittar.
    this.sol.position.copy(mitt).add(SOL);
    this.sol.target.position.copy(mitt);
    const sk = this.sol.shadow.camera;
    const r = diag / 2 + 6;
    if (sk.right !== r) {
      Object.assign(sk, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 80 });
      sk.updateProjectionMatrix();
    }

    this.rorFigurer(t, dt);
    this.landa(t);
    this.blanda(t);

    // Facklorna fladdrar, och rummet kartan följer ligger i facklans sken.
    const fladder = 0.82 + 0.1 * Math.sin(t / 97) + 0.08 * Math.sin(t / 41 + 1.3);
    this.flammaMaterial.color.setRGB(1, 0.62 * fladder + 0.1, 0.22 * fladder, THREE.SRGBColorSpace);
    this.skenMaterial.opacity = 0.26 * fladder;
    if (f) {
      this.fackla.position.set((f.x + 0.5) * S, 2.6, (f.y + 0.5) * S);
      this.fackla.intensity = 34 * fladder;
      this.dunkel.uFokus.value.set(mitt.x, mitt.z);
      this.dunkel.uRadie.value = S * 0.9;
      this.himmel.intensity = 0.8;
      this.sol.intensity = 1.25;
    } else {
      // Ingen att följa, till exempel i slutet: hela tornet syns, i ett
      // jämnare ljus.
      this.fackla.intensity = 0;
      this.dunkel.uRadie.value = 1e5;
      this.himmel.intensity = 1.6;
      this.sol.intensity = 1.9;
    }

    const vaken = t - this.vaknade < VAKEN_MS;
    const blixt = vaken && Math.floor((t - this.vaknade) / 180) % 2 === 0;
    this.ringar.forEach((m) => m.color.set(vaken ? (blixt ? "#ff5a3a" : "#a8402c") : RING[this.niva()]));
    const sov = this.state && this.state.phase === "spel" ? this.state.sleep ?? -1 : -1;
    this.ormar.forEach((o) => o.steg(t, sov, t - this.vaknade));
    // Ljuset står där kammaren byggdes senast: utan en kammare på kartan nu
    // (den har flyttat, eller tornet är ett nytt) lyser det inte.
    if (this.guldljus) this.guldljus.intensity = vaken && this.harKammare ? 30 * (0.7 + 0.3 * Math.sin(t / 60)) : 0;
    this.avslojande(t);

    [...this.ekon.children].forEach((o) => {
      const gar = t - o.userData.at;
      if (gar > EKO_MS) {
        this.ekon.remove(o);
        ((o as THREE.Mesh).material as THREE.Material).dispose();
      } else o.visible = Math.floor(gar / 250) % 2 === 0;
    });

    this.renderer.render(this.scene, this.cam);
    this.ritaKanten(!!f);
    this.ritaDorrar(t);
  }

  // ritaDorrar låter varje öppen dörr och port i rummet vandraren står i
  // lysa på golvet (i mörkret svagt vid varje vägg), och lägger ytorna man
  // trycker på över dörren och rummet bakom. Den valda dörren lyser i
  // vandrarens färg.
  private ritaDorrar(t: number): void {
    const r = document.body.classList.contains("trailer") ? null : this.dorrRum;
    const v = new THREE.Vector3();
    const andas = LUGN ? 0.5 : 0.5 + 0.5 * Math.sin(t / 480);
    for (let d = 0; d < 4; d++) {
      const oppen = !!r && r.oppen[d];
      const dorr = this.dorrar.ytor[d], bakom = this.bakom.ytor[d], sken = this.sken[d];
      dorr.toggleAttribute("hidden", !oppen);
      bakom.toggleAttribute("hidden", !oppen);
      sken.visible = oppen;
      if (!r || !oppen) {
        if (this.pekas === d) this.pekas = -1;
        continue;
      }
      const punkter = (form: number[][]) => form.map(([px, pz]) => {
        const [x, z] = vridDorr(d, px, pz);
        v.set(r.x * S + x, 0.05, r.y * S + z).project(this.cam);
        return `${(((v.x + 1) / 2) * this.bredd).toFixed(1)},${(((1 - v.y) / 2) * this.hojd).toFixed(1)}`;
      }).join(" ");
      dorr.setAttribute("points", punkter(DORREN));
      bakom.setAttribute("points", punkter(BAKOM));
      const vald = r.vald === d, pekas = this.pekas === d;
      dorr.classList.toggle("vald", vald);
      dorr.classList.toggle("pekas", pekas);
      dorr.classList.toggle("trevar", r.trevar);
      dorr.style.color = vald ? r.farg : "";
      const [x, z] = vridDorr(d, S / 2, 0.45);
      sken.position.set(r.x * S + x, 0.035, r.y * S + z);
      const mat = sken.material as THREE.MeshBasicMaterial;
      mat.color.set(vald ? r.farg : "#ffb84a");
      mat.opacity = vald ? 1 : pekas ? 0.85 : (0.38 + 0.2 * andas) * (r.trevar ? 0.5 : 1);
    }
  }

  // ritaKanten sätter en liten pil vid kanten för det som ligger utanför
  // bilden, åt det håll det ligger, med samma tecken som i
  // teckenförklaringen: portarna och kammaren man känner till, och
  // vandrarna man ser. Bara när kartan följer någon.
  private ritaKanten(foljer: boolean): void {
    const mal: { x: number; z: number; tecken: string; farg: string; form?: string }[] = [];
    const s = this.state;
    if (foljer && s) {
      s.rooms.forEach((r) => {
        const x = r.x * S + S / 2, z = r.y * S + S / 2;
        if (r.exit >= 0 && !r.stangd) mal.push({ x, z, tecken: "˄", farg: FARG.port });
        if (r.k === "kammare") mal.push({ x, z, tecken: "¤", farg: FARG.guld });
      });
      const f = this.val.fokus();
      s.players.forEach((p) => {
        if (p.status !== "inne" || p.hidden || p.x < 0 || p.id === s.you) return;
        if (f && p.x === f.x && p.y === f.y) return;
        mal.push({ x: p.x * S + S / 2, z: p.y * S + S / 2, tecken: "●", farg: this.val.farger[p.slot] || "#ffffff", form: this.val.former[p.slot] });
      });
    }
    // Pilarna står vid kanten av den del av kartan som syns mellan loggen
    // och spelkortet.
    const H = this.hojd, m = 16, x0 = this.bredd * this.tackt, W = this.bredd * (1 - this.tacktH), mx = (x0 + W) / 2, my = H / 2;
    const sedda: { nyckel: string; x: number; y: number }[] = [];
    const v = new THREE.Vector3();
    let n = 0;
    mal.forEach((q) => {
      v.set(q.x, 0.3, q.z).project(this.cam);
      // Kameran täcker hela duken; W är bara högerkanten på det som syns.
      const tx = ((v.x + 1) / 2) * this.bredd, ty = ((1 - v.y) / 2) * H;
      if (tx >= x0 && tx <= W && ty >= 0 && ty <= H) return;
      const dx = tx - mx, dy = ty - my;
      const k = Math.min(((W - x0) / 2 - m) / Math.abs(dx || 1e-6), (my - m) / Math.abs(dy || 1e-6));
      const ex = mx + dx * k, ey = my + dy * k;
      const nyckel = q.tecken + q.farg;
      if (sedda.some((o) => o.nyckel === nyckel && Math.hypot(o.x - ex, o.y - ey) < 22)) return;
      sedda.push({ nyckel, x: ex, y: ey });
      let el = this.kantPilar[n];
      if (!el) {
        el = document.createElement("div");
        el.innerHTML = '<span class="spets"></span><span class="tecken"></span>';
        this.kant.appendChild(el);
        this.kantPilar.push(el);
      }
      el.hidden = false;
      const a = Math.atan2(dy, dx);
      el.style.left = ex + "px";
      el.style.top = ey + "px";
      el.style.color = q.farg;
      const spets = el.firstChild as HTMLElement, tecken = el.lastChild as HTMLElement;
      spets.style.transform = "translate(-50%, -50%) rotate(" + a + "rad)";
      if (q.form) tecken.innerHTML = `<svg viewBox="-13 -13 26 26" width="12" height="12"><path fill="currentColor" d="${q.form}"/></svg>`;
      else tecken.textContent = q.tecken;
      tecken.style.transform = "translate(calc(-50% + " + -Math.cos(a) * 14 + "px), calc(-50% + " + -Math.sin(a) * 14 + "px))";
      n++;
    });
    for (let i = n; i < this.kantPilar.length; i++) this.kantPilar[i].hidden = true;
  }
}
