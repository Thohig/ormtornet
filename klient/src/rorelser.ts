// Figurernas rörelser för det de gjorde under rundan: hela figurens
// rörelse här, och armarnas och benens i Figur.gor (modeller.ts). Kartan
// (karta.ts) och skisssidan (klient/skiss/valt.ts) spelar dem.
import * as THREE from "three";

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

