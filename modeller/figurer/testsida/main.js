// Testsidan för Legoknekten ur Blender: spelets kamera och ljus
// (klient/src/karta.ts), rörelserna med mjuka övergångar och tiderna ur
// klient/src/rorelser.ts, spelarfärgen och 30 figurer för bildfrekvensen.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import * as SkeletonUtils from "three/addons/utils/SkeletonUtils.js";

// Figurerna i export/<id>/<id>.glb (skript/forbered.sh).
const FIGURER = [
  ["legoknekten", "Legoknekten"], ["tjuven", "Tjuven"], ["ortkvinnan", "Örtkvinnan"],
  ["kartritaren", "Kartritaren"], ["ormtjusaren", "Ormtjusaren"], ["pilgrimen", "Pilgrimen"],
  ["blekkryparen", "Blekkryparen"], ["ormynglet", "Ormynglet"], ["fjallvakten", "Fjällvakten"],
  ["gallgasten", "Gallgasten"], ["benvaktaren", "Benväktaren"], ["fladdrarna", "Fladdrarna"],
  ["fjallhunden", "Fjällhunden"], ["ruvaren", "Ruvaren"],
];
const ORDNING = ["vila", "ga", "anfall", "traffad", "ta", "sok", "drick", "garden", "fast", "dod", "upp"];
const LOOPAR = new Set(["vila", "ga"]);
// RORELSE_MS i rorelser.ts, och DOD_MS i karta.ts.
const MS = { anfall: 650, traffad: 520, ta: 800, sok: 800, drick: 900, garden: 2400, fast: 2000, dod: 1300, upp: 1300 };
const FARGER = ["#ffcc66", "#66e0ff", "#ff7a9a", "#9dff7a", "#c9a0ff", "#ff9a3c", "#3fd0b0", "#f2f2f2"];
const ar_spelarfarg = (m) => m.name.endsWith(" spel spelarfarg");
const FRAN = new THREE.Vector3(30, 26, 30).normalize();
const SOL = new THREE.Vector3(-10, 22, -4);
const S = 6; // ett rum

// ---- Renderaren, scenen och ljuset som i spelet ----
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setClearColor(0x0f0c09);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 400);
const sol = new THREE.DirectionalLight(0xc8d2ea, 1.25);
sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048);
sol.shadow.bias = -0.0006;
Object.assign(sol.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 80 });
const fackla = new THREE.PointLight(0xffa64a, 34, 12, 1.5);
const himmel = new THREE.HemisphereLight(0x9a9284, 0x0c0a08, 0.8);
scene.add(sol, sol.target, fackla, himmel);

// Golvet: tre gånger tre rum, med fogar.
const golv = new THREE.Group();
const sten = new THREE.MeshLambertMaterial({ color: 0x5a5046 });
const fog = new THREE.MeshLambertMaterial({ color: 0x2a241e });
for (let x = -1; x <= 1; x++)
  for (let z = -1; z <= 1; z++) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(S - 0.08, 0.2, S - 0.08), (x + z) % 2 ? fog : sten);
    p.position.set(x * S, -0.1, z * S);
    p.receiveShadow = true;
    golv.add(p);
  }
scene.add(golv);

// ---- Läget ----
let mall = null; // gltf.scene
let klipp = {};
let figurer = []; // { rot, mixer, aktiv, spelar, slag }
let farg = FARGER[0];
let fade = 0.2;
let zoom = 3.5;
let vrid = 0;
let normalStyrka = 1;
const $ = (id) => document.getElementById(id);

const loader = new GLTFLoader();
let antal = 1;
let bredd = 1;
function ladda(id) {
  loader.load(`../export/${id}/${id}.glb`, (gltf) => {
    figurer.forEach((f) => {
      f.mixer.stopAllAction();
      scene.remove(f.rot);
    });
    figurer = [];
    lambertCache.clear();
    mall = gltf.scene;
    klipp = {};
    gltf.animations.forEach((a) => (klipp[a.name] = a));
    forbered(gltf);
    byggRorelser();
    visa(antal);
  }, undefined, (e) => ($("matt").textContent = "Kunde inte ladda " + id + ": " + e.message));
}

function forbered(gltf) {
  mall.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
      o.frustumCulled = false; // rörelserna går utanför vilans gränser
    }
  });
  info.trianglar = 0;
  mall.traverse((o) => o.isMesh && (info.trianglar += o.geometry.index.count / 3));
  info.ben = 0;
  mall.traverse((o) => o.isBone && info.ben++);
  info.klipp = gltf.animations.map((a) => `${a.name} ${a.duration.toFixed(2)}s`).join(", ");
  const box = new THREE.Box3().setFromObject(mall);
  const st = box.getSize(new THREE.Vector3());
  bredd = Math.max(st.x, st.z);
  info.hojd = st.y;
}

// Standard (glTF) eller Lambert som spelets figurer, med samma bilder,
// glöden och genomskinligheten.
function lambert(m) {
  return new THREE.MeshLambertMaterial({
    name: m.name, map: m.map, normalMap: m.normalMap, color: m.color.clone(),
    emissive: m.emissive.clone(), emissiveIntensity: m.emissiveIntensity,
    transparent: m.transparent, opacity: m.opacity, depthWrite: m.depthWrite,
  });
}
const lambertCache = new Map();
function material(m) {
  let ut = m;
  if ($("lambert").checked) {
    if (!lambertCache.has(m.uuid)) {
      lambertCache.set(m.uuid, lambert(m));
    }
    ut = lambertCache.get(m.uuid);
  }
  return ut;
}

function nyFigur(fargen) {
  const rot = SkeletonUtils.clone(mall);
  const fig = { rot, mixer: new THREE.AnimationMixer(rot), aktiv: null, slag: "", spelar: [], bas: [] };
  rot.traverse((o) => {
    if (!o.isMesh) return;
    if (ar_spelarfarg(o.material)) {
      o.userData.standard = o.material.clone();
      fig.spelar.push(o);
    } else {
      o.userData.standard = o.material;
      fig.bas.push(o);
    }
  });
  satMaterial(fig, fargen);
  fig.mixer.addEventListener("finished", (e) => {
    if (fig.slag !== "dod") spela(fig, fig.loop || "vila");
  });
  scene.add(rot);
  return fig;
}

function satMaterial(fig, fargen) {
  fig.farg = fargen;
  const lam = $("lambert").checked;
  const platt = $("platt").checked;
  for (const o of fig.bas) {
    o.material = material(o.userData.standard);
  }
  for (const o of fig.spelar) {
    // Spelarfärgen är eget material per figur, så varje figur får sin färg.
    const std = o.userData.standard;
    std.color.set(fargen);
    if (lam) {
      if (!o.userData.lambert) o.userData.lambert = lambert(std);
      o.userData.lambert.color.set(fargen);
      o.material = o.userData.lambert;
    } else o.material = std;
  }
  for (const o of [...fig.bas, ...fig.spelar]) {
    const m = o.material;
    if (m.normalScale) m.normalScale.set(normalStyrka, normalStyrka);
    if (m.flatShading !== platt) {
      m.flatShading = platt;
      m.needsUpdate = true;
    }
  }
}

function spela(fig, slag) {
  const c = klipp[slag];
  if (!c) return;
  const a = fig.mixer.clipAction(c);
  a.reset();
  a.enabled = true;
  a.setEffectiveWeight(1);
  if (LOOPAR.has(slag)) {
    a.setLoop(THREE.LoopRepeat, Infinity);
    a.timeScale = 1;
    fig.loop = slag;
  } else {
    a.setLoop(THREE.LoopOnce, 1);
    a.clampWhenFinished = true;
    a.timeScale = MS[slag] ? (c.duration * 1000) / MS[slag] : 1;
  }
  a.play();
  if (fig.aktiv && fig.aktiv !== a) fig.aktiv.crossFadeTo(a, fade, false);
  fig.aktiv = a;
  fig.slag = slag;
}

// ---- Fästpunkterna: en liten kula och axlar på varje faste_*-ben ----
const fasteKula = new THREE.SphereGeometry(0.045, 10, 8);
const fasteMat = new THREE.MeshBasicMaterial({ color: 0xff3a3a, depthTest: false });
function visaFasten(fig, pa) {
  fig.rot.traverse((o) => {
    if (!o.isBone || !o.name.startsWith("faste_")) return;
    let m = o.getObjectByName("markor_" + o.name);
    if (!m && pa) {
      m = new THREE.Group();
      m.name = "markor_" + o.name;
      const k = new THREE.Mesh(fasteKula, fasteMat);
      k.renderOrder = 10;
      m.add(k, new THREE.AxesHelper(0.18));
      o.add(m);
    }
    if (m) m.visible = pa;
  });
}

// ---- En figur eller trettio ----
function visa(n) {
  antal = n;
  figurer.forEach((f) => {
    f.mixer.stopAllAction();
    scene.remove(f.rot);
  });
  figurer = [];
  if (antal === 1) {
    const f = nyFigur(farg);
    spela(f, "vila");
    figurer.push(f);
    zoomTill(3.5);
  } else {
    // Sex gånger fem figurer över golvet, med var sin färg och rörelse.
    for (let i = 0; i < antal; i++) {
      const f = nyFigur(FARGER[i % FARGER.length]);
      const x = (i % 6) - 2.5, z = Math.floor(i / 6) - 2;
      const d = Math.max(2.2, bredd + 0.6);
      f.rot.position.set(x * d, 0, z * d);
      f.rot.rotation.y = (i * 0.7) % (Math.PI * 2);
      spela(f, i % 3 === 0 ? "ga" : "vila");
      f.mixer.update(Math.random() * 3);
      figurer.push(f);
    }
    zoomTill(Math.max(9, 4 * Math.max(2.2, bredd + 0.6)));
  }
  figurer.forEach((f) => visaFasten(f, $("fasten").checked));
  $("en").classList.toggle("vald", antal === 1);
  $("trettio").classList.toggle("vald", antal !== 1);
}

function zoomTill(z) {
  zoom = z;
  $("zoom").value = z;
}

// ---- Knapparna ----
function byggRorelser() {
  const r = $("rorelser");
  r.innerHTML = "";
  const slag = Object.keys(klipp).sort((a, b) => ORDNING.indexOf(a) - ORDNING.indexOf(b));
  slag.forEach((s) => {
    const b = document.createElement("button");
    b.textContent = s;
    b.title = MS[s] ? `${MS[s]} ms` : "loopar";
    b.onclick = () => {
      figurer.forEach((f, i) => {
        // Bland trettio startar de lite efter varandra.
        if (figurer.length > 1) setTimeout(() => spela(f, s), i * 40);
        else spela(f, s);
      });
      [...r.children].forEach((k) => k.classList.toggle("vald", k === b && LOOPAR.has(s)));
    };
    r.appendChild(b);
  });
  r.children[0].classList.add("vald");
  $("spelarfarg").hidden = !figurer.some((f) => f.spelar.length) && !mallHarSpelarfarg();
}

function mallHarSpelarfarg() {
  let ja = false;
  mall.traverse((o) => o.isMesh && ar_spelarfarg(o.material) && (ja = true));
  return ja;
}

function byggKnappar() {
  const val = $("figur");
  FIGURER.forEach(([id, namn]) => val.add(new Option(namn, id)));
  val.onchange = () => ladda(val.value);
  const fg = $("farger");
  FARGER.forEach((c, i) => {
    const b = document.createElement("button");
    b.className = "farg" + (i === 0 ? " vald" : "");
    b.style.background = c;
    b.title = c;
    b.onclick = () => {
      farg = c;
      [...fg.children].forEach((k) => k.classList.toggle("vald", k === b));
      if (figurer.length === 1) satMaterial(figurer[0], c);
      else figurer.forEach((f) => satMaterial(f, c));
    };
    fg.appendChild(b);
  });
}
byggKnappar();
ladda(FIGURER[0][0]);
$("en").onclick = () => visa(1);
$("trettio").onclick = () => visa(30);
for (const id of ["lambert", "platt"]) $(id).onchange = () => figurer.forEach((f) => satMaterial(f, f.farg));
$("fasten").onchange = () => figurer.forEach((f) => visaFasten(f, $("fasten").checked));
$("skuggor").onchange = () => {
  sol.castShadow = $("skuggor").checked;
};
$("normal").oninput = () => {
  normalStyrka = +$("normal").value;
  $("normalv").textContent = normalStyrka.toFixed(2);
  figurer.forEach((f) => satMaterial(f, f.farg));
};
$("zoom").oninput = () => (zoom = +$("zoom").value);
$("vrid").oninput = () => (vrid = (+$("vrid").value * Math.PI) / 180);
$("fade").oninput = () => {
  fade = +$("fade").value;
  $("fadev").textContent = fade.toFixed(2) + " s";
};

// ---- Bildfrekvensen ----
const info = { trianglar: 0, ben: 0, klipp: "" };
let rutor = 0, sedan = performance.now(), fps = 0, varst = 0, langst = 0;

function storlek() {
  renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener("resize", storlek);
storlek();

const klocka = new THREE.Clock();
function ruta() {
  const dt = klocka.getDelta();
  const t = performance.now();
  langst = Math.max(langst, dt);
  figurer.forEach((f) => {
    f.mixer.update(dt);
    if (figurer.length === 1) f.rot.rotation.y = vrid;
  });

  // Kameran som i spelet: från FRAN, ortografisk, mitt på golvet.
  const mitt = new THREE.Vector3(0, figurer.length === 1 ? 1.0 : 0.3, 0);
  cam.position.copy(mitt).addScaledVector(FRAN, 150);
  cam.lookAt(mitt);
  const asp = window.innerWidth / window.innerHeight;
  Object.assign(cam, { left: -zoom * asp, right: zoom * asp, top: zoom, bottom: -zoom });
  cam.updateProjectionMatrix();
  sol.position.copy(mitt).add(SOL);
  sol.target.position.copy(mitt);
  const fladder = 0.82 + 0.1 * Math.sin(t / 97) + 0.08 * Math.sin(t / 41 + 1.3);
  fackla.position.set(0, 2.6, 0);
  fackla.intensity = 34 * fladder;

  renderer.render(scene, cam);
  rutor++;
  if (t - sedan >= 1000) {
    fps = (rutor * 1000) / (t - sedan);
    varst = langst * 1000;
    rutor = 0;
    langst = 0;
    sedan = t;
    const ri = renderer.info.render;
    $("matt").textContent =
      `${fps.toFixed(0)} bilder/s  (längsta ${varst.toFixed(0)} ms)\n` +
      `figurer      ${figurer.length}\n` +
      `ritanrop     ${ri.calls}\n` +
      `trianglar    ${ri.triangles}\n` +
      `per figur    ${info.trianglar} trianglar, ${info.ben} ben\n` +
      `upplösning   ${renderer.domElement.width}×${renderer.domElement.height}`;
  }
  requestAnimationFrame(ruta);
}
requestAnimationFrame(ruta);
// mat ritar n bilder i rad, med rörelserna framåt 1/60 s per bild, och
// väntar in grafikkortet efter varje (readPixels). Det ger tiden per bild
// också när fliken inte syns och requestAnimationFrame är strypt.
function mat(n = 200) {
  const px = new Uint8Array(4);
  const gl = renderer.getContext();
  const t0 = performance.now();
  for (let i = 0; i < n; i++) {
    figurer.forEach((f) => f.mixer.update(1 / 60));
    renderer.render(scene, cam);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  }
  const ms = (performance.now() - t0) / n;
  return { figurer: figurer.length, ms_per_bild: +ms.toFixed(2), bilder_per_s: Math.round(1000 / ms), ritanrop: renderer.info.render.calls };
}
$("mat").onclick = () => {
  const r = mat();
  $("matresultat").textContent = `${r.figurer} figurer: ${r.ms_per_bild} ms per bild, högst ${r.bilder_per_s} bilder/s`;
};
window.legoknekten = { info, figurer: () => figurer, klipp: () => Object.keys(klipp), fps: () => fps, mat };
