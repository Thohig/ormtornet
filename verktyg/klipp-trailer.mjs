// Klipper ihop trailern (docs/trailer.md, steg 4) efter verktyg/trailer.json:
// utsidan ur Blender (verktyg/rendera-trailer.py), insidan ur
// inspelningarna (verktyg/trailer.mjs), texterna på båda språken och
// ljudet ur spelets eget ljud (web/audio.js).
//
//   node verktyg/klipp-trailer.mjs [prov]
//
// Allt läses ur och skrivs till trailer/ (inte incheckad):
// trailer/utsidan/, trailer/strid/ och trailer/insidan/ in, och
// trailer/trailer-sv.mp4 och trailer/trailer-en.mp4 ut. Med "prov" blir
// det bara den svenska, i 960 × 540, för att titta på.
//
// Ljudet spelas i en webbläsare utan fönster: web/audio.js som det är, med
// trailer.json:s ljud i rätt tid, och allt som går till högtalarna spelas
// in och sparas som trailer/klipp/ljud.wav.

import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const rot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const prov = process.argv.includes("prov");
const plan = JSON.parse(fs.readFileSync(path.join(rot, "verktyg", "trailer.json"), "utf8"));
const FPS = 30;
const trailer = path.join(rot, "trailer");
const klipp = path.join(trailer, "klipp");
const BLENDER = "/Applications/Blender.app/Contents/MacOS/Blender";

fs.rmSync(klipp, { recursive: true, force: true });
fs.mkdirSync(klipp, { recursive: true });

// Bilderna: utsidan är bildrutor från Blender som de är. Insidan är
// sparad med tiden i namnet (ms), och för varje bildruta i klippet väljs
// den senaste bilden som fanns då; länkarna ligger i trailer/klipp/<n>/.
const klippen = plan.klipp.map((k, i) => {
  const kalla = path.join(trailer, k.kalla);
  if (k.bilder) {
    const filer = fs.existsSync(kalla) ? fs.readdirSync(kalla).filter((f) => f.endsWith(".png")).sort() : [];
    // Ett prov går också medan utsidan renderas: det som saknas är svart.
    if (prov && filer.length < Math.round(k.langd * FPS)) {
      console.log(`${path.relative(rot, kalla)}: bara ${filer.length} av ${Math.round(k.langd * FPS)} bilder än`);
      return filer.length ? { mapp: kalla, filer, start: k.start, langd: k.langd } : null;
    }
    if (filer.length < Math.round(k.langd * FPS)) throw new Error(`${kalla}: ${filer.length} bilder, klippet behöver ${Math.round(k.langd * FPS)}. Rendera utsidan först (docs/trailer.md, steg 1).`);
    return { mapp: kalla, filer, start: k.start, langd: k.langd };
  }
  const bilder = fs.readdirSync(path.join(kalla, "bilder")).filter((f) => f.endsWith(".jpg")).sort();
  const tider = bilder.map((f) => parseInt(f, 10));
  const mapp = path.join(klipp, String(i));
  fs.mkdirSync(mapp);
  const filer = [];
  let j = 0;
  for (let n = 0; n < Math.round(k.langd * FPS); n++) {
    const ms = (k.fran + n / FPS) * 1000;
    while (j + 1 < tider.length && tider[j + 1] <= ms) j++;
    const namn = String(n + 1).padStart(5, "0") + ".jpg";
    fs.symlinkSync(path.join(kalla, "bilder", bilder[j]), path.join(mapp, namn));
    filer.push(namn);
  }
  return { mapp, filer, start: k.start, langd: k.langd };
}).filter(Boolean);

// Ljudet.
function hamtaPlaywright() {
  for (const fran of [path.join(rot, "klient", "x.js"), path.join(process.cwd(), "x.js")]) {
    try { return createRequire(fran)("playwright"); } catch {}
  }
  const glob = execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim();
  return createRequire(path.join(glob, "x.js"))("playwright");
}
const ljudfil = path.join(klipp, "ljud.wav");
{
  const { chromium } = hamtaPlaywright();
  // En sida med bara ljudet. AudioContext byts mot en som också skickar
  // allt till en inspelare, innan web/audio.js laddas.
  const sida = path.join(klipp, "ljud.html");
  fs.writeFileSync(sida, `<!DOCTYPE html><meta charset="utf-8"><script>
const Bas = window.AudioContext;
window.__ljud = [[], []];
window.__spelar = false;
window.AudioContext = class extends Bas {
  constructor() {
    super({ sampleRate: 48000 });
    const ut = super.destination;
    this.__ut = this.createGain();
    this.__ut.connect(ut);
    const in_ = this.createScriptProcessor(4096, 2, 2);
    in_.onaudioprocess = (e) => {
      if (!window.__spelar) return;
      for (let c = 0; c < 2; c++) window.__ljud[c].push(new Float32Array(e.inputBuffer.getChannelData(c)));
    };
    this.__ut.connect(in_);
    in_.connect(ut);
  }
  get destination() { return this.__ut || super.destination; }
};
</script><script src="${pathToFileURL(path.join(rot, "web", "audio.js"))}"></script>`);
  const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  const page = await browser.newPage();
  page.on("pageerror", (e) => console.log("skriptfel i ljudet:", e.message));
  await page.goto(pathToFileURL(sida).href);
  console.log(`spelar in ljudet (${plan.langd} s) …`);
  const wav = await page.evaluate(async ({ ljud, langd }) => {
    Sound.start();
    await new Promise((r) => setTimeout(r, 300));
    window.__spelar = true;
    const t0 = performance.now();
    for (const l of ljud) {
      const vanta = l.t * 1000 - (performance.now() - t0);
      if (vanta > 0) await new Promise((r) => setTimeout(r, vanta));
      Sound[l.gor](l.med);
    }
    const kvar = langd * 1000 - (performance.now() - t0);
    await new Promise((r) => setTimeout(r, kvar + 200));
    window.__spelar = false;
    // Till en WAV-fil med 16 bitar och två kanaler.
    const [v, h] = window.__ljud.map((delar) => {
      const n = delar.reduce((s, d) => s + d.length, 0);
      const a = new Float32Array(n);
      let o = 0;
      for (const d of delar) { a.set(d, o); o += d.length; }
      return a;
    });
    const n = Math.min(v.length, h.length, Math.round(langd * 48000));
    const buf = new DataView(new ArrayBuffer(44 + n * 4));
    const skriv = (o, s) => [...s].forEach((c, i) => buf.setUint8(o + i, c.charCodeAt(0)));
    skriv(0, "RIFF"); buf.setUint32(4, 36 + n * 4, true); skriv(8, "WAVE");
    skriv(12, "fmt "); buf.setUint32(16, 16, true); buf.setUint16(20, 1, true); buf.setUint16(22, 2, true);
    buf.setUint32(24, 48000, true); buf.setUint32(28, 48000 * 4, true); buf.setUint16(32, 4, true); buf.setUint16(34, 16, true);
    skriv(36, "data"); buf.setUint32(40, n * 4, true);
    for (let i = 0; i < n; i++) {
      buf.setInt16(44 + i * 4, Math.max(-1, Math.min(1, v[i])) * 32767, true);
      buf.setInt16(46 + i * 4, Math.max(-1, Math.min(1, h[i])) * 32767, true);
    }
    let bin = "";
    const u8 = new Uint8Array(buf.buffer);
    for (let i = 0; i < u8.length; i += 32768) bin += String.fromCharCode(...u8.subarray(i, i + 32768));
    return btoa(bin);
  }, { ljud: plan.ljud, langd: plan.langd });
  fs.writeFileSync(ljudfil, Buffer.from(wav, "base64"));
  await browser.close();
}

// Filmerna, en per språk.
for (const sprak of prov ? ["sv"] : ["sv", "en"]) {
  const ut = path.join(trailer, prov ? "trailer-prov.mp4" : `trailer-${sprak}.mp4`);
  const planfil = path.join(klipp, `plan-${sprak}.json`);
  fs.writeFileSync(planfil, JSON.stringify({
    fps: FPS,
    bredd: prov ? 960 : 1920,
    hojd: prov ? 540 : 1080,
    langd: plan.langd,
    klipp: klippen,
    svart: plan.svart,
    texter: plan.texter.map((t) => ({ ...t, text: t[sprak] })),
    ljud: ljudfil,
    ut,
  }));
  console.log(`klipper ${path.relative(rot, ut)} …`);
  execFileSync(BLENDER, ["--background", "--factory-startup", "--python", path.join(rot, "verktyg", "klipp-trailer.py"), "--", planfil], { stdio: ["ignore", "ignore", "inherit"] });
}
console.log("klart");
