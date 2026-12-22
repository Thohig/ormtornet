// Kantfallen på spelarsidan, körda i en webbläsare: det som webbläsarprovet
// (verktyg/webbprov.mjs) inte går igenom. Skriptet bygger tornet, startar
// en tornväktare på den egna datorn med sidorna som på GitHub Pages och kör
// de fall man ber om. Det skriver iakttagelser, inte fynd: varje rad läses
// för hand efteråt, och skriptet slutar med 0 om det gick att köra. Det
// hör inte till Kontroll. Fallen kom till i buggjakten 2026-12-22
// (docs/provspel/provspel-2026-12-22.md).
//
//   node verktyg/klientjakt.mjs [mapp] [fall,fall …]
//
// Mappen (förval webbprov/jakt) får bilderna. Utan fall körs alla. Tornens
// flaggor ges i FLAGGOR (förval "-sol 7 -turtid 25s -autostopp 0"), och
// några fall behöver egna:
//
//   avbrott, omladdning, flikar, sprak, storlek, nasta, tangenter, enter,
//   tangentstorlek, forsent, minikarta    förvalet (minikarta: -sol 30)
//   lobbysprak, kortvisning, trogsal, klasskort
//                                         "-sol 30 -turtid 25s -autostopp 0"
//   stegigen                              "-sol 30 -turtid 10s -autostopp 0"
//   stangt              "-sol 30 -turtid 20s -autostopp 0 -autostopp-max 30s"
//   lobbystang          "-sol 30 -turtid 10s -autostopp 0 -autostopp-lobby 100s"
//   kartlage            "-sol 30 -turtid 90s -autostopp 0", och VARELSE=krypare
//                       ställer den varelsen i rummet med kistan
//
// Kräver Node 22, Go och Playwright med Chromium (npm install playwright i
// klient/ eller globalt).
import { spawn, execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { kontrollera } from "./textkontroll.mjs";

const rot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const mapp = path.resolve(process.argv[2] || path.join(rot, "webbprov", "jakt"));
const bara = (process.argv[3] || "").split(",").filter(Boolean);
// Playwright ligger i klient/node_modules eller är installerat globalt.
function hittaPlaywright() {
  for (const fran of [path.join(rot, "klient", "x.js"), path.join(rot, "x.js")]) {
    try { return createRequire(fran)("playwright"); } catch {}
  }
  try {
    const glob = execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim();
    return createRequire(path.join(glob, "x.js"))("playwright");
  } catch {}
  console.error("Hittar inte Playwright. Kör npm install playwright i klient/ eller globalt.");
  process.exit(2);
}
const { chromium } = hittaPlaywright();
const port = 8400 + Math.floor(Math.random() * 100);
const bas = `http://127.0.0.1:${port}`;
const vanta = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(mapp, { recursive: true });
const ut = (s) => console.log(s);

const bin = path.join(os.tmpdir(), `ormtornet-jakt-${process.pid}`);
execFileSync("go", ["build", "-o", bin, "."], { cwd: rot, stdio: "inherit" });
const server = spawn(bin, ["-addr", `127.0.0.1:${port}`, "-torn-flaggor", process.env.FLAGGOR || "-sol 7 -turtid 25s -autostopp 0"], { cwd: rot, stdio: ["ignore", "pipe", "pipe"] });
let serverlogg = "";
server.stdout.on("data", (d) => (serverlogg += d));
server.stderr.on("data", (d) => (serverlogg += d));
const stang = (kod) => {
  const fel = serverlogg.split("\n").filter((l) => /panic|fatal|runtime error/i.test(l));
  if (fel.length) ut("TORNET: " + fel.join(" | "));
  server.kill(); try { fs.unlinkSync(bin); } catch {} process.exit(kod);
};
for (let i = 0; ; i++) {
  try { await fetch(bas + "/"); break; } catch {}
  if (i > 100) stang(2);
  await vanta(100);
}
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });

async function sida(ctx, namn, sprak = "sv") {
  const page = await ctx.newPage();
  page.on("pageerror", (e) => ut(`  SKRIPTFEL ${namn}: ${e.message} ${(e.stack || "").split("\n").slice(1, 3).join(" ")}`));
  page.on("console", (m) => { if (m.type() === "error") ut(`  KONSOL ${namn}: ${m.text()}`); });
  page.on("response", (r) => { if (r.status() >= 400 && !r.url().endsWith("favicon.ico")) ut(`  SVAR ${namn}: ${r.status()} ${r.url()}`); });
  await page.addInitScript((l) => { try { if (!localStorage.getItem("ormtornet-sprak")) localStorage.setItem("ormtornet-sprak", l); } catch {} }, sprak);
  await page.goto(bas + "/");
  return page;
}
const lage = (page) => page.evaluate(() => {
  const st = typeof state !== "undefined" ? state : null;
  const me = st && st.players ? st.players.find((p) => p.id === st.you) : null;
  const akt = [...document.querySelectorAll(".active")].map((e) => e.id).filter(Boolean);
  return {
    joined: typeof joined !== "undefined" && joined, akt, phase: st ? st.phase : "", round: st ? st.round : -1,
    action: st ? st.action || "" : "", namn: me ? me.name : "", status: me ? me.status : "",
    conn: document.getElementById("conn").textContent, hash: location.hash.slice(0, 14),
    spelkort: !document.getElementById("spelkort").hidden, storkort: !document.getElementById("storkort").hidden,
    kortvisning: !document.getElementById("kortvisning").hidden, bok: !document.getElementById("bok").hidden,
    niva: document.body.dataset.niva || "", loggen: document.body.classList.contains("loggenoppen"),
    klasser: document.body.className,
  };
});
async function tillSalen(page) {
  await page.waitForFunction(() => document.getElementById("start").classList.contains("active") && !document.getElementById("enter").classList.contains("waiting") || document.getElementById("salen").classList.contains("active"), null, { timeout: 30000 });
  for (let i = 0; i < 6; i++) {
    if (await page.evaluate(() => document.getElementById("salen").classList.contains("active"))) return;
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => document.getElementById("salen").classList.contains("active"), null, { timeout: 6000 }).catch(() => {});
  }
}
async function nyttTorn(page) {
  await tillSalen(page);
  await page.locator("#salenNytt:not([disabled])").click({ timeout: 15000 });
  await page.waitForFunction(() => joined && state && state.phase === "lobby", null, { timeout: 20000 });
}
async function borja(page) {
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => state.phase === "spel", null, { timeout: 60000 });
}
const drag = (page) => page.evaluate(() => {
  if (state.phase !== "spel" || state.action) return "";
  const me = state.players.find((p) => p.id === state.you);
  if (!me || me.status !== "inne") return "";
  const rum = state.rooms.find((r) => r.x === me.x && r.y === me.y);
  const pilar = ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"];
  const oppna = rum ? pilar.filter((_, i) => rum.d[i]) : [];
  return oppna.length ? oppna[Math.floor(Math.random() * oppna.length)] : " ";
});
// spela rundor tills villkoret gäller eller vandringen är slut.
async function spelaTill(page, klar, max = 60) {
  for (let i = 0; i < max * 4; i++) {
    const l = await lage(page);
    if (l.phase !== "spel" || (await klar(l))) return l;
    const d = await drag(page);
    if (d) await page.keyboard.press(d);
    await vanta(250);
  }
  return lage(page);
}
const texten = async (page, sprak, var_) => {
  const g = await page.evaluate(() => ({
    text: document.body.innerText,
    namn: typeof state !== "undefined" && state && state.players ? state.players.map((p) => p.name) : [],
    skrivs: [...document.querySelectorAll("#sprakVal, #helpSprak, .salenRad .annat")].map((e) => e.innerText.trim()),
  }));
  const hoppa = new Set(g.skrivs);
  for (const rad of new Set(g.text.split("\n").map((r) => r.trim()).filter((r) => r.includes(" ")))) {
    if (hoppa.has(rad)) continue;
    const utan = g.namn.filter(Boolean).reduce((r, n) => r.split(n).join("X"), rad);
    const fel = kontrollera(utan, sprak);
    if (fel.length) ut(`  TEXT ${var_} (${sprak}) [${fel.join(", ")}]: ${rad}`);
  }
};
const bild = (page, namn) => page.screenshot({ path: path.join(mapp, namn + ".png") });

const fall = {
  // Förbindelsen bryts mitt i en runda och nätet är borta i åtta sekunder.
  async avbrott() {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await sida(ctx, "avbrott");
    await nyttTorn(page); await borja(page);
    await spelaTill(page, (l) => l.round >= 2);
    const fore = await lage(page);
    await ctx.setOffline(true);
    await page.evaluate(() => ws.close());
    await vanta(1500);
    const under = await lage(page);
    await bild(page, "avbrott-under");
    const underText = await page.evaluate(() => document.body.innerText.split("\n").filter((r) => /svarar|förbind|ansl|igen/i.test(r)).slice(0, 4));
    await vanta(6500);
    await ctx.setOffline(false);
    const t0 = Date.now();
    await page.waitForFunction(() => ws && ws.readyState === 1 && joined && !document.getElementById("conn").textContent, null, { timeout: 30000 }).catch(() => ut("  avbrott: kom inte tillbaka på 30 s"));
    const efter = await lage(page);
    ut(`avbrott: före r${fore.round} ${fore.namn}; under conn="${under.conn}" akt=${under.akt} text=${JSON.stringify(underText)}; tillbaka efter ${Date.now() - t0} ms: r${efter.round} ${efter.namn} fas ${efter.phase} conn="${efter.conn}" akt=${efter.akt}`);
    await bild(page, "avbrott-efter");
    const rum = await page.evaluate(() => document.getElementById("rumskort").innerText.slice(0, 80));
    ut(`  rumskortet efter: ${JSON.stringify(rum)}`);
    const l = await spelaTill(page, (x) => x.round >= efter.round + 1);
    ut(`  spelar vidare: r${l.round} fas ${l.phase}`);
    await texten(page, "sv", "efter avbrottet");
    await ctx.close();
  },
  // Omladdning i lobbyn och i slutet.
  async omladdning() {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await sida(ctx, "omladdning");
    await nyttTorn(page);
    const a = await lage(page);
    await page.reload();
    await page.waitForFunction(() => typeof joined !== "undefined" && joined && state && state.phase === "lobby", null, { timeout: 20000 }).catch(() => ut("  omladdning i lobbyn: kom inte in igen"));
    const b = await lage(page);
    ut(`omladdning i lobbyn: ${a.namn} ${a.hash} → ${b.namn} ${b.hash} akt=${b.akt} fas ${b.phase}`);
    const vandrare = await page.evaluate(() => state.players.map((p) => p.name));
    ut(`  vandrare i lobbyn efteråt: ${vandrare}`);
    await borja(page);
    await spelaTill(page, () => false);
    await page.waitForFunction(() => state.phase === "slut", null, { timeout: 120000 }).catch(() => ut("  omladdning: vandringen tog inte slut"));
    await vanta(1500);
    const c = await lage(page);
    await page.reload();
    await page.waitForFunction(() => typeof joined !== "undefined" && joined && state && state.phase === "slut", null, { timeout: 20000 }).catch(() => ut("  omladdning i slutet: kom inte in igen"));
    await vanta(1500);
    const d = await lage(page);
    ut(`omladdning i slutet: ${c.namn} akt=${c.akt} kortvisning=${c.kortvisning} → ${d.namn} akt=${d.akt} kortvisning=${d.kortvisning} storkort=${d.storkort} spelkort=${d.spelkort}`);
    await bild(page, "omladdning-slutet");
    await texten(page, "sv", "slutet efter omladdning");
    await ctx.close();
  },
  // Två flikar i samma webbläsare i samma torn.
  async flikar() {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const a = await sida(ctx, "flik A");
    await nyttTorn(a);
    const la = await lage(a);
    const b = await sida(ctx, "flik B");
    await tillSalen(b);
    await b.locator("#salenLista .salenRad:not([disabled])").first().click({ timeout: 15000 });
    await b.locator("#salenKlivIn:not([disabled])").click({ timeout: 8000 });
    await b.waitForFunction(() => joined && state && state.phase === "lobby", null, { timeout: 20000 }).catch(() => ut("  flikar: B kom inte in"));
    await vanta(800);
    const lb = await lage(b); const la2 = await lage(a);
    ut(`flikar: A ${la.namn} → ${la2.namn} (joined ${la2.joined}, conn "${la2.conn}", akt ${la2.akt}); B ${lb.namn} (akt ${lb.akt})`);
    ut(`  i lobbyn enligt A: ${await a.evaluate(() => state.players.map((p) => p.name + (p.ai ? "(AI)" : "")))}`);
    await a.reload(); await b.reload();
    await a.waitForFunction(() => typeof joined !== "undefined" && joined, null, { timeout: 20000 }).catch(() => ut("  flikar: A kom inte in efter omladdning"));
    await b.waitForFunction(() => typeof joined !== "undefined" && joined, null, { timeout: 20000 }).catch(() => ut("  flikar: B kom inte in efter omladdning"));
    await vanta(1000);
    const ra = await lage(a), rb = await lage(b);
    ut(`  efter omladdning av båda: A ${ra.namn}, B ${rb.namn}; i lobbyn: ${await a.evaluate(() => state.players.map((p) => p.name))}`);
    await ctx.close();
  },
  // Språkbyte i lobbyn, under vandringen och i slutet.
  async sprak() {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await sida(ctx, "språk");
    await nyttTorn(page);
    await page.locator("#sprakVal").click({ timeout: 5000 }).catch(() => ut("  språk: knappen i lobbyn gick inte att klicka"));
    await vanta(1500);
    ut(`språk i lobbyn: UI.sprak=${await page.evaluate(() => UI.sprak)}`);
    await texten(page, "en", "lobbyn efter byte till engelska");
    await bild(page, "sprak-lobbyn-en");
    await borja(page);
    await spelaTill(page, (l) => l.round >= 3);
    await texten(page, "en", "vandringen på engelska");
    await page.keyboard.press("l"); await vanta(800);
    await texten(page, "en", "tidigare rundor på engelska");
    await page.keyboard.press("?"); await vanta(300);
    if (await page.locator("#helpbox").isHidden()) { await page.keyboard.press("?"); await vanta(300); }
    await page.locator("#helpSprak").click({ timeout: 5000 }).catch((e) => ut("  språk: knappen i frågetecknet gick inte: " + e.message.split("\n")[0]));
    await vanta(2000);
    ut(`språk under vandringen: UI.sprak=${await page.evaluate(() => UI.sprak)}`);
    await texten(page, "sv", "vandringen efter byte till svenska");
    await bild(page, "sprak-vandringen-sv");
    await page.keyboard.press("Escape");
    await page.keyboard.press("l"); await vanta(800);
    await texten(page, "sv", "tidigare rundor efter byte till svenska");
    await page.keyboard.press("l");
    await spelaTill(page, () => false);
    await page.waitForFunction(() => state.phase === "slut", null, { timeout: 150000 }).catch(() => ut("  språk: vandringen tog inte slut"));
    await vanta(2500);
    await page.keyboard.press("Escape"); await vanta(500);
    await texten(page, "sv", "slutet på svenska");
    // I slutet: byt till engelska via funktionen sidan själv använder.
    const knapp = await page.evaluate(() => [...document.querySelectorAll("#sprakVal, #helpSprak")].filter((e) => e.offsetParent).map((e) => e.id));
    ut(`  språkknappar som syns i slutet: ${knapp}`);
    if (knapp.length) {
      await page.locator("#" + knapp[0]).click();
      await vanta(2500);
      await texten(page, "en", "slutet efter byte till engelska");
      await bild(page, "sprak-slutet-en");
      const rad = page.locator("#chronResults .okort, #chronResults [role=button], #chronResults button").first();
      if (await rad.count()) { await rad.click().catch(() => {}); await vanta(1200); await texten(page, "en", "guldboken på engelska"); await bild(page, "sprak-guldboken-en"); }
    }
    await ctx.close();
  },
  // Fönstret ändrar storlek under vandringen.
  async storlek() {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await sida(ctx, "storlek");
    await nyttTorn(page); await borja(page);
    await spelaTill(page, (l) => l.round >= 2);
    for (const [w, h] of [[900, 600], [1024, 700], [2000, 1100], [1440, 900]]) {
      await page.setViewportSize({ width: w, height: h });
      await vanta(900);
      const g = await page.evaluate(() => {
        const r = (id) => { const e = document.getElementById(id); if (!e || e.hidden || !e.offsetParent) return null; const b = e.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.right), Math.round(b.bottom)]; };
        const tang = [...document.querySelectorAll(".isotangenter span[data-key]")].map((e) => { const b = e.getBoundingClientRect(); const top = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); const med = top && !e.contains(top) ? top.closest("[id]") : null; return b.width ? `${e.dataset.key}@${Math.round(b.x)},${Math.round(b.y)}${med ? " under #" + med.id : ""}${b.x < 0 || b.y < 0 || b.right > innerWidth || b.bottom > innerHeight ? " UTANFÖR" : ""}` : ""; }).filter(Boolean);
        const canvas = document.querySelector("#map canvas, #mapbox canvas");
        const cb = canvas ? canvas.getBoundingClientRect() : null;
        return { bredd: document.documentElement.scrollWidth, hojd: document.documentElement.scrollHeight, iw: innerWidth, ih: innerHeight, mapbox: r("mapbox"), panel: r("panel"), hud: r("hud"), minikarta: r("minikarta"), zoom: r("zoom"), canvas: cb ? [Math.round(cb.width), Math.round(cb.height), canvas.width, canvas.height] : null, tang };
      });
      ut(`storlek ${w}×${h}: sida ${g.bredd}×${g.hojd}, kartan ${g.mapbox}, duken ${g.canvas}, panelen ${g.panel}, tecknen ${g.hud}, zoom ${g.zoom}, tangenter ${g.tang.join("; ")}`);
      await bild(page, `storlek-${w}x${h}`);
      const d = await drag(page); if (d) await page.keyboard.press(d);
      await page.waitForFunction((r) => state.round > r || state.phase !== "spel", (await lage(page)).round, { timeout: 30000 }).catch(() => {});
    }
    await ctx.close();
  },
  async tangentstorlek() {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await sida(ctx, "tangentstorlek");
    await nyttTorn(page); await borja(page);
    await vanta(7000);
    await page.keyboard.press("Escape");
    const las = () => page.evaluate(() => {
      const t = [...document.querySelectorAll(".isotangenter span[data-key]")].filter((e) => e.getBoundingClientRect().width).map((e) => { const b = e.getBoundingClientRect(); return `${e.dataset.key.replace("Arrow", "")}@${Math.round(b.x)},${Math.round(b.y)}`; });
      const c = document.querySelector("#mapbox canvas"); const cb = c.getBoundingClientRect();
      return `duk ${Math.round(cb.width)}×${Math.round(cb.height)} (${c.width}×${c.height}) mitt ${Math.round(cb.x + cb.width / 2)},${Math.round(cb.y + cb.height / 2)}: ${t.join(" ")}`;
    });
    ut("tangentstorlek 1440×900: " + await las());
    for (const [w, h] of [[2000, 1100], [900, 600], [1440, 900]]) {
      await page.setViewportSize({ width: w, height: h });
      for (const ms of [150, 1000, 3000]) { await vanta(ms === 150 ? 150 : ms === 1000 ? 850 : 2000); ut(`  ${w}×${h} efter ${ms} ms: ` + await las()); }
      await bild(page, `tangentstorlek-${w}x${h}`);
    }
    await ctx.close();
  },
  // Enter flera gånger på introt: startas ett torn utan att man sett salen?
  async enter() {
    for (const [namn, n, paus] of [["tre snabba Enter", 3, 250], ["två Enter", 2, 250]]) {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await sida(ctx, "enter");
      let nytt = 0;
      page.on("request", (r) => { if (r.method() === "POST" && r.url().endsWith("/nytt")) nytt++; });
      await page.waitForFunction(() => document.getElementById("start").classList.contains("active") && !document.getElementById("enter").classList.contains("waiting"), null, { timeout: 30000 });
      for (let i = 0; i < n; i++) { await page.keyboard.press("Enter"); await vanta(paus); }
      await vanta(2500);
      const l = await lage(page);
      const fokus = await page.evaluate(() => document.activeElement ? document.activeElement.id : "");
      ut(`enter, ${namn}: POST /nytt ${nytt} gånger, akt=${l.akt}, joined=${l.joined}, fas "${l.phase}", fokus #${fokus}`);
      if (n === 2) {
        // Bara tangentbordet: Enter på Starta ett nytt torn, och sedan Enter för Redo i lobbyn.
        await page.keyboard.press("Enter"); await vanta(3000);
        const a = await lage(page);
        const f2 = await page.evaluate(() => document.activeElement ? document.activeElement.id + (document.activeElement.disabled ? " (av)" : "") : "");
        const redo0 = await page.evaluate(() => { const me = state && state.players.find((p) => p.id === state.you); return me ? !!me.ready : null; });
        await page.keyboard.press("Enter"); await vanta(2500);
        const b = await lage(page);
        const redo1 = await page.evaluate(() => { const me = state && state.players.find((p) => p.id === state.you); return me ? !!me.ready : null; });
        ut(`  Enter i salen: POST /nytt ${nytt}, joined=${a.joined} ${a.hash}, fokus #${f2}, redo=${redo0}; Enter i lobbyn: POST /nytt ${nytt}, ${b.hash}, fas "${b.phase}", redo=${redo1}, not="${await page.evaluate(() => document.getElementById("salenNote").textContent)}"`);
      }
      await ctx.close();
    }
  },
  // I lobbyn: klicka på språkknappen och tryck sedan Enter för Redo.
  async lobbysprak() {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await sida(ctx, "lobbyspråk");
    await nyttTorn(page);
    const redo = () => page.evaluate(() => { const me = state.players.find((p) => p.id === state.you); return `${UI.sprak}/redo=${!!me.ready}/fas=${state.phase}/fokus=#${document.activeElement ? document.activeElement.id : ""}`; });
    ut("lobbyspråk: före " + await redo());
    await page.locator("#sprakVal").click(); await vanta(1500);
    ut("  efter klick på språkknappen: " + await redo());
    ut("  raderna i lobbyn: " + JSON.stringify(await page.evaluate(() => document.getElementById("lobbyRader").innerText.slice(0, 120))));
    await page.keyboard.press("Enter"); await vanta(1500);
    ut("  efter Enter: " + await redo());
    await vanta(8000);
    ut("  åtta sekunder senare: " + await redo());
    await ctx.close();
  },
  // Tangenter medan ett kort visas stort i kortvisningen, och B med kortet uppe.
  async kortvisning() {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await sida(ctx, "kortvisning");
    await nyttTorn(page); await borja(page);
    await vanta(6500);
    await spelaTill(page, (l) => l.round >= 3);
    await page.waitForFunction(() => !state.action && state.phase === "spel", null, { timeout: 30000 }).catch(() => {});
    await page.keyboard.press("l"); await vanta(1200);
    const mini = page.locator("#logJourney [data-kort]").first();
    ut(`kortvisning: minikort i Tidigare rundor: ${await mini.count()}`);
    if (await mini.count()) {
      await mini.click({ timeout: 4000 }).catch((e) => ut("  klicket gick inte: " + e.message.split("\n")[0]));
      await vanta(500);
      const a = await lage(page);
      const d = await page.evaluate(() => { const me = state.players.find((p) => p.id === state.you); const rum = state.rooms.find((r) => r.x === me.x && r.y === me.y); return ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"].filter((_, i) => rum.d[i])[0] || "a"; });
      await page.keyboard.press(d); await vanta(600);
      const b = await lage(page);
      ut(`  kortet stort=${a.kortvisning}, drag "${a.action}" r${a.round}; efter ${d}: kortet stort=${b.kortvisning}, drag "${b.action}" r${b.round}`);
      await bild(page, "kortvisning-pil");
      if (!b.kortvisning) { await mini.click({ timeout: 4000 }).catch(() => {}); await vanta(400); }
      await page.keyboard.press("b"); await vanta(500);
      const c = await lage(page);
      const z = await page.evaluate(() => ({ bok: getComputedStyle(document.getElementById("bok")).zIndex, kort: getComputedStyle(document.getElementById("kortvisning")).zIndex, top: (document.elementFromPoint(innerWidth / 2, innerHeight / 2).closest("[id]") || {}).id }));
      await bild(page, "kortvisning-boken");
      await page.keyboard.press("Enter"); await vanta(300);
      const e1 = await lage(page);
      await page.keyboard.press("Escape"); await vanta(300);
      const e2 = await lage(page);
      await page.keyboard.press("Escape"); await vanta(300);
      const e3 = await lage(page);
      ut(`  B med kortet uppe: bok=${c.bok} kort=${c.kortvisning}, z-index bok ${z.bok} kort ${z.kort}, överst i mitten #${z.top}; Enter → bok=${e1.bok} kort=${e1.kortvisning}; Esc → bok=${e2.bok} kort=${e2.kortvisning}; Esc → bok=${e3.bok} kort=${e3.kortvisning}`);
    }
    await ctx.close();
  },
  // Salen innan första svaret, och Starta ett nytt torn mot en server som aldrig svarar.
  async trogsal() {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    // Ett torn ska finnas i listan.
    const forst = await sida(ctx, "trögsal, först");
    await nyttTorn(forst);
    const page = await sida(ctx, "trögsal");
    let hall = true;
    await page.route("**/ormtornet/torn", async (r) => { if (hall) await vanta(2500); r.continue().catch(() => {}); });
    await page.waitForFunction(() => document.getElementById("start").classList.contains("active") && !document.getElementById("enter").classList.contains("waiting"), null, { timeout: 30000 });
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => document.getElementById("salen").classList.contains("active"), null, { timeout: 8000 }).catch(() => {});
    await vanta(700);
    const tidig = await page.evaluate(() => ({ tom: !document.getElementById("salenTom").hidden && !!document.getElementById("salenTom").offsetParent, text: document.getElementById("salenTom").innerText, rader: document.querySelectorAll("#salenLista .salenRad").length }));
    await bild(page, "trogsal-tidigt");
    await vanta(3500);
    const sen = await page.evaluate(() => ({ tom: !document.getElementById("salenTom").hidden && !!document.getElementById("salenTom").offsetParent, rader: document.querySelectorAll("#salenLista .salenRad").length }));
    ut(`trögsal: 0,7 s efter att salen öppnats: "Inga torn" syns=${tidig.tom} ("${tidig.text}"), rader ${tidig.rader}; senare: syns=${sen.tom}, rader ${sen.rader}`);
    hall = false;
    await page.route("**/ormtornet/nytt", () => {}); // svarar aldrig
    await page.locator("#salenNytt").click(); 
    await vanta(20000);
    const l = await page.evaluate(() => ({ nytt: document.getElementById("salenNytt").disabled, not: document.getElementById("salenNote").textContent, klivin: document.getElementById("salenKlivIn").disabled }));
    await page.locator("#salenLista .salenRad").first().click().catch(() => {});
    await vanta(400);
    const k = await page.evaluate(() => ({ klivin: document.getElementById("salenKlivIn").disabled, syns: !!document.getElementById("salenKlivIn").offsetParent }));
    ut(`  20 s efter Starta mot en server som inte svarar: Starta avstängd=${l.nytt}, not="${l.not}", Kliv in avstängd=${k.klivin} (syns ${k.syns})`);
    await bild(page, "trogsal-last");
    await ctx.close();
  },
  // Kliv in i ett torn där vandringen just har börjat.
  async forsent() {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const a = await sida(ctx, "försent A");
    await nyttTorn(a);
    const ctx2 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const b = await sida(ctx2, "försent B");
    await tillSalen(b);
    const tornnamn = await a.evaluate(() => document.getElementById("lobbyNamn").textContent.trim());
    const minRad = b.locator("#salenLista .salenRad", { hasText: tornnamn }).first();
    await minRad.click({ timeout: 15000 });
    await b.locator("#salenKlivIn:not([disabled])").waitFor({ timeout: 8000 });
    await b.route("**/ormtornet/torn", (r) => r.abort());
    await borja(a);
    await vanta(300);
    await b.locator("#salenKlivIn").click({ timeout: 4000 }).catch((e) => ut("  B: Kliv in gick inte att klicka: " + e.message.split("\n")[0]));
    await vanta(3000);
    const l = await lage(b);
    const text = await b.evaluate(() => document.body.innerText.split("\n").filter((r) => r.trim()).slice(0, 6));
    ut(`försent: B efter Kliv in: akt=${l.akt} joined=${l.joined} ${JSON.stringify(text)}`);
    await bild(b, "forsent-fel");
    await b.unroute("**/ormtornet/torn");
    await b.keyboard.press("Escape"); await vanta(2500);
    if (!(await b.evaluate(() => document.getElementById("salen").classList.contains("active")))) await tillSalen(b);
    await vanta(6000);
    const rad = await b.evaluate(() => [...document.querySelectorAll("#salenLista .salenRad")].map((r) => r.innerText.replace(/\s+/g, " ") + (r.disabled ? " [av]" : "")));
    await minRad.click({ timeout: 4000 }).catch((e) => ut("  raden gick inte att klicka: " + e.message.split("\n")[0]));
    await vanta(400);
    const knapp = await b.evaluate(() => { const k = document.getElementById("salenKlivIn"); return k.offsetParent ? k.textContent + (k.disabled ? " [av]" : "") : "(syns inte)"; });
    ut(`  tillbaka i salen: rader ${JSON.stringify(rad)}; knappen: ${knapp}`);
    await bild(b, "forsent-salen");
    await ctx.close(); await ctx2.close();
  },
  // Minikartan: klick, och zoomen Allt.
  async minikarta() {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await sida(ctx, "minikarta");
    await nyttTorn(page); await borja(page);
    await vanta(6500);
    await page.keyboard.press("Escape"); await page.keyboard.press("Escape");
    await spelaTill(page, (l) => l.round >= 2);
    const zoom = () => page.evaluate(() => document.getElementById("zoomName").textContent);
    const mal = await page.evaluate(() => { const p = document.querySelector("#minikarta svg polygon, #minikarta svg path, #minikarta svg rect"); const b = document.getElementById("minikarta").getBoundingClientRect(); const ele = [...document.querySelectorAll("#minikarta svg *")].map((e) => e.tagName); const r = p ? p.getBoundingClientRect() : null; return { box: [b.x, b.y, b.width, b.height], rum: r ? [r.x + r.width / 2, r.y + r.height / 2] : null, taggar: [...new Set(ele)] }; });
    ut(`minikarta: rutan ${mal.box.map(Math.round)}, element ${mal.taggar}, ett rum vid ${mal.rum && mal.rum.map(Math.round)}`);
    for (const [vad, x, y] of [["på ett rum", ...(mal.rum || [0, 0])], ["på tom yta i hörnet", mal.box[0] + 8, mal.box[1] + mal.box[3] - 8]]) {
      let bytte = 0;
      for (let i = 0; i < 12; i++) {
        const f = await zoom();
        await page.mouse.move(x, y); await page.mouse.down(); await vanta(90); await page.mouse.up(); await vanta(350);
        if ((await zoom()) !== f) bytte++;
      }
      ut(`  12 klick ${vad}: zoomen bytte ${bytte} gånger`);
    }
    // Gå långt åt ett håll och titta på Allt.
    for (let i = 0; i < 40; i++) {
      const l = await lage(page);
      if (l.phase !== "spel" || l.status !== "inne" || l.round > 16) break;
      const d = await page.evaluate(() => {
        if (state.action) return "";
        const me = state.players.find((p) => p.id === state.you);
        const rum = state.rooms.find((r) => r.x === me.x && r.y === me.y);
        window.__rikt = window.__rikt ?? [0, 1, 2, 3].find((i) => rum.d[i] && rum.exit !== i);
        const ord = [window.__rikt, (window.__rikt + 1) % 4, (window.__rikt + 3) % 4];
        const i = ord.find((i) => rum.d[i] && rum.exit !== i);
        return i === undefined ? " " : ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"][i];
      });
      if (d) await page.keyboard.press(d);
      await vanta(700);
    }
    await page.keyboard.press("Escape");
    while ((await zoom()) !== "Allt") { await page.keyboard.press("z"); await vanta(300); }
    await vanta(2500);
    const k = await page.evaluate(() => { const me = state.players.find((p) => p.id === state.you); const xs = state.rooms.map((r) => r.x), ys = state.rooms.map((r) => r.y); return { jag: [me.x, me.y], rum: state.rooms.length, x: [Math.min(...xs), Math.max(...xs)], y: [Math.min(...ys), Math.max(...ys)], runda: state.round, status: me.status }; });
    ut(`  Allt: jag står i ${k.jag} (${k.status}), känner ${k.rum} rum, x ${k.x}, y ${k.y}, runda ${k.runda}`);
    await bild(page, "minikarta-allt");
    await ctx.close();
  },
  // Tornet stänger under vandringen (FLAGGOR med -autostopp-max).
  async stangt() {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await sida(ctx, "stängt");
    await nyttTorn(page); await borja(page);
    await page.waitForFunction(() => /stäng/i.test(document.getElementById("conn").textContent) || !ws || ws.readyState === 3, null, { timeout: 90000 }).catch(() => ut("  stängt: tornet stängde inte på 90 s"));
    await vanta(2500);
    const l = await lage(page);
    const text = await page.evaluate(() => document.body.innerText.split("\n").filter((r) => /stäng|salen|svarar/i.test(r)));
    const knappar = await page.evaluate(() => [...document.querySelectorAll("button, a")].filter((b) => b.offsetParent && !b.disabled).map((b) => b.id || b.textContent.trim().slice(0, 20)));
    ut(`stängt under vandringen: akt=${l.akt} joined=${l.joined} conn="${l.conn}" text=${JSON.stringify(text)}`);
    ut(`  knappar som syns: ${knappar.join(", ")}`);
    await bild(page, "stangt-vandringen");
    for (const k of ["Escape", "Enter"]) { await page.keyboard.press(k); await vanta(800); }
    ut(`  efter Esc och Enter: akt=${(await lage(page)).akt}`);
    await ctx.close();
  },
  // Lobbyn: varningen om stängning, och ett torn som stänger i lobbyn (FLAGGOR med -autostopp-lobby 75s).
  async lobbystang() {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await sida(ctx, "lobbystäng");
    await nyttTorn(page);
    await page.waitForFunction(() => /stäng/i.test(document.getElementById("lobbyRader").innerText), null, { timeout: 60000 }).catch(() => ut("  ingen varning kom på 60 s"));
    ut("lobbystäng: raderna när varningen kom: " + JSON.stringify(await page.evaluate(() => document.getElementById("lobbyRader").innerText.split("\n").slice(-2))));
    await page.locator("#lobbyKlasser .lk-onska").first().click(); await vanta(18000);
    ut("  18 s efter att ha önskat en klass: " + JSON.stringify(await page.evaluate(() => document.getElementById("lobbyRader").innerText.split("\n").slice(-2))));
    await bild(page, "lobbystang-varningen");
    await page.waitForFunction(() => /stängt|closed/i.test(document.body.innerText) || !ws || ws.readyState === 3, null, { timeout: 150000 }).catch(() => ut("  tornet stängde inte på 150 s"));
    await vanta(2500);
    const l = await lage(page);
    const text = await page.evaluate(() => document.body.innerText.split("\n").filter((r) => /stäng|closed/i.test(r)));
    ut(`  när tornet har stängt: akt=${l.akt} joined=${l.joined} text=${JSON.stringify(text)} Redo syns=${await page.locator("#lobbyRedo").isVisible()}`);
    await bild(page, "lobbystang-stangt");
    const fore = await page.evaluate(() => [UI.sprak, document.getElementById("sprakVal").textContent, document.getElementById("salenNytt").textContent]);
    await page.locator("#sprakVal").click().catch((e) => ut("  språkknappen: " + e.message.split("\n")[0])); await vanta(2500);
    const efter = await page.evaluate(() => [UI.sprak, document.getElementById("sprakVal").textContent, document.getElementById("salenNytt").textContent]);
    ut(`  språkknappen i det stängda tornet: ${JSON.stringify(fore)} → ${JSON.stringify(efter)}`);
    await ctx.close();
  },
  // Stå still tills AI:n tar över, och tryck sedan en pil (FLAGGOR med kort turtid).
  async stegigen() {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await sida(ctx, "stegigen");
    await nyttTorn(page); await borja(page);
    await page.waitForFunction(() => /styr dina steg/i.test(document.body.innerText), null, { timeout: 90000 }).catch(() => ut("  AI:n tog inte över på 90 s"));
    await vanta(1500);
    await page.waitForFunction(() => state.phase === "spel", null, { timeout: 5000 }).catch(() => {});
    const d = await page.evaluate(() => { const me = state.players.find((p) => p.id === state.you); const rum = state.rooms.find((r) => r.x === me.x && r.y === me.y); const p = ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"]; const o = p.filter((_, i) => rum.d[i]); return { drag: state.action || "", val: o[o.length - 1] || " ", r: state.round }; });
    await page.evaluate(() => { window.__sett = []; const t0 = performance.now(); window.__iv = setInterval(() => { const e = document.getElementById("spelkort"); const txt = e.hidden ? "(dolt)" : (e.classList.contains("leaving") ? "(går) " : "") + e.innerText.replace(/\s+/g, " ").slice(0, 40); const s = window.__sett; if (!s.length || s[s.length - 1][1] !== txt) s.push([Math.round(performance.now() - t0), txt]); }, 30); });
    await page.keyboard.press(d.val);
    await vanta(4000);
    const sett = await page.evaluate(() => { clearInterval(window.__iv); return window.__sett; });
    ut(`stegigen: AI:ns drag "${d.drag}" r${d.r}, jag tryckte ${d.val}; spelkortet: ${JSON.stringify(sett)}`);
    await ctx.close();
  },
  // Klasskortet stort i lobbyn när vandringen börjar, och klasskortet bland tecknen när rundan avgörs.
  async klasskort() {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await sida(ctx, "klasskort");
    await nyttTorn(page);
    const tornnamn = await page.evaluate(() => document.getElementById("lobbyNamn").textContent.trim());
    const ctx2 = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const annan = await sida(ctx2, "klasskort B");
    await tillSalen(annan);
    await annan.locator("#salenLista .salenRad", { hasText: tornnamn }).first().click({ timeout: 15000 });
    await annan.locator("#salenKlivIn:not([disabled])").click({ timeout: 8000 });
    await annan.waitForFunction(() => joined && state && state.phase === "lobby", null, { timeout: 20000 });
    await page.keyboard.press("Enter"); // A är redo och tittar på ett klasskort
    await vanta(500);
    const kort = page.locator("#lobbyKlasser .lobbyKlass").nth(2);
    const b = await kort.boundingBox();
    await page.mouse.click(b.x + b.width / 2, b.y + 20);
    await vanta(600);
    const a = await lage(page);
    await annan.keyboard.press("Enter"); // B blir redo: vandringen börjar
    await page.waitForFunction(() => state.phase === "spel", null, { timeout: 60000 }).catch(() => {});
    await vanta(1500);
    const c = await lage(page);
    await bild(page, "klasskort-borjan");
    await vanta(6000);
    const e = await lage(page);
    ut(`klasskort i lobbyn: kortet stort=${a.kortvisning} (fas ${a.phase}); 1,5 s in i vandringen: kortet stort=${c.kortvisning}, storkort=${c.storkort}, akt=${c.akt}; 7,5 s in: kortet stort=${e.kortvisning}, storkort=${e.storkort}`);
    await page.keyboard.press("Escape"); await vanta(500);
    await spelaTill(page, (l) => l.round >= 2);
    await page.waitForFunction(() => !state.action && state.phase === "spel" && document.getElementById("storkort").hidden, null, { timeout: 30000 }).catch(() => {});
    const klass = page.locator("#status .hudicon.klass").first();
    ut(`  klasskortet bland tecknen: ${await klass.count()} (${await page.evaluate(() => [...document.querySelectorAll("#status > *")].map((x) => x.className).join("|"))})`);
    if (await klass.count()) {
      await page.keyboard.press("Escape"); await vanta(300);
      await klass.click({ timeout: 5000, force: true }); await vanta(500);
      const r0 = (await lage(page)).round;
      const d = await drag(page); await page.keyboard.press(d || " ");
      const t0 = Date.now(); const sett = [];
      while (Date.now() - t0 < 15000) { const l = await lage(page); const s = `r${l.round} stor=${l.storkort} spel=${l.spelkort}`; if (sett[sett.length - 1]?.[1] !== s) sett.push([Date.now() - t0, s]); await vanta(200); }
      ut(`  klasskortet stort, sedan draget (r${r0}): ${JSON.stringify(sett)}`);
    }
    await ctx.close();
  },
  // Kartan med ett påhittat läge: kistan och en varelse i samma rum, och guldljuset där kammaren låg.
  async kartlage() {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await sida(ctx, "kartläge");
    await nyttTorn(page); await borja(page);
    await vanta(6500); await page.keyboard.press("Escape"); await page.keyboard.press("Escape");
    await page.keyboard.press("z"); await page.keyboard.press("z"); await page.keyboard.press("z"); await vanta(300);
    while ((await page.evaluate(() => document.getElementById("zoomName").textContent)) !== "Nära") { await page.keyboard.press("z"); await vanta(300); }
    await page.evaluate((t) => { window.__typ = t; }, process.env.VARELSE || "");
    // Guldljuset: först utan att någon kammare har funnits, sedan efter att ett grannrum var kammare en stund.
    await page.evaluate(() => MapView.wake()); await vanta(700);
    await bild(page, "kartlage-vakna-utan-kammare");
    await vanta(4000);
    const granne = await page.evaluate(() => {
      const me = state.players.find((p) => p.id === state.you);
      const rum = state.rooms.find((r) => r.x === me.x && r.y === me.y);
      const i = [0, 1, 2, 3].find((i) => rum.d[i] && rum.exit !== i);
      const d = [[0, -1], [1, 0], [0, 1], [-1, 0]][i];
      window.__g = { x: me.x + d[0], y: me.y + d[1] };
      window.__k = setInterval(() => {
        let r = state.rooms.find((r) => r.x === window.__g.x && r.y === window.__g.y);
        if (!r) { r = { x: window.__g.x, y: window.__g.y, d: [true, true, true, true], exit: -1, name: "" }; state.rooms.push(r); }
        r.k = window.__kammare ? "kammare" : "rum";
      }, 40);
      window.__kammare = true;
      return window.__g;
    });
    await vanta(2500);
    await bild(page, "kartlage-kammare-bredvid");
    await page.evaluate(() => { window.__kammare = false; });
    await vanta(2500);
    await bild(page, "kartlage-kammaren-borta");
    await page.evaluate(() => MapView.wake()); await vanta(700);
    await bild(page, "kartlage-vakna-efter-kammare");
    ut(`kartläge: grannrummet ${granne.x},${granne.y} var kammare och blev ett rum; bilderna kartlage-vakna-* är tagna`);
    await page.evaluate(() => clearInterval(window.__k));
    await vanta(4500);
    // Läget ritas om var 100:e ms ur state: lägg kistan och en varelse i mitt rum.
    await page.evaluate(() => {
      window.__sok = setInterval(() => {
        const me = state.players.find((p) => p.id === state.you);
        const rum = state.rooms.find((r) => r.x === me.x && r.y === me.y);
        rum.kista = !!window.__kista;
        if (!(state.monsters || []).some((m) => m.id === 9901)) state.monsters = [...(state.monsters || []), { id: 9901, name: "x", glyph: "k", typ: window.__typ, x: me.x, y: me.y, hp: 3, maxHp: 3 }];
      }, 50);
    });
    await vanta(2500);
    await bild(page, "kartlage-bara-varelse");
    await page.evaluate(() => { window.__kista = true; });
    await vanta(2500);
    await bild(page, "kartlage-kista-varelse");
    await page.evaluate(() => clearInterval(window.__sok));
    ut("kartläge: bilden kartlage-kista-varelse är tagen");
    await ctx.close();
  },
  // Slutet → Till salen → nytt torn: ligger något kvar från förra tornet?
  async nasta() {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await sida(ctx, "nästa");
    await nyttTorn(page); await borja(page);
    await spelaTill(page, () => false);
    await page.waitForFunction(() => state.phase === "slut", null, { timeout: 150000 }).catch(() => ut("  nästa: vandringen tog inte slut"));
    await vanta(2500);
    await page.keyboard.press("Escape"); await vanta(400);
    const slut = await lage(page);
    ut(`nästa: slutet akt=${slut.akt} nivå="${slut.niva}" klasser="${slut.klasser}"`);
    // Reprisen: öppna, stega, stäng.
    if (await page.locator("#chronReplay").isVisible()) {
      await page.locator("#chronReplay").click(); await vanta(1500);
      await bild(page, "nasta-reprisen");
      const rep = await page.evaluate(() => ({ oppen: Repris.oppen(), text: (document.getElementById("repris") || document.body).innerText.slice(0, 200) }));
      ut(`  reprisen öppen=${rep.oppen}: ${JSON.stringify(rep.text)}`);
      await texten(page, "sv", "reprisen");
      for (const k of ["ArrowRight", "ArrowRight", " ", "ArrowLeft"]) { await page.keyboard.press(k); await vanta(300); }
      await page.keyboard.press("Escape"); await vanta(400);
      ut(`  efter Esc: reprisen öppen=${await page.evaluate(() => Repris.oppen())}, akt=${(await lage(page)).akt}`);
    } else ut("  knappen Visa allas vandring syns inte");
    await page.locator("#chronNext").click({ timeout: 8000 }).catch((e) => ut("  Till salen gick inte: " + e.message.split("\n")[0]));
    await vanta(1500);
    const s = await lage(page);
    ut(`  i salen: akt=${s.akt} joined=${s.joined} fas ${s.phase} nivå="${s.niva}" spelkort=${s.spelkort} storkort=${s.storkort} klasser="${s.klasser}"`);
    await bild(page, "nasta-salen");
    await texten(page, "sv", "salen efter slutet");
    await page.locator("#slutLamna").click({ timeout: 8000 }).catch((e) => ut("  Lämna tornet gick inte: " + e.message.split("\n")[0]));
    await page.waitForFunction(() => !joined, null, { timeout: 10000 }).catch(() => ut("  lämnade inte tornet"));
    await page.locator("#salenNytt:not([disabled])").click({ timeout: 15000 });
    await page.waitForFunction(() => joined && state && state.phase === "lobby", null, { timeout: 20000 });
    await vanta(800);
    const l2 = await lage(page);
    const rester = await page.evaluate(() => ({
      rader: document.getElementById("lobbyRader").innerText.slice(0, 200), bag: document.getElementById("bag").innerText, status: document.getElementById("status").innerText.slice(0, 80),
      rumskort: document.getElementById("rumskort").innerText.slice(0, 60), me: document.getElementById("me").innerText.slice(0, 60), logJourney: document.getElementById("logJourney").innerText.slice(0, 60),
      motstand: !document.getElementById("motstand").hidden, besked: document.getElementById("besked").innerText,
    }));
    ut(`  nytt torn, lobbyn: ${l2.namn} nivå="${l2.niva}" klasser="${l2.klasser}" rester=${JSON.stringify(rester)}`);
    await borja(page);
    await vanta(2500);
    const v = await lage(page);
    const r2 = await page.evaluate(() => ({ status: document.getElementById("status").innerText.replace(/\s+/g, " ").slice(0, 80), bag: document.getElementById("bag").innerText.replace(/\s+/g, " "), logJourney: document.getElementById("logJourney").innerText.slice(0, 60), mini: !!document.querySelector("#minikarta canvas, #minikarta svg"), storkortText: document.getElementById("storkort").innerText.slice(0, 60), zoom: document.getElementById("zoomName").textContent }));
    ut(`  andra vandringen: r${v.round} storkort=${v.storkort} spelkort=${v.spelkort} nivå="${v.niva}" ${JSON.stringify(r2)}`);
    await bild(page, "nasta-andra-vandringen");
    await ctx.close();
  },
  // Tangenter medan ett kort visas stort, och medan boken är öppen.
  async tangenter() {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await sida(ctx, "tangenter");
    await nyttTorn(page); await borja(page);
    await vanta(6500); // inträdeskortet går undan
    await spelaTill(page, (l) => l.round >= 2);
    await page.waitForFunction(() => !state.action && state.phase === "spel", null, { timeout: 30000 }).catch(() => {});
    // Klasskortet bland tecknen öppnar kortvisningen.
    const mini = page.locator("#bag [data-kort], #hud [data-kort], #spelkort [data-kort]").first();
    if (await mini.count()) {
      await mini.click({ timeout: 4000 }).catch((e) => ut("  minikortet gick inte att klicka: " + e.message.split("\n")[0]));
      await vanta(400);
      const a = await lage(page);
      const d = await page.evaluate(() => { const me = state.players.find((p) => p.id === state.you); const rum = state.rooms.find((r) => r.x === me.x && r.y === me.y); return ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"].filter((_, i) => rum.d[i])[0] || " "; });
      await page.keyboard.press(d); await vanta(500);
      const b = await lage(page);
      ut(`tangenter: kortvisning öppen=${a.kortvisning}, drag "${a.action}" r${a.round}; efter ${d}: kortvisning=${b.kortvisning}, drag "${b.action}" r${b.round}`);
      await bild(page, "tangenter-kortvisning");
      await page.keyboard.press("Escape"); await vanta(300);
    } else ut("tangenter: inget minikort att öppna");
    await page.waitForFunction(() => !state.action && state.phase === "spel", null, { timeout: 30000 }).catch(() => {});
    await page.keyboard.press("b"); await vanta(600);
    const c = await lage(page);
    await page.keyboard.press("ArrowDown"); await page.keyboard.press(" "); await page.keyboard.press("a"); await page.keyboard.press("Enter"); await vanta(500);
    const e = await lage(page);
    ut(`  boken öppen=${c.bok}, drag "${c.action}" r${c.round}; efter pil, mellanslag, A, Enter: boken=${e.bok}, drag "${e.action}" r${e.round}`);
    await texten(page, "sv", "boken under vandringen");
    for (let i = 0; i < 8; i++) { await page.keyboard.press("ArrowRight"); await vanta(250); await texten(page, "sv", "bokens flik " + i); }
    await bild(page, "tangenter-boken");
    await page.keyboard.press("Escape"); await vanta(300);
    ut(`  efter Esc: boken=${(await lage(page)).bok}`);
    // Z, K, L och ? i tur och ordning, och Esc.
    for (const k of ["z", "z", "z", "z", "k", "k", "l", "?", "Escape", "Escape"]) {
      await page.keyboard.press(k); await vanta(250);
      const x = await page.evaluate(() => ({ zoom: document.getElementById("zoomName").textContent, mini: (() => { const m = document.getElementById("minikarta"); return m ? !m.hidden && !!m.offsetParent : null; })(), logg: document.body.classList.contains("loggenoppen"), hjalp: !document.getElementById("helpbox").hidden }));
      ut(`  ${k}: zoom ${x.zoom}, minikartan ${x.mini}, rundorna ${x.logg}, styrningen ${x.hjalp}`);
    }
    await ctx.close();
  },
};

const okanda = bara.filter((n) => !(n in fall));
if (okanda.length) ut(`okända fall: ${okanda.join(", ")}. Fallen heter: ${Object.keys(fall).join(", ")}`);
for (const [namn, f] of Object.entries(fall)) {
  if (bara.length && !bara.includes(namn)) continue;
  ut(`== ${namn}`);
  try { await f(); } catch (e) { ut(`  AVBRÖTS ${namn}: ${e.message.split("\n")[0]}`); }
}
await browser.close();
stang(0);
