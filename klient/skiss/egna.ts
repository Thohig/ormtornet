// De egna figurerna för skisserna (väg B och C i docs/vandrarnas-grafik.md):
// klasserna, varelserna och den mörkare varianten, delade mellan
// vandrarnas-grafik.ts och valt.ts.
import * as THREE from "three";
import * as M from "./modeller-forr";

// Kantljuset: ett svalt ljus snett bakifrån, bara på figuren, räknat i
// samma shader som den målade ytan (malad i modeller.ts).
export function medKantljus(m: THREE.MeshLambertMaterial, kant: boolean): THREE.MeshLambertMaterial {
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

// maladKopia är malad i modeller.ts (som inte exporteras): kanterna
// mörknar, undersidan blir mörkare och topparna fångar ljuset.
export function maladKopia(m: THREE.Material): void {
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

// Nya figurer ritade med spelets egen teknik (enkla former, målad yta,
// kontur och sockel), i tennfigurens proportioner: huvudet en femtedel av
// höjden, klassens kännetecken stora och vandrarens färg på det som syns
// mest uppifrån (manteln, sjalen, turbanen, kappan).
export const NY = {
  hud: 0xeacfae,
  morkt: 0x4a4038,
  lader: 0x8a6440,
  tra: 0x9a7048,
  jarn: 0xb0b4b6,
  linne: 0xeee4cc,
  ort: 0x5f8a3e,
  guld: 0xc9a040,
};
export function nyMat(c: THREE.ColorRepresentation): THREE.MeshLambertMaterial {
  const m = new THREE.MeshLambertMaterial({ color: c, flatShading: true });
  maladKopia(m);
  return m;
}
export function d(g: THREE.BufferGeometry, c: THREE.ColorRepresentation | THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const o = new THREE.Mesh(g, c instanceof THREE.Material ? c : nyMat(c));
  o.position.set(x, y, z);
  o.castShadow = true;
  return o;
}
// lathe ger en rund form ur en profil [radie, höjd] nerifrån och upp.
export function lathe(profil: [number, number][], sidor = 10): THREE.BufferGeometry {
  return new THREE.LatheGeometry(profil.map(([r, h]) => new THREE.Vector2(r, h)), sidor);
}
export function cyl(rt: number, rb: number, h: number, n = 8): THREE.BufferGeometry {
  return new THREE.CylinderGeometry(rt, rb, h, n);
}
export function klot(r: number, n = 10): THREE.BufferGeometry {
  return new THREE.SphereGeometry(r, n, Math.max(6, n - 3));
}
// arm hänger från axeln med armbågen böjd: vinkel framåt och ut åt sidan.
export function arm(farg: THREE.ColorRepresentation, sida: number, fram: number, ut = 0.15, lang = 0.46): THREE.Group {
  const a = new THREE.Group();
  a.position.set(sida * 0.22, 1.08, 0);
  const o = d(cyl(0.06, 0.05, lang, 6), farg, 0, -lang / 2, 0);
  a.add(o);
  a.add(d(klot(0.055, 6), NY.hud, 0, -lang - 0.02, 0));
  a.rotation.set(-fram, 0, sida * ut);
  return a;
}
export function huvud(): THREE.Group {
  const h = new THREE.Group();
  h.name = "huvud";
  h.position.y = 1.36;
  h.add(d(klot(0.17), NY.hud));
  h.add(d(klot(0.028, 5), NY.morkt, -0.06, 0.02, 0.15), d(klot(0.028, 5), NY.morkt, 0.06, 0.02, 0.15));
  return h;
}
export function benpar(farg: THREE.ColorRepresentation, hojd = 0.56): THREE.Group {
  const g = new THREE.Group();
  [-1, 1].forEach((s) => {
    g.add(d(cyl(0.075, 0.065, hojd, 6), farg, s * 0.1, hojd / 2, 0));
    g.add(d(new THREE.BoxGeometry(0.13, 0.07, 0.2), NY.morkt, s * 0.1, 0.035, 0.03));
  });
  return g;
}

// Legoknekten: järnhatt med brätte, vapenrock i ens färg med ett kors,
// rund sköld i ens färg och ett kort svärd.
export function nyLegoknekt(farg: string): THREE.Group {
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
export function nyTjuv(farg: string): THREE.Group {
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
export function nyOrtkvinna(farg: string): THREE.Group {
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
export function nyKartritare(farg: string): THREE.Group {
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
export function nyOrmtjusare(farg: string): THREE.Group {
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
export function nyPilgrim(farg: string): THREE.Group {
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

export const NYA: [string, string, (f: string) => THREE.Group][] = [
  ["legoknekt", "Legoknekten", nyLegoknekt],
  ["tjuv", "Tjuven", nyTjuv],
  ["ortkvinna", "Örtkvinnan", nyOrtkvinna],
  ["kartritare", "Kartritaren", nyKartritare],
  ["ormtjusare", "Ormtjusaren", nyOrmtjusare],
  ["pilgrim", "Pilgrimen", nyPilgrim],
];
export const NYFARGER = ["#c0392b", "#2f7fd0", "#3fa34d", "#e0a030", "#9b59b6", "#e07b39"];

export function nyFigur(gor: (f: string) => THREE.Group, farg: string): M.Figur {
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

// Varelserna omritade efter samma regler som klasserna: former som lutar
// uppåt och fångar facklan, ljusa färger, och det texterna säger om dem
// stort: benen, att den reser sig ur dammet, fjällen och skölden,
// trasorna, revbenen.
export function glod(farg: number, r = 0.035): THREE.Mesh {
  return new THREE.Mesh(klot(r, 6), new THREE.MeshBasicMaterial({ color: farg }));
}
// led ger ett ben i två delar: från roten ut och upp till ett knä, och
// ned till golvet.
export function led(fran: THREE.Vector3, kna: THREE.Vector3, fot: THREE.Vector3, r: number, c: THREE.ColorRepresentation): THREE.Group {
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
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// Det bleka mångbenta: en ledad kropp i tre delar, åtta långa ben med
// knäna högt, och käkar i stället för ögon.
export function nyKrypare(): THREE.Group {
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
export function nyYngel(): THREE.Group {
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
export function nyFjallvakt(): THREE.Group {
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
export function nyGallgast(): THREE.Group {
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
export function nyBenvaktare(): THREE.Group {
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

export const NYA_VARELSER: [string, string, () => THREE.Group][] = [
  ["krypare", "Det bleka mångbenta", nyKrypare],
  ["yngel", "Det långa väsande", nyYngel],
  ["fjallvakt", "Gestalten i fjällrustning", nyFjallvakt],
  ["gallgast", "Den grönaktiga skepnaden", nyGallgast],
  ["benvaktare", "Väsenet av vita ben", nyBenvaktare],
];
export function nyVarelse(gor: () => THREE.Group): M.Figur {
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

// Ett mellanting mellan dagens figurer och KayKit, men mörkare: KayKits
// tydliga kännetecken (figurerna i avsnitt 10 och 11), med längre och
// smalare kroppar, mindre huvuden, en framåtlutning, mattare och mörkare
// färger, blek hud, trasiga fållar, och varelserna större, med tänder,
// taggar och klor. Kantljuset från steg 1 håller dem synliga.
export function dyster(c: THREE.Color, mork: number, matt: number): void {
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  c.setHSL(hsl.h, hsl.s * matt, hsl.l * mork);
}
export const ARGT = new THREE.Color(0xff3a1a);

// morkna gör en figur ur avsnitt 10 eller 11 mörkare. farg är vandrarens
// färg, eller null för en varelse.
export function morkna(inre: THREE.Group, farg: string | null): void {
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
export const TAND = 0xe8e0c8;
export function tagg(x: number, y: number, z: number, rx: number, rz: number, h = 0.16, r = 0.035, c: number = 0x2a2420): THREE.Mesh {
  const o = d(new THREE.ConeGeometry(r, h, 4), c, x, y, z);
  o.rotation.set(rx, 0, rz);
  return o;
}
export const TILLAGG: Record<string, (g: THREE.Group) => void> = {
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

export function morkKlass(gor: (f: string) => THREE.Group, farg: string): M.Figur {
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
export function morkVarelse(typ: string, gor: () => THREE.Group): M.Figur {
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
