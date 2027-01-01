// Skissidan för de fem förslagen. Varje ruta är spelets karta med ett eget
// exemplar av modulen, så att en ändring i en ruta inte syns i de andra.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const S = 6, RUM = 4;
const FARGER = ["#ffcc66", "#66e0ff", "#ff7a9a", "#9dff7a", "#c9a0ff", "#ff9a3c", "#3fd0b0", "#f2f2f2"];
const FORMER = ["M-8.5 0A8.5 8.5 0 1 0 8.5 0A8.5 8.5 0 1 0-8.5 0Z", "M0-10L10.5 8.5H-10.5Z", "M-9.3-9.3H9.3V9.3H-9.3Z", "M0-11.5L7.5 0L0 11.5L-7.5 0Z", "M0-11.5L2.9-4L10.9-3.5L4.7 1.5L6.8 9.3L0 5L-6.8 9.3L-4.7 1.5L-10.9-3.5L-2.9-4Z", "M-3.6-10.5H3.6V-3.6H10.5V3.6H3.6V10.5H-3.6V3.6H-10.5V-3.6H-3.6Z"];
const KLASSER = ["legoknekt", "tjuv", "ortkvinna", "kartritare", "ormtjusare", "pilgrim"];

const DELAR = {
  ljus: {
    namn: "1. Ljusare figurer", zoom: 1.35,
    om: "Ett svagt ljus från kamerans håll, bara på figurerna. Tornet är lika mörkt som i dag.",
    val: { strid: ["Strid", { antal: 4, varelse: "fjallvakt", rum: { in: ["pelare"] } }], alla: ["Alla sex klasser", { antal: 6, rum: { in: ["tunnor"] } }] },
    rutor: [["A. I dag", "", {}], ["B. Svagt", "", { ljus: 0.35 }], ["C. Mellan", "", { ljus: 0.7 }], ["D. Starkt", "", { ljus: 1.15 }]],
  },
  tjuvorm: {
    namn: "2. Tjuvormen", zoom: 0.14, mitt: [-0.10, 0.02],
    om: "En egen orm med mynt i munnen. Förslagen vajar bara; rörelserna görs när en är vald.",
    val: { ensam: ["Ensam", { antal: 0, varelse: "tjuvorm" }], strid: ["Med vandrare", { antal: 4, varelse: "tjuvorm" }, 1.35] },
    rutor: [["A. I dag", "ormynglets figur, mörkare", {}], ["B. Den slanka", "blågrön med guldstrimma", { orm: "slank" }], ["C. Den med huva", "lila, breder ut nacken", { orm: "huva" }], ["D. Den som samlar", "halsband, och en hög byte i ringarna", { orm: "byte" }]],
  },
  hog: {
    namn: "3. Guldhögen", zoom: 0.95,
    om: "Tunna mynt i stället för grova skivor. I B, C och D ligger första vandrarens färgmärke bredvid figuren, så att det inte hamnar över ormen.",
    val: { vandrare: ["Med vandrare", { antal: 4, rum: { k: "kammare" } }], tom: ["Utan vandrare", { antal: 0, rum: { k: "kammare" } }] },
    rutor: [["A. I dag", "", {}], ["B. Bara mynt", "", { hog: "mynt" }], ["C. Skatten", "med krona, bägare och ädelstenar", { hog: "skatten" }], ["D. Överflöd", "med kista, svärd och fler mynt på golvet", { hog: "overflod" }]],
  },
  mobler: {
    namn: "4. Möblerna", zoom: 0.62, mitt: [-0.33, -0.33], tva: true,
    om: "Samma platser och ungefär samma mått som i dag. Varje möbel har 1 100–1 900 trianglar.",
    val: { ett: ["Trappan och brunnen", { antal: 0, rum: { in: ["trappa", "brunn"] } }], tva: ["Ässjan och altaret", { antal: 0, rum: { in: ["assja", "altare"] } }], folk: ["Med vandrare", { antal: 4, rum: { in: ["assja", "altare"] } }] },
    rutor: [["A. I dag", "", {}], ["B. Ur Blender", "", { mobler: true }]],
  },
  upp: {
    namn: "5. Varelserna som dyker upp", zoom: 1.0,
    om: "Varelsen dyker upp var fjärde sekund. Rörelsen finns redan i spelet; förslagen gör ögonblicket tydligare.",
    val: { krypare: ["Ur golvet", { antal: 2, varelse: "krypare" }], benvaktare: ["Reser sig", { antal: 2, varelse: "benvaktare" }], gallgast: ["Tonar fram", { antal: 2, varelse: "gallgast" }] },
    rutor: [["A. I dag", "1,3 sekunder", {}], ["B. Damm", "1,3 sekunder, damm och grus", { upp: "damm" }], ["C. Skugga först", "2 sekunder, en mörk fläck växer på golvet", { upp: "skugga", ms: 2000 }], ["D. Skugga och damm", "2 sekunder", { upp: "bada", ms: 2000 }]],
  },
};

const fraga = new URLSearchParams(location.search);
let del = DELAR[fraga.get("del")] ? fraga.get("del") : "ljus";
let valt = fraga.get("val");

const laddare = new GLTFLoader(), filer = new Map();
const hamta = (namn) => {
  if (!filer.has(namn)) filer.set(namn, laddare.loadAsync(`/modeller/forslag/${namn}.glb`));
  return filer.get(namn);
};
const KONTUR = new THREE.MeshBasicMaterial({ color: 0x16110c, side: THREE.BackSide });
KONTUR.onBeforeCompile = (s) => {
  s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", "vec3 transformed = position + normalize(normal) * 0.010;");
};
// modell ger en egen kopia av ett förslag ur Blender, med kartans material.
async function modell(namn, kontur) {
  const g = (await hamta(namn)).scene.clone(true), delar = [];
  g.traverse((o) => o.isMesh && delar.push(o));
  for (const o of delar) {
    const map = o.material.map, lyser = /glod|oga/.test(o.name);
    o.material = lyser ? new THREE.MeshBasicMaterial({ map }) : new THREE.MeshLambertMaterial({ map, emissiveMap: map, emissive: namn.startsWith("hog") ? 0x4a4030 : o.name.includes("byte") ? 0x807050 : 0x15130f });
    o.castShadow = !lyser;
    o.receiveShadow = true;
    if (kontur && !lyser) o.add(new THREE.Mesh(o.geometry, KONTUR));
  }
  return g;
}

// Ljuset från kameran: starkast där ytan vetter mot den som tittar.
function lys(m, styrka) {
  const forr = m.onBeforeCompile, nyckel = m.customProgramCacheKey();
  m.onBeforeCompile = function (s, r) {
    forr.call(this, s, r);
    s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `outgoingLight += diffuseColor.rgb * ${styrka.toFixed(2)} * (0.25 + 0.75 * clamp(normal.z, 0.0, 1.0));\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => nyckel + "lys" + styrka;
}

const D = () => DELAR[del];
const scen = () => D().val[valt] || Object.values(D().val)[0];
const rum = (x, y, o = {}) => ({ x, y, d: [true, true, true, true], k: "rum", exit: -1, name: "", in: [], ...o });
let runda = 1;

function lage(o) {
  const s = scen()[1], r = { ...s.rum };
  if (o.mobler) r.in = [];
  const upp = del === "upp";
  return {
    you: 1, size: 9, level: 0, reveal: false, phase: "spel", round: runda, sleep: 0, dark: 0, foremal: [],
    rooms: [rum(RUM, RUM, r), rum(4, 3, { in: ["hylla"] }), rum(3, 4, { in: ["bank"] }), rum(5, 4, { in: ["lyktor"] }), rum(4, 5, { in: ["bord"] })],
    players: Array.from({ length: s.antal }, (_, i) => ({ id: i + 1, slot: i, x: RUM, y: RUM, online: true, status: "inne", hidden: false, klassId: KLASSER[i], klassModell: {}, tillstand: [] })),
    monsters: s.varelse && !(upp && runda % 2) ? [{ id: upp ? runda : 1, name: "", glyph: "?", typ: s.varelse, ny: upp, modell: { storlek: s.varelse === "tjuvorm" ? 0.85 : 1 }, x: RUM, y: RUM }] : [],
  };
}

const rutor = await Promise.all([0, 1, 2, 3].map(async (i) => {
  const fig = document.createElement("figure");
  fig.innerHTML = `<div class="karta"><canvas></canvas></div><figcaption></figcaption>`;
  document.querySelector("main").append(fig);
  const mod = await import(`./bygge/karta.js?ruta=${i}`);
  const el = fig.firstChild, mitt = () => D().mitt || [0, 0];
  mod.modeller.laddaFigurer(() => {}, "/web/iso/modeller/");
  const karta = mod.skapa(el.firstChild, {
    utsnitt: () => { const n = D().zoom * (scen()[2] || 1); const [x, y] = scen()[2] ? [0, 0] : mitt(); return { x: RUM + 0.5 + x - n / 2, y: RUM + 0.5 + y - n / 2, w: n, h: n }; },
    fokus: () => { const [x, y] = scen()[2] ? [0, 0] : mitt(); return { x: RUM + x, y: RUM + y }; }, farger: FARGER, former: FORMER,
  });
  karta.visa(true);
  // Facklan står kvar i rummet även när skissen tittar åt sidan.
  const fackla = karta.fackla.position;
  fackla.set = () => fackla.copy({ x: (RUM + 0.5) * S, y: 2.6, z: (RUM + 0.5) * S });
  return { mod, karta, text: fig.lastChild, extra: new THREE.Group(), o: {} };
}));

// Damm och skugga kring en varelse som dyker upp.
const dammMat = () => new THREE.MeshLambertMaterial({ color: 0x8a7c68, transparent: true, opacity: 0.6, depthWrite: false });
function effekt(r, hall) {
  const g = new THREE.Group(), korn = [];
  if (r.o.upp !== "skugga") {
    for (let i = 0; i < 30; i++) {
      const grus = i % 3 === 0, m = new THREE.Mesh(new THREE.IcosahedronGeometry(grus ? 0.055 : 0.15, grus ? 0 : 1), grus ? new THREE.MeshLambertMaterial({ color: 0x6d665c, flatShading: true }) : dammMat());
      m.userData = { a: i * 2.4, v: 0.5 + ((i * 7) % 10) / 14, grus };
      korn.push(m);
      g.add(m);
    }
  }
  let flack = null;
  if (r.o.upp !== "damm") {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const x = c.getContext("2d"), t = x.createRadialGradient(32, 32, 4, 32, 32, 32);
    t.addColorStop(0, "rgba(0,0,0,1)"); t.addColorStop(0.65, "rgba(0,0,0,.85)"); t.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = t; x.fillRect(0, 0, 64, 64);
    flack = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    flack.rotation.x = -Math.PI / 2;
    flack.position.y = 0.03;
    g.add(flack);
  }
  hall.add(g);
  const start = performance.now();
  return (nu) => {
    const ms = r.o.ms || 1300, f = (nu - start) / ms;
    korn.forEach((m) => {
      const { a, v, grus } = m.userData, k = Math.max(0, f - (flack ? 0.35 : 0.05)) * 1.5;
      m.visible = k > 0 && k < 1;
      const ut = 0.35 + v * (1 - (1 - k) ** 2);
      m.position.set(Math.cos(a) * ut, grus ? 0.05 + v * 3.2 * k * (1 - k) : 0.1 + 0.45 * v * k, Math.sin(a) * ut);
      if (!grus) { m.scale.setScalar(0.6 + 1.5 * k); m.material.opacity = 0.5 * (1 - k); }
    });
    if (flack) {
      flack.scale.setScalar(0.2 + 0.8 * Math.min(1, f * 2.2));
      flack.material.opacity = Math.max(0, Math.min(1, f * 4, (1.35 - f) * 2.5));
    }
    if (f > 1.6) { hall.remove(g); return false; }
    return true;
  };
}

// Ändringarna läggs på varje bildruta, eftersom kartan bygger om sig själv.
function andra(r, nu) {
  const { karta, o } = r;
  if (o.ljus) karta.figurer.traverse((m) => {
    if (!m.isMesh || !m.material.isMeshLambertMaterial || m.material.userData.lys === o.ljus) return;
    if (!m.material.map) return; // sockeln
    m.material = m.material.clone();
    lys(m.material, o.ljus);
    m.material.userData.lys = o.ljus;
  });
  const varelse = [...karta.aktorer].find(([id]) => id[0] === "m")?.[1];
  if (o.orm && varelse) karta.figurer.traverse((m) => {
    if (!m.userData.modell || m.userData.bytt) return;
    let min = false;
    varelse.hall.traverse((x) => (min ||= x === m));
    if (!min) return;
    m.userData.bytt = true;
    modell("tjuvorm-" + o.orm, true).then((g) => {
      m.userData.modell.children.forEach((c) => (c.visible = false));
      g.scale.setScalar(0.95);
      m.userData.modell.add(g);
      r.orm = g;
    });
  });
  if (r.orm) { r.orm.rotation.z = Math.sin(nu / 900) * 0.035; r.orm.rotation.y = Math.sin(nu / 1700) * 0.14; }
  if (o.hog) {
    karta.torn.children.forEach((m) => { if (m.isMesh && m.userData.egen && m.material.color?.getHex() === 0xe8b84a) m.visible = false; });
    const forst = karta.aktorer.get("v1");
    if (forst?.form) forst.form.children[0].position.set(-0.78, 0.022, 0.1);
  }
  if (o.upp && varelse && r.sedd !== varelse) { r.sedd = varelse; r.effekt = effekt(r, varelse.hall); }
  if (r.effekt && !r.effekt(nu)) r.effekt = null;
}

async function stall() {
  document.querySelector("main").className = D().tva ? "tva" : "";
  const min = del + valt;
  rutor.forEach(async (r, i) => {
    const ruta = D().rutor[i];
    r.karta.visa(!!ruta);
    r.extra.clear();
    r.orm = r.effekt = r.sedd = null;
    if (!ruta) return;
    r.o = ruta[2];
    r.mod.rorelser.RORELSE_MS.upp = r.o.ms || 1300;
    r.text.innerHTML = `<b>${ruta[0]}</b>${ruta[1]}`;
    // En tom karta först, så att figurerna byggs om utan förra delens ändringar.
    r.karta.visaTillstand({ ...lage(r.o), players: [], monsters: [] });
    r.karta.visaTillstand(lage(r.o));
    r.karta.scene.add(r.extra);
    const namn = r.o.hog ? ["hog-" + r.o.hog] : r.o.mobler ? scen()[1].rum.in : [];
    for (const n of namn) {
      const g = await modell(n, false);
      if (min !== del + valt) return;
      const m = r.o.hog ? S / 2 : 0;
      g.position.set(RUM * S + m, 0, RUM * S + m);
      r.extra.add(g);
    }
  });
  document.getElementById("om").textContent = D().om;
  const knappar = (id, lista, vald, gor) => document.getElementById(id).replaceChildren(...lista.map(([k, t]) => {
    const b = document.createElement("button");
    b.textContent = t;
    b.className = k === vald ? "vald" : "";
    b.onclick = () => { gor(k); stall(); };
    return b;
  }));
  knappar("delar", Object.entries(DELAR).map(([k, d]) => [k, d.namn]), del, (k) => { del = k; valt = Object.keys(D().val)[0]; });
  knappar("val", Object.entries(D().val).map(([k, v]) => [k, v[0]]), valt, (k) => (valt = k));
}
if (!D().val[valt]) valt = Object.keys(D().val)[0];
stall();

setInterval(() => {
  if (del !== "upp") return;
  runda++;
  rutor.forEach((r) => r.karta.visaTillstand(lage(r.o)));
}, 2000);
(function bild(nu) {
  rutor.forEach((r) => andra(r, performance.now()));
  requestAnimationFrame(bild);
})();
window.skiss = { rutor, THREE };
