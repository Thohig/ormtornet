// Molnprovet: öppnar många torn på en tornväktare, låter en provspelare
// (verktyg/provspelare.mjs) spela i vart och ett tillsammans med AI-spelare,
// och mäter minnet och processortiden under tiden från
// /ormtornet/halsa?detaljer (docs/server.md, Prova lokalt).
//
//   node verktyg/molnprov.mjs [--moln http://127.0.0.1:8790/ormtornet]
//     [--torn 20] [--ai 7] [--robotar 1] [--vandringar 1] [--minuter 20]
//     [--klivin 0] [--origin http://localhost:8000] [--loggar mapp]
//
// Med --klivin N kliver N robotar dessutom in med Kliv in, var och en från
// en egen adress och vartannat på engelska, medan spelledarnas torn
// spelar (docs/niva4.md, steg 6). Till sist provas att tornväktaren har
// sparat vandringarna, att en repris går att hämta och att annalerna
// svarar.
//
// Tornväktaren ska köra på samma dator, med snabba vandringar:
//
//   go run . -vaktare -addr 127.0.0.1:8790 -origins http://localhost:8000 \
//     -torn-flaggor "-sol 12 -turtid 3s -min 1"
//
// Varje torn öppnas från en egen påhittad adress (X-Forwarded-For), så att
// gränserna per adress inte slår till. Robotarnas loggar hamnar i en
// tillfällig mapp, eller i --loggar. Till sist stängs tornen och en tabell
// skrivs.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const opts = {
  moln: "http://127.0.0.1:8790/ormtornet",
  torn: 20,
  ai: 7,
  robotar: 1,
  vandringar: 1,
  minuter: 20,
  origin: "http://localhost:8000",
  loggar: "",
  klivin: 0,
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
const robotScript = path.join(path.dirname(fileURLToPath(import.meta.url)), "provspelare.mjs");
const started = Date.now();
const mb = (kb) => (kb / 1024).toFixed(1);
const pad = (s, n) => String(s).padStart(n);

// Varje torn har en egen värdnyckel och en egen påhittad adress.
const towers = [];
for (let i = 0; i < opts.torn; i++) {
  towers.push({
    i,
    host: "molnprov" + String(i).padStart(4, "0") + "x".repeat(12),
    ip: `10.99.${i >> 8}.${(i & 255) + 1}`,
  });
}
const headers = (t, extra = {}) => ({
  Origin: opts.origin,
  "X-Ormtornet-Vardnyckel": t.host,
  "X-Forwarded-For": t.ip,
  ...extra,
});

async function open(t) {
  const r = await fetch(server + "/nytt", {
    method: "POST",
    headers: headers(t, { "Content-Type": "application/json" }),
    body: JSON.stringify({ ai: opts.ai }),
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
    t.robots.push(new Promise((done) => {
      const p = spawn(process.execPath, [robotScript, ws, `R${t.i}.${j}`, String(opts.vandringar), log], {
        env: { ...process.env, ORMTORNET_ORIGIN: opts.origin, ORMTORNET_XFF: t.ip },
        stdio: "ignore",
      });
      p.on("exit", (code) => done({ code, log }));
    }));
  }
}

async function close(t) {
  if (!t.kod) return;
  await fetch(server + `/${t.kod}/spelledare/stang`, {
    method: "POST",
    headers: headers(t, { "X-Ormtornet-Nyckel": t.nyckel, "X-Ormtornet": "spelledare" }),
  }).catch(() => {});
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
  walkers.push({ i: "k" + i, ip: `10.98.${i >> 8}.${(i & 255) + 1}`, sprak: i % 2 ? "en" : "sv" });
}
async function walkIn(w) {
  const r = await fetch(server + "/kliv-in", {
    method: "POST",
    headers: { Origin: opts.origin, "X-Forwarded-For": w.ip, "Content-Type": "application/json" },
    body: JSON.stringify({ sprak: w.sprak }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`kliv in ${w.i}: ${r.status} ${d.fel || ""}`);
  w.kod = d.kod;
  w.nyckel = d.nyckel;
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
    w.robotar = 1;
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
}

const timer = setInterval(sample, 2000);
await sample();
const deadline = new Promise((done) => setTimeout(() => done("tiden"), opts.minuter * 60000));
const all = Promise.all([...live, ...walked].flatMap((t) => t.robots)).then(() => "klart");
const how = await Promise.race([all, deadline]);
await sample();
clearInterval(timer);
await Promise.all(live.map(close));

// Det tornväktaren sparar: utfallen, repriserna och annalerna. Den frågar
// tornen var femte sekund, så vänta en stund på de sista.
await new Promise((r) => setTimeout(r, 7000));
const health = await fetch(server + "/halsa").then((r) => r.json()).catch(() => ({}));
const annals = await fetch(server + "/annaler", { headers: { Origin: opts.origin } }).then((r) => r.json()).catch(() => null);
let annalRows = 0;
let sampleID = "";
for (const l of (annals && annals.svarigheter) || []) {
  annalRows += l.nagonsin.length;
  if (!sampleID && l.nagonsin.length) sampleID = l.nagonsin[0].id;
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
for (const f of fs.readdirSync(logDir).filter((f) => f.endsWith(".log"))) {
  const text = fs.readFileSync(path.join(logDir, f), "utf8");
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
process.exit(failed.length || how !== "klart" ? 1 : 0);
