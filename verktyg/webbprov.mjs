// Webbläsarprovet: startar tornet och spelar en kort vandring i tre
// webbläsare, en stor och en liten dator och en telefon (390 × 844,
// pekskärm, docs/mobilvyn.md), och letar efter det som robotarna
// inte ser: fel i skripten, texter på sidan som är trasiga, tangenterna vid
// dörrarna som ligger över varandra, en sida som är bredare än skärmen,
// minikort som inte går att öppna, mellanslag som inte spelar efter ett
// minikort och en omladdning som inte berättar rummet igen. Det tar en
// bild av varje fas i alla webbläsarna. Tornet är en tornväktare på den
// egna datorn med sidorna som på GitHub Pages (dev.go): datorn startar ett
// nytt torn i salen och den lilla datorn och telefonen går in i det från
// salen. Telefonen spelar med tryck: dörrarna som lyser och
// pekknapparna, aldrig tangenter. Se README, "The browser test".
//
//   node verktyg/webbprov.mjs [mapp] [sv|en] [chromium|firefox|webkit]
//
// WebKit är Safaris motor. Firefox kan inte härma en telefon, så där
// spelar bara de två datorerna; i WebKit provas inte zoomen med två
// fingrar, som styrs genom Chromiums eget gränssnitt. Kontroll kör bara
// Chromium.
//
// Mappen (förval webbprov/) får bilderna och rapport.txt. Provet slutar
// med 1 om något hittades. Kräver Node 22, Go och Playwright med Chromium
// (npm install playwright i klient/ eller globalt).
import { spawn, execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { kontrollera } from "./textkontroll.mjs";

const rot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const mapp = path.resolve(process.argv[2] || "webbprov");
const sprak = process.argv[3] || "sv";
const motor = process.argv[4] || "chromium";
// BROMSA=6 gör sidorna sex gånger långsammare, som på en belastad dator
// (bara Chromium). Provet ska vara grönt då också.
const broms = Number(process.env.BROMSA) || 1;
const port = 8400 + Math.floor(Math.random() * 1000);
const bas = `http://127.0.0.1:${port}`;

// Playwright hämtas där det finns: i klient/, globalt eller bredvid.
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
const rapport = [];
const fynd = [];
const logga = (s) => { rapport.push(s); console.log(s); };
const fynna = (vem, s) => {
  const rad = `FYND ${vem}: ${s}`;
  if (fynd.includes(rad)) return;
  fynd.push(rad);
  logga(rad);
};
const vanta = (ms) => new Promise((r) => setTimeout(r, ms));

// Tornväktaren: byggs till en tillfällig fil och startas på den egna
// datorn med sidorna. Tornen får en kort vandring; AI-spelare fyller upp
// till fyra vandrare som i molnet. Rundan går vidare när alla har valt, så
// den långa tiden märks bara på en dator som inte hinner med: med åtta
// sekunder tog rundorna slut innan provet hade valt något.
const bin = path.join(os.tmpdir(), `ormtornet-webbprov-${process.pid}`);
logga(`bygger tornet …`);
execFileSync("go", ["build", "-o", bin, "."], { cwd: rot, stdio: "inherit" });
const server = spawn(bin, [
  "-addr", `127.0.0.1:${port}`, "-torn-flaggor", "-sol 8 -turtid 20s -autostopp 0",
], { cwd: rot, stdio: ["ignore", "pipe", "pipe"] });
let serverlogg = "";
server.stdout.on("data", (d) => (serverlogg += d));
server.stderr.on("data", (d) => (serverlogg += d));
// Avslutas tornet under provet står det som ett fynd, med de sista
// raderna det skrev (till exempel en panic).
let stanger = false;
server.on("exit", (kod, signal) => {
  if (stanger) return;
  const sista = serverlogg.trim().split("\n").filter((l) => !l.includes("Vandringen börjar")).slice(-12).join("\n");
  // Ett fynd, inte bara en rad: annars slutade provet med "inga fynd" och
  // kod 0 fast tornet hade dött.
  fynna("tornet", `avslutades (${kod ?? signal}) under provet:\n${sista}`);
});
function stang(kod) {
  stanger = true;
  server.kill();
  try { fs.unlinkSync(bin); } catch {}
  fs.writeFileSync(path.join(mapp, "rapport.txt"), rapport.join("\n") + "\n");
  process.exit(kod);
}
// Dör provet av ett fel utanför vandringen, som när webbläsaren inte
// startar, stängs tornet ändå och blir inte kvar på porten.
for (const h of ["uncaughtException", "unhandledRejection"]) {
  process.on(h, (e) => {
    console.error(e);
    stang(2);
  });
}
for (let i = 0; ; i++) {
  // Ett torn som dog i starten, till exempel för att porten var upptagen
  // av ett kvarglömt torn: då skulle provet annars köras mot det gamla.
  if (server.exitCode !== null || server.signalCode) { console.error(serverlogg); stang(2); }
  try { await fetch(bas + "/"); break; } catch {}
  if (i > 100) { console.error(serverlogg); stang(2); }
  await vanta(100);
}

// På en Mac ritar grafikkortet kartan; i programvara tar det hela datorn.
const grafik = process.platform === "darwin" ? ["--use-angle=metal"] : ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"];
const browser = await typ.launch(motor === "chromium" ? { args: grafik } : {});

// En spelare: en sida i en egen webbläsare, med det den har sett.
async function spelare(namn, opt) {
  const { musen, ...kontext } = opt;
  const ctx = await browser.newContext(kontext);
  const page = await ctx.newPage();
  if (broms > 1 && motor === "chromium") await (await ctx.newCDPSession(page)).send("Emulation.setCPUThrottlingRate", { rate: broms });
  const s = { namn, page, sett: new Set(), bilder: new Set(), musen: !!opt.musen, peken: !!opt.hasTouch };
  page.on("pageerror", (e) => fynna(namn, `skriptfel: ${e.message}${e.stack ? " (" + e.stack.split("\n").slice(1, 3).map((r) => r.trim()).join(" ") + ")" : ""}`));
  page.on("console", (m) => {
    if (m.type() === "error") fynna(namn, `konsolen: ${m.text()}`);
  });
  page.on("response", (r) => {
    if (r.status() >= 400 && !r.url().endsWith("favicon.ico")) fynna(namn, `${r.status()} ${r.url()}`);
  });
  // Språket väljs på sidan, som med knappen In English i introt.
  await page.addInitScript((l) => {
    try { localStorage.setItem("ormtornet-sprak", l); } catch {}
  }, sprak);
  await page.goto(bas + "/");
  return s;
}

const dator = await spelare("datorn", { viewport: { width: 1440, height: 900 } });
// Den lilla datorn spelar med musen: den klickar på knapparna och på
// tangenterna vid dörrarna.
const lilla = await spelare("lilla-datorn", { viewport: { width: 1024, height: 700 }, musen: true });
// Telefonen spelar med fingret: den trycker på dörrarna som lyser och
// på pekknapparna, och har inget tangentbord (docs/mobilvyn.md).
const telefon = motor === "firefox" ? null : await spelare("telefonen", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, musen: true });
const alla = [dator, lilla, telefon].filter(Boolean);
// ror klickar med musen, eller trycker med fingret på telefonen.
const ror = (s, loc, opt) => (s.peken ? loc.tap(opt) : loc.click(opt));

// Läget i sidan: tillståndet från tornet och vad som syns.
const lage = (s) => s.page.evaluate(() => {
  const st = typeof state !== "undefined" ? state : null;
  const me = st && st.players ? st.players.find((p) => p.id === st.you) : null;
  return {
    joined: typeof joined !== "undefined" && joined,
    intro: document.getElementById("start").classList.contains("active"),
    phase: st ? st.phase : "",
    round: st ? st.round : -1,
    action: st ? st.action : "",
    // I källarvalven går det inte att välja något drag.
    inne: !!me && me.status === "inne" && !(st.cellar > 0),
    namn: st && st.players ? st.players.map((p) => p.name) : [],
  };
});

// granska letar i det som syns efter trasiga texter, en sida som är
// bredare än skärmen och tangenter vid dörrarna som ligger över varandra
// eller under raden med spelkort. Kartan glider efter vandraren och raden
// krymper först en stund efter (trimRow), så tangenterna är ett fynd bara
// om de ligger likadant när de mäts en gång till.
async function granska(s, fas, igen) {
  const dorrar = [];
  const g = await s.page.evaluate(() => {
    const syns = (el) => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none";
    };
    const tangenter = [...document.querySelectorAll(".isodorrar [data-key]")]
      .filter(syns).map((el) => {
        const r = el.getBoundingClientRect();
        // Raden med spelkort får inte nå ens rum (rowSize i web/app.js).
        const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        const kort = top && top.closest("#spelkort");
        // På telefonen ligger dörrarna överst, så där jämförs ytorna.
        const spel = document.getElementById("spelkort");
        const sr = spel.getBoundingClientRect();
        const pa = innerWidth <= 700 && !spel.hidden && !spel.classList.contains("leaving")
          && r.left < sr.right && sr.left < r.right && r.top < sr.bottom && sr.top < r.bottom;
        // Rummet bakom dörren går också att trycka på: ytan för ett finger är
        // båda tillsammans.
        const b = document.querySelector(`.isobakom [data-key="${el.dataset.key}"]`).getBoundingClientRect();
        const yta = [Math.max(r.right, b.right) - Math.min(r.x, b.x), Math.max(r.bottom, b.bottom) - Math.min(r.y, b.y)];
        return { k: el.dataset.key, x: r.x, y: r.y, w: r.width, h: r.height, yta, underRaden: pa || (!!kort && !kort.classList.contains("leaving")) };
      });
    const kartan = document.getElementById("mapbox").getBoundingClientRect();
    const skrivs = [];
    // Språkvalet står på det andra språket med flit (På svenska, In English).
    for (const id of ["sprakVal"]) {
      const e = document.getElementById(id);
      if (e) skrivs.push(e.innerText.trim());
    }
    // Salen visar tornets namn på det andra språket svagare under (salen.js).
    document.querySelectorAll(".salenRad .annat").forEach((e) => skrivs.push(e.innerText.trim()));
    // Vandrarnas namn kan ha svenska bokstäver också på engelska (Åsa).
    const namn = typeof state !== "undefined" && state && state.players ? state.players.map((p) => p.name) : [];
    return {
      text: document.body.innerText,
      namn,
      skrivs,
      bredd: document.documentElement.scrollWidth,
      skarm: innerWidth,
      tangenter,
      kartan: { x: kartan.x, y: kartan.y, w: kartan.width, h: kartan.height },
      utanWebgl: !document.getElementById("mapNone").hidden,
    };
  });
  const skrivs = new Set(g.skrivs);
  // I WebKit kan språkvalet stå sist på samma rad som ett besked.
  const utan = (r) => [...skrivs].filter((k) => k.includes(" ") && r !== k && r.endsWith(k)).reduce((u, k) => u.slice(0, -k.length).trim(), r);
  for (const rad of g.text.split("\n").map((r) => utan(r.trim())).filter((r) => r.includes(" "))) {
    if (s.sett.has(rad) || skrivs.has(rad)) continue;
    s.sett.add(rad);
    const utanNamn = g.namn.filter(Boolean).reduce((r, n) => r.split(n).join("X"), rad);
    const fel = kontrollera(utanNamn, sprak);
    if (fel.length) fynna(s.namn, `trasig text i ${fas} [${fel.join(", ")}]: ${rad}`);
  }
  if (g.bredd > g.skarm + 1) fynna(s.namn, `sidan är ${g.bredd} bildpunkter bred på en skärm på ${g.skarm} i ${fas}`);
  if (g.utanWebgl) fynna(s.namn, "kartan ritades inte (ingen WebGL i webbläsaren)");
  const t = g.tangenter;
  for (const a of t) {
    // På telefonen ligger spelkortet ned under tecknen, och ska sluta
    // ovanför dörrarna (docs/mobilvyns-smasaker.md). Där ska dörrarna också
    // vara stora nog för ett finger.
    if (a.underRaden) dorrar.push(`spelkortet och tangenten ${a.k} vid dörren ligger över varandra i ${fas}`);
    if (s.peken && Math.min(...a.yta) < 43) dorrar.push(`dörren ${a.k} är ${a.yta.map(Math.round).join(" × ")} punkter i ${fas}, för liten för ett finger`);
  }
  for (let i = 0; i < t.length; i++) {
    for (let j = i + 1; j < t.length; j++) {
      const a = t[i], b = t[j];
      if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) {
        dorrar.push(`tangenterna ${a.k} och ${b.k} ligger över varandra i ${fas}`);
      }
    }
  }
  if (igen) return dorrar;
  if (dorrar.length) {
    await vanta(700);
    const kvar = await granska(s, fas, true);
    dorrar.filter((d) => kvar.includes(d)).forEach((d) => fynna(s.namn, d));
  }
}

async function bild(s, namn) {
  if (s.bilder.has(namn)) return;
  s.bilder.add(namn);
  await s.page.screenshot({ path: path.join(mapp, `${s.namn}-${namn}.png`) });
}

// tryck klickar på något med musen. Ligger något annat över det, som
// det stora kortet, väntar det högst tre sekunder och skriver vad som låg
// i vägen (en iakttagelse, inget fynd), och svarar false.
async function tryck(s, loc, vad) {
  try {
    await ror(s, loc, { timeout: 3000 });
    return true;
  } catch (e) {
    const rad = `OBS ${s.namn}: ${vad} gick inte att klicka på` + (await iVagen(loc, e));
    if (!rapport.includes(rad)) logga(rad);
    return false;
  }
}

// iVagen säger varför ett tryck eller klick inte gick: det som låg över
// mitten av knappen, med närmaste id (#spelkort, #storkort och så vidare),
// eller annars Playwrights skäl, till exempel att knappen rörde sig, var
// borta ur sidan eller låg utanför fönstret.
async function iVagen(loc, e) {
  const over = await loc.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    if (!top || el.contains(top)) return "";
    const med = top.closest("[id]");
    return med ? "#" + med.id : top.tagName.toLowerCase();
  }).catch(() => "");
  if (over) return `; ${over} låg över`;
  const skal = String(e.message).match(/ - (element is [^\n]*|element was [^\n]*|[^\n]*outside[^\n]*|[^\n]*intercepts[^\n]*|[^\n]*not stable[^\n]*|[^\n]*detached[^\n]*)/g) || [];
  const varfor = (skal.pop() || "").replace(/^ - /, "");
  return varfor ? `; ${varfor}` : "; " + String(e.message).split("\n")[0];
}

// klicka klickar på något i en av webbläsarna. Går det inte på tio
// sekunder blir det ett fynd som säger varför, och provet fortsätter.
async function klicka(s, loc, vad) {
  try {
    await ror(s, loc, { timeout: 10000 });
    return true;
  } catch (e) {
    fynna(s.namn, `${vad} gick inte att klicka på` + (await iVagen(loc, e)));
    return false;
  }
}
const tangent = (s, k) => s.page.evaluate((k) => pressKey(k), k);

// provaLjud slår av musiken i salen och på igen (Ljudval i web/app.js):
// knappen ska synas, valet sparas i webbläsaren och raden i frågetecknet
// visa samma sak.
async function provaLjud(s) {
  const knapp = s.page.locator("#ljudVal .ljudval-musik");
  if (!(await knapp.isVisible())) {
    fynna(s.namn, "ljudvalet syns inte i salen");
    return;
  }
  for (const vantat of ["0", "1"]) {
    await klicka(s, knapp, "Musik");
    const l = await s.page.evaluate(() => ({
      sparat: localStorage.getItem("ormtornet.musik"),
      salen: document.querySelector("#ljudVal .ljudval-musik").textContent,
      hjalpen: document.querySelector("#helpLjud .ljudval-musik").textContent,
    }));
    if (l.sparat !== vantat || l.salen !== l.hjalpen) {
      fynna(s.namn, `ljudvalet: sparat ${l.sparat}, väntat ${vantat}, salen "${l.salen}", frågetecknet "${l.hjalpen}"`);
    }
  }
}

// gaIn går förbi introt till salen, och därifrån in i ett torn: datorn
// startar ett nytt och den lilla datorn går in i det som står i salen (Kliv in
// fyller bara torn som Kliv in har öppnat). I tornet går sidan direkt in,
// utan introt, också efter en omladdning.
async function gaIn(s) {
  for (let steg = 0; steg < 4; steg++) {
    // Inne, i salen eller i ett intro med knappen Gå in redo.
    await s.page.waitForFunction(() => typeof joined !== "undefined" && (joined ||
      document.getElementById("salen").classList.contains("active") ||
      (document.getElementById("start").classList.contains("active") &&
        !document.getElementById("enter").classList.contains("waiting"))), null, { timeout: 20000 });
    const var_ = await s.page.evaluate(() => joined ? "inne" : document.getElementById("salen").classList.contains("active") ? "salen" : "introt");
    if (var_ === "inne") return;
    if (var_ === "introt") {
      if (steg) fynna(s.namn, "introt visades igen i tornet");
      await bild(s, steg ? "1-introt-i-tornet" : "1-introt");
      // Svarade tornväktaren trögt på introts första fråga säger knappen
      // Försök igen, och första trycket frågar bara om: tryck igen.
      let ute = false;
      for (let tryck = 0; tryck < 3 && !ute; tryck++) {
        // Har sidan hunnit lämna introt finns knappen inte kvar: då
        // väntar klicket inte på den.
        if (s.musen) await ror(s, s.page.locator("#enter"), { timeout: 3000 }).catch(() => {});
        else await s.page.keyboard.press("Enter");
        ute = await s.page.waitForFunction(() => joined || !document.getElementById("start").classList.contains("active"), null, { timeout: 6000 }).then(() => true, () => false);
      }
      if (!ute) throw new Error("introt gick inte att lämna med tre tryck");
      continue;
    }
    await s.page.locator("#salenNytt:not([disabled])").waitFor({ timeout: 15000 });
    await bild(s, "1-salen");
    if (s === dator) await provaLjud(s);
    if (s === dator) await klicka(s, s.page.locator("#salenNytt"), "Starta ett nytt torn");
    else {
      const rad = s.page.locator("#salenLista .salenRad:not([disabled])").first();
      await rad.waitFor({ timeout: 15000 });
      await granska(s, "salen");
      await tryck(s, rad, "tornet i salen");
      await tryck(s, s.page.locator("#salenKlivIn:not([disabled])"), "Kliv in");
    }
    // Lobbyn står i salen (docs/salen-och-lobbyn.md): inne är ansluten.
    await s.page.waitForFunction(() => joined, null, { timeout: 20000 });
  }
  fynna(s.namn, "kom inte in i tornet efter introt och salen");
}

// utOchIn går från lobbyn till salen och in i samma torn igen, utan att
// sidan laddas om (docs/salen-och-lobbyn.md). Länken står i adressfältet
// när man är inne och inte i salen.
async function utOchIn(s) {
  await s.page.waitForFunction(() => joined && state && state.phase === "lobby", null, { timeout: 20000 });
  await s.page.evaluate(() => (window.provLaddning = 1));
  await klicka(s, s.page.locator("#lobbySalen"), "Lämna tornet");
  await s.page.waitForFunction(() => !joined && document.getElementById("salen").classList.contains("active"), null, { timeout: 15000 })
    .catch(() => fynna(s.namn, "Lämna tornet lämnade inte tornet"));
  if (await s.page.evaluate(() => location.hash.includes("torn="))) fynna(s.namn, "länken står kvar i salen");
  const rad = s.page.locator("#salenLista .salenRad:not([disabled])").first();
  await rad.waitFor({ timeout: 15000 });
  await tryck(s, rad, "tornet i salen");
  await tryck(s, s.page.locator("#salenKlivIn:not([disabled])"), "Kliv in");
  await s.page.waitForFunction(() => joined && state && state.phase === "lobby", null, { timeout: 20000 })
    .catch(() => fynna(s.namn, "kom inte in i tornet igen från salen"));
  if (!(await s.page.evaluate(() => location.hash.includes("torn=")))) fynna(s.namn, "länken saknas i tornet");
  if (!(await s.page.evaluate(() => window.provLaddning === 1))) fynna(s.namn, "sidan laddades om mellan salen och tornet");
  // Länken öppnar salen med lobbyn till höger.
  await s.page.reload();
  await s.page.waitForFunction(() => typeof joined !== "undefined" && joined && state && state.phase === "lobby" &&
    document.getElementById("salen").classList.contains("active") && !document.getElementById("lobbyBox").hidden, null, { timeout: 20000 })
    .catch(() => fynna(s.namn, "länken öppnade inte salen med lobbyn"));
  logga(`${s.namn} gick till salen och in igen`);
}

// tillSalen går från slutet till salen med knappen Till salen, som också
// är rösten för att gå tillbaka (docs/salen-och-lobbyn.md): ens torn står
// till höger med läget, Tillbaka till krönikan och Lämna tornet. Sidan
// laddas inte om.
async function tillSalen(s) {
  await s.page.evaluate(() => (window.provLaddning = 2));
  const iSalen = () => s.page.waitForFunction(() => joined && document.getElementById("salen").classList.contains("active") &&
    !document.getElementById("slutBox").hidden, null, { timeout: 15000 }).then(() => true, () => false);
  if (!(await klicka(s, s.page.locator("#chronNext"), "Till salen"))) return;
  if (!(await iSalen())) return fynna(s.namn, "Till salen i slutet visade inte tornet i salen");
  // Rösten kommer tillbaka med tornets nästa tillstånd.
  await s.page.waitForFunction(() => state.phase !== "slut" || (myPlayer() && myPlayer().ready), null, { timeout: 5000 })
    .catch(() => fynna(s.namn, "Till salen röstade inte för att gå tillbaka"));
  await granska(s, "slutet i salen");
  if (await s.page.evaluate(() => !!document.body.dataset.niva)) fynna(s.namn, "tornets avslöjande syns i salen");
  await vanta(1800); // tornet tonas in bakom salen
  await bild(s, "9-salen-slut");
  // Rösten kan redan ha gett nästa torns lobby; då finns slutet inte kvar.
  if (await s.page.evaluate(() => state.phase !== "slut")) {
    logga(`${s.namn} gick från slutet till salen, och nästa torns lobby stod där`);
    return;
  }
  if (!(await klicka(s, s.page.locator("#slutKronika"), "Tillbaka till krönikan"))) return;
  await s.page.waitForFunction(() => document.getElementById("chronscreen").classList.contains("active"), null, { timeout: 10000 })
    .catch(() => fynna(s.namn, "Tillbaka till krönikan visade inte krönikan"));
  if (!(await klicka(s, s.page.locator("#chronNext"), "Till salen igen"))) return;
  if (!(await iSalen())) return fynna(s.namn, "Till salen en andra gång visade inte tornet i salen");
  if (!(await klicka(s, s.page.locator("#slutLamna"), "Lämna tornet i slutet"))) return;
  await s.page.waitForFunction(() => !joined && document.getElementById("salen").classList.contains("active"), null, { timeout: 15000 })
    .catch(() => fynna(s.namn, "Lämna tornet i slutet lämnade inte tornet"));
  if (!(await s.page.evaluate(() => window.provLaddning === 2))) fynna(s.namn, "sidan laddades om på väg till salen");
  await bild(s, "9-salen-efter");
  logga(`${s.namn} gick från slutet till salen, tillbaka till krönikan och ut ur tornet`);
}

// draget för en spelare: datorn trycker en pil mot en öppen dörr, och den
// lilla datorn klickar på tangenten vid en dörr.
async function spela(s) {
  const val = await s.page.evaluate(() => {
    const me = state.players.find((p) => p.id === state.you);
    const rum = state.rooms.find((r) => r.x === me.x && r.y === me.y);
    const pilar = ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"];
    const oppna = rum ? pilar.filter((_, i) => rum.d[i]) : [];
    return oppna.length ? oppna[Math.floor(Math.random() * oppna.length)] : " ";
  });
  if (s.peken) return spelaMedFingret(s, val);
  const runda = await s.page.evaluate(() => state.round);
  let vidDorren = false;
  const vid = s.page.locator(`.isodorrar [data-key="${val}"]`);
  if (s.musen && await vid.count() && await vid.first().isVisible()) {
    vidDorren = await tryck(s, vid.first(), "tangenten vid dörren");
    if (!vidDorren) await tangent(s, val);
  } else await s.page.keyboard.press(val);
  // Draget syns i läget, eller så var det det sista som behövdes och
  // rundan gick vidare: annars valde tangenten eller klicket ingenting.
  const vantat = { ArrowUp: "N", ArrowRight: "E", ArrowDown: "S", ArrowLeft: "W", " ": "vanta" }[val];
  const valt = await s.page.waitForFunction(([r0, a]) => state.action === a || state.round > r0 || state.phase !== "spel", [runda, vantat], { timeout: 15000 }).then(() => true, () => false);
  if (!valt) {
    fynna(s.namn, `${vidDorren ? "ett klick vid dörren" : "tangenten"} valde inte draget ${vantat} i runda ${runda} (draget är "${await s.page.evaluate(() => state.action)}")`);
    await bild(s, "fel-draget");
  } else if (vidDorren) s.vidDorren = (s.vidDorren || 0) + 1;
}

// pekaPa trycker med fingret mitt på något, som en människa gör: där det
// står, utan att vänta på att kartan står stilla. Ligger något annat över
// svarar den vad.
async function pekaPa(s, loc) {
  const p = await loc.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const x = r.x + r.width / 2, y = r.y + r.height / 2;
    const top = document.elementFromPoint(x, y);
    const over = !top || el.contains(top) ? "" : (top.closest("[id]") ? "#" + top.closest("[id]").id : top.tagName.toLowerCase());
    return { x, y, over };
  }).catch(() => null);
  if (!p) return "borta";
  if (p.over) return p.over;
  await s.page.touchscreen.tap(p.x, p.y);
  return "";
}

// spelaMedFingret är telefonens drag (docs/mobilvyn.md): ett tryck på
// en dörr som lyser, i strid ibland Anfall, och var tredje runda Vänta
// (Håll garden i strid) med pekknapparna. Ett spelkort som ligger över
// dörren trycks bort först, som man gör med fingret. Draget ska synas i
// tillståndet; annars är det ett fynd. Telefonen har inga tangenter.
async function spelaMedFingret(s, val) {
  // kan säger om vandraren kan välja ett drag just nu: vandringen pågår,
  // hen är inne och inte i källarvalven.
  const kan = () => s.page.evaluate(() => {
    const me = myPlayer();
    return state.phase === "spel" && !!me && me.status === "inne" && !(state.cellar > 0);
  });
  if (!(await kan())) return;
  const l = await s.page.evaluate(() => ({
    runda: state.round,
    knappar: [...document.querySelectorAll("#pekknappar button")].filter((b) => b.offsetHeight).map((b) => b.dataset.drag),
    sma: [...document.querySelectorAll("#pekknappar button")].filter((b) => b.offsetHeight && (b.offsetHeight < 44 || b.offsetWidth < 44)).length,
    varning: !!document.querySelector(".telefonvarning"),
    hjalp: document.getElementById("help").innerText,
  }));
  if (!l.knappar.includes("vanta")) {
    if (await kan()) fynna(s.namn, `pekknappen Vänta syns inte i runda ${l.runda}`);
    return;
  }
  if (l.sma) fynna(s.namn, `${l.sma} pekknappar är mindre än 44 punkter`);
  if (l.varning) fynna(s.namn, "varningen om telefonen finns kvar på sidan");
  const strid = l.knappar.includes("anfall");
  let vantat = { ArrowUp: "N", ArrowRight: "E", ArrowDown: "S", ArrowLeft: "W", " ": "vanta" }[val];
  let mal = s.page.locator(`.isodorrar [data-key="${val}"]`);
  if (strid && l.runda % 2) { vantat = "anfall"; mal = s.page.locator('#pekknappar button[data-drag="anfall"]'); }
  else if (val === " " || l.runda % 3 === 0 || !(await mal.count()) || !(await mal.first().isVisible())) {
    vantat = "vanta";
    mal = s.page.locator('#pekknappar button[data-drag="vanta"]');
  }
  let over = await pekaPa(s, mal.first());
  if (over === "#spelkort" || over === "#storkort") {
    // Kortet läggs undan med ett tryck, och sedan dörren.
    await pekaPa(s, s.page.locator(over));
    await vanta(700);
    over = await pekaPa(s, mal.first());
  }
  if (over) {
    logga(`OBS ${s.namn}: ${vantat} gick inte att trycka på i runda ${l.runda}; ${over} låg över`);
    // Vänta står alltid fritt nere till höger.
    vantat = "vanta";
    over = await pekaPa(s, s.page.locator('#pekknappar button[data-drag="vanta"]').first());
    if (over && !(await kan())) return; // vandringen tog slut under tiden
    if (over) return fynna(s.namn, `pekknappen Vänta gick inte att trycka på i runda ${l.runda}; ${over} låg över`);
  }
  // Draget syns, eller så var det det sista som behövdes och rundan gick
  // vidare.
  const valt = await s.page.waitForFunction(([r0, a]) => state.action === a || state.round > r0 || state.phase !== "spel", [l.runda, vantat], { timeout: 15000 }).then(() => true, () => false);
  if (!valt) {
    fynna(s.namn, `ett tryck valde inte draget ${vantat} i runda ${l.runda} (draget är "${await s.page.evaluate(() => state.action)}")`);
    await bild(s, "fel-trycket");
  } else {
    s.tryckta = (s.tryckta || 0) + 1;
    if ("NESW".includes(vantat)) s.vidDorren = (s.vidDorren || 0) + 1;
  }
}

// provaPekskarmen provar det som bara finns på telefonen: styrningen
// bakom frågetecknet ska säga vad man trycker på och inte räkna upp
// tangenter, två fingrar ska zooma kartan, och skivan ska gå att dra upp
// och fälla ned.
async function provaPekskarmen(s) {
  const p = s.page;
  await pekaPa(s, p.locator("#spelkort")).catch(() => {});
  await vanta(500);
  await p.evaluate(() => toggleHelp(false));
  if (!(await tryck(s, p.locator("#helpBtn"), "frågetecknet"))) return;
  const rader = await p.evaluate(() => [...document.querySelectorAll("#help > div")].filter((e) => e.offsetHeight && !e.id).map((e) => e.querySelector("b") ? e.querySelector("b").textContent : ""));
  const tangenter = rader.filter((r) => /^(Pilar|Arrows|Mellanslag|Space|Esc|Enter|Hjulet|Wheel|[A-Z]|\? H)$/.test(r));
  if (tangenter.length) fynna(s.namn, `styrningen räknar upp tangenter på en pekskärm: ${tangenter.join(", ")}`);
  if (rader.length < 4) fynna(s.namn, `styrningen har bara ${rader.length} rader på en pekskärm`);
  await granska(s, "styrningen");
  await bild(s, "4-styrningen");
  await tryck(s, p.locator("#helpbox h2"), "styrningen");
  if (await p.locator("#helpbox").isVisible()) fynna(s.namn, "ett tryck på styrningen stängde den inte");
  // Två fingrar nyps ihop: kartan går längre ut.
  const kartan = await p.locator("#map").boundingBox();
  if (kartan && motor === "chromium") {
    const cdp = await p.context().newCDPSession(p);
    const mx = kartan.x + kartan.width / 2, my = kartan.y + kartan.height * 0.3;
    const fingrar = (d) => [{ x: mx - d, y: my, id: 1 }, { x: mx + d, y: my, id: 2 }];
    const niva = () => p.evaluate(() => parseFloat(localStorage.getItem("ormtornet.zoom") || "0"));
    const fore = await niva();
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: fingrar(120) });
    for (let d = 110; d >= 60; d -= 10) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: fingrar(d) });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await vanta(300);
    const efter = await niva();
    const gar = () => p.evaluate(() => state.phase === "spel");
    if (!(efter > fore) && await gar()) fynna(s.namn, `två fingrar zoomade inte kartan (nivån ${fore} blev ${efter})`);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: fingrar(60) });
    for (let d = 70; d <= 160; d += 10) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: fingrar(d) });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await vanta(1300);
    if (await p.evaluate(() => visualViewport.scale !== 1)) {
      // Tog vandringen slut mitt i låg slutets kort över kartan, och då är
      // det rätt att sidan zoomas. Zoomen nollställs i båda fallen, annars
      // missar provets följande tryck.
      if (await gar()) fynna(s.namn, "två fingrar zoomade hela sidan och inte kartan");
      else logga(`OBS ${s.namn}: vandringen tog slut medan två fingrar zoomade`);
      await cdp.send("Emulation.setPageScaleFactor", { pageScaleFactor: 1 });
    }
    await cdp.detach().catch(() => {});
  }
  // Skivan: knappen drar upp den med läget, och ett tryck till fäller ned.
  if (await tryck(s, p.locator("#skivknapp"), "skivans knapp")) {
    if (!(await p.evaluate(() => document.body.classList.contains("skivauppe")))) fynna(s.namn, "skivans knapp drog inte upp skivan");
    if (await p.locator("#pekknappar").isVisible()) fynna(s.namn, "pekknapparna syns över den uppdragna skivan");
    await bild(s, "4-skivan-uppe");
    // Går knappen inte att trycka på andra gången (vandringen tog slut och
    // ett kort ligger över) säger tryck det som en OBS-rad; det är inget
    // fynd om skivan.
    if (await tryck(s, p.locator("#skivknapp"), "skivans knapp")
      && await p.evaluate(() => document.body.classList.contains("skivauppe"))) {
      fynna(s.namn, "skivans knapp fällde inte ned skivan");
    }
  }
  logga(`${s.namn} provade styrningen, ${motor === "chromium" ? "två fingrar " : ""}och skivan`);
}

// provaBoken bläddrar genom Vandrarens bok på telefonen: ingen flik får
// nämna en tangent (docs/mobilvyns-smasaker.md), och Rundan ska säga vad
// man trycker på.
async function provaBoken(s) {
  const p = s.page;
  await p.evaluate(() => Bok.open());
  const laddad = await p.waitForFunction(() => {
    document.querySelectorAll("#bokFlikar .bok-flik")[1].click();
    return document.querySelectorAll("#bokSida .bok-klass").length > 0;
  }, null, { timeout: 8000, polling: 250 }).then(() => true, () => false);
  if (!laddad) fynna(s.namn, "boken gick inte att hämta i lobbyn");
  const flikar = await p.evaluate(() => [...document.querySelectorAll("#bokFlikar .bok-flik")].map((_, i) => {
    const flik = document.querySelectorAll("#bokFlikar .bok-flik")[i];
    flik.click();
    return { namn: flik.textContent, text: document.getElementById("bokSida").textContent };
  }));
  for (const f of flikar) {
    const m = f.text.match(/.{0,30}(?:[Mm]ellanslag|\(space\)|with space|\([A-Z]\)|(?:med|[Tt]rycker?|with|[Pp]ress(?:es)?) [A-Z]\b(?!['’])).{0,10}/);
    if (m) fynna(s.namn, `boken nämner en tangent under ${f.namn}: "${m[0]}"`);
  }
  const pek = await p.evaluate(() => t("bok_rundan_pek"));
  if (!flikar.length || !flikar[0].text.includes(pek)) fynna(s.namn, "boken säger inte vad man trycker på i Rundan");
  await p.evaluate(() => document.querySelector("#bokFlikar .bok-flik").click());
  await bild(s, "2-boken");
  await p.evaluate(() => Bok.close());
  logga(`${s.namn} bläddrade genom bokens ${flikar.length} flikar`);
}

// minikortet: ett klick på ett minikort (på spelkortet eller klasskortet
// bland tecknen) ska öppna kortvisningen,
// ett klick till stänga den, och sedan ska mellanslag spela (vänta).
async function provaMinikort(s) {
  const mini = s.page.locator("#spelkort .minikort[data-kort], #mapleft .minikort[data-kort]");
  const n = await mini.count();
  let synlig = null;
  for (let i = n - 1; i >= 0; i--) {
    if (await mini.nth(i).isVisible()) { synlig = mini.nth(i); break; }
  }
  if (!synlig) return false;
  // Rundan ska ha tid kvar, annars tar den slut innan mellanslaget syns.
  const kvar = await s.page.evaluate(() => state.deadlineMs - (performance.now() - state.receivedAt));
  if (kvar < 5000) return false;
  const runda0 = await s.page.evaluate(() => state.round);
  if (!(await klicka(s, synlig, "minikortet"))) return true;
  if (await s.page.locator("#kortvisning").isHidden()) {
    fynna(s.namn, "ett klick på ett minikort öppnade inte kortvisningen");
    return true;
  }
  await bild(s, "4-kortvisningen");
  if (!(await klicka(s, s.page.locator("#kortvisning"), "kortvisningen"))) return true;
  await s.page.keyboard.press(" ");
  try {
    // Draget syns, eller så var det det sista som behövdes och rundan
    // gick vidare.
    await s.page.waitForFunction((r0) => state.action === "vanta" || state.round > r0 || state.phase !== "spel", runda0, { timeout: 15000 });
  } catch {
    const l = await s.page.evaluate((fore) => {
      const a = document.activeElement;
      return {
        fokus: a ? a.tagName.toLowerCase() + (a.id ? "#" + a.id : "") + (a.className ? "." + String(a.className).split(" ")[0] : "") : "",
        drag: state.action, runda: state.round, fore,
        kvar: Math.round(state.deadlineMs - (performance.now() - state.receivedAt)),
      };
    }, runda0);
    fynna(s.namn, `mellanslag spelade inte efter ett klick på ett minikort (fokus ${l.fokus}, drag "${l.drag}", runda ${l.fore} till ${l.runda}, ${l.kvar} ms kvar)`);
    await bild(s, "fel-minikortet");
  }
  // Tog vandringen slut under tiden kan mellanslaget ha öppnat epilogen.
  if ((await s.page.evaluate(() => state.phase === "spel")) && (await s.page.locator("#kortvisning").isVisible())) {
    fynna(s.namn, "kortvisningen öppnades igen av mellanslag");
  }
  return true;
}

let klar = false;
// Provet ger upp när vandringen står stilla, inte efter en viss tid: på en
// belastad dator tar den längre tid utan att något är fel.
let senast = { steg: "", nar: Date.now() };
function rorelse(steg) {
  if (steg !== senast.steg) senast = { steg, nar: Date.now() };
  else if (Date.now() - senast.nar > 2 * 60 * 1000) {
    fynna("provet", `vandringen stod stilla i två minuter (${steg})`);
    klar = true;
  }
}

try {
  // Datorn först, så att tornet står i salen när den lilla kommer dit.
  await gaIn(dator);
  await gaIn(lilla);
  if (telefon) await gaIn(telefon);
  logga(`alla ${alla.length} är inne i tornet (${motor})`);
  await utOchIn(lilla);
  const gjort = { minikort: false, omladdning: false };
  const runda = new Map();
  while (!klar) {
    let slutfas = 0;
    const laget = [];
    for (const s of alla) {
      const l = await lage(s);
      laget.push(`${s.namn} ${l.phase || "utanför"} ${l.round || 0}`);
      if (l.intro && !l.joined) { await gaIn(s); continue; }
      if (l.phase === "lobby") {
        await granska(s, "lobbyn");
        await bild(s, "2-lobbyn");
        // Båda önskar samma klass i lobbyn, så att lotten får avgöra
        // (docs/klassen-i-lobbyn.md).
        if (!s.onskat) {
          s.onskat = true;
          const kort = s.page.locator("#lobbyKlasser .lobbyKlass").nth(1);
          if (await klicka(s, kort.locator(".lk-onska"), "Önska")) {
            await s.page.waitForFunction(() => document.querySelectorAll("#lobbyKlasser .lobbyKlass.din").length === 1, null, { timeout: 8000 })
              .catch(() => fynna(s.namn, "önskan syns inte i lobbyn"));
          }
        }
        if (!s.redo) {
          s.redo = true;
          if (s.peken) await provaBoken(s);
          if (s.peken) {
            // Går det inte gäller det bara om lobbyn står kvar: de andra
            // kan ha startat vandringen medan telefonen läste boken.
            if (!(await tryck(s, s.page.locator("#lobbyRedo"), "Redo")) && (await s.page.evaluate(() => state.phase === "lobby"))) {
              await klicka(s, s.page.locator("#lobbyRedo"), "Redo");
            }
          } else if (s.musen) { if (!(await tryck(s, s.page.locator("#lobbyRedo"), "Redo"))) await tangent(s, "Enter"); }
          else await s.page.keyboard.press("Enter");
        }
      } else if (l.phase === "spel") {
        await granska(s, `runda ${l.round}`);
        if (l.round === 2) {
          await bild(s, "4-vandringen");
          // Tecknen är ikoner ur spelkortens motiv (Kort.ikon, docs/tecknen-som-ikoner.md).
          const ikoner = await s.page.evaluate(() => [...document.querySelectorAll("#status .hudicon")].filter((d) => d.querySelector(".ikon svg")).length);
          if (ikoner < 4) fynna(s.namn, `bara ${ikoner} av tecknen har en ikon`);
          // Knapparna som sidan själv skriver ska stå på sidans språk
          // (ownTexts i web/app.js), också när språket laddades efter dem.
          const egna = await s.page.evaluate(() => ({
            zoom: [$("zoomName").textContent, zoomKey ? t(zoomKey) : ""],
            logg: [$("logToggle").textContent.replace(/\s*L$/, ""), t("logg_knapp")],
          }));
          for (const [namn, [nu, ska]] of Object.entries(egna)) {
            if (ska && nu.trim() !== ska) fynna(s.namn, `knappen ${namn} säger "${nu.trim()}" och inte "${ska}"`);
          }
        }
        if (!l.inne || l.action || runda.get(s) === l.round) continue;
        runda.set(s, l.round);
        if (s === dator && !gjort.minikort && l.round >= 2) {
          if (await provaMinikort(s)) { gjort.minikort = true; continue; }
        }
        // Tidigare rundor i vandringspanelen: knappen fäller ut rundorna,
        // nuet står kvar överst, och knappen fäller ihop dem igen.
        if (!gjort["rundor" + s.namn] && l.round >= (s.peken ? 5 : 3)) {
          gjort["rundor" + s.namn] = true;
          // På telefonen står knappen i skivan, som dras upp först.
          if (s.peken) {
            await pekaPa(s, s.page.locator("#spelkort")).catch(() => {});
            await vanta(600);
            await tryck(s, s.page.locator("#skivknapp"), "skivans knapp");
          }
          const knapp = s.page.locator("#logToggle");
          if ((await s.page.evaluate(() => state.phase === "spel")) && await knapp.isVisible().catch(() => false) && (await klicka(s, knapp, "knappen Tidigare rundor"))) {
            const rundor = await s.page.waitForFunction(() => document.querySelectorAll("#panel #logJourney .chronRound").length > 0, null, { timeout: 8000 }).then(() => true, () => false);
            // Tog vandringen slut under tiden är panelen borta med den.
            const nuet = await s.page.locator("#panel #me").isVisible().catch(() => false);
            const pagar = await s.page.evaluate(() => state.phase === "spel");
            if (!rundor && pagar) fynna(s.namn, "Tidigare rundor visar inga rundor");
            if (!nuet && pagar) fynna(s.namn, "nuet syns inte när rundorna är utfällda");
            await granska(s, "tidigare rundor");
            await bild(s, "4-tidigare-rundor");
            // Tar vandringen slut just nu ligger epilogen över hela sidan,
            // och då finns det ingen knapp att prova: det är inget fynd.
            const dolj = s.page.locator("#logToggle");
            const fel = await dolj.click({ timeout: 10000 }).then(() => null, (e) => e);
            if (fel && (await s.page.evaluate(() => state.phase !== "spel"))) {
              logga(`${s.namn}: vandringen tog slut medan rundorna var utfällda; Dölj rundorna provades inte`);
            } else if (fel) {
              fynna(s.namn, "knappen Dölj rundorna gick inte att klicka på" + (await iVagen(dolj, fel)));
            } else if (await s.page.locator("#logJourney").isVisible().catch(() => false)) fynna(s.namn, "Dölj rundorna fäller inte ihop rundorna");
            if (s.peken) await s.page.evaluate(() => setSheet(false));
            runda.delete(s); // rundans drag är kvar att välja
            continue;
          } else if (await s.page.evaluate(() => state.phase !== "spel")) {
            logga(`${s.namn}: vandringen tog slut innan Tidigare rundor provades`);
          } else fynna(s.namn, "knappen Tidigare rundor syns inte");
        }
        // Telefonen spelar de tre första rundorna med tryck, och provar
        // sedan det som bara finns på en pekskärm.
        if (s.peken && !gjort.pekskarm && l.round >= 4) {
          gjort.pekskarm = true;
          await provaPekskarmen(s);
          runda.delete(s);
          continue;
        }
        if (s === dator && !gjort.omladdning && l.round >= 4) {
          gjort.omladdning = true;
          await s.page.reload();
          await s.page.waitForFunction(() => typeof state !== "undefined" && state && state.phase === "spel", null, { timeout: 15000 })
            .catch(async () => { if ((await lage(s)).intro) await gaIn(s); });
          // Rummet ska stå på rumskortet inom några sekunder (längre på en
          // dator med mycket att göra; docs/utan-loggen.md).
          const rummet = await s.page.waitForFunction(() => {
            const r = document.querySelector("#rumskort");
            return !!(r && !r.hidden && r.textContent.trim());
          }, null, { timeout: 20000 }).then(() => true, () => false);
          // I mörkret och i källarvalven ser vandraren inget, och då
          // berättas rummet inte (retellRoom i here.go).
          const blind = await s.page.evaluate(() => state.dark > 0 || state.cellar > 0);
          // Tar vandringen slut, eller är vandraren inte längre inne, medan
          // provet väntar, finns inget rumskort att berätta (Rumskort.render).
          const inne = await s.page.evaluate(() => {
            const me = typeof myPlayer === "function" ? myPlayer() : null;
            return !!(state && state.phase === "spel" && me && me.status === "inne");
          });
          if (!rummet && !inne) console.log(`${s.namn}: vandringen tog slut under omladdningen; rumskortet provades inte`);
          else if (!rummet && !blind) fynna(s.namn, "efter en omladdning berättas inte rummet igen på rumskortet");
          await bild(s, "5-omladdningen");
          runda.delete(s);
          continue;
        }
        await spela(s);
      } else if (l.phase === "slut") {
        slutfas++;
        if (!s.slut) {
          await vanta(1500);
          // Epilogen vänds upp som det sista stora kortet, och ett klick
          // låter det glida undan (showEpilogCard i app.js).
          const epilog = s.page.locator('#kortvisning[data-slag="epilog"]');
          if (await epilog.isVisible()) {
            await bild(s, "6-epilogen");
            if (await klicka(s, epilog, "epilogens kort")) {
              await vanta(300);
              if (await epilog.isVisible()) fynna(s.namn, "epilogens kort gick inte undan");
            }
          } else fynna(s.namn, "epilogen kom inte som ett stort kort");
          await granska(s, "slutet");
          await bild(s, "6-slutet");
          const res = await s.page.locator("#chronResults").innerText().catch(() => "");
          for (const n of l.namn) if (!res.includes(n)) fynna(s.namn, `${n} saknas i resultatet`);
          // Vandrarens bok: ett klick på en vandrare öppnar hens vandring,
          // med ett spelkort vid varje höjdpunkt, och knappen Runda för
          // runda raderna.
          const vald = s.page.locator("#chronResults .vhuvud:not([disabled])").first();
          if (await vald.count()) {
            if (await klicka(s, vald, "en vandrare på slutskärmen")) {
              if (!(await s.page.locator("#chronResults .guldbok p").count())) fynna(s.namn, "guldboken öppnas inte");
              const hojd = await s.page.locator("#chronResults .guldbok .stycke.mitt").count();
              const kort = await s.page.locator("#chronResults .guldbok .stycke.mitt .okort").count();
              if (kort !== hojd) fynna(s.namn, `${hojd - kort} höjdpunkter i boken saknar sitt kort`);
              const knapp = s.page.locator("#chronResults .gb-knapp:not(.gb-hela)");
              if (await knapp.count() && (await klicka(s, knapp, "knappen Runda för runda"))) {
                if (!(await s.page.locator("#chronResults .gb-rader span").count())) fynna(s.namn, "Runda för runda visar inga rader");
              }
            }
            await s.page.locator("#chronResults .guldbok").scrollIntoViewIfNeeded().catch(() => {});
            await granska(s, "guldboken");
            await bild(s, "7-guldboken");
            // Den egna boken har knappen Hela vandringen, som visar Din
            // vandring runda för runda under boken.
            const egen = s.page.locator("#chronResults .vrad.mine .vhuvud");
            if (await egen.count()) {
              if (!(await s.page.locator("#chronResults .vrad.mine.open").count())) await klicka(s, egen, "sitt eget namn på slutskärmen");
              const hela = s.page.locator("#chronResults .vrad.mine .gb-hela");
              if (!(await hela.count())) fynna(s.namn, "den egna boken saknar Hela vandringen");
              else if (await klicka(s, hela, "knappen Hela vandringen")) {
                if (!(await s.page.locator("#chronResults .vrad.mine #chronRest .chronRound").count())) fynna(s.namn, "Hela vandringen visar inga rundor");
                await granska(s, "hela vandringen");
                await bild(s, "8-hela-vandringen");
              }
            } else fynna(s.namn, "ens egen rad saknas på slutskärmen");
          } else fynna(s.namn, "ingen vandrare går att välja i slutet");
          s.slut = true;
        }
      }
    }
    if (slutfas === alla.length) break;
    rorelse(laget.join(", "));
    await vanta(300);
  }
  if (!gjort.minikort) logga("minikorten provades inte: inget minikort syntes när rundan hade tid kvar");
  await tillSalen(lilla);
  // Telefonen sist: då är den en av två människor kvar, och rösten ensam
  // räcker inte för ett nytt torn, så hela vägen går att prova.
  if (telefon) await tillSalen(telefon);
  if (!telefon) logga("Firefox: telefonen provades inte");
  else if (!telefon.tryckta) fynna(telefon.namn, "telefonen valde inget drag med ett tryck under vandringen");
  else logga(`telefonen valde ${telefon.tryckta} drag med tryck`);
  // Utan tangenterna vid dörrarna föll den lilla datorn tillbaka på
  // tangentbordet och telefonen på Vänta, och provet gick igenom ändå.
  for (const s of [lilla, telefon].filter(Boolean)) {
    if (!s.vidDorren) fynna(s.namn, `valde inget drag med ${s.peken ? "ett tryck" : "ett klick"} på en tangent vid en dörr under vandringen`);
    else logga(`${s.namn} valde ${s.vidDorren} drag vid dörrarna`);
  }
} catch (e) {
  fynna("provet", `stannade: ${e.message.split("\n")[0]}`);
  for (const s of alla) await s.page.screenshot({ path: path.join(mapp, `${s.namn}-fel.png`) }).catch(() => {});
}
await browser.close();
logga(fynd.length ? `${fynd.length} fynd. Bilderna står i ${mapp}` : `inga fynd. Bilderna står i ${mapp}`);
stang(fynd.length ? 1 : 0);
