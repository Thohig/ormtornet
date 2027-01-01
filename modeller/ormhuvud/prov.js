// Skissidan för ormens utseende: dagens orm och varianterna ur bygg.py.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { orm } from "./bygge/modeller.js";

const val = new URLSearchParams(location.search);
const lage = { orm: val.get("orm") || "sover", vy: val.get("vy") || "nara", tid: val.has("tid") ? +val.get("tid") : null };

const rita = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
rita.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
rita.setClearColor(0x0f0c09);
rita.shadowMap.enabled = true;
rita.shadowMap.type = THREE.PCFShadowMap;
rita.setScissorTest(true);
document.body.prepend(rita.domElement);

const KONTUR = new THREE.MeshBasicMaterial({ color: 0x0a0806, side: THREE.BackSide });
KONTUR.onBeforeCompile = (s) => {
  s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", "vec3 transformed = position + normalize(normal) * 0.010;");
};

// guldhog är högen i karta.ts.
function guldhog() {
  const g = new THREE.Group(), mat = new THREE.MeshLambertMaterial({ color: 0xe8b84a, emissive: 0x2a1c00 });
  let s = 3;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let lager = 0; lager < 5; lager++) {
    const rad = 0.9 - lager * 0.17;
    for (let i = 0; i < 12 - lager * 2; i++) {
      const a = rnd() * Math.PI * 2, d = rnd() * rad;
      const m = new THREE.CylinderGeometry(0.16, 0.16, 0.05, 10);
      m.rotateX((rnd() - 0.5) * 0.6);
      m.rotateZ((rnd() - 0.5) * 0.6);
      m.translate(Math.cos(a) * d, 0.03 + lager * 0.08 + rnd() * 0.03, Math.sin(a) * d);
      const o = new THREE.Mesh(m, mat);
      o.castShadow = o.receiveShadow = true;
      g.add(o);
    }
  }
  return g;
}

function kammare() {
  const scen = new THREE.Scene();
  const sol = new THREE.DirectionalLight(0xc8d2ea, 1.25);
  sol.position.set(-10, 22, -4);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  sol.shadow.bias = -0.0006;
  Object.assign(sol.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 60 });
  const guld = new THREE.PointLight(0xffc94a, 6, 10, 2);
  guld.position.set(0, 1.6, 0);
  const fackla = new THREE.PointLight(0xffa64a, 9, 12, 1.5);
  fackla.position.set(1.2, 2.6, 2.4);
  scen.add(sol, guld, fackla, new THREE.HemisphereLight(0x9a9284, 0x0c0a08, 0.8));
  const golv = new THREE.Mesh(new THREE.BoxGeometry(8, 0.2, 8), new THREE.MeshLambertMaterial({ color: 0x5a5046 }));
  golv.position.y = -0.1;
  golv.receiveShadow = true;
  const hog = guldhog();
  const o = orm();
  scen.add(golv, hog, o.grupp);
  return { scen, orm: o, efter: () => {} };
}

// byt lägger delarna ur Blender på dagens huvud. Koden rör fortfarande de
// gamla delarna; de syns inte, och de nya följer dem.
function byt(k, glb) {
  const [ringar, huvud] = k.orm.grupp.children.filter((c) => c.type === "Group");
  const halsen = k.orm.grupp.children.find((c) => c.isMesh);
  const [skalle, kake, tunga, lock, oga] = huvud.children;
  k.orm.grupp.traverse((m) => m.layers.disableAll());
  const ny = {};
  glb.scene.traverse((m) => {
    if (!m.isMesh) return;
    m.material = new THREE.MeshLambertMaterial({ map: m.material.map });
    m.castShadow = true;
    m.receiveShadow = true;
    ny[m.name.split("_").pop()] = m;
  });
  for (const m of Object.values(ny)) {
    if (!/_(tunga|ogon|lock)$/.test(m.name)) m.add(new THREE.Mesh(m.geometry, KONTUR));
  }
  ny.ogon.material = new THREE.MeshBasicMaterial({ map: ny.ogon.material.map });
  ny.kake.position.set(0, 0, 0);
  ny.tunga.position.set(0, 0, 0);
  const tunghall = new THREE.Group();
  tunghall.position.copy(tunga.position).add(new THREE.Vector3(0, -0.012, -0.04));
  tunghall.add(ny.tunga);
  kake.add(ny.kake);
  huvud.add(ny.skalle, tunghall, ny.ogon, ny.lock);
  ringar.add(ny.kropp);
  if (ny.pynt) ringar.add(ny.pynt);
  halsen.add(ny.hals);
  k.efter = () => {
    ny.tunga.visible = tunga.visible;
    ny.ogon.visible = oga.visible;
    ny.lock.visible = lock.visible;
  };
}

const ORMAR = [["", "A. I dag"], ["gron", "B. Den gröna"], ["gammal", "C. Den gamla och ärrade"], ["benvit", "D. Den benvita"], ["svart", "E. Den svarta"], ["horn", "F. Den hornprydda"]];
const laddare = new GLTFLoader();
const sidor = await Promise.all(ORMAR.map(async ([id, namn]) => {
  const k = kammare();
  if (id) byt(k, await laddare.loadAsync(id + ".glb?" + Date.now()));
  const text = document.createElement("div");
  text.className = "rubrik";
  text.textContent = namn;
  document.body.append(text);
  return { ...k, efter: () => k.efter(), text };
}));

const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 400);
const VYER = { nara: ["Nära", 0.75, 0.62], kammaren: ["Som i spelet", 1.9, 0.5], fram: ["Framifrån", 0.75, 0.62], sidan: ["Från sidan", 0.75, 0.62] };
const FRAN = { fram: [30, 7, 30], sidan: [30, 6, -24] };
const LAGEN = { sover: ["Sover", 0], orolig: ["Orolig i sömnen", 2], vaknar: ["Vaknar", 0] };

function knappar() {
  const b = document.getElementById("knappar");
  b.replaceChildren();
  const ny = (text, vald, gor) => {
    const k = document.createElement("button");
    k.textContent = text;
    k.className = vald ? "vald" : "";
    k.onclick = () => { gor(); start = performance.now(); knappar(); };
    b.append(k);
  };
  for (const [id, [t]] of Object.entries(LAGEN)) ny(t, lage.orm === id, () => (lage.orm = id));
  for (const [id, [t]] of Object.entries(VYER)) ny(t, lage.vy === id, () => (lage.vy = id));
}
let start = performance.now();
knappar();

function bild() {
  const w = innerWidth, h = innerHeight, b = Math.floor(w / 3), hh = Math.floor(h / 2);
  rita.setSize(w, h);
  const t = lage.tid ?? performance.now() - start;
  const [, hojd, y] = VYER[lage.vy];
  const vaknar = lage.orm === "vaknar", sov = LAGEN[lage.orm][1];
  const upp = vaknar && lage.vy !== "kammaren" ? 0.35 : 0;
  const halv = hojd + upp * 0.6;
  Object.assign(cam, { left: (-halv * b) / hh, right: (halv * b) / hh, top: halv, bottom: -halv });
  cam.updateProjectionMatrix();
  const mal = lage.vy === "kammaren" ? new THREE.Vector3(0, y, 0) : new THREE.Vector3(0.35, y + upp, 0.35);
  cam.position.copy(mal).add(new THREE.Vector3(...(FRAN[lage.vy] || [30, 26, 30])));
  cam.lookAt(mal);
  sidor.forEach((s, i) => {
    // Uppvaknandet går om från början med en paus emellan.
    s.orm.steg(t, sov, vaknar ? t % 4500 : Infinity);
    s.efter();
    const x = (i % 3) * b, rad = Math.floor(i / 3);
    Object.assign(s.text.style, { left: x + "px", top: rad * hh + 12 + "px", width: b + "px" });
    const ruta = [x, (1 - rad) * hh, b - 2, hh - 2];
    rita.setViewport(...ruta);
    rita.setScissor(...ruta);
    rita.render(s.scen, cam);
  });
}
rita.setAnimationLoop(bild);
window.prov = { lage, knappar, bild };
