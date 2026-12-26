// Provspelare: ansluter till tornet som en människa över websocketen,
// spelar ett antal vandringar och skriver alla rader den får i loggen till
// en fil (eller till terminalen). Rader som ser trasiga ut, till exempel med
// en {platshållare} kvar, "1 rundor" eller svenska ord på engelska, märks
// med "<<< MISSTÄNKT" och regeln (se textkontroll.mjs). Texterna i
// rundans kort, spelkorten, krönikan och resten av tillståndet kontrolleras
// också; en trasig text där skrivs en gång på en rad som börjar med
// MISSTÄNKT. Den används för att hitta fel i texter och lägen som
// sällan dyker upp när man spelar för hand. Se README, "Play-testing
// with robots", och docs/provspel/provspel-2026-11-21.md.
//
//   node verktyg/provspelare.mjs <port> <namn> <antal vandringar> [loggfil]
//
// Porten är den lokala tornväktarens (go run ., dev.go). Provspelaren går
// in med Kliv in, som för alla som startar samtidigt till samma torn, och
// spelar på språket i ORMTORNET_SPRAK (förval sv). Vandringen börjar när alla är
// redo, så provspelaren väntar med Redo i lobbyn tills så många människor
// som ORMTORNET_ANTAL säger (förval 1) är där. Starta dem samtidigt.
//
// I stället för porten går det att ge en hel adress till websocketen, som
// för ett torn i molnet (verktyg/molnprov.mjs, docs/server.md):
// ws://127.0.0.1:8790/ormtornet/<kod>/ws?nyckel=<nyckel>. Huvudet Origin
// tas då från ORMTORNET_ORIGIN (förval http://localhost:8000), och
// X-Forwarded-For från ORMTORNET_XFF om den finns, som om förbindelsen kom
// genom Caddy från den adressen.
//
// Kräver Node 22 eller senare (inbyggd WebSocket).
//
// Varje provspelare har ett lynne som avgör hur den spelar
// (docs/manskliga-provspelare.md): försiktig, girig, nyfiken, vild eller
// vilsen. Lynnet står efter namnet (Alva:girig) eller i ORMTORNET_LYNNE;
// annars lottas det. Alla lynnen lyssnar: en riktning i det de hör
// (andetagen, skriket, källan, en näve, den varma vägen) drar dem dit.
//
// ORMTORNET_TAKT=manniska ger en människas tid: oftast 2–8 sekunder före
// ett drag, ibland nästan hela turtiden och några få gånger ingenting, så
// att rundan går ut. I lobbyn låter den ibland bli att önska en klass. Förval är
// snabb, som förut. I båda takterna trycker roboten ibland fel: mot en
// vägg, i ett genomsökt rum, tomhänt mot porten, eller väljer ett drag och
// ändrar sig. Det står på en rad som börjar med FELSTEG.
//
// Med chansen ORMTORNET_FRANVARO per vandring (förval 0.3, 0 stänger av)
// gör roboten något människor gör: står still tills AI:n tar över och tar
// sedan tillbaka vandraren (STILLA), stänger sidan och kommer tillbaka
// (BORTA), eller byter språk mitt i vandringen (SPRÅK). I slutet går den
// ibland Till salen och kliver in i ett nytt torn (TILL SALEN).
// ORMTORNET_SEN=<sekunder> låter den vänta och sedan gå in i ett öppet torn
// i salen där det redan finns människor, eller kliva in om inget finns.
// Hinner vandringen börja innan den kommer in, går den tillbaka till salen.
//
// Efter varje vandring skriver roboten en rad SÅG med det den mötte:
// spelkortens bilder, tillstånden, föremålen, om den nådde kammaren och hur
// vandringen slutade. verktyg/provsammanfattning.mjs räknar ihop raderna
// och säger vad som aldrig syntes.
import fs from "node:fs";
import { kontrollera as kontrolleraText, texterI } from "./textkontroll.mjs";
import { readFileSync } from "node:fs";

// Förnamnen översätts inte (data/namn.json), så ett namn som Åsa står med
// svenska bokstäver också i en engelsk text. Tornet ger roboten ett av
// dem (ownName i names.go), och de räknas inte som svenska i texten.
const svenskaFornamn = JSON.parse(readFileSync(new URL("../data/namn.json", import.meta.url), "utf8"))
  .vandrarnamn.fornamn.filter((n) => /[åäö]/i.test(n));
function kontrollera(text, sprak) {
  if (sprak === "en") for (const n of svenskaFornamn) text = text.replaceAll(n, "X");
  return kontrolleraText(text, sprak);
}

const [port, nameArg, gamesArg, logFile] = process.argv.slice(2);
const [name, lynneArg] = String(nameArg || "Robot").split(":");
const games = Number(gamesArg || 1);
const out = fs.createWriteStream(logFile || `/dev/stdout`, { flags: "a" });
const w = (s) => out.write(`[${name}] ${s}\n`);

// walkIn går in i ett torn hos den lokala tornväktaren med Kliv in och
// ger adressen till tornets websocket.
async function walkIn(port) {
  const origin = `http://127.0.0.1:${port}`;
  const r = await fetch(`${origin}/ormtornet/kliv-in`, {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json" },
    body: JSON.stringify({ sprak: process.env.ORMTORNET_SPRAK || "sv" }),
  });
  const v = await r.json().catch(() => ({}));
  if (!r.ok || !v.kod) throw new Error(`Kliv in svarade ${r.status} ${JSON.stringify(v)}`);
  return { url: `ws://127.0.0.1:${port}/ormtornet/${v.kod}/ws?nyckel=${v.nyckel}`, origin };
}

const lokal = !/^wss?:\/\//.test(port);
const sprakFran = process.env.ORMTORNET_SPRAK || "sv";

// salen går in i ett öppet torn i salen där det redan finns människor, helst
// ett som är i slutet. Den tittar i salen varannan sekund i en minut och
// kliver annars in.
async function salen(port) {
  const origin = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 30; i++) {
    const r = await fetch(`${origin}/ormtornet/torn`, { headers: { Origin: origin } }).catch(() => null);
    const v = r && r.ok ? await r.json().catch(() => null) : null;
    const oppna = ((v && v.torn) || []).filter((t) => t.oppen && t.manniskor > 0);
    oppna.sort((a, b) => (b.fas === "slut") - (a.fas === "slut"));
    if (oppna.length) {
      w(`SEN går in i ett torn i fasen ${oppna[0].fas}`);
      return { url: `ws://127.0.0.1:${port}/ormtornet/${oppna[0].kod}/ws?nyckel=${oppna[0].nyckel}`, origin };
    }
    await new Promise((ok) => setTimeout(ok, 2000));
  }
  w("SEN inget öppet torn med människor, kliver in");
  return walkIn(port);
}

const sen = Number(process.env.ORMTORNET_SEN || 0);
if (sen > 0) await new Promise((ok) => setTimeout(ok, sen * 1000));
let dit = !lokal
  ? { url: port, origin: process.env.ORMTORNET_ORIGIN || "http://localhost:8000" }
  : sen > 0 ? await salen(port) : await walkIn(port);
let ws = null;
// mittNamn är namnet tornet gav roboten: tornet ger alla sina egna namn
// (ownName i names.go), och roboten skickar det när den ansluter igen.
// Raderna i loggen börjar som förut med robotens eget namn.
let mittNamn = "";
// planerad är sant när roboten själv stänger förbindelsen för att komma
// tillbaka eller gå till salen.
let planerad = false;
// senForsok är hur många gånger den sena roboten har gått tillbaka till
// salen för att tornet hann börja.
let senForsok = 0;

// koppla ansluter till tornet i dit.
function koppla() {
  ws = new WebSocket(dit.url, {
    headers: {
      Origin: dit.origin,
      ...(process.env.ORMTORNET_XFF ? { "X-Forwarded-For": process.env.ORMTORNET_XFF } : {}),
    },
  });
  ws.onopen = () => send({ t: "join", name: mittNamn, sprak });
  ws.onclose = () => {
    if (planerad) return;
    w("STÄNGD");
    // Tornet stängde eller dog innan roboten var klar: det är inte ett
    // prov utan fynd. Raden räknas av provsammanfattning.mjs.
    if (played < games) {
      w(`AVBRUTEN efter ${played} av ${games} vandringar: förbindelsen till tornet bröts`);
      // Slutkoden sätts först när raden är skriven till loggen.
      process.exitCode = 1;
      out.write("", () => process.exit(1));
      return;
    }
    process.exit(0);
  };
  ws.onmessage = (ev) => tag(JSON.parse(ev.data));
}

let st = null, lastRound = -1, readySent = "", classSent = false, played = 0;
let takes = 0, lastPhase = "", lobbySedan = 0, spelade = false;

// Lynnena. lamna: guldet då den går ut; naevar: hur många nävar den tar,
// och vid vilken sömn (0 djup, 2 lätt) den slutar; dricka: andelen liv då
// den dricker; fly: andelen liv då den går ur en strid; vanta: chansen
// att hålla garden i stället för att anfalla; oppna: chansen att gå in i
// ett okänt rum bredvid och vända dess kort (rummens lek); pvp: chansen att anfalla en annan vandrare; dra: chansen att
// dra tillbaka den som gick ut; lyssna: chansen att gå efter det den hör;
// fel: chansen att gå åt ett slumpat håll; mitten: hur mycket den drar
// sig mot mitten.
const LYNNEN = {
  forsiktig: { lamna: 20, naevar: 1, sovGrans: 1, dricka: 0.5, fly: 0.4, vanta: 0.3, oppna: 0.2, pvp: 0, dra: 0, lyssna: 0.6, fel: 0, mitten: 1 },
  girig: { lamna: 90, naevar: 8, sovGrans: 2, dricka: 0.34, fly: 0, vanta: 0.1, oppna: 0.3, pvp: 0.2, dra: 0.5, lyssna: 0.8, fel: 0, mitten: 1.5 },
  nyfiken: { lamna: 45, naevar: 2, sovGrans: 1, dricka: 0.4, fly: 0.25, vanta: 0.2, oppna: 0.9, pvp: 0.1, dra: 0.3, lyssna: 1, fel: 0, mitten: 0.3 },
  vild: { lamna: 60, naevar: 3, sovGrans: 2, dricka: 0.25, fly: 0, vanta: 0, oppna: 0.2, pvp: 0.8, dra: 1, lyssna: 0.5, fel: 0, mitten: 1 },
  vilsen: { lamna: 30, naevar: 2, sovGrans: 1, dricka: 0.4, fly: 0.2, vanta: 0.3, oppna: 0.4, pvp: 0.1, dra: 0.2, lyssna: 0.3, fel: 0.35, mitten: 0 },
};
const lynneNamn = (lynneArg || process.env.ORMTORNET_LYNNE || "").toLowerCase().replace("ö", "o");
const lynne = LYNNEN[lynneNamn] ? lynneNamn : Object.keys(LYNNEN)[Math.floor(Math.random() * 5)];
const L = LYNNEN[lynne];
w(`LYNNE ${lynne}`);

// Det roboten har hört: en riktning, var den stod och vilken runda.
let hort = null;
const RIKTNINGAR = {
  sv: [/(?<!\p{L})norr/iu, /(?<!\p{L})öst/iu, /(?<!\p{L})söd/iu, /(?<!\p{L})väst/iu],
  en: [/\bnorth/i, /\beast/i, /\bsouth/i, /\bwest/i],
};

// lyssna läser en text roboten har hört och minns riktningen i den, om
// det finns en enda.
function lyssna(text) {
  if (!text || !st || st.phase !== "spel") return;
  const m = me();
  if (!m) return;
  const dirs = (RIKTNINGAR[sprak] || RIKTNINGAR.sv).map((re, d) => (re.test(text) ? d : -1)).filter((d) => d >= 0);
  if (dirs.length !== 1) return;
  if (Math.random() >= L.lyssna) return;
  hort = { d: dirs[0], x: m.x, y: m.y, runda: st.round };
  w(`HÖR r${st.round} ${NESW[dirs[0]]}: ${text}`);
}
let sprak = sprakFran;
const sett = new Set();

// sag är det roboten har mött under vandringen, för raden SÅG.
const nySag = () => ({ kort: new Set(), tillstand: new Set(), foremal: new Set(), kammaren: false, vaknade: false });
let sag = nySag();
function noteraKort(k) { if (k && k.bild) sag.kort.add(k.bild); }
function noteraLage() {
  const m = me();
  if (!m || st.phase !== "spel") return;
  const t = sag.tillstand;
  if (st.poison > 0) t.add("gift");
  if (st.dark > 0) t.add("morker");
  if (st.stuck > 0) t.add("fast");
  if (st.cellar > 0) t.add("kallare");
  if (st.blick > 0) t.add("blick");
  if (st.skottpeng > 0) t.add("skottpeng");
  if (st.strid) t.add("strid");
  if (st.dra) t.add("kan_dra");
  if (m.ai) t.add("ai_tog_over");
  for (const f of st.foremal || []) sag.foremal.add(f.id);
  const r = room(m.x, m.y);
  if (r && r.k === "kammare" && m.status === "inne") sag.kammaren = true;
}

// misstankt kontrollerar texterna i ett meddelande från tornet och skriver
// varje trasig text en gång.
function misstankt(msg) {
  for (const text of texterI(msg)) {
    if (sett.has(text)) continue;
    sett.add(text);
    const fel = kontrollera(text, sprak);
    if (fel.length) w(`MISSTÄNKT [${fel.join(", ")}] (${msg.t}) ${text}`);
  }
}

const send = (o) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };

// franvaro är det roboten ska göra under vandringen: { slag, runda }, eller
// null. Slagen är stilla, borta och sprak.
const franvaroChans = Number(process.env.ORMTORNET_FRANVARO ?? 0.3);
let franvaro = null, stillaTill = -1, togsOver = false, tillbakaVantar = false;
function planera() {
  franvaro = null;
  if (Math.random() >= franvaroChans) return;
  franvaro = { slag: slump(["stilla", "borta", "sprak"]), runda: 3 + Math.floor(Math.random() * 6) };
}

// gorFranvaro gör det planerade när rundan har kommit; sant om roboten
// inte ska välja något drag den här rundan.
function gorFranvaro() {
  const m = me();
  if (franvaro && st.round >= franvaro.runda) {
    const f = franvaro;
    franvaro = null;
    if (f.slag === "stilla") {
      stillaTill = st.round + 3;
      w(`STILLA r${st.round} står still i tre rundor`);
    } else if (f.slag === "sprak") {
      const nytt = sprak === "en" ? "sv" : "en";
      w(`SPRÅK r${st.round} ${sprak} -> ${nytt}`);
      send({ t: "sprak", sprak: nytt });
    } else {
      const ms = 10000 + Math.random() * 20000;
      w(`BORTA r${st.round} stänger sidan i ${Math.round(ms / 1000)} s`);
      planerad = true;
      tillbakaVantar = true;
      ws.close();
      setTimeout(() => { planerad = false; koppla(); }, ms);
      return true;
    }
  }
  if (m && m.ai && !togsOver) { togsOver = true; w(`STILLA r${st.round} tornet tog över`); }
  if (m && !m.ai && togsOver) { togsOver = false; w(`STILLA r${st.round} tog tillbaka vandraren`); }
  return st.round < stillaTill;
}
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], NESW = "NESW";

function me() { return st.players.find((p) => p.id === st.you); }
function room(x, y) { return st.rooms.find((r) => r.x === x && r.y === y); }

function bfs(goal) {
  const m = me();
  const prev = new Map([[m.x + "," + m.y, null]]);
  const q = [[m.x, m.y]];
  while (q.length) {
    const [x, y] = q.shift();
    const r = room(x, y);
    if (goal(r, x, y)) {
      let k = x + "," + y, path = [];
      while (prev.get(k)) { const [px, py, d] = prev.get(k); path.unshift(d); k = px + "," + py; }
      return path;
    }
    if (!r) continue;
    for (let d = 0; d < 4; d++) {
      if (!r.d[d]) continue;
      const nx = x + DX[d], ny = y + DY[d], k = nx + "," + ny;
      if (nx < 0 || ny < 0 || nx >= st.size || ny >= st.size || prev.has(k)) continue;
      prev.set(k, [x, y, d]);
      q.push([nx, ny]);
    }
  }
  return null;
}

const manniska = /^m(a|ä)nniska$/i.test(process.env.ORMTORNET_TAKT || "");

// tankeTid är hur länge roboten tänker före ett drag, i millisekunder, med
// kvar ms kvar av rundan; null om den inte hinner alls.
function tankeTid(kvar) {
  if (!manniska) return 200 + Math.random() * 400;
  const t = Math.random();
  if (t < 0.02) return null;
  let ms;
  if (t < 0.17) ms = 500 + Math.random() * 1500;
  else if (t < 0.92) ms = 2000 + Math.random() * 6000;
  else ms = kvar * (0.7 + Math.random() * 0.25);
  return Math.max(150, Math.min(ms, kvar - 400));
}

// felsteg är ett feltryck före det riktiga draget, eller null. Tornet ska
// avvisa det utan att rundan går förlorad, eller fråga vid den tomma porten.
function felsteg(val) {
  if (Math.random() >= (L.fel > 0 ? 0.2 : 0.08)) return null;
  const m = me(), r = room(m.x, m.y);
  if (!r || st.dark) return null;
  const fel = [];
  const vaggar = [0, 1, 2, 3].filter((d) => !r.d[d] && r.exit !== d);
  if (vaggar.length) fel.push(["vägg", { a: NESW[slump(vaggar)] }]);
  if (r.k === "rum" && !r.kista) fel.push(["tomhänt", { a: "ta" }]);
  if (r.k === "ingang" && r.exit >= 0 && !r.stangd && m.treasure === 0 && val.a !== NESW[r.exit]) {
    fel.push(["tomport", { a: NESW[r.exit] }]);
  }
  const ut = dorrar(r, m.x, m.y).filter((d) => NESW[d] !== val.a);
  if (ut.length && !(st.monsters || []).some((x) => x.x === m.x && x.y === m.y)) fel.push(["ändrar", { a: NESW[slump(ut)] }]);
  return fel.length ? slump(fel) : null;
}

// slump väljer ett element.
const slump = (a) => a[Math.floor(Math.random() * a.length)];

// dorrar ger riktningarna ut ur rummet (x, y) som håller sig i tornet.
function dorrar(r, x, y) {
  const out = [];
  for (let d = 0; d < 4; d++) {
    if (!r || !r.d[d]) continue;
    const nx = x + DX[d], ny = y + DY[d];
    if (nx < 0 || ny < 0 || nx >= st.size || ny >= st.size) continue;
    out.push(d);
  }
  return out;
}

function choose() {
  const m = me();
  const r = room(m.x, m.y);
  const hp = st.hp, maxHp = st.maxHp || hp || 1;
  const foe = (st.monsters || []).find((x) => x.x === m.x && x.y === m.y);
  if (foe && !st.cellar) {
    // Den försiktiga går ur striden när livet är lågt, om det finns en dörr.
    if (hp <= maxHp * L.fly) {
      if (st.potions > 0) return { a: "drick" };
      const ut = dorrar(r, m.x, m.y);
      if (ut.length) return { a: NESW[slump(ut)] };
    }
    return { a: Math.random() < L.vanta ? "vanta" : "anfall" };
  }
  if (hp <= Math.max(1, maxHp * L.dricka) && st.potions > 0) return { a: "drick" };
  if (st.dra && Math.random() < L.dra) return { a: "dra" };
  const others = st.players.filter((p) => p.id !== st.you && p.status === "inne" && !p.hidden && p.x === m.x && p.y === m.y);
  if (others.length && st.pvp === "ja" && Math.random() < L.pvp) return { a: "anfall", m: -others[0].id };
  if (r && (r.k === "kammare" || r.kista) && takes < L.naevar && st.sleep <= L.sovGrans) { takes++; return { a: "ta" }; }
  if (Math.random() < L.oppna) {
    // Ett okänt rum bredvid, utan varelse: vänd dess kort.
    const nya = dorrar(r, m.x, m.y).filter((d) => {
      const nx = m.x + DX[d], ny = m.y + DY[d], rr = room(nx, ny);
      return (!rr || rr.a) && !(st.monsters || []).some((x) => x.x === nx && x.y === ny);
    });
    if (nya.length) return { a: NESW[slump(nya)] };
  }
  // på väg ut?
  const toExit = bfs((rr) => rr && rr.k === "ingang" && rr.exit >= 0 && !rr.stangd);
  const kammaren = st.rooms.some((rr) => rr.k === "kammare");
  const leaving = m.treasure >= L.lamna || (kammaren && takes >= L.naevar) || (toExit && st.sun <= toExit.length + 4);
  if (leaving && toExit) {
    if (toExit.length === 0) return { a: NESW[r.exit] };
    return { a: NESW[toExit[0]] };
  }
  // Den vilsna går ibland bara någonstans.
  const ut = dorrar(r, m.x, m.y);
  if (ut.length && Math.random() < L.fel) return { a: NESW[slump(ut)] };
  const toChamber = bfs((rr) => rr && rr.k === "kammare");
  if (toChamber && toChamber.length) return { a: NESW[toChamber[0]] };
  // Det den har hört de senaste rundorna drar den dit.
  if (hort && st.round - hort.runda > 4) hort = null;
  // utforska: gå mot närmaste okända rum, mot det den hört och mot mitten
  const c = (st.size - 1) / 2;
  const opts = [];
  for (const d of ut) {
    const nx = m.x + DX[d], ny = m.y + DY[d];
    let score = L.mitten * (Math.abs(nx - c) + Math.abs(ny - c)) + (room(nx, ny) ? 2 : 0) + Math.random() * 2;
    if (hort) {
      const tx = hort.x + DX[hort.d] * 3, ty = hort.y + DY[hort.d] * 3;
      score += 2 * (Math.abs(nx - tx) + Math.abs(ny - ty) - Math.abs(m.x - tx) - Math.abs(m.y - ty));
    }
    opts.push([score, d]);
  }
  opts.sort((a, b) => a[0] - b[0]);
  if (opts.length) return { a: NESW[opts[0][1]] };
  return { a: "vanta" };
}

// Varje vandrare har sitt språk; tornet skickar allt på det (tvasprak.go).
// tag tar emot ett meddelande från tornet.
function tag(msg) {
  // Loggen togs bort 2026-12-13 (docs/utan-loggen.md): roboten skriver det
  // den får på spelkorten, rumskortet, beskeden och svaren på draget.
  const rad = (text, kontroll) => {
    if (!text) return;
    const fel = kontrollera(kontroll ?? text, sprak);
    sett.add(kontroll ?? text);
    const flag = fel.length ? `  <<< MISSTÄNKT [${fel.join(", ")}]` : "";
    w(`${msg.t === "error" ? "FEL " : ""}r${st ? st.round : "?"} ${text}${flag}`);
  };
  const kort = (k) => {
    if (!k) return;
    rad(`▣ ${k.rubrik}: ${k.text || ""}`, k.text || "");
    if (!k.svag) lyssna(k.text);
  };
  if (msg.t === "error") {
    rad(msg.text);
    // Tornet släppte inte in den: vandringen hann börja mellan salen och
    // anslutningen. Då går den tillbaka till salen och letar igen.
    if (!st && lokal && sen > 0 && senForsok < 5) {
      senForsok++;
      planerad = true;
      ws.close();
      setTimeout(async () => {
        dit = await salen(port);
        planerad = false;
        koppla();
      }, 3000);
    }
    return;
  }
  if (msg.t === "besked") rad(msg.text && `» ${msg.text}`, msg.text);
  if (msg.t === "svar") rad(msg.text && `… ${msg.text}`, msg.text);
  if (msg.t === "rum") {
    const text = [msg.text, msg.kvar ? msg.nu : msg.har].filter(Boolean).join(" ");
    // Ändringen i parentes, som spelarsidan visar den under: inte när den
    // är samma som allt man ser (Rumskort i web/app.js).
    rad(text && `▢ ${text}${msg.kvar && msg.har && msg.har !== msg.nu ? ` (${msg.har})` : ""}`, text);
  }
  if (msg.t === "kort" || msg.t === "storkort") kort(msg.kort);
  if (msg.t === "intrade") kort(msg.kort);
  if (msg.t === "runda") (msg.kort || []).forEach(kort);
  if (msg.t === "state") {
    sprak = msg.sprak || sprak;
    const jag = (msg.players || []).find((p) => p.id === msg.you);
    if (jag && jag.name && jag.name !== mittNamn) w(`NAMN ${mittNamn = jag.name}`);
    if (tillbakaVantar) { tillbakaVantar = false; w(`TILLBAKA r${msg.round} i fasen ${msg.phase}`); }
  }
  if (msg.t === "rum") lyssna(msg.hor);
  if (msg.t === "kort" || msg.t === "storkort" || msg.t === "intrade") noteraKort(msg.kort);
  if (msg.t === "runda") for (const k of msg.kort || []) noteraKort(k);
  if (msg.t === "vaknar") sag.vaknade = true;
  misstankt(msg);
  if (msg.t !== "state") return;
  st = msg;
  if (st.phase !== lastPhase) { w(`--- fas ${st.phase}`); lastPhase = st.phase; }
  const humans = (st.players || []).filter((p) => p.online && !p.bot).length;
  if (st.phase === "lobby" && !lobbySedan) {
    // Kommer ingen mer efter en stund blir roboten redo ändå.
    lobbySedan = Date.now();
    setTimeout(() => { if (st && st.phase === "lobby") tag(st); }, 20000);
  }
  if (st.phase !== "lobby") lobbySedan = 0;
  if (st.phase === "lobby" && spelade) {
    // Roboten var borta när vandringen tog slut: den räknas, och nästa
    // lobby är en ny.
    spelade = false;
    readySent = "";
    played++;
    w("MISSADE slutet av vandringen");
    if (played >= games) { setTimeout(() => process.exit(0), 500); return; }
  }
  const vantat = lobbySedan && Date.now() - lobbySedan >= 19500;
  if (st.phase === "lobby" && readySent !== "lobby" + played && (humans >= Number(process.env.ORMTORNET_ANTAL || 1) || vantat)) {
    readySent = "lobby" + played;
    takes = 0; classSent = false; lastRound = -1; hort = null;
    stillaTill = -1; togsOver = false; planera(); sag = nySag();
    // Önskan i lobbyn (docs/klassen-i-lobbyn.md): en klass på måfå, och
    // ibland ingen, så att tornet får bestämma.
    const kort = st.erbjudande || [];
    if (kort.length && !classSent) {
      classSent = true;
      if (manniska && Math.random() < 0.2) {
        w("KLASS ingen önskan");
      } else {
        send({ t: "onska", name: kort[Math.floor(Math.random() * kort.length)].id });
      }
    }
    setTimeout(() => send({ t: "ready" }), manniska ? 1000 + Math.random() * 5000 : 300);
  }
  if (st.phase === "spel") {
    const m = me();
    if (m && m.status === "inne" && st.round !== lastRound && (!st.action || m.ai)) {
      lastRound = st.round;
      if (gorFranvaro()) return;
      const c = choose();
      const ms = tankeTid(st.deadlineMs || 15000);
      if (ms === null) {
        w(`HANN INTE r${st.round}`);
      } else {
        const f = felsteg(c);
        if (f) {
          w(`FELSTEG r${st.round} ${f[0]}: ${f[1].a}, sedan ${c.a}`);
          const forst = Math.max(100, ms * 0.4);
          setTimeout(() => send({ t: "act", ...f[1] }), forst);
          setTimeout(() => send({ t: "act", ...c }), Math.max(forst + 300, ms));
        } else {
          setTimeout(() => send({ t: "act", ...c }), ms);
        }
      }
    }
  }
  if (st.phase === "spel") { spelade = true; noteraLage(); }
  if (st.phase === "slut" && !readySent.startsWith("slut") && !spelade) {
    // Kom in i slutet av någon annans vandring: rösta på en till.
    readySent = "slut" + played;
    w("SEN väntar i slutet på Tillbaka till lobbyn");
    setTimeout(() => send({ t: "ready" }), 1500);
  }
  if (st.phase === "slut" && !readySent.startsWith("slut")) {
    spelade = false;
    readySent = "slut" + played;
    const res = (st.results || []).map((r) => `${r.name}:${r.treasure}:${r.status}`).join(" ");
    w(`RESULTAT ${res}`);
    w(`LYNNE ${lynne}`);
    const jag = (st.results || []).find((r) => r.name === mittNamn);
    w(`SÅG ${JSON.stringify({
      lynne, kort: [...sag.kort], tillstand: [...sag.tillstand], foremal: [...sag.foremal],
      kammaren: sag.kammaren, vaknade: sag.vaknade, utfall: jag ? jag.status : "?", guld: jag ? jag.treasure : 0,
    })}`);
    sag = nySag();
    // Raden om var och en i placeringen, att läsa efteråt.
    for (const v of st.vandrarna || []) w(`BERÄTTELSE ${v.namn}${v.titel ? ", " + v.titel : ""}. ${v.text}`);
    // Vandrarnas böcker: inträdet, höjdpunkterna med sina kort, guldets väg
    // och slutet, och raderna runda för runda.
    for (const b of st.guldbok || []) {
      for (const p of b.berattelse) {
        const kort = p.kort ? ` [${p.kort.rubrik}${p.runda ? ", runda " + p.runda : ""}]` : "";
        w(`GULDBOK ${b.namn} ${p.del}${kort}: ${p.text}`);
      }
      for (const r of b.rader) w(`GULDRAD ${b.namn} runda ${r.runda} ${r.guld > 0 ? "+" : ""}${r.guld} = ${r.summa}: ${r.text}`);
    }
    played++;
    if (played >= games) { setTimeout(() => process.exit(0), 500); return; }
    if (lokal && franvaroChans > 0 && Math.random() < 0.15) {
      w("TILL SALEN kliver in i ett nytt torn");
      planerad = true;
      ws.close();
      setTimeout(async () => {
        dit = await walkIn(port);
        st = null; lastPhase = ""; lobbySedan = 0;
        planerad = false;
        koppla();
      }, 1000 + Math.random() * 2000);
      return;
    }
    setTimeout(() => send({ t: "ready" }), manniska ? 2000 + Math.random() * 6000 : 800);
  }
}

koppla();
