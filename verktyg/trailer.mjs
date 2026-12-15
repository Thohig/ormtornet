// Spelar in trailerns insida (docs/trailer.md, steg 3): en vandring i ett
// torn på den egna datorn, filmad i trailerläget (web/trailer.js) i
// 1920 × 1080, och en lista över vad som hände när.
//
//   node verktyg/trailer.mjs [mapp] [frö] [rundor]
//   node verktyg/trailer.mjs --sammanfatta <mapp>
//
// Mappen (förval trailer/insidan/) får bilderna som bilder/<ms>.jpg, ms
// från inspelningens början, händelserna i handelser.jsonl och en
// sammanfattning i sammanfattning.txt. Fröet ger tornet (förval 1), och
// rundorna hur länge solen står uppe (förval 36). Med --sammanfatta
// skrivs sammanfattningen om för en inspelning som redan finns.
//
// Lobbyn röstar på sju AI-spelare, så att åtta vandrare kan mötas.
// Den egna vandraren står still i två rundor, och sedan spelar AI:n den
// (takeover.go), så att vandringen går av sig själv. AI-spelarna tänker
// 3–4 sekunder i stället för 0,7–2,2, så att varje runda hinner synas:
// skriptet startar tornet med en kopia av data/ där bara det är ändrat.
// Inspelningen visar inga texter, så samma bilder går till båda språken;
// texterna läggs på i klippningen (steg 4).

import { spawn, execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// sammanfatta skriver när striderna, mötena, kammaren, nävarna, döden och
// nivåerna kom, i sekunder från inspelningens början, för klippningen.
function sammanfatta(mapp) {
  const las = (namn) => {
    try { return fs.readFileSync(path.join(mapp, namn), "utf8"); } catch { return null; }
  };
  const rader = las("handelser.jsonl").trim().split("\n").map((r) => JSON.parse(r));
  const meta = JSON.parse(las("inspelning.json") || "{}");
  const repris = JSON.parse(las("repris.json") || "null");
  const sek = (ms) => (ms / 1000).toFixed(1);
  const ut = [`frö ${meta.fro}, ${meta.rundor} rundor, ${meta.bilder} bilder på ${sek((meta.sekunder || 0) * 1000)} s`];
  const spann = (namn, prov) => {
    let fran = null;
    for (const r of rader) {
      if (prov(r) && fran === null) fran = r;
      if (!prov(r) && fran !== null) {
        ut.push(`${namn}: ${sek(fran.ms)}–${sek(r.ms)} s (runda ${fran.runda}–${r.runda})`);
        fran = null;
      }
    }
    if (fran) ut.push(`${namn}: ${sek(fran.ms)} s– (runda ${fran.runda}–)`);
  };
  spann("strid mot en varelse", (r) => r.varelse);
  spann("möte", (r) => r.moter.length > 0);
  spann("strid mot en vandrare", (r) => r.moter.length > 0 && r.drag === "anfall");
  spann("kammaren", (r) => r.rum === "kammare");
  spann("en näve", (r) => r.rum === "kammare" && r.drag === "ta");
  const dod = rader.find((r) => r.fas === "spel" && !r.inne);
  if (dod) ut.push(`ute eller död: ${sek(dod.ms)} s (runda ${dod.runda})`);
  // Reprisen ser också möten som tog slut innan sidan hann fråga.
  if (repris) {
    const { vandrare, rundor } = repris.repris;
    const jag = vandrare.findIndex((v) => v.namn === repris.du);
    ut.push(`${vandrare.length} vandrare`);
    const moten = [];
    rundor.forEach((steg, n) => {
      const mig = steg[jag];
      if (!mig || mig.s !== "inne" || mig.v) return;
      vandrare.forEach((v, i) => {
        const o = steg[i];
        if (i !== jag && o && o.s === "inne" && !o.v && o.x === mig.x && o.y === mig.y) {
          const m = moten.find((x) => x.namn === v.namn && x.till === n - 1);
          if (m) m.till = n;
          else moten.push({ namn: v.namn, fran: n, till: n });
        }
      });
    });
    moten.forEach((m) => ut.push(`i samma rum som ${m.namn} efter runda ${m.fran}–${m.till} (reprisen)`));
  }
  let niva = -1;
  for (const r of rader) {
    if (r.niva !== niva) ut.push(`nivå ${r.niva}: från ${sek(r.ms)} s (runda ${r.runda})`);
    niva = r.niva;
  }
  const slut = rader[rader.length - 1];
  ut.push(`slutet: ${slut.inne ? "inne" : "ute eller död"}, ${slut.guld} guld, ${sek(slut.ms)} s`);
  fs.writeFileSync(path.join(mapp, "sammanfattning.txt"), ut.join("\n") + "\n");
  return ut.join("\n");
}
if (process.argv[2] === "--sammanfatta") {
  console.log(sammanfatta(path.resolve(process.argv[3])));
  process.exit(0);
}
const mapp = path.resolve(process.argv[2] || path.join(rot, "trailer", "insidan"));
const fro = parseInt(process.argv[3] || "1", 10);
const rundor = parseInt(process.argv[4] || "36", 10);
const BREDD = 1920, HOJD = 1080;
const BILD_MS = 1000 / 30; // högst 30 bilder i sekunden sparas
const AI_SPELARE = 7;

const vanta = (ms) => new Promise((r) => setTimeout(r, ms));

function hamtaPlaywright() {
  for (const fran of [path.join(rot, "klient", "x.js"), path.join(process.cwd(), "x.js")]) {
    try { return createRequire(fran)("playwright"); } catch {}
  }
  try {
    const glob = execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim();
    return createRequire(path.join(glob, "x.js"))("playwright");
  } catch {}
  console.error("Hittar inte Playwright. Kör npm install playwright i klient/ eller globalt.");
  process.exit(2);
}
const { chromium } = hamtaPlaywright();

fs.rmSync(mapp, { recursive: true, force: true });
fs.mkdirSync(path.join(mapp, "bilder"), { recursive: true });

// En kopia av data/ där AI-spelarna tänker längre.
const data = fs.mkdtempSync(path.join(os.tmpdir(), "ormtornet-trailer-data-"));
fs.cpSync(path.join(rot, "data"), data, { recursive: true });
const ai = JSON.parse(fs.readFileSync(path.join(data, "ai.json"), "utf8"));
ai.ai.betanketid_ms = [3000, 4000];
fs.writeFileSync(path.join(data, "ai.json"), JSON.stringify(ai, null, 2));

const port = 8290 + Math.floor(Math.random() * 100);
const bas = `http://127.0.0.1:${port}`;
const bin = path.join(os.tmpdir(), `ormtornet-trailer-${process.pid}`);
console.log("bygger tornet …");
execFileSync("go", ["build", "-o", bin, "."], { cwd: rot, stdio: "inherit" });
const server = spawn(bin, [
  "-addr", `127.0.0.1:${port}`, "-data", data,
  "-torn-flaggor", `-fro ${fro} -sol ${rundor} -turtid 5s -min 1 -autostopp 0`,
], { cwd: rot, stdio: ["ignore", "pipe", "pipe"] });
let serverlogg = "";
server.stdout.on("data", (d) => (serverlogg += d));
server.stderr.on("data", (d) => (serverlogg += d));
function stang(kod) {
  server.kill();
  try { fs.unlinkSync(bin); } catch {}
  fs.rmSync(data, { recursive: true, force: true });
  process.exit(kod);
}
for (let i = 0; ; i++) {
  try { await fetch(bas + "/"); break; } catch {}
  if (i > 100) { console.error(serverlogg); stang(2); }
  await vanta(100);
}

// Kartan ritas med datorns grafikkort (Metal på en Mac), inte i mjukvara
// som i webbläsarprovet, så att den hinner rita 30 bilder i sekunden.
const browser = await chromium.launch({ args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
const ctx = await browser.newContext({ viewport: { width: BREDD, height: HOJD }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
page.on("pageerror", (e) => console.log("skriptfel:", e.message));
await page.addInitScript(() => {
  try {
    localStorage.setItem("ormtornet-sprak", "sv");
    localStorage.setItem("ormtornet-styrning", "1"); // styrningen visas inte första gången
  } catch {}
});
await page.goto(bas + "/?trailer");

// Förbi introt till salen, ett nytt torn och redo i lobbyn.
await page.waitForFunction(() => !document.getElementById("enter").classList.contains("waiting"), null, { timeout: 20000 })
  .catch(() => page.mouse.click(BREDD / 2, HOJD / 2));
await page.keyboard.press("Enter");
await page.locator("#salenNytt:not([disabled])").waitFor({ timeout: 20000 });
await page.click("#salenNytt");
await page.waitForFunction(() => typeof joined !== "undefined" && joined && state && state.phase === "lobby", null, { timeout: 20000 });
// Sju AI-spelare, åtta vandrare i allt, så att vandrarna möts (klivin.go).
await page.evaluate((n) => send({ t: "ai", m: n }), AI_SPELARE);
await vanta(500);
await page.keyboard.press("Enter");
await page.waitForFunction(() => state && state.phase === "spel", null, { timeout: 60000 });
await page.evaluate(() => Trailer.folj(2, 1200));
console.log(`vandringen börjar: frö ${fro}, ${rundor} rundor`);

// Inspelningen: sidans bilder genom Chrome DevTools, som JPEG.
const cdp = await ctx.newCDPSession(page);
const start = Date.now();
let senast = -Infinity, antal = 0;
cdp.on("Page.screencastFrame", async (f) => {
  cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
  const ms = Math.round(f.metadata.timestamp * 1000 - start);
  if (ms - senast < BILD_MS - 2) return;
  senast = ms;
  antal++;
  fs.writeFileSync(path.join(mapp, "bilder", String(Math.max(0, ms)).padStart(7, "0") + ".jpg"), Buffer.from(f.data, "base64"));
});
await cdp.send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: BREDD, maxHeight: HOJD, everyNthFrame: 1 });

// Händelserna: vad som syns runt den egna vandraren, fem gånger i sekunden.
const handelser = fs.createWriteStream(path.join(mapp, "handelser.jsonl"));
let sista = null;
while (true) {
  const h = await page.evaluate(() => {
    const st = state;
    const me = st.players.find((p) => p.id === st.you);
    const har = (x) => me && x.x === me.x && x.y === me.y;
    const rum = (st.rooms || []).find(har);
    return {
      fas: st.phase,
      runda: st.round,
      sol: st.sun,
      solMax: st.sunMax,
      niva: st.level,
      inne: !!me && me.status === "inne",
      x: me ? me.x : -1,
      y: me ? me.y : -1,
      liv: st.hp,
      guld: me ? me.treasure : 0,
      rum: rum ? rum.k || "" : "",
      varelse: (st.monsters || []).some(har),
      moter: st.players.filter((p) => p.id !== st.you && !p.hidden && p.status === "inne" && har(p)).map((p) => p.name),
      drag: (me && me.gjorde) || st.action || "",
      somn: st.sleep,
    };
  }).catch(() => null);
  if (!h) break;
  h.ms = Date.now() - start;
  const nyckel = JSON.stringify({ ...h, ms: 0, sol: 0 });
  if (nyckel !== sista) {
    handelser.write(JSON.stringify(h) + "\n");
    sista = nyckel;
  }
  if (h.fas !== "spel") break;
  await vanta(200);
}
await vanta(2000);
await cdp.send("Page.stopScreencast").catch(() => {});
// Reprisen från slutet: allas vägar runda för runda (replay.go), för att
// se vilka rundor den egna vandraren stod i samma rum som någon annan.
const repris = await page.waitForFunction(() => state && state.repris && { repris: state.repris, du: state.players.find((p) => p.id === state.you).name }, null, { timeout: 15000 })
  .then((h) => h.jsonValue()).catch(() => null);
if (repris) fs.writeFileSync(path.join(mapp, "repris.json"), JSON.stringify(repris));
handelser.end();
await browser.close();

fs.writeFileSync(path.join(mapp, "inspelning.json"), JSON.stringify({ fro, rundor, bilder: antal, sekunder: (Date.now() - start) / 1000 }));
console.log(sammanfatta(mapp));
stang(0);
