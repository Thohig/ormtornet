// Molnprovet: öppnar många torn på en tornväktare, låter en provspelare
// (verktyg/provspelare.mjs) spela i vart och ett tillsammans med AI-spelare,
// och mäter minnet och processortiden under tiden från
// /ormtornet/halsa?detaljer (docs/server.md, Prova lokalt).
//
//   node verktyg/molnprov.mjs [--moln http://127.0.0.1:8790/ormtornet]
//     [--torn 20] [--robotar 1] [--vandringar 1] [--minuter 20]
//     [--klivin 0] [--origin http://localhost:8000] [--loggar mapp]
//     [--vanta 60] [--fullt 0]
//
// Med --klivin N kliver N robotar dessutom in med Kliv in, var och en från
// en egen adress och vartannat på engelska, medan spelledarnas torn
// spelar (docs/niva4.md, steg 6). Till sist provas att tornväktaren har
// sparat vandringarna, att en repris går att hämta och att annalerna
// svarar.
//
// Med --fullt 1 ska tornväktaren vara full (--torn lika med -max-torn): varje
// kliv in ska då få svaret att det är fullt (503), och vandringarna i de
// andra tornen ska bli klara som vanligt.
//
// Tornväktaren ska köra på samma dator, med snabba vandringar och torn
// som stänger fort när robotarna har gått. En robot kan låtsas vara borta
// i upp till 30 sekunder, så tornen får inte stänga tidigare än så:
//
//   go run . -vaktare -addr 127.0.0.1:8790 -origins http://localhost:8000 \
//     -autostopp 45s -torn-flaggor "-sol 12 -turtid 3s -min 1"
//
// Varje torn öppnas från en egen påhittad adress (X-Forwarded-For), ny för
// varje körning, så att gränserna per adress inte slår till. Robotarnas
// loggar hamnar i en tillfällig mapp, eller i --loggar. Till sist skrivs en
// tabell. Provet kan inte stänga tornen; de stänger av sig själva när ingen
// är kvar (-autostopp), och provet väntar --vanta sekunder på det och säger
// hur många som står kvar.
//
// Slutkoden är 0 bara när allt gick: alla torn öppnades, alla robotar blev
// klara utan att brytas, ingen rad var misstänkt, tornet gav inga fel,
// alla klev in och reprisen gick att hämta. Annars 1, med skälen sist.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const opts = {
  moln: "http://127.0.0.1:8790/ormtornet",
  torn: 20,
  robotar: 1,
  vandringar: 1,
  minuter: 20,
  origin: "http://localhost:8000",
  loggar: "",
  klivin: 0,
  vanta: 60,
  fullt: 0,
};
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i += 2) {
  const k = args[i].replace(/^--/, "");
  if (!(k in opts) || args[i + 1] === undefined) {
    console.error(`okänt val: ${args[i]}`);
    process.exit(2);
  }
  opts[k] = typeof opts[k] === "number" ? Number(args[i + 1]) : args[i + 1];
}
const server = opts.moln.replace(/\/+$/, "");
const logDir = opts.loggar || fs.mkdtempSync(path.join(os.tmpdir(), "molnprov-"));
fs.mkdirSync(logDir, { recursive: true });
// Bara den här körningens loggar räknas (logFiles), också när --loggar är
// en mapp som har loggar sedan förut.
const logFiles = [];
// Adresserna är nya för varje körning: tornväktaren minns hur många torn
// en adress har öppnat den senaste timmen.
const run = 1 + Math.floor(Math.random() * 120);
// Robotarna är egna processer; de stoppas när tiden tar slut och när
// provet avbryts.
const children = new Set();
const stopRobots = () => { for (const p of children) p.kill(); };
for (const sig of ["SIGINT", "SIGTERM"]) {
  process.on(sig, () => { stopRobots(); process.exit(130); });
}
const robotScript = path.join(path.dirname(fileURLToPath(import.meta.url)), "provspelare.mjs");
const started = Date.now();
const mb = (kb) => (kb / 1024).toFixed(1);
const pad = (s, n) => String(s).padStart(n);

// Varje torn öppnas från en egen påhittad adress. Tornen har ingen
// spelledare och fylls upp med AI-spelare till fyra (docs/utan-spelledare.md).
const towers = [];
for (let i = 0; i < opts.torn; i++) {
  towers.push({
    i,
    ip: `10.${run}.${i >> 8}.${(i & 255) + 1}`,
    sprak: i % 2 ? "en" : "sv",
  });
}
const headers = (t, extra = {}) => ({
  Origin: opts.origin,
  "X-Forwarded-For": t.ip,
  ...extra,
});

async function open(t) {
  const r = await fetch(server + "/nytt", {
    method: "POST",
    headers: headers(t, { "Content-Type": "application/json" }),
    body: JSON.stringify({ sprak: t.sprak }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`torn ${t.i}: ${r.status} ${d.fel || ""}`);
  t.kod = d.kod;
  t.nyckel = d.nyckel;
}

function play(t) {
  const ws = server.replace(/^http/, "ws") + `/${t.kod}/ws?nyckel=${t.nyckel}`;
  t.robots = [];
  for (let j = 0; j < (t.robotar ?? opts.robotar); j++) {
    const log = path.join(logDir, `torn${t.i}-${j}.log`);
    // Roboten lägger till i sin logg; en gammal med samma namn tas bort.
    fs.rmSync(log, { force: true });
    logFiles.push(log);
    t.robots.push(new Promise((done) => {
      // Roboten spelar på tornets språk (ORMTORNET_SPRAK), vartannat
      // torn på engelska.
      const p = spawn(process.execPath, [robotScript, ws, `R${t.i}.${j}`, String(opts.vandringar), log], {
        env: {
          ...process.env, ORMTORNET_ORIGIN: opts.origin, ORMTORNET_XFF: t.ip, ORMTORNET_SPRAK: t.sprak,
          ...(t.antal ? { ORMTORNET_ANTAL: String(t.antal) } : {}),
        },
        stdio: "ignore",
      });
      children.add(p);
      p.on("exit", (code, signal) => {
        children.delete(p);
        done({ code, signal, log });
      });
    }));
  }
}

// openTowers är hur många torn tornväktaren har just nu, eller -1 om den
// inte svarar med detaljer.
async function openTowers() {
  const r = await fetch(server + "/halsa?detaljer").catch(() => null);
  const d = r && r.ok ? (await r.json().catch(() => ({}))).detaljer : null;
  return d ? d.tornen.length : -1;
}

// Mätningen: varannan sekund, per process (pid).
const seen = new Map(); // pid -> { max, sum, n, cpu }
let maxTotal = 0;
let maxVaktare = 0;
let maxTowers = 0;
async function sample() {
  const r = await fetch(server + "/halsa?detaljer").catch(() => null);
  if (!r || !r.ok) return;
  const d = (await r.json()).detaljer;
  if (!d) {
    console.error("halsa gav inga detaljer; kör tornväktaren på den här datorn?");
    return;
  }
  let total = 0;
  for (const t of d.tornen) {
    if (!t.matt) continue;
    const s = seen.get(t.pid) || { max: 0, sum: 0, n: 0, cpu: 0 };
    s.max = Math.max(s.max, t.rss_kb);
    s.sum += t.rss_kb;
    s.n++;
    s.cpu = t.cpu_s;
    seen.set(t.pid, s);
    total += t.rss_kb;
  }
  maxTotal = Math.max(maxTotal, total);
  maxTowers = Math.max(maxTowers, d.tornen.length);
  maxVaktare = Math.max(maxVaktare, d.vaktaren.rss_kb || 0);
}

// Kliv in: robotarna som kommer utan spelledare. Var och en frågar
// tornväktaren och spelar i tornet den får.
const walkers = [];
for (let i = 0; i < opts.klivin; i++) {
  walkers.push({ i: "k" + i, ip: `10.${run + 121}.${i >> 8}.${(i & 255) + 1}`, sprak: i % 2 ? "en" : "sv" });
}
async function walkIn(w) {
  const r = await fetch(server + "/kliv-in", {
    method: "POST",
    headers: { Origin: opts.origin, "X-Forwarded-For": w.ip, "Content-Type": "application/json" },
    body: JSON.stringify({ sprak: w.sprak }),
  });
  const d = await r.json().catch(() => ({}));
  if (r.status === 503 && opts.fullt) {
    w.fullt = true;
    return;
  }
  if (!r.ok) {
    const full = r.status === 503 ? " (tornväktaren har fullt: kör med färre --torn eller högre -max-torn)" : "";
    throw new Error(`kliv in ${w.i}: ${r.status} ${d.fel || ""}${full}`);
  }
  w.kod = d.kod;
  w.nyckel = d.nyckel;
}

// Torn från en tidigare körning står kvar tills de stänger av sig själva,
// och tar plats under -max-torn.
const before = await openTowers();
if (before > 0) {
  console.error(`OBS: ${before} torn står redan öppna hos tornväktaren och tar plats (-max-torn).`);
}
const opened = await Promise.allSettled(towers.map(open));
const failed = opened.filter((o) => o.status === "rejected").map((o) => o.reason.message);
for (const f of failed) console.error("öppnades inte:", f);
const live = towers.filter((t) => t.kod);
console.log(`${live.length} av ${opts.torn} torn öppnade på ${((Date.now() - started) / 1000).toFixed(1)} s, loggar i ${logDir}`);
live.forEach(play);
// Kliv in en i taget med en liten paus, som människor som kommer efter
// varandra, så att de hamnar i samma torn när det finns plats.
const walked = [];
for (const w of walkers) {
  try {
    await walkIn(w);
    if (w.fullt) continue;
    w.robotar = 1;
    // Den som kliver in väntar en stund på sällskap innan hen är redo, så
    // att nästa hinner in i samma torn innan vandringen börjar.
    w.antal = Math.min(2, opts.klivin);
    play(w);
    walked.push(w);
  } catch (e) {
    console.error(e.message);
  }
  await new Promise((r) => setTimeout(r, 400));
}
if (walkers.length) {
  const kinds = new Set(walked.map((w) => w.kod));
  console.log(`${walked.length} av ${walkers.length} klev in, i ${kinds.size} torn`);
  if (opts.fullt) console.log(`${walkers.filter((w) => w.fullt).length} av ${walkers.length} fick svaret att det är fullt`);
}

const timer = setInterval(sample, 2000);
await sample();
const deadline = new Promise((done) => setTimeout(() => done("tiden"), opts.minuter * 60000));
const all = Promise.all([...live, ...walked].flatMap((t) => t.robots)).then(() => "klart");
const how = await Promise.race([all, deadline]);
await sample();
clearInterval(timer);
// Tar tiden slut stoppas robotarna som är kvar, så att inga egna processer
// lämnas efter provet.
const leftRunning = children.size;
stopRobots();
const robotResults = await Promise.all([...live, ...walked].flatMap((t) => t.robots));
const brokenCount = robotResults.filter((r) => r.code !== 0).length - leftRunning;

// Det tornväktaren sparar: utfallen, repriserna och annalerna. Den frågar
// tornen var femte sekund, så vänta en stund på de sista.
await new Promise((r) => setTimeout(r, 7000));
const health = await fetch(server + "/halsa").then((r) => r.json()).catch(() => ({}));
const annals = await fetch(server + "/annaler", { headers: { Origin: opts.origin } }).then((r) => r.json()).catch(() => null);
let annalRows = 0;
let sampleID = "";
if (annals && annals.lista) {
  annalRows = annals.lista.nagonsin.length;
  if (annalRows) sampleID = annals.lista.nagonsin[0].id;
}
let replayOK = "ingen att hämta";
if (sampleID) {
  const r = await fetch(server + "/repris/" + sampleID, { headers: { Origin: opts.origin } }).catch(() => null);
  const d = r && r.ok ? await r.json().catch(() => null) : null;
  replayOK = d && d.repris && d.id === sampleID ? "ja" : `nej (${r ? r.status : "inget svar"})`;
}

// Resultatet.
let results = 0;
let suspect = 0;
let errors = 0;
// Två robotar i samma torn skriver samma vandring; den räknas en gång.
const journeys = new Set();
let aborted = 0;
// En som kliver in kan få ett torn vars vandring hinner börja innan hen
// är framme: tornet säger det och stänger förbindelsen. Det är en kapplöpning
// i provet, inte ett fel, och räknas för sig (late).
let late = 0;
const lateText = /Vandringen har redan börjat|The wandering has already begun/;
for (const f of logFiles.filter((f) => fs.existsSync(f))) {
  const text = fs.readFileSync(f, "utf8");
  if (lateText.test(text) && !/ RESULTAT /.test(text)) {
    late++;
    continue;
  }
  aborted += (text.match(/\] AVBRUTEN /g) || []).length;
  for (const m of text.matchAll(/ RESULTAT (.*)/g)) {
    results++;
    journeys.add(m[1].trim().split(/\s+/).sort().join(" "));
  }
  suspect += (text.match(/ MISSTÄNKT /g) || []).length;
  errors += (text.match(/\] FEL /g) || []).length;
}
const rows = [...seen.values()];
const cpuTotal = rows.reduce((a, s) => a + s.cpu, 0);
const means = rows.map((s) => s.sum / s.n);
console.log("");
console.log(`Slut: ${how === "klart" ? "alla robotar är klara" : "tiden tog slut"} efter ${((Date.now() - started) / 60000).toFixed(1)} min.`);
console.log(`Vandringar klara: ${journeys.size} (${results} hos robotarna), misstänkta rader: ${suspect}, fel från tornet: ${errors}.`);
if (late) console.log(`Kom för sent till sitt torn (vandringen hade börjat): ${late}.`);
if (leftRunning) console.log(`Robotar som stoppades när tiden tog slut: ${leftRunning}.`);
console.log(`Torn samtidigt: ${maxTowers}, mätta: ${rows.length}.`);
console.log(`Tornväktaren: ${health.vandringar ?? "?"} vandringar sedan start, ${health.repriser ?? "?"} repriser sparade.`);
console.log(`Annalerna: ${annals ? annalRows + " rader någonsin" : "svarar inte"}; en repris därifrån går att hämta: ${replayOK}.`);
console.log("");
console.log("Per torn          MB");
console.log(`  högsta RSS   ${pad(mb(Math.max(0, ...rows.map((s) => s.max))), 7)}`);
console.log(`  medel RSS    ${pad(mb(means.reduce((a, b) => a + b, 0) / Math.max(1, means.length)), 7)}`);
console.log(`  medel högsta ${pad(mb(rows.reduce((a, s) => a + s.max, 0) / Math.max(1, rows.length)), 7)}`);
console.log("Tillsammans");
console.log(`  tornen, högsta samtidigt ${pad(mb(maxTotal), 7)} MB`);
console.log(`  tornväktaren, högsta     ${pad(mb(maxVaktare), 7)} MB`);
console.log(`  processortid, alla torn  ${pad(cpuTotal.toFixed(1), 7)} s`);
console.log(`  processortid per torn    ${pad((cpuTotal / Math.max(1, rows.length)).toFixed(1), 7)} s`);

// Tornen stänger av sig själva när robotarna har gått. Vänta en stund och
// säg hur många som står kvar, så att nästa körning vet om det finns plats.
let left = await openTowers();
for (const stop = Date.now() + opts.vanta * 1000; left > 0 && Date.now() < stop;) {
  await new Promise((r) => setTimeout(r, 2000));
  left = await openTowers();
}
if (left > 0) {
  console.log(`${left} torn står kvar efter ${opts.vanta} s; de stänger efter tornväktarens -autostopp (10 min om inget annat är sagt).`);
} else if (left === 0) {
  console.log("Alla torn är stängda.");
}

// Slutkoden: allt som gick fel räknas upp, och ett enda skäl ger kod 1.
const why = [];
if (failed.length) why.push(`${failed.length} torn öppnades inte`);
if (how !== "klart") why.push("tiden tog slut");
const brokenRobots = Math.max(brokenCount - late, aborted);
if (brokenRobots > 0) why.push(`${brokenRobots} robotar bröts`);
if (opts.fullt) {
  const nekade = walkers.filter((w) => w.fullt).length;
  if (!walkers.length || nekade < walkers.length) why.push(`bara ${nekade} av ${walkers.length} fick svaret att det är fullt (provet kräver --klivin och --torn lika med -max-torn)`);
} else if (walked.length < walkers.length) why.push(`${walkers.length - walked.length} av ${walkers.length} klev inte in`);
if (suspect) why.push(`${suspect} misstänkta rader`);
if (errors) why.push(`${errors} fel från tornet`);
if (!journeys.size) why.push("ingen vandring blev klar");
if (replayOK !== "ja") why.push(`reprisen gick inte att hämta (${replayOK})`);
console.log("");
console.log(why.length ? `MISSLYCKAT: ${why.join(", ")}.` : "LYCKAT.");
process.exit(why.length ? 1 : 0);
