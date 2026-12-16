// Figurernas rörelser för det de gjorde under rundan: hela figurens
// rörelse här, och armarnas och benens i Figur.gor (modeller.ts). Kartan
// (karta.ts) och skisssidan (klient/skiss/valt.ts) spelar dem.
import * as THREE from "three";
import * as K from "./krita";

// Hur länge varje rörelse pågår, i millisekunder.
export const RORELSE_MS: Record<string, number> = { anfall: 650, traffad: 520, ta: 800, sok: 800, drick: 900, garden: 2400, fast: 2000, upp: 1300 };

// rorelse ställer modellen (som tittar mot +z) mitt i en rörelse: f går från
// 0 till 1, och s är 0 i början och slutet och 1 mitt i.
export function rorelse(m: THREE.Object3D, slag: string, f: number, t: number): void {
  const s = Math.sin(Math.PI * f);
  switch (slag) {
    case "anfall": // ett utfall framåt
      m.position.z += 0.42 * s;
      m.rotation.x += 0.35 * s;
      break;
    case "traffad": // ett ryck bakåt som skakar
      m.position.z -= 0.2 * s;
      m.position.x += Math.sin(t / 22) * 0.035 * s;
      m.rotation.x -= 0.32 * s;
      break;
    case "ta":
    case "sok": // ner på knä, framåtböjd
      m.position.y -= 0.2 * s;
      m.rotation.x += 0.5 * s;
      break;
    case "drick": // huvudet bakåt
      m.rotation.x -= 0.28 * s;
      break;
    case "garden": // hukar bakom vapnet eller skölden, hela rundan
      m.position.z -= 0.06 * platta(f);
      m.position.y -= 0.04 * platta(f);
      m.rotation.x += 0.12 * platta(f);
      break;
    case "fast": // sliter i benen med små ryck
      m.position.x += Math.sin(t / 45) * 0.035 * platta(f) * (Math.sin(t / 180) > 0 ? 1 : 0.2);
      m.position.y -= 0.06 * platta(f);
      m.rotation.z += Math.sin(t / 70) * 0.06 * platta(f);
      break;
  }
}

// platta är 1 nästan hela rörelsen, med en mjuk början och ett mjukt slut,
// för det figuren gör hela rundan (garden, fast).
function platta(f: number): number {
  return Math.max(0, Math.min(1, f * 6, (1 - f) * 6));
}

// tillstandEffekter visar tillstånden på figuren i hall (steg 4 i
// docs/vandrarnas-grafik.md): gift som gröna bubblor som stiger, ormens
// blick som ett gult sken ovanför huvudet och det klingande guldet som
// gnistor vid bältet.
// Geometrin och materialen delas av alla figurer, så att inget behöver
// släppas när en vandrare går ut ur synen och kommer tillbaka.
let delat: { bubbla: THREE.Material; klot: THREE.BufferGeometry; blick: THREE.SpriteMaterial; pupill: THREE.BufferGeometry; pupillMat: THREE.Material; gnista: THREE.SpriteMaterial } | undefined;
function delade() {
  if (!delat) {
    delat = {
      bubbla: new THREE.MeshBasicMaterial({ color: 0x8ad04a, transparent: true, opacity: 0.8, depthWrite: false }),
      klot: new THREE.SphereGeometry(0.075, 6, 4),
      blick: new THREE.SpriteMaterial({ map: K.sken(), color: 0xffd23a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
      pupill: new THREE.SphereGeometry(0.1, 8, 6),
      pupillMat: new THREE.MeshBasicMaterial({ color: 0xffe14a }),
      gnista: new THREE.SpriteMaterial({ map: K.sken(), color: 0xffe08a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
    };
  }
  return delat;
}

export function tillstandEffekter(hall: THREE.Object3D, effekter: THREE.Group | undefined, vis: string[], t: number): THREE.Group | undefined {
  if (!vis.some((s) => s === "gift" || s === "blick" || s === "guld")) {
    if (effekter) effekter.visible = false;
    return effekter;
  }
  if (!effekter) {
    const g = new THREE.Group();
    const d = delade();
    for (let i = 0; i < 4; i++) {
      const b = new THREE.Mesh(d.klot, d.bubbla);
      b.name = "gift";
      b.userData.i = i;
      g.add(b);
    }
    const blick = new THREE.Sprite(d.blick);
    blick.name = "blick";
    blick.scale.set(1.3, 1.3, 1);
    g.add(blick);
    const pupill = new THREE.Mesh(d.pupill, d.pupillMat);
    pupill.name = "blick";
    pupill.scale.set(1, 0.45, 1);
    g.add(pupill);
    for (let i = 0; i < 5; i++) {
      const sp = new THREE.Sprite(d.gnista);
      sp.name = "guld";
      sp.userData.i = i;
      g.add(sp);
    }
    hall.add(g);
    effekter = g;
  }
  effekter.visible = true;
  effekter.children.forEach((o) => {
    o.visible = vis.includes(o.name);
    const i = (o.userData.i as number) || 0;
    if (o.name === "gift") {
      // Stiger från axlarna och försvinner ovanför huvudet.
      const f = ((t / 1400 + i / 4) % 1 + 1) % 1;
      o.position.set(Math.sin(i * 2.3 + t / 500) * 0.18, 1.5 + f * 0.9, Math.cos(i * 1.7) * 0.12);
      o.scale.setScalar(0.6 + f * 0.8);
    } else if (o.name === "blick") {
      // Ett öga som svävar ovanför huvudet och andas.
      const p = 0.75 + 0.25 * Math.sin(t / 420);
      o.position.set(0, 2.75 + 0.05 * Math.sin(t / 700), 0);
      if (o instanceof THREE.Sprite) o.scale.set(1.3 * p, 1.3 * p, 1);
    } else if (o.name === "guld") {
      // Gnistor runt bältet som blinkar.
      const v = i * 1.26 + t / 900;
      const blink = Math.max(0, Math.sin(t / 160 + i * 2.1));
      o.position.set(Math.sin(v) * 0.32, 0.8 + 0.08 * Math.sin(i * 3.1), Math.cos(v) * 0.32);
      o.scale.setScalar(0.08 + 0.18 * blink);
    }
  });
  return effekter;
}
