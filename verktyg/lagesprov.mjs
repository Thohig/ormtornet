// Lägesprovet: provar påhittade lägen på spelarsidan, sådant som sällan
// eller aldrig händer i webbläsarprovets korta vandring
// (docs/att-gora-i-steg.md). Det startar ett torn på den egna datorn, går
// in i det och börjar vandringen. Sedan kopplas sidan loss från tornet:
// provet ger den själv lägen och meddelanden (handle i web/app.js) och
// läser vad som syns och vad sidan skickar.
//
//   node verktyg/lagesprov.mjs [mapp] [chromium|firefox|webkit]
//
// Mappen (förval webbprov/) får bilder av det som gick fel. Slutkoden är 1
// om något hittades. Kräver Node 22, Go och Playwright, som webbprov.mjs.
import { spawn, execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const mapp = path.resolve(process.argv[2] || "webbprov");
const motor = process.argv[3] || "chromium";
const port = 8290 + Math.floor(Math.random() * 100);
const bas = `http://127.0.0.1:${port}`;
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
const typ = hamtaPlaywright()[motor];
if (!typ) { console.error(`okänd webbläsare: ${motor}`); process.exit(2); }

fs.mkdirSync(mapp, { recursive: true });
let fel = 0;
const bin = path.join(os.tmpdir(), `ormtornet-lagesprov-${process.pid}`);
execFileSync("go", ["build", "-o", bin, "."], { cwd: rot, stdio: "inherit" });
const server = spawn(bin, ["-addr", `127.0.0.1:${port}`, "-torn-flaggor", "-sol 40 -turtid 120s -min 1 -autostopp 0"], { cwd: rot, stdio: "ignore" });
function stang(kod) {
  server.kill();
  try { fs.unlinkSync(bin); } catch {}
  process.exit(kod);
}
for (const h of ["uncaughtException", "unhandledRejection"]) process.on(h, (e) => { console.error(e); stang(2); });
for (let i = 0; ; i++) {
  if (server.exitCode !== null) { console.error("tornet startade inte"); stang(2); }
  try { await fetch(bas + "/"); break; } catch {}
  if (i > 100) { console.error("tornet svarar inte"); stang(2); }
  await vanta(100);
}

// På en Mac ritar grafikkortet kartan; i programvara tar provet flera
// minuter och hela datorn.
const grafik = process.platform === "darwin" ? ["--use-angle=metal"] : ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"];
const browser = await typ.launch(motor === "chromium" ? { args: grafik } : {});

// oppna ger en sida som står i en vandring och är loss från tornet.
// window.prov.ut är det sidan har skickat sedan dess, och window.prov.grund
// läget den stod i.
async function oppna(opt) {
  const ctx = await browser.newContext(opt);
  const page = await ctx.newPage();
  page.on("pageerror", (e) => kolla(page, false, `skriptfel: ${e.message}`));
  await page.addInitScript(() => { try { localStorage.setItem("ormtornet-sprak", "sv"); } catch {} });
  await page.goto(bas + "/");
  await page.waitForFunction(() => !document.getElementById("enter").classList.contains("waiting"), null, { timeout: 20000 });
  await page.locator("#enter").click();
  await page.locator("#salenNytt:not([disabled])").click({ timeout: 20000 });
  await page.waitForFunction(() => typeof state !== "undefined" && state && state.phase === "lobby", null, { timeout: 20000 });
  await page.evaluate(() => send({ t: "ready" }));
  await page.waitForFunction(() => state.phase === "spel" && state.rooms.length, null, { timeout: 30000 });
  await vanta(500);
  await page.evaluate(() => {
    ws.onmessage = null;
    ws.onclose = null;
    ws.close();
    window.prov = { ut: [], grund: JSON.parse(JSON.stringify(state)) };
    send = (o) => window.prov.ut.push(o); // eslint-disable-line no-global-assign
    hideBigCard();
    hideRoundCard();
  });
  await vanta(600);
  return page;
}
// lage ger sidan grundläget med andra rum och andra värden i läget.
// rummet är rummet vandraren står i.
const lage = (page, { rummet = {}, andra = {}, rum = [] } = {}) => page.evaluate(({ rummet, andra, rum }) => {
  const s = JSON.parse(JSON.stringify(window.prov.grund));
  Object.assign(s, { monsters: [], dark: 0, cellar: 0, stuck: 0, action: "", potions: 0 }, andra);
  const me = s.players.find((p) => p.id === s.you);
  const mitt = Math.floor(s.size / 2);
  me.x = me.y = mitt;
  me.status = "inne";
  const mall = s.rooms.find((r) => r.k === "rum") || s.rooms[0];
  const nytt = (x, y, o) => ({ ...mall, k: "rum", exit: -1, x, y, d: [true, true, true, true], ...o });
  s.rooms = [nytt(mitt, mitt, rummet), ...rum.map((r) => nytt(mitt + r.dx, mitt + r.dy, r))];
  handle(s);
}, { rummet, andra, rum });

async function kolla(page, ok, vad) {
  console.log(`${ok ? "ok  " : "FYND"} ${vad}`);
  if (ok) return;
  fel++;
  await page.screenshot({ path: path.join(mapp, `lage-${motor}-${fel}.png`) }).catch(() => {});
}

// ---- Pilarna vid dörrarna ----

// Pilarna får aldrig ligga över varandra, vilka dörrar rummet än har och
// hur långt ut kartan än är zoomad.
async function provaPilarna(page, vem) {
  const fynd = [];
  for (let zoom = 0; zoom <= 3; zoom++) {
    for (let m = 1; m < 16; m++) {
      const d = [0, 1, 2, 3].map((i) => !!((m >> i) & 1));
      if (d.filter(Boolean).length < 2) continue;
      const langt = [-4, 4].map((n) => ({ dx: n, dy: n })); // så att Allt är långt ut
      await lage(page, { rummet: { d }, rum: langt });
      if (m === 3) {
        await page.evaluate((z) => { for (let i = 0; i < 4; i++) MapView.zoom(-1); for (let i = 0; i < z; i++) MapView.zoom(1); }, zoom);
        await vanta(1500); // zoomen tar en dryg sekund
      }
      // Kartan har ritat läget när rätt pilar syns; sedan en bildruta till.
      await page.waitForFunction((d) => ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"]
        .every((k, i) => !!document.querySelector(`.isotangenter span[data-key="${k}"]`).getBoundingClientRect().width === d[i]), d, { timeout: 5000 }).catch(() => {});
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
      const r = await page.evaluate(() => [...document.querySelectorAll(".isotangenter span[data-key]")]
        .map((el) => ({ k: el.dataset.key, r: el.getBoundingClientRect() })).filter((e) => e.r.width)
        .map((e) => ({ k: e.k, x: e.r.x, y: e.r.y, w: e.r.width, h: e.r.height })));
      if (r.length !== d.filter(Boolean).length) fynd.push(`zoom ${zoom}: ${r.length} pilar för ${d.filter(Boolean).length} dörrar`);
      for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) {
        const a = r[i], b = r[j];
        if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) {
          fynd.push(`zoom ${zoom}: ${a.k} och ${b.k} (${Math.abs(a.x - b.x).toFixed(1)} i sidled, ${Math.abs(a.y - b.y).toFixed(1)} på höjden, ${a.w.toFixed(0)} breda)`);
        }
      }
    }
  }
  await kolla(page, !fynd.length, `${vem}: pilarna ligger inte över varandra${fynd.length ? "\n       " + [...new Set(fynd)].join("\n       ") : ""}`);
}

// ---- Klasskortet ----

// Klasskortet läggs undan när man väljer ett drag och när rundans kort
// kommer, men ett stort kort från tornet står kvar.
async function provaKlasskortet(page, vem) {
  const uppe = () => page.evaluate(() => busy($("storkort")));
  const oppna = async () => {
    await lage(page);
    await page.evaluate(() => { hideRoundCard(); showClassCard({ bild: "tjuv", namn: "Tjuven", beskrivning: "x", styrka: "x", svaghet: "x" }); });
  };
  const runda = () => page.evaluate(() => handle({ t: "runda", round: state.round, lines: [{ text: "Du väntar." }], kort: [{ slag: "ai", bild: "ai", rubrik: "Prov", text: "Prov." }] }));
  await oppna();
  await kolla(page, await uppe(), `${vem}: klasskortet syns`);
  await lage(page);
  await kolla(page, await uppe(), `${vem}: klasskortet står kvar när läget kommer utan ett drag`);
  await lage(page, { andra: { action: "vanta" } });
  await kolla(page, !(await uppe()), `${vem}: ett drag lägger undan klasskortet`);
  await vanta(600);
  await oppna();
  await runda();
  await kolla(page, !(await uppe()) && await page.evaluate(() => busy($("spelkort"))), `${vem}: rundans kort lägger undan klasskortet och syns genast`);
  await vanta(600);
  await page.evaluate(() => { hideRoundCard(); handle({ t: "storkort", kort: { stor: true, bild: "port", rubrik: "Prov", text: "Prov." } }); });
  await runda();
  await lage(page, { andra: { action: "vanta" } });
  await kolla(page, await uppe(), `${vem}: ett stort kort från tornet står kvar`);
  await page.evaluate(() => { cardQueue.length = 0; hideBigCard(); hideRoundCard(); });
  await vanta(600);
}

const TELEFON = { viewport: { width: 390, height: 844 }, hasTouch: true, ...(motor === "firefox" ? {} : { isMobile: true }) };
const DATOR = { viewport: { width: 1440, height: 900 } };

await Promise.all([[TELEFON, "telefonen"], [DATOR, "datorn"]].map(async ([opt, vem]) => {
  const page = await oppna(opt);
  await provaPilarna(page, vem);
  await provaKlasskortet(page, vem);
}));

await browser.close();
console.log(fel ? `${fel} fynd. Bilderna står i ${mapp}` : "inga fynd");
stang(fel ? 1 : 0);
