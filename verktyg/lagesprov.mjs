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
const browser = await typ.launch(motor === "chromium" ? { args: [...grafik, "--autoplay-policy=user-gesture-required"] } : {});

// oppna ger en sida som står i en vandring och är loss från tornet.
// window.prov.ut är det sidan har skickat sedan dess, och window.prov.grund
// läget den stod i.
async function oppna(opt, vem) {
  const ctx = await browser.newContext(opt);
  const page = await ctx.newPage();
  page.on("pageerror", (e) => kolla(page, false, `skriptfel: ${e.message}`));
  await page.addInitScript(() => { try { localStorage.setItem("ormtornet-sprak", "sv"); } catch {} });
  // Det proven behöver se inifrån: kartan (window.provKartan), och varje
  // ljud som startas och om ljudet var spärrat då (window.provLjud).
  await page.addInitScript(() => {
    window.provLjud = [];
    window.provCtx = null;
    for (const namn of ["AudioBufferSourceNode", "OscillatorNode"]) {
      const P = window[namn] && window[namn].prototype;
      if (!P) continue;
      const start = P.start;
      P.start = function (...a) {
        window.provCtx = this.context;
        window.provLjud.push(this.context.state);
        return start.apply(this, a);
      };
    }
  });
  await page.goto(bas + "/");
  await page.evaluate(() => {
    const k = window.IsoKarta;
    window.IsoKarta = { stods: k.stods, skapa: (...a) => (window.provKartan = k.skapa(...a)) };
  });
  await page.waitForFunction(() => !document.getElementById("enter").classList.contains("waiting"), null, { timeout: 20000 });
  await page.locator("#enter").click();
  await page.locator("#salenNytt:not([disabled])").click({ timeout: 20000 });
  await page.waitForFunction(() => typeof state !== "undefined" && state && state.phase === "lobby", null, { timeout: 20000 });
  if (!opt.hasTouch) await provaLobbyn(page, vem);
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

// ---- Formerna ----

// Vandrarnas åtta former går att skilja åt utan färg, också så små som
// prickarna är, fyllda och tomma. Skillnaden är andelen av bläcket som
// inte delas av två former.
async function provaFormerna(page, vem) {
  const r = await page.evaluate(() => {
    const px = 30; // prickens 15 px på en skärm med dubbla punkter
    const bild = (d, fylld) => {
      const c = document.createElement("canvas");
      c.width = c.height = px;
      const x = c.getContext("2d");
      x.scale(px / 26, px / 26);
      x.translate(13, 13);
      x.lineWidth = fylld ? 2 : 2.8;
      if (fylld) x.fill(new Path2D(d));
      x.stroke(new Path2D(d));
      const a = x.getImageData(0, 0, px, px).data;
      return Array.from({ length: px * px }, (_, i) => a[i * 4 + 3] / 255);
    };
    const ut = [];
    for (const fylld of [true, false]) {
      const b = MapView.PLAYER_SHAPES.map((d) => bild(d, fylld));
      for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) {
        let olika = 0, alla = 0;
        b[i].forEach((v, k) => { olika += Math.abs(v - b[j][k]); alla += Math.max(v, b[j][k]); });
        ut.push({ par: `${i}–${j}${fylld ? "" : " tomma"}`, skillnad: +(olika / alla).toFixed(2) });
      }
    }
    return { antal: MapView.PLAYER_SHAPES.length, farger: MapView.PLAYER_COLORS.length, minst: ut.sort((a, b) => a.skillnad - b.skillnad).slice(0, 3) };
  });
  await kolla(page, r.antal === r.farger && r.minst[0].skillnad >= 0.25, `${vem}: vandrarnas former går att skilja åt utan färg (${JSON.stringify(r.minst)})`);
  // Åtta vandrare i slutet: var och en har sin form i översta raden.
  await lage(page);
  const former = await page.evaluate(() => {
    const fore = state;
    const s = JSON.parse(JSON.stringify(state));
    const me = s.players.find((p) => p.id === s.you);
    const lagen = ["ute", "dod", "forlorad", "ute", "ute", "dod", "ute", "ute"];
    s.players = lagen.map((status, slot) => ({ ...me, id: slot === me.slot ? me.id : 900 + slot, slot, name: "Prov " + slot, status }));
    const rita = (phase) => {
      state = { ...s, phase, receivedAt: fore.receivedAt }; // eslint-disable-line no-global-assign
      renderCrew();
      return [...document.querySelectorAll("#crew .dot svg.form path:first-child")].map((e) => e.getAttribute("d"));
    };
    const ut = { spel: rita("spel").length, slut: new Set(rita("slut")).size };
    state = fore; // eslint-disable-line no-global-assign
    renderCrew();
    return ut;
  });
  await kolla(page, former.spel === 1 && former.slut === 8, `${vem}: prickarna har var sin form i slutet, och bara den egna syns under vandringen (${JSON.stringify(former)})`);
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

// ---- Pekknapparna ----

// Knapparna som bara kommer i vissa rum: var och en ska synas, vara stor
// nog, gå att trycka på och skicka rätt drag.
async function provaPekknapparna(page, vem) {
  const fall = [
    ["Ta skatt", { rummet: { k: "kammare" } }, "s", "ta"],
    ["Bänd", { rummet: { kista: true } }, "s", "ta"],
    ["Ta mynten", { rummet: { skal: true } }, "s", "ta"],
    ["Göm guld", { rummet: { gom: "ledigt" } }, "s", "ta"],
    ["Ta fram guldet", { rummet: { gom: "ditt" } }, "s", "ta"],
    ["Dra tillbaka", { andra: { dra: 30 } }, "t", "dra"],
    // Alla på en gång, så att raden är som högst.
    ["Dra tillbaka (flest knappar)", { rummet: { kista: true }, andra: { dra: 30, potions: 2 } }, "t", "dra"],
  ];
  await page.evaluate(() => { for (let i = 0; i < 4; i++) MapView.zoom(-1); }); // Nära, som telefonen börjar
  await vanta(1300);
  for (const [namn, l, key, drag] of fall) {
    await lage(page, l);
    await page.evaluate(() => (window.prov.ut = []));
    const knapp = page.locator(`#pekknappar button[data-key="${key}"]`);
    const text = namn.replace(/ \(.*/, "");
    const r = await knapp.evaluate((el) => {
      const b = el.getBoundingClientRect();
      const ligger = (x, y) => el.contains(document.elementFromPoint(x, y));
      const over = [...document.querySelectorAll(".isotangenter span[data-key]")].map((p) => p.getBoundingClientRect())
        .some((p) => p.width && p.x < b.right && b.x < p.right && p.y < b.bottom && b.y < p.bottom);
      return { text: el.textContent, h: b.height, w: b.width, fri: [0.1, 0.5, 0.9].every((f) => ligger(b.x + b.width * f, b.y + b.height / 2)), inne: b.x >= 0 && b.right <= innerWidth && b.y >= 0 && b.bottom <= innerHeight, over };
    }).catch(() => null);
    if (!r) { await kolla(page, false, `${vem}: knappen ${namn} syns inte`); continue; }
    await knapp.tap({ timeout: 2000 }).catch(() => {});
    const ut = await page.evaluate(() => window.prov.ut);
    const fynd = [r.text !== text && `säger "${r.text}"`, (r.h < 44 || r.w < 44) && `är ${r.w} × ${r.h}`, !r.fri && "är täckt", !r.inne && "står utanför skärmen", r.over && "ligger på en pil",
      !(ut.length === 1 && ut[0].t === "act" && ut[0].a === drag) && `skickade ${JSON.stringify(ut)}`].filter(Boolean);
    await kolla(page, !fynd.length, `${vem}: knappen ${namn}${fynd.length ? " " + fynd.join(", ") : ""}`);
  }
}

// ---- Raden som krymper ----

// Tre kort i raden, och sedan en karta där färre får plats (trimRow):
// inget kort får försvinna eller stå två gånger.
async function provaRaden(page, vem) {
  const stor = page.viewportSize();
  await lage(page);
  const kort = ["Ett", "Två", "Tre"].map((rubrik) => ({ slag: "foremal", bild: "rep", rubrik, text: "Prov." }));
  await page.evaluate((kort) => handle({ t: "runda", round: state.round, lines: [], kort }), kort);
  const las = () => page.evaluate(() => {
    const el = $("spelkort");
    const rubriker = [...el.querySelectorAll(":scope > .ok-rad .ok-namn, :scope > .ok-inner > .ok-front > .ok-namn")].map((e) => e.textContent);
    const mini = [...el.querySelectorAll(".ok-fler .minikort")].map((m) => JSON.parse(m.dataset.kort).rubrik);
    return { rad: rubriker.length, alla: [...rubriker, ...mini].sort().join(" ") };
  });
  const fore = await las();
  await page.setViewportSize({ width: 800, height: 700 });
  await vanta(900);
  const efter = await las();
  await kolla(page, fore.rad === 3 && efter.rad < fore.rad, `${vem}: raden krymper från ${fore.rad} till ${efter.rad} kort på en mindre karta`);
  await kolla(page, fore.alla === "Ett Tre Två" && efter.alla === fore.alla, `${vem}: inget kort försvinner (${fore.alla} / ${efter.alla})`);
  await page.setViewportSize(stor);
  await page.evaluate(() => hideRoundCard());
  await vanta(600);
}

// I källarvalven går det inte att välja ett drag, och då ska panelen inte
// be om det.
async function provaKallarvalven(page, vem) {
  await lage(page);
  const ber = () => page.evaluate(() => $("panel").textContent.includes(t("nu_valj_ditt")));
  const uppe = await ber();
  await lage(page, { andra: { cellar: 2 } });
  const nere = await ber();
  await kolla(page, uppe && !nere, `${vem}: panelen ber om ett drag i tornet men inte i källarvalven (${uppe} / ${nere})`);
  await lage(page);
}

// ---- Knapparna och tangenterna ----

// Webbläsarna gör olika med en knapp som har fokus. En knapp man har
// klickat på med musen får inte ta tangenten: i lobbyn är Enter Redo, och
// under vandringen väntar mellanslag. En knapp man har gått till med Tab
// trycks däremot in av Enter i lobbyn (tabbedButton i web/app.js).
async function provaLobbyn(page, vem) {
  await page.evaluate(() => { window.provSend = send; window.provUt = []; send = (o) => window.provUt.push(o.t); }); // eslint-disable-line no-global-assign
  const knapp = page.locator("#ljudVal .ljudval-musik");
  const las = () => page.evaluate(() => ({ musik: localStorage.getItem("ormtornet.musik"), redo: window.provUt.filter((t) => t === "ready").length }));
  await knapp.click();
  const fore = await las();
  await page.keyboard.press("Enter");
  let l = await las();
  await kolla(page, l.redo === 1 && l.musik === fore.musik, `${vem}: i lobbyn är Enter Redo efter ett musklick på en knapp (${JSON.stringify(l)})`);
  // Tab går till knapparna; i Safaris motor är det Alt och Tab.
  await page.evaluate(() => (window.provUt = []));
  let framme = false;
  for (let i = 0; i < 40 && !framme; i++) {
    await page.keyboard.press(motor === "webkit" ? "Alt+Tab" : "Tab");
    framme = await knapp.evaluate((el) => el === document.activeElement);
  }
  await page.keyboard.press("Enter");
  l = await las();
  await kolla(page, framme && l.redo === 0 && l.musik !== fore.musik, `${vem}: Enter trycker på knappen man har gått till med Tab (${JSON.stringify({ framme, ...l })})`);
  await page.evaluate(() => { send = window.provSend; }); // eslint-disable-line no-global-assign
}
async function provaMellanslag(page, vem) {
  await lage(page);
  await page.evaluate(() => { for (let i = 0; i < 4; i++) MapView.zoom(-1); window.prov.ut = []; });
  await page.locator("#zoomOut").click();
  await page.keyboard.press(" ");
  const l = await page.evaluate(() => ({ niva: parseFloat(localStorage.getItem("ormtornet.zoom")), ut: window.prov.ut.filter((m) => m.t !== "puls") }));
  await kolla(page, l.niva === 1 && l.ut.length === 1 && l.ut[0].a === "vanta", `${vem}: mellanslag väntar efter ett musklick på en knapp (${JSON.stringify(l)})`);
}

// ---- Guldljuset ----

// När ormen vaknar lyser guldet i kammaren man känner till. Flyttar den
// till ett rum man inte känner till får inget ljus stå kvar.
async function provaGuldljuset(page, vem) {
  const ljus = async (vill) => {
    // Kartan bygger om tornet och ritar; ett nytt rum landar först som en
    // bricka. Ormen är vaken i 3,5 sekunder, så varje läge väcker den igen.
    await page.evaluate(() => MapView.wake());
    await page.waitForFunction((vill) => { const l = window.provKartan.guldljus; return (l ? l.intensity > 0 : false) === vill; }, vill, { timeout: 2500 }).catch(() => {});
    await vanta(100);
    return page.evaluate(() => { const l = window.provKartan.guldljus; return l ? { styrka: l.intensity, x: l.position.x } : { styrka: 0, x: 0 }; });
  };
  await lage(page, { rum: [{ dx: 1, dy: 0, k: "kammare" }] });
  const fore = await ljus(true);
  await kolla(page, fore.styrka > 0, `${vem}: guldet lyser i kammaren när ormen vaknar`);
  await lage(page, { rum: [{ dx: -1, dy: 0, k: "kammare" }] });
  const flyttat = await ljus(true);
  await kolla(page, flyttat.styrka > 0 && flyttat.x < fore.x, `${vem}: ljuset flyttar med kammaren (${JSON.stringify([fore, flyttat])})`);
  await lage(page, { rum: [{ dx: 1, dy: 0 }] });
  await kolla(page, (await ljus(false)).styrka === 0, `${vem}: inget ljus står kvar när kammaren är okänd`);
}

// ---- Ljuden efter en omladdning ----

// Efter en omladdning spärrar webbläsaren ljudet tills man trycker. Det
// som händer under tiden får inte läggas på hög och spelas då.
async function provaLjuden(page, vem) {
  await page.reload();
  await page.waitForFunction(() => typeof state !== "undefined" && state && state.phase === "spel", null, { timeout: 20000 });
  await vanta(500);
  const fore = await page.evaluate(() => window.provLjud.length);
  await page.evaluate(async () => {
    for (let i = 0; i < 8; i++) {
      handle({ t: "runda", round: state.round + i, lines: [], kort: [{ slag: "nave", bild: "nave", rubrik: "Prov", text: "Prov." }, { slag: "skrik", bild: "skrik", rubrik: "Prov", text: "Prov." }] });
      for (const s of ["runda", "val", "vagg"]) handle({ t: "sound", s });
      await new Promise((r) => setTimeout(r, 100));
    }
  });
  const under = await page.evaluate((n) => window.provLjud.slice(n).filter((s) => s !== "running").length, fore);
  await kolla(page, under === 0, `${vem}: inga ljud läggs på hög medan ljudet är spärrat (${under})`);
  // Ett tryck släpper fram ljudet, och bara det som händer sedan hörs.
  await page.mouse.click(5, page.viewportSize().height / 2);
  await vanta(700);
  const klang = await page.evaluate(() => (window.provCtx ? window.provCtx.state : "inget ljud"));
  await page.evaluate(() => handle({ t: "sound", s: "val" }));
  const efter = await page.evaluate(() => window.provLjud.slice(-1)[0]);
  await kolla(page, klang === "running" && efter === "running", `${vem}: ljudet hörs efter ett tryck (${klang})`);
}

const TELEFON = { viewport: { width: 390, height: 844 }, hasTouch: true, ...(motor === "firefox" ? {} : { isMobile: true }) };
const DATOR = { viewport: { width: 1440, height: 900 } };

await Promise.all([[TELEFON, "telefonen"], [DATOR, "datorn"]].map(async ([opt, vem]) => {
  const page = await oppna(opt, vem);
  await provaPilarna(page, vem);
  await provaFormerna(page, vem);
  await provaKlasskortet(page, vem);
  if (opt.hasTouch) await provaPekknapparna(page, vem);
  else {
    await provaRaden(page, vem);
    await provaMellanslag(page, vem);
  }
  await provaKallarvalven(page, vem);
  await provaGuldljuset(page, vem);
  await provaLjuden(page, vem);
}));

await browser.close();
console.log(fel ? `${fel} fynd. Bilderna står i ${mapp}` : "inga fynd");
stang(fel ? 1 : 0);
