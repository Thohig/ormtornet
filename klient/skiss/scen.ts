// Scenerna för skisserna: golvet, ljuset och kameran som på kartan, och en
// renderare som ritar alla vyer på sidan.
import * as THREE from "three";
import * as K from "../src/krita";

export const FRAN = new THREE.Vector3(30, 26, 30).normalize(); // kartans vinkel (karta.ts)

export const KARTA_PPU = 26; // punkter per enhet på zoomen Mellan, ungefär

export interface Vy {
  scen: THREE.Scene;
  kam: THREE.OrthographicCamera;
  ut: HTMLCanvasElement;
  w: number;
  h: number;
  fackla: THREE.PointLight;
  golv: THREE.MeshLambertMaterial;
  rita: (t: number) => void;
}
export const vyer: Vy[] = [];

export function vy(el: HTMLCanvasElement, w: number, h: number, ppu: number, mitt: THREE.Vector3, rita: (t: number) => void = () => {}): Vy {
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
export function niva(v: Vy, n: number): void {
  v.fackla.color.set(n >= 4 ? 0xff5a3a : 0xffa64a);
  v.golv.color.set(n >= 4 ? 0xd08878 : 0xffffff);
}

export const DPR = Math.min(window.devicePixelRatio || 1, 2);
export const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(DPR);
renderer.setClearColor(0x0f0c09);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.setSize(1400, 700);

// #t=1500 i adressen fryser tiden, för att granska en fas i taget.
export const fryst = () => {
  const m = /t=(\d+)/.exec(location.hash);
  return m ? Number(m[1]) : null;
};
let sist = 0;
export function ruta(t: number): void {
  requestAnimationFrame(ruta);
  if (t - sist < 30) return; // högst 33 bilder i sekunden räcker för skisser
  sist = t;
  const f = fryst();
  if (f !== null) t = f;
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
export function synlig(el: HTMLElement): boolean {
  const r = el.getBoundingClientRect();
  return r.bottom > -50 && r.top < window.innerHeight + 50;
}

export function starta(): void {
  requestAnimationFrame(ruta);
}
