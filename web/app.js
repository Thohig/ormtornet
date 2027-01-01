// Klienten: visar det servern skickar och skickar tangenttryck. Ingen spellogik här.
"use strict";

const $ = (id) => document.getElementById(id);

let ws = null;
// Timern som ansluter igen när förbindelsen har brutits (connect).
let reconnectTimer = 0;
let state = null;
let myName = "";
let savedName = ""; // namnet som senast sparades i fliken och webbläsaren

// Namnet tornet gav sparas med tiden det senast användes, i fliken och i
// webbläsaren. Efter 12 timmar glöms det, så att varje kväll ger ett nytt
// namn men samma kväll behåller man sitt.
const NAME_KEY = "ormtornet-namn";
const NAME_MS = 12 * 60 * 60 * 1000;
function loadName() {
  for (const store of [sessionStorage, localStorage]) {
    try {
      const v = JSON.parse(store.getItem(NAME_KEY) || "null");
      if (v && typeof v.namn === "string" && Date.now() - v.tid < NAME_MS) return v.namn;
    } catch {}
  }
  return "";
}
function saveName(name) {
  const v = JSON.stringify({ namn: name, tid: Date.now() });
  try {
    sessionStorage.setItem(NAME_KEY, v);
    localStorage.setItem(NAME_KEY, v);
  } catch {}
}
let joined = false;
// Sidans eget märke, nytt för varje sidladdning och aldrig sparat: tornet
// känner igen sidan när den ansluter igen, också innan det har märkt att
// den förra förbindelsen är död (oldSelf i game.go).
const pageMark = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
// Webbläsarens hemliga märke, sparat bredvid namnet: namnen syns för alla,
// så tornet ger bara tillbaka en vandrare till den som har samma märke som
// när hen skapades (ownMark i game.go). Går det inte att spara gäller det
// tills sidan laddas om.
const MARK_KEY = "ormtornet-marke";
const browserMark = (() => {
  try {
    const v = localStorage.getItem(MARK_KEY);
    if (v && /^[0-9a-f]{32}$/.test(v)) return v;
  } catch {}
  const v = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
  try {
    localStorage.setItem(MARK_KEY, v);
  } catch {}
  return v;
})();
let mapReady = false;
let mapSize = 0; // tornets storlek när kartan ritades upp
let towerClosed = false; // tornet har stängt

function show(id) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("active", s.id === id));
  // Språkvalet uppe till höger hör till introt och salen; i tornet står
  // det i frågetecknet.
  if (id === "salen") PageLang.show();
  else if (id !== "start") PageLang.hide();
}

// paintNames skriver texten och färgar vandrarnas namn i deras färg, så
// att det syns vem den handlar om. Ett s efter namnet hör till namnet.
// Loggen togs bort 2026-12-13 (docs/utan-loggen.md); rumskortet, beskeden
// och lobbyns rader skriver med den.
function paintNames(line, text) {
  const players = (state && state.players) || [];
  const names = players.map((p) => p.name).filter(Boolean).sort((a, b) => b.length - a.length);
  if (!names.length) {
    line.textContent = text;
    return;
  }
  const esc = names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  // Tecknet före namnet tas med i träffen i stället för att ses bakåt
  // (lookbehind), som äldre Safari på iOS inte kan: uttrycket kastade där
  // och ingenting skrevs.
  const re = new RegExp("(^|[^\\p{L}\\p{N}])(" + esc.join("|") + ")(?=s?(?![\\p{L}\\p{N}]))", "gu");
  line.textContent = "";
  let at = 0;
  for (const m of text.matchAll(re)) {
    const start = m.index + m[1].length;
    if (start > at) line.appendChild(document.createTextNode(text.slice(at, start)));
    const p = players.find((x) => x.name === m[2]);
    const s = document.createElement("span");
    s.className = "who";
    s.textContent = m[2];
    if (p) s.style.color = MapView.PLAYER_COLORS[p.slot];
    line.appendChild(s);
    at = start + m[2].length;
  }
  if (at < text.length) line.appendChild(document.createTextNode(text.slice(at)));
}

// Rumskortet (docs/utan-loggen.md): rummet man står i, som text utan bild
// och rubrik, där loggen stod. Beskrivningen när rummet är nytt och det man
// ser, eller "Du känner igen rummet" och den korta beskrivningen (here.go).
// Står man kvar och något ändras står allt man ser nu, och ändringen under
// en stund. I källarvalven och i mörkret säger kortet det.
const Rumskort = (() => {
  let desc = "";
  let har = "";
  let change = "";
  let hor = "";
  let changeTimer = 0;
  function box() {
    return $("rumskort");
  }
  function render() {
    const b = box();
    const me = myPlayer();
    const inne = state && state.phase === "spel" && me && me.status === "inne";
    const cellar = inne && state.cellar > 0;
    b.hidden = !inne || (!cellar && !desc && !har && !change && !hor);
    updatePanel();
    if (b.hidden) return;
    b.innerHTML = "";
    b.classList.remove("open", "lang");
    const text = document.createElement("div");
    text.className = "roomtext";
    if (cellar) {
      text.textContent = t("rum_kallarvalven") + ".";
    } else {
      if (desc) text.append(desc);
      if (har) {
        const h = document.createElement("span");
        h.className = "roomhere";
        paintNames(h, har);
        if (desc) text.append(" ");
        text.append(h);
      }
    }
    b.appendChild(text);
    if (!cellar && desc) {
      const more = document.createElement("button");
      more.type = "button";
      more.className = "roommore";
      more.textContent = t("logg_mer");
      more.addEventListener("click", () => b.classList.add("open"));
      b.appendChild(more);
    }
    if (!cellar && change) {
      const c = document.createElement("div");
      c.className = "roomchange";
      paintNames(c, change);
      b.appendChild(c);
    }
    if (!cellar && hor) {
      const h = document.createElement("div");
      h.className = "roomhear";
      paintNames(h, hor);
      b.appendChild(h);
    }
    if (desc && text.scrollHeight > text.clientHeight + 1) b.classList.add("lang");
  }
  function show(msg) {
    if (msg.kvar) {
      // Samma rum: allt man ser nu, och det som ändrades en stund.
      har = msg.nu || ""; // tomt när det sista man såg är borta och beskrivningen räcker
      // Är allt man ser nytt, som ett galler som slår igen i ett tomt rum,
      // är ändringen samma mening som det man ser: då står den en gång.
      change = msg.har && msg.har !== msg.nu ? msg.har : "";
      clearTimeout(changeTimer);
      changeTimer = setTimeout(() => {
        change = "";
        render();
      }, 12000);
    } else {
      desc = msg.text || "";
      har = msg.har || "";
      change = "";
    }
    hor = msg.hor || "";
    box().classList.toggle("mork", !!msg.mork);
    box().classList.remove("appear");
    void box().offsetWidth;
    box().classList.add("appear");
    render();
  }
  function clear() {
    desc = har = change = hor = "";
    render();
  }
  return { show, clear, render };
})();

// narrow är sant på en smal skärm, där mobilvyn gäller (docs/mobilvyn.md,
// reglerna sist i style.css).
const narrow = () => !!(window.matchMedia && matchMedia("(max-width: 700px)").matches);
// touch är sant på en pekskärm, där man trycker med fingret och inte har
// något tangentbord: texterna säger tryck i stället för en tangent.
const touch = () => !!(window.matchMedia && matchMedia("(pointer: coarse)").matches);

// Skivan: vandringspanelen i mobilvyn står längst ned, och knappen överst
// på den drar upp den över kartan och fäller ned den igen.
function setSheet(up) {
  document.body.classList.toggle("skivauppe", up);
  const b = $("skivknapp");
  b.setAttribute("aria-expanded", up ? "true" : "false");
  b.textContent = (up ? "▾ " : "▴ ") + t(up ? "skiva_mindre" : "skiva_mer");
  MapView.resize();
}
$("skivknapp").addEventListener("click", () => setSheet(!document.body.classList.contains("skivauppe")));
$("miniBtn").addEventListener("click", () => Minikarta.toggle());

// placeSide ställer vandringspanelen och tecknen på kartan, så att kartan
// får hela bredden.
function placeSide() {
  const side = $("side");
  if (side.parentElement !== $("mapbox")) $("mapbox").appendChild(side);
  const hud = $("hud");
  if (hud.parentElement !== $("mapbox")) $("mapbox").insertBefore(hud, $("helpbox"));
  document.body.classList.add("logpakartan");
  MapView.resize();
}
placeSide();

// measureBars mäter översta raden (--topp), så att kartan fyller höjden
// under den.
function measureBars() {
  document.documentElement.style.setProperty("--topp", $("top").offsetHeight + "px");
  // --hudh är tecknens höjd, för det som står under dem i mobilvyn.
  document.documentElement.style.setProperty("--hudh", $("hud").offsetHeight + 6 + "px");
  // --skivah är skivans höjd, för pekknapparna som står ovanför den.
  // Motståndarkortet står över skivan till vänster och räknas inte med.
  const knapp = $("skivknapp");
  document.documentElement.style.setProperty("--skivah", $("side").offsetHeight - (knapp.offsetHeight ? knapp.offsetTop : 0) + "px");
}
if (window.ResizeObserver) {
  new ResizeObserver(measureBars).observe($("top"));
  new ResizeObserver(measureBars).observe($("hud"));
  new ResizeObserver(measureBars).observe($("side"));
}
window.addEventListener("resize", measureBars);
measureBars();

// toggleLog fäller ut och ihop de tidigare rundorna i vandringspanelen,
// Din vandring runda för runda (knappen Tidigare rundor, L, Esc). De finns
// bara under vandringen för den som är kvar i tornet
// (docs/vandringspanelen.md). Panelen växer uppåt på kartan och rundorna
// rullar i den.
function toggleLog(open) {
  const was = document.body.classList.contains("loggenoppen");
  if (open === undefined) open = !was;
  if (!state || state.phase !== "spel" || !myPlayer() || myPlayer().status === "dod") open = false;
  document.body.classList.toggle("loggenoppen", open);
  const b = $("logToggle");
  b.setAttribute("aria-expanded", open ? "true" : "false");
  b.innerHTML = "";
  b.append(t(open ? "logg_stang" : "logg_knapp") + " ");
  const k = document.createElement("span");
  k.className = "key";
  k.textContent = "L";
  b.append(k);
  $("logJourney").hidden = !open;
  if (open && open !== was) {
    $("logJourney").innerHTML = "";
    journeyFetched = state ? state.round : 0;
    send({ t: "vandring" });
  }
  updatePanel();
}

// journeyFetched är rundan då de tidigare rundorna hämtades senast. När en
// ny runda börjar medan de är utfällda hämtas de igen, så att den runda
// som just avgjordes står överst (refreshJourney). Tornet slår ihop tysta
// rundor, så sidan hämtar hela vandringen och lägger inte till en i taget.
let journeyFetched = 0;
function refreshJourney() {
  if (!state || !document.body.classList.contains("loggenoppen") || state.round === journeyFetched) return;
  journeyFetched = state.round;
  send({ t: "vandring" });
}

// renderLogJourney fyller de tidigare rundorna med Din vandring, den
// senaste rundan överst, när tornet har svarat.
function renderLogJourney(v) {
  const box = $("logJourney");
  if (box.hidden || !v) return;
  box.innerHTML = "";
  if (!v.rundor.length) {
    const p = document.createElement("p");
    p.className = "dimline";
    p.textContent = t("vandring_tom");
    box.appendChild(p);
  }
  v.rundor
    .slice()
    .reverse()
    .forEach((r) => box.appendChild(journeyRound(r)));
  box.scrollTop = 0;
}
$("logToggle").addEventListener("click", () => toggleLog());
// Ett klick utanför panelen fäller ihop rundorna.
document.addEventListener("pointerdown", (e) => {
  if (document.body.classList.contains("loggenoppen") && !e.target.closest("#side") && !e.target.closest("#kortvisning")) toggleLog(false);
  // Skivan i mobilvyn fälls ned av ett tryck på kartan. Trycker man på en
  // knapp, som frågetecknet, fälls den först med knappens klick: ändras
  // sidan redan när fingret går ned tappar Safari på telefonen klicket.
  if (document.body.classList.contains("skivauppe") && !e.target.closest("#side") && !e.target.closest("#kortvisning")) {
    const knapp = e.target.closest("button");
    if (knapp) knapp.addEventListener("click", () => setSheet(false), { once: true, capture: true });
    else setSheet(false);
  }
});
toggleLog(false);
setSheet(false);

function send(obj) {
  if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(obj));
}

function connect() {
  clearTimeout(reconnectTimer);
  reconnectTimer = 0;
  if (ws) {
    // En gammal sockel som ännu inte har stängts: den ska inte svara mer.
    ws.onclose = null;
    ws.onmessage = null;
    ws.close();
  }
  const proto = location.protocol === "https:" ? "wss:" : "ws:";
  const sock = new WebSocket(proto + "//" + location.host + "/ws");
  ws = sock;
  savedName = ""; // spara namnet igen, med ny tid, när tornet svarar
  ws.onopen = () => {
    if (ws !== sock) return;
    $("conn").textContent = "";
    // I lobbyn lämnar den som tappar förbindelsen sin plats, och tornet tar
    // emot hen som ny med namnet och välkomsten igen (Leave i game.go).
    // Raderna börjar därför om vid varje anslutning, så att de inte står
    // två gånger.
    $("lobbyRader").innerHTML = "";
    // Varje vandrare ser tornet på sitt språk (docs/utan-spelledare.md).
    send({ t: "join", name: myName, sprak: PageLang.chosen(), sida: pageMark, marke: browserMark });
  };
  ws.onmessage = (ev) => {
    let msg;
    try {
      msg = JSON.parse(ev.data);
    } catch {
      return;
    }
    handle(msg);
  };
  ws.onclose = () => {
    if (ws !== sock) return;
    if (!joined) {
      // Tornet svarade inte: säg det, med en knapp tillbaka.
      $("nameerr").textContent = t("anslutning_ingen");
      show("namescreen");
      return;
    }
    // Tornet kan vara borta utan att ha sagt det (stangt): det dog, eller
    // sidan sov när det stängde. Då svarar tornväktaren att det inte finns
    // (towerSeen i web/natet.js), och det är ingen idé att försöka igen.
    if (towerClosed || (window.Natet && window.Natet.towerSeen && !window.Natet.towerSeen())) {
      towerClosed = true;
      $("conn").textContent = t("anslutning_stangt");
      Sound.stop();
      closedMidWalk();
      return;
    }
    $("conn").textContent = t("anslutning_bruten");
    reconnectTimer = setTimeout(connect, 2000);
  };
}

function handle(msg) {
  switch (msg.t) {
    case "state":
      if (state && state.phase !== msg.phase && msg.phase === "spel") lastTick = -1;
      // Vinnaren av vandringen som tar slut, för raden i lobbyn efter En
      // vandring till.
      if (msg.phase === "slut" && msg.results) lobbyForra = msg.results;
      // En ny vandring börjar i lobbyn: ett tomt rumskort och nya rader i lobbyn.
      if (state && state.phase !== "lobby" && msg.phase === "lobby") {
        Rumskort.clear();
        $("lobbyRader").innerHTML = "";
      }
      // Styrningen hör till vandringen och ska inte ligga över slutkortet.
      if (state && state.phase === "spel" && msg.phase !== "spel") toggleHelp(false);
      state = msg;
      state.receivedAt = performance.now();
      if (msg.sprak && msg.sprak !== UI.sprak) changeLanguage(msg.sprak, true);
      trackSeen(state);
      // Tornet har släppt in en: nu är det ens torn i salen (web/natet.js).
      if (!joined && window.Natet && window.Natet.inne) window.Natet.inne();
      joined = true;
      {
        // Namnet tornet gav, så att sidan kommer tillbaka till samma vandrare.
        const me = msg.players.find((p) => p.id === msg.you);
        if (me && me.name !== savedName) {
          myName = savedName = me.name;
          saveName(myName);
        }
      }
      showPhase();
      if (!mapReady || mapSize !== msg.size) {
        MapView.setup($("map"), msg.size);
        mapReady = true;
        mapSize = msg.size;
      }
      MapView.draw(state);
      Sound.breath(state.phase === "spel" ? state.sleep : -1);
      Sound.level(state.phase === "slut" ? 0 : state.level); // inget dunk på slutskärmen
      tornetsNiva();
      renderSide();
      renderTop();
      renderOverlay();
      renderLobby();
      firstHelp();
      checkRoundCard();
      restoreTip();
      break;
    case "svar":
      // Svaret på ett drag som inte blev av står i panelen Nu en stund. Ett
      // svar från rundan som avgörs (nasta: väggen, att man tvekade) står
      // där under nästa runda, tills man väljer ett drag
      // (docs/utan-loggen.md).
      if (state && state.phase === "spel") {
        nowAnswer = { text: msg.text, cls: msg.c, round: state.round + (msg.nasta ? 1 : 0), action: msg.nasta ? "" : state.action || "" };
        renderNow(myPlayer());
      }
      break;
    case "besked":
      // Något om de andra eller om tornet: en rad i lobbyn, annars en stund
      // överst på sidan (docs/utan-loggen.md).
      // Ett tomt kvar-besked tar bort det som står kvar, var man än är.
      if (msg.kvar && !msg.text) {
        Besked.show("", msg.c, true);
        lobbyLine("", "", true); // varningen som stod som en rad i lobbyn
      } else if (!state || state.phase === "lobby") lobbyLine(msg.text, msg.c, msg.kvar);
      else Besked.show(msg.text, msg.c, msg.kvar);
      break;
    case "rum":
      Rumskort.show(msg);
      break;
    case "vandring":
      renderLogJourney(msg.vandring);
      break;
    case "runda":
      showRoundCard(msg, true);
      heardCards(msg.kort);
      break;
    case "kort":
      showRoundCard({ round: msg.round, kort: [msg.kort] });
      heardCards([msg.kort]);
      break;
    case "storkort":
      showRoundCard({ round: state ? state.round : 0, kort: [msg.kort] });
      break;
    case "intrade": {
      // Inträdeskortet: klassen, porten och de andras portar, och första
      // gången synligheten (entryCard i here.go).
      const k = Object.assign({}, msg.kort);
      if (msg.forsta && !seenOnce(msg.forsta)) k.text = (k.text + " " + msg.forstaText).trim();
      showRoundCard({ round: state ? state.round : 0, kort: [k] });
      break;
    }
    case "sound":
      Sound.play(msg.s);
      break;
    case "version":
      // Sidan är nyare än tornet och de förstår inte varandra helt
      // (docs/server.md, Protokollnumret).
      if (window.ORMTORNET_PROTOKOLL && msg.protokoll !== window.ORMTORNET_PROTOKOLL) {
        $("conn").textContent = t("natet_gammal_version");
      }
      break;
    case "stangt":
      towerClosed = true;
      $("conn").textContent = t("anslutning_stangt");
      Sound.stop();
      closedMidWalk();
      break;
    case "vaknar":
      MapView.wake();
      showWakeCard(msg);
      break;
    case "ping":
      MapView.ping(msg.x, msg.y, msg.slot);
      break;
    case "error":
      // Tornet säger bara nej till den som vill in, också till den som var
      // inne och ansluter igen när platsen är borta. Då står man inte kvar i
      // en lobby som inte svarar, utan får veta varför, med en väg tillbaka.
      // Tornet blev inte ens (web/natet.js): salen ska inte bjuda en
      // tillbaka in i ett torn som sa nej.
      if (window.Natet && window.Natet.glom) window.Natet.glom();
      refuse(msg.text);
      break;
  }
}

// refuse visar felskärmen med texten och knappen Tillbaka, och släpper
// tornet.
function refuse(text) {
  hideCardPopup();
  Repris.close();
  dropTower();
  $("nameerr").textContent = text;
  show("namescreen");
  $("back").focus();
}

// closedMidWalk ger den som står i vandringen när tornet stänger en väg
// ut: spelskärmen har ingen knapp till salen. I lobbyn och i slutet finns
// Lämna tornet och Till salen.
function closedMidWalk() {
  if (!state) return;
  if (state.phase === "spel" && $("game").classList.contains("active")) {
    refuse(t("anslutning_stangt_vandring"));
    return;
  }
  // I salen (lobbyn, eller slutet efter Till salen) lämnar man tornet, så
  // att ingen lobby med en död Redo står kvar, och får veta varför.
  if ($("salen").classList.contains("active") && window.Natet && window.Natet.lamna) {
    toHall();
    Besked.show(t("anslutning_stangt_salen"), "varn");
  }
}

// Byte av språk: servern säger vandrarens språk i läget och i svaret från
// /intro. Sidan hämtar de nya texterna och
// ritar om det den själv har skrivit, utan att laddas om.
async function changeLanguage(lang, againIntro) {
  if (!(await refreshTexts("spelarsidan", lang))) return;
  ownTexts();
  if (state) {
    lobbyClassKey = ""; // klasskorten i lobbyn byggs om på det nya språket
    renderSide();
    renderTop();
    renderOverlay();
    renderLobby();
    renderChron();
    restoreTip();
  }
  if (!againIntro) return;
  try {
    const info = await (await fetch("/intro?sprak=" + lang, { cache: "no-store" })).json();
    if (state && mapReady) MapView.draw(state);
  } catch {}
}

// ownTexts skriver om de texter sidan själv har satt och som applyTexts
// inte når: zoomens namn, knappen Tidigare rundor, spelkortets rubrik och
// ljudvalet. Den körs vid ett språkbyte i tornet (changeLanguage) och när
// sidan har laddat språket man har valt (PageLang).
function ownTexts() {
  if (zoomKey) $("zoomName").textContent = t(zoomKey);
  setSheet(document.body.classList.contains("skivauppe"));
  Ljudval.render(); // musikknappen, som tornet annars lämnar på det gamla språket
  toggleLog(document.body.classList.contains("loggenoppen"));
  const round = $("spelkort").dataset.round;
  if (round) {
    const head = document.querySelector("#spelkort .ok-runda, #spelkort .ok-runda-namn");
    if (head) head.textContent = t("rundkort_rubrik", { runda: round });
  }
}

const ACTION_WORDS = {
  N: "drag_norrut", E: "drag_osterut", S: "drag_soderut", W: "drag_vasterut",
  vanta: "drag_vanta", ta: "drag_ta", drick: "drag_drick",
  anfall: "drag_anfall",
};
function actionWord(a) {
  return ACTION_WORDS[a] ? t(ACTION_WORDS[a]) : a;
}

// padModes säger vilka lägen som gäller just nu, för styrningen bakom ?: fri utanför strid, strid när en varelse eller en
// vandrare man kan slåss mot står i rummet, redo i lobbyn och slutet, och
// annat när man inte kan göra något drag (död, ute eller i källaren).
function padModes(me) {
  const modes = new Set();
  if (!state || !me) return modes;
  if (state.phase === "lobby" || state.phase === "slut") {
    modes.add("redo");
    return modes;
  }
  if (state.phase !== "spel") return modes;
  if (me.status !== "inne" || state.cellar > 0) {
    modes.add("annat");
    return modes;
  }
  const monster = (state.monsters || []).some((m) => m.x === me.x && m.y === me.y);
  const foes = state.pvp === "ja" ? foesHere() : [];
  modes.add(monster || foes.length ? "strid" : "fri");
  if (state.dra) modes.add("dra");
  return modes;
}

// renderPad visar bara de rader i styrningen som gäller nu.
function renderPad(me) {
  const modes = padModes(me);
  document.querySelectorAll("#help [data-lage], #help [data-pek]").forEach((el) => {
    el.hidden = !!el.dataset.lage && !el.dataset.lage.split(" ").some((m) => modes.has(m));
    // En pekskärm har knapparna i stället för tangenterna.
    if (el.dataset.pek === (touch() ? "nej" : "bara")) el.hidden = true;
    // Knapparna Karta och mer finns bara på en smal skärm.
    if (el.hasAttribute("data-smal") && touch() && !narrow()) el.hidden = true;
    // Drick bara med en dryck i väskan.
    if (el.hasAttribute("data-dryck") && !(state.potions > 0)) el.hidden = true;
    // S bara i kammaren eller vid kistan med två lås.
    if (el.dataset.skatt && !el.hidden) {
      const here = me && (state.rooms || []).find((r) => r.x === me.x && r.y === me.y);
      const ok = here && (el.dataset.skatt === "kammare" ? here.k === "kammare" : here.kista || here.skal || here.gom);
      if (!ok) el.hidden = true;
    }
  });
}

// takeHere säger vad S gör i rummet där me står: ta en näve i kammaren,
// bända kistan med två lås, tömma skålen eller gömma guld under den lösa
// stenen (leken.go). Svaret är nyckeln till knappens text, eller "".
function takeHere(me) {
  if (!me || me.status !== "inne" || state.cellar > 0) return "";
  if ((state.monsters || []).some((m) => m.x === me.x && m.y === me.y)) return "";
  const here = (state.rooms || []).find((r) => r.x === me.x && r.y === me.y);
  if (!here) return "";
  if (here.k === "kammare") return "pek_ta";
  if (here.kista) return "pek_kista";
  if (here.skal) return "pek_skal";
  if (here.gom) return here.gom === "ditt" ? "pek_gom_ditt" : "pek_gom";
  return "";
}

// Pekknapparna (docs/mobilvyn.md): dragen som annars bara har en tangent,
// nere till höger på kartan på en smal skärm eller en pekskärm. Vänta står
// alltid där, Anfall i strid, Drick med en dryck, och det S och T gör där
// det går. Varje knapp gör det tangenten gör (pressKey), och det valda
// draget lyser.
function renderTouch(me) {
  const box = $("pekknappar");
  const modes = padModes(me);
  const list = [];
  if (modes.has("fri") || modes.has("strid")) {
    const fight = modes.has("strid");
    if (state.dra) list.push({ key: "t", text: t("knapp_dra"), a: "dra" });
    const take = takeHere(me);
    if (take) list.push({ key: "s", text: t(take), a: "ta" });
    if (state.potions > 0) list.push({ key: "d", text: t("pek_drick"), a: "drick" });
    if (fight) list.push({ key: "a", text: t("pek_anfall"), a: "anfall", main: true });
    list.push({ key: " ", text: t(fight ? "pek_garden" : "pek_vanta"), a: "vanta" });
  }
  const sig = list.map((b) => b.key + b.text).join("|");
  if (box.dataset.sig !== sig) {
    box.dataset.sig = sig;
    box.innerHTML = "";
    box.setAttribute("aria-label", t("pek_rad"));
    for (const b of list) {
      const el = document.createElement("button");
      el.type = "button";
      el.dataset.key = b.key;
      el.dataset.drag = b.a;
      el.textContent = b.text;
      if (b.main) el.classList.add("main");
      box.appendChild(el);
    }
  }
  box.hidden = !list.length;
  box.querySelectorAll("button").forEach((el) => el.classList.toggle("vald", !!state.action && state.action === el.dataset.drag));
}
$("pekknappar").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-key]");
  if (!b) return;
  e.stopPropagation();
  pressKey(b.dataset.key);
});

// Strid mot andra vandrare: tornet väljer vem (motstandare i läget).
function foesHere() {
  const me = myPlayer();
  if (!me || me.status !== "inne") return [];
  return state.players.filter((p) => p.id !== me.id && !p.hidden && p.status === "inne" && p.x === me.x && p.y === me.y);
}
function currentFoe() {
  const foes = foesHere();
  if (!foes.length) return null;
  return foes.find((p) => p.name === state.motstandare) || foes[0];
}

// Mätare med fast bredd i kod, ett tecken per liv.
// En mätare: en etikett, en rad rutor (en per enhet) och ett tal. Rutorna
// byggs i kod, så att mätaren alltid har samma bredd.
function meter(cls, label, value, maxValue, num) {
  const d = document.createElement("div");
  d.className = "meter " + cls;
  const l = document.createElement("span");
  l.className = "mlabel";
  l.textContent = label;
  const segs = document.createElement("span");
  segs.className = "segs";
  for (let i = 0; i < maxValue; i++) {
    const seg = document.createElement("span");
    seg.className = i < value ? "seg on" : "seg";
    segs.appendChild(seg);
  }
  const n = document.createElement("span");
  n.className = "num";
  n.textContent = num !== undefined ? num : Math.max(0, value) + "/" + maxValue;
  d.append(l, segs, n);
  return d;
}

// sleepMeter visar i skattkammaren hur djupt ormen sover, i tre steg som
// andas: lugnt när den sover djupt och fort när den är nära att vakna.
// Ormtjusaren ser också vakna-korten som är kvar i leken, som små kort.
function sleepMeter(level, text, wakeCards) {
  const d = document.createElement("div");
  d.className = "somn somn" + Math.min(2, level);
  const row = document.createElement("div");
  row.className = "somnrad";
  const l = document.createElement("span");
  l.className = "mlabel";
  l.textContent = t("nu_ormen");
  const segs = document.createElement("span");
  segs.className = "andetag";
  segs.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 3; i++) {
    const s = document.createElement("span");
    s.className = i <= level ? "seg on" : "seg";
    segs.appendChild(s);
  }
  row.append(l, segs);
  if (typeof wakeCards === "number") {
    const k = document.createElement("span");
    k.className = "vaknakort";
    k.title = t("nu_vaknakort", { antal: wakeCards });
    k.setAttribute("aria-label", k.title);
    for (let i = 0; i < wakeCards; i++) k.appendChild(document.createElement("i"));
    row.appendChild(k);
  }
  const p = document.createElement("div");
  p.className = level >= 2 ? "cond" : "sleep";
  p.textContent = text;
  d.append(row, p);
  return d;
}

// Andra vandrare syns bara i samma rum. Klienten minns var och när den såg
// var och en senast, så att kartan kan visa det.
let lastSeen = {};
function trackSeen(st) {
  if (st.phase !== "spel") {
    lastSeen = {};
  } else {
    st.players.forEach((p) => {
      if (p.id === st.you) return;
      // Ett tomt läge är någon man inte ser och inte vet något om.
      if (p.status && p.status !== "inne") delete lastSeen[p.id];
      else if (!p.hidden) lastSeen[p.id] = { x: p.x, y: p.y, slot: p.slot, round: st.round };
    });
  }
  st.lastSeen = lastSeen;
}

function seenTag(p) {
  if (state.phase !== "spel" || p.id === state.you) return "";
  if ((p.status && p.status !== "inne") || !p.hidden) return "";
  const s = lastSeen[p.id];
  return s ? t("vandrare_sags", { runda: s.round }) : t("vandrare_inte_sedd");
}

function playerTag(p) {
  if (!p.online) return t("vandrare_borta");
  if (p.status === "ute") return t("vandrare_ute");
  if (p.status === "ny") return t("vandrare_ny");
  if (p.status === "forlorad") return t("vandrare_forlorad");
  if (p.status === "dod") return t(state.phase === "spel" && p.chosen ? "vandrare_dod_klar" : "vandrare_dod");
  if (state.phase === "spel") {
    const seen = seenTag(p);
    const lage = t(p.chosen ? "vandrare_klar" : "vandrare_valjer");
    return seen ? t("vandrare_lage_sedd", { lage, sedd: seen }) : lage;
  }
  return p.ready ? t("vandrare_redo") : "";
}

// Klassvalet har en egen skärm mellan lobbyn och vandringen. Kartan ritas
// om när spelskärmen syns igen, eftersom den inte har någon storlek medan
// den är dold.
let phaseWas = "";
function showPhase() {
  const chron = wantsChron();
  if (chron && chron !== chronWas) chronMap = false; // en ny anledning att visa krönikan
  const ended = chron === "slut" && chronWas !== "slut";
  if (chronWas === "slut" && chron !== "slut") closeLayers(); // nästa lobby står redan där
  chronWas = chron;
  renderChron();
  // Lobbyn står i salen, till höger om tornen (docs/salen-och-lobbyn.md),
  // och slutet också, när man har tryckt Till salen.
  if (state.phase !== "slut") slutISalen = false;
  // Ett kort som visas stort i lobbyn (ett klasskort) läggs undan när
  // vandringen börjar, så att det inte ligger över inträdeskortet.
  if (state.phase === "spel" && phaseWas === "lobby") hideCardPopup();
  phaseWas = state.phase;
  const want = state.phase === "lobby" || slutISalen ? "salen" : chron && !chronMap ? "chronscreen" : "game";
  if (ended) showEpilogCard();
  if ($(want).classList.contains("active")) return;
  if (want === "salen") {
    Salen.open(true);
    return;
  }
  show(want);
  if (want === "game") MapView.resize();
}

// closeLayers stänger reprisen och det stora kortet, som ligger över sidan
// och hör till vandringen som var.
function closeLayers() {
  Repris.close();
  hideCardPopup();
}

// showEpilogCard vänder upp epilogen som det sista stora kortet när
// vandringen är slut, innan krönikan (docs/nya-kortsorter.md): ormens ögon,
// det tornet var, det man har mött förklarat och ens egen mening
// (docs/du-forstar-och-sanningen.md). Ett klick låter det glida undan, och
// epilogen står kvar i krönikan med alla förklaringarna. Kortet kommer en
// gång för varje vandring, också efter en omladdning.
const EPILOG_FORKLARINGAR = 4; // högst så många förklaringar på kortet
function epilogText(epilog) {
  const parts = [];
  let forstar = null;
  for (const l of epilog || []) {
    if (!l.text || l.c === "dim") continue; // guldets rader står bara i krönikan
    if (l.c === "forstar") {
      // Den första raden är rubriken, "Du minns …", och resten förklaringar.
      if (!forstar) parts.push((forstar = []));
      if (forstar.length <= EPILOG_FORKLARINGAR) forstar.push(l.text);
      continue;
    }
    parts.push([l.text]);
  }
  return parts.map((p) => p.join(" ")).join("\n\n");
}
function showEpilogCard() {
  const text = epilogText(state.epilog);
  if (!text) return;
  const key = "ormtornet-epilog:" + (state.repris_id || "") + ":" + state.round + ":" + text;
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
  } catch {}
  hideTip();
  showCardPopup({ bild: "vaknar", rubrik: t("epilog_rubrik"), text }, "epilog");
}

// Krönikan på egen skärm, när vandringen är slut: alla får den, med
// resultaten, epilogen och sin egen vandring under. Den som har dött
// väntar på kartan tills dess, utan Din vandring.
let chronMap = false; // kartan visas i stället för krönikan
// slutISalen: i slutet har man tryckt Till salen och ser salen med sitt
// torn till höger, i stället för krönikan (tillSalen).
let slutISalen = false;
let chronWas = "";
function wantsChron() {
  const me = myPlayer();
  if (!state || !state.vandring || !me) return "";
  // Den som har dött väntar på slutskärmen på kartan; Din vandring står i
  // hens bok i slutet (Hela vandringen).
  return state.phase === "slut" ? "slut" : "";
}
function renderChron() {
  const v = state && state.vandring;
  if (!v) return;
  const end = state.phase === "slut";
  const rows = (id, list) => {
    const box = $(id);
    box.innerHTML = "";
    (list || []).forEach((l) => {
      const d = document.createElement("div");
      d.textContent = l.text;
      if (l.c) d.className = l.c;
      if (l.kort && l.kort.length) d.appendChild(cardRow(l.kort));
      box.appendChild(d);
    });
    box.hidden = !box.childElementCount;
  };
  $("chronTitle").textContent = end ? endTitle() : t("vandring_rubrik");
  $("chronLead").textContent = end ? "" : v.dod || "";
  $("chronStatus").textContent = end ? "" : t(state.sun === 1 ? "vandring_pagar_en" : "vandring_pagar", { runda: state.round, sol: state.sun, inne: v.inne, ute: v.ute });
  // Placeringen: en rad för var och en, som går att välja för att läsa
  // vandrarens bok.
  const books = end ? JSON.stringify(state.guldbok || []) : "";
  if (books !== booksFor) {
    booksFor = books;
    chronRestOpen = false;
    goldOpen = "";
    goldRowsOpen = false;
  }
  renderPeople(end);
  rows("chronEpilog", end ? state.epilog : []);
  // Din vandring står i slutet i den egna boken, bakom knappen Hela
  // vandringen (renderPeople); under vandringen ser den döda sin vandring
  // direkt.
  $("chronRest").hidden = end && !chronRestOpen;
  const next = $("chronNext");
  const me = myPlayer();
  next.hidden = !end;
  // I slutet visar Visa allas vandring kartan med allas vägar, så Visa
  // kartan behövs bara för den som har dött under vandringen, eller när
  // det inte finns någon repris.
  $("chronMap").hidden = end && !!state.repris;
  // Till salen är slutets enda väg ut: rösten för att gå tillbaka och
  // salen med tornet till höger (tillSalen). Utan salen är det bara
  // rösten.
  next.textContent = salenFinns() ? t("knapp_till_salen") : me && me.ready ? t("nu_vantar") : t("knapp_nytt_torn");
  next.disabled = !salenFinns() && !!(me && me.ready);
  $("chronReplay").hidden = !end || !state.repris;
  $("chronShare").hidden = !end || !state.repris || !state.repris_id;
  annalLine(end ? state.repris_id : "");
  // Vandringens frö, så att man kan rösta på det i lobbyn och spela samma
  // torn igen (frovalet.go).
  $("chronFro").hidden = !end || !state.fro;
  if (end && state.fro) $("chronFro").textContent = t("kronika_fro", { fro: state.fro });
  // Vandringens sista kort: ute, död eller kvar när solen gick ner. Det
  // vänds upp en gång, inte vid varje nytt läge.
  const last = $("chronCard");
  const key = v.slutkort ? JSON.stringify(v.slutkort) : "";
  if (last.dataset.key !== key) {
    last.dataset.key = key;
    if (v.slutkort) buildCard(last, v.slutkort);
    else last.hidden = true;
  }
  const box = $("chronRounds");
  box.innerHTML = "";
  if (!v.rundor.length) {
    const p = document.createElement("p");
    p.className = "dimline";
    p.textContent = t("vandring_tom");
    box.appendChild(p);
  }
  v.rundor.forEach((r) => box.appendChild(journeyRound(r)));
  $("chronStats").textContent = end ? "" : v.siffror;
  if (!end && v.kort && v.kort.length) $("chronStats").appendChild(cardRow(v.kort));
  $("chronWait").textContent = end ? t((salenFinns() ? "slut_till_salen" : "slut_nytt_torn") + (touch() ? "_pek" : "")) : t("vandring_vantar");
}
// journeyRound bygger en runda i Din vandring: rubriken, rundans kort,
// rummet och rundans rader. Den används i krönikan och i lådan under
// vandringen (docs/fler-spelkort.md).
function journeyRound(r) {
  const d = document.createElement("div");
  d.className = "chronRound";
  // Tysta rundor står ihop ("Runda 10–12"), och det står när tornet
  // styrde vandraren.
  const h = document.createElement("h3");
  // Runda 0 är inträdet (entryCard i here.go).
  h.textContent = !r.runda ? t("logg_start") : r.till ? t("vandring_rundor", { runda: r.runda, till: r.till }) : t("vandring_runda", { runda: r.runda });
  if (r.tornet) {
    const s = document.createElement("span");
    s.className = "tower";
    s.textContent = " · " + t("vandring_tornet");
    h.appendChild(s);
  }
  d.appendChild(h);
  // Rundans spelkort, stora nog att se, med rubriken under. Ett klick
  // visar kortet stort med sin text.
  if (r.kort && r.kort.length) {
    const row = document.createElement("div");
    row.className = "kortlek";
    r.kort.forEach((c) => {
      // Ett litet spelkort: pergament, bilden och rubriken. Hela kortet
      // går att klicka på.
      const f = document.createElement("figure");
      const cap = document.createElement("figcaption");
      cap.textContent = c.rubrik;
      const m = Kort.mini(c.bild, c);
      f.append(m, cap);
      f.addEventListener("click", (e) => {
        if (e.target !== m && !m.contains(e.target)) m.click();
      });
      row.appendChild(f);
    });
    d.appendChild(row);
  }
  // Rummet som på rumskortet: beskrivningen och det man såg, och det
  // man hörde under.
  if (r.rum || r.har) {
    const p = document.createElement("div");
    p.className = "room";
    p.textContent = [r.rum, r.har].filter(Boolean).join(" ");
    d.appendChild(p);
  }
  if (r.hor) {
    const el = document.createElement("div");
    el.className = "hear";
    el.textContent = r.hor;
    d.appendChild(el);
  }
  (r.rader || []).forEach((l) => {
    const p = document.createElement("div");
    p.textContent = l.text;
    // Ormkortet står redan bland rundans minikort, om det kom som spelkort.
    if (l.ormkort && !(r.kort || []).some((c) => c.bild === l.ormkort)) p.prepend(miniCard(l.ormkort));
    if (l.c) p.className = l.c;
    d.appendChild(p);
  });
  return d;
}

// Din vandring bakom sin knapp i slutet, öppen eller stängd. Den stängs,
// liksom böckerna, när en ny vandring har tagit slut (booksFor).
let chronRestOpen = false;
let booksFor = "";
// storyPartEl är ett stycke i vandrarens bok (guldbok.go): texten, och
// ett spelkort bredvid när stycket har ett. Korten vänds upp ett i taget
// när boken öppnas, i den ordning n räknar.
function storyPartEl(p, n) {
  const d = document.createElement("div");
  d.className = "stycke " + p.del;
  if (p.kort) {
    const c = document.createElement("div");
    c.className = "okort";
    c.style.setProperty("--vand-efter", n * 0.35 + "s");
    d.appendChild(c);
    const front = buildCard(c, p.kort);
    if (p.runda) {
      const r = document.createElement("div");
      r.className = "ok-runda";
      r.textContent = t("rundkort_rubrik", { runda: p.runda });
      front.prepend(r);
    }
  }
  if (p.text) {
    const text = document.createElement("p");
    text.textContent = p.text;
    d.appendChild(text);
  }
  return d;
}

// renderPeople är placeringen i slutet: en rad för var och en med
// platsen, namnet i sin färg, titeln, guldet och hens största stund.
// Ett klick öppnar hens bok (guldbok.go) under raden: hens vandring med
// höjdpunkterna och hur hen fick sitt guld, och raderna runda för runda
// bakom en knapp.
let goldOpen = ""; // vandraren vars guldbok är öppen
let goldRowsOpen = false;
let peopleFlipped = "";
function renderPeople(end) {
  const box = $("chronResults");
  const res = end ? state.results || [] : [];
  const people = state.vandrarna || [];
  const books = state.guldbok || [];
  const key = JSON.stringify([res, people, books, goldOpen, goldRowsOpen, chronRestOpen, myName, UI.sprak]);
  $("chronPick").hidden = !books.length;
  if (box.dataset.key === key) return;
  box.dataset.key = key;
  // Din vandring står i den egna boken när den är öppen; den flyttas hem
  // innan raderna byggs om, och tillbaka in nedan.
  const rest = $("chronRest");
  if (rest.parentElement !== $("chron")) $("chron").insertBefore(rest, $("chronWait"));
  box.innerHTML = "";
  box.hidden = !res.length;
  // Korten vänds upp ett i taget, från sista plats till vinnaren, första
  // gången placeringen visas (docs/nya-kortsorter.md).
  const resKey = JSON.stringify(res);
  const flip = resKey !== peopleFlipped;
  peopleFlipped = resKey;
  res.forEach((r, i) => {
    const person = people.find((p) => p.namn === r.name) || {};
    const player = (state.players || []).find((p) => p.name === r.name) || {};
    const book = books.find((b) => b.namn === r.name);
    const open = !!book && goldOpen === r.name;
    const row = document.createElement("div");
    row.className = "vrad" + (r.winner ? " win" : r.status !== "ute" ? " lost" : "") + (isMine(r) ? " mine" : "") + (open ? " open" : "");
    // Vandraren som sitt klasskort: platsen i hörnet, klassens bild (med
    // krysset för den som dog), namnet i sin färg, titeln och utfallet, och
    // den största stunden under.
    const head = document.createElement("button");
    head.type = "button";
    head.className = "vhuvud";
    head.disabled = !book;
    head.setAttribute("aria-expanded", String(open));
    if (flip) {
      head.classList.add("vand");
      head.style.animationDelay = (res.length - 1 - i) * 0.25 + "s";
    }
    const add = (cls, text, color) => {
      const s = document.createElement("span");
      s.className = cls;
      s.textContent = text;
      if (color) s.style.color = color;
      head.appendChild(s);
      return s;
    };
    add("plats", r.winner ? "★" : r.plats ? String(r.plats) : "");
    const bild = document.createElement("span");
    bild.className = "vbild";
    bild.innerHTML = Kort.bild(player.klassId || "vandrare", { fallen: r.status === "dod" });
    head.appendChild(bild);
    // Namnet står mörkt på pergamentet, med vandrarens färg som en rand.
    head.style.setProperty("--farg", MapView.PLAYER_COLORS[r.slot] || "#8a6a3a");
    add("who", r.name).prepend(MapView.shapeEl(r.slot));
    if (person.titel) add("titel", person.titel);
    add("res", resultWord(r) + (isMine(r) ? " " + t("slut_du") : "") + (r.ai ? " ~" : ""));
    if (person.stund) add("stund", person.stund);
    head.addEventListener("click", () => {
      goldOpen = open ? "" : r.name;
      goldRowsOpen = false;
      chronRestOpen = false;
      renderPeople(true);
      renderChron();
    });
    row.appendChild(head);
    if (open) row.appendChild(goldBookEl(book, isMine(r)));
    if (open && isMine(r) && chronRestOpen) row.appendChild(rest);
    box.appendChild(row);
  });
  // ~ förklaras under resultaten, som i resultatrutan på kartan.
  if (res.some((r) => r.ai)) {
    const d = document.createElement("div");
    d.className = "dim";
    d.textContent = t("slut_ai");
    box.appendChild(d);
  }
}
// goldBookEl är vandrarens bok: inträdet, höjdpunkterna med var sitt
// spelkort, guldets väg och slutet, och, bakom knappen
// Runda för runda, en rad för varje gång guldet ändrades, med plus eller
// minus och vad vandraren bar efteråt. Den egna boken (mine) har också
// knappen Hela vandringen, som visar Din vandring under boken.
function goldBookEl(book, mine) {
  const d = document.createElement("div");
  d.className = "guldbok";
  let n = 0;
  book.berattelse.forEach((p) => d.appendChild(storyPartEl(p, p.kort ? n++ : n)));
  const knappar = document.createElement("div");
  knappar.className = "gb-knappar";
  const knapp = (open, visa, dolj, toggle) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "gb-knapp";
    btn.textContent = t(open ? dolj : visa);
    btn.setAttribute("aria-expanded", String(open));
    btn.addEventListener("click", toggle);
    knappar.appendChild(btn);
    return btn;
  };
  if (book.rader.length) {
    knapp(goldRowsOpen, "guldbok_rundor_visa", "guldbok_rundor_dolj", () => {
      goldRowsOpen = !goldRowsOpen;
      renderPeople(true);
    });
  }
  if (mine) {
    knapp(chronRestOpen, "guldbok_hela_visa", "guldbok_hela_dolj", () => {
      chronRestOpen = !chronRestOpen;
      renderChron();
      if (chronRestOpen) $("chronRest").scrollIntoView({ behavior: "smooth", block: "start" });
    }).classList.add("gb-hela");
  }
  if (knappar.childElementCount) d.appendChild(knappar);
  if (!goldRowsOpen || !book.rader.length) return d;
  const list = document.createElement("div");
  list.className = "gb-rader";
  book.rader.forEach((r) => {
    const cell = (cls, text) => {
      const s = document.createElement("span");
      s.className = cls;
      s.textContent = text;
      list.appendChild(s);
    };
    cell("gb-runda", t("vandring_runda", { runda: r.runda }));
    cell("gb-text", r.text);
    cell("gb-guld " + (r.guld > 0 ? "plus" : "minus"), (r.guld > 0 ? "+" : "−") + Math.abs(r.guld));
    cell("gb-summa", r.summa);
  });
  d.appendChild(list);
  return d;
}
$("chronNext").addEventListener("click", tillSalen);

// salenFinns: salen finns bara i molnet (web/natet.js).
function salenFinns() {
  return !!(window.Natet && window.Natet.moln);
}

// tillSalen är slutets enda väg ut (docs/salen-och-lobbyn.md): rösten för
// att gå tillbaka (rosterna.go) och salen, med tornet till höger tills
// nästa torns lobby står där. Man står kvar i tornet; Lämna tornet i salen
// går ut, och Tillbaka till krönikan visar krönikan igen.
function tillSalen() {
  if (!state || state.phase !== "slut") return;
  const me = myPlayer();
  if (me && !me.ready) send({ t: "ready" });
  if (!salenFinns()) return;
  slutISalen = true;
  tornetsNiva();
  showPhase();
}
function tillKronikan() {
  slutISalen = false;
  tornetsNiva();
  showPhase();
}
// tornetsNiva är tornets avslöjande på sidan (data-niva), som hör till
// tornet och inte till salen.
function tornetsNiva() {
  if (state && !slutISalen && state.phase !== "lobby") document.body.dataset.niva = String(state.level);
  else delete document.body.dataset.niva;
}
$("slutKronika").addEventListener("click", tillKronikan);
$("slutLamna").addEventListener("click", () => toHall());

// slutLage är läget i slutet: att vandringen är slut, hur många som vill
// tillbaka och när nästa torn byggs. Det står i översta raden och i salen.
function slutLage(left) {
  const humans = state.players.filter((p) => p.online && !p.bot);
  const ready = humans.filter((p) => p.ready).length;
  let lage = t(state.sun > 0 ? "topp_slut" : "topp_solen_nere");
  if (ready > 0) lage += " · " + t("topp_vill_igen", { redo: ready, av: humans.length });
  if (left > 0) lage += " · " + t("topp_nytt_om", { sek: left });
  return lage;
}
$("chronReplay").addEventListener("click", () => Repris.open(state && state.repris));
$("chronShare").addEventListener("click", () => shareReplay(state && state.repris_id));

// annalLine visar på slutskärmen var vandringen kom i Tornets annaler
// (docs/niva4.md, Annalerna), för ett torn i molnet. Vandringen märks som
// ens egen i webbläsaren, så att raden står med du i boken. Tornväktaren
// har den först när den har frågat tornet, inom några sekunder, så sidan
// frågar några gånger.
let annalFor = "";
let annalVy = "vecka"; // listan boken öppnas på
function annalLine(id) {
  const el = $("chronAnnal");
  const api = window.Natet && window.Natet.molnet;
  if (!id || !api) {
    el.hidden = true;
    annalFor = "";
    return;
  }
  if (annalFor === id) return;
  annalFor = id;
  el.hidden = true;
  const me = myPlayer();
  if (!me) return;
  Bok.minVandring(id, me.name);
  const tries = [3000, 6000, 12000];
  const ask = async () => {
    if (annalFor !== id) return;
    const v = await api.annaler(UI.sprak, id);
    const mine = v && (v.mina || []).find((m) => m.namn === me.name);
    if (annalFor !== id) return;
    if (!mine) {
      // Inte där än, eller räknas inte (död, kvar eller AI:n tog över).
      if (tries.length && (!v || !(v.mina || []).length)) setTimeout(ask, tries.shift());
      return;
    }
    const ever = mine.nagonsin > 0 && mine.nagonsin <= 10;
    annalVy = ever ? "nagonsin" : "vecka";
    el.textContent = t(ever ? "kronika_annal_nagonsin" : "kronika_annal_vecka", {
      plats: ever ? mine.nagonsin : mine.vecka,
    });
    el.hidden = !(ever || mine.vecka > 0);
  };
  setTimeout(ask, tries.shift());
}
$("chronAnnal").addEventListener("click", () => Bok.visaAnnaler(annalVy));

// shareReplay kopierar länken till reprisen i molnet, som sidan repris.html
// på Pages visar (docs/niva4.md, Delade repriser). Går det inte att kopiera
// visas länken så att den kan kopieras för hand.
async function shareReplay(id) {
  if (!id) return;
  const page = new URL("repris.html", location.origin + location.pathname);
  page.search = "";
  const link = page.href + "#id=" + encodeURIComponent(id) + (UI.sprak === "en" ? "&sprak=en" : "");
  const btn = $("chronShare");
  try {
    await navigator.clipboard.writeText(link);
  } catch {
    window.prompt(t("dela_repris_kopiera_sjalv"), link);
    return;
  }
  btn.textContent = t("dela_repris_kopierad");
  clearTimeout(btn._timer);
  btn._timer = setTimeout(() => (btn.textContent = t("dela_repris")), 2500);
}
$("chronMap").addEventListener("click", () => {
  chronMap = true;
  showPhase();
});
function showChron() {
  chronMap = false;
  showPhase();
}

function renderSide() {
  renderReady();
  Rumskort.render();
  // Den döda ser ingenting av tornet medan hen väntar på slutet: kartan
  // och minikartan är mörka (docs/bara-det-egna.md).
  document.body.classList.toggle("dodvantan", !!state && state.phase === "spel" && !!myPlayer() && myPlayer().status === "dod");
  // Knappen Tidigare rundor finns bara under vandringen.
  $("logToggle").hidden = !state || state.phase !== "spel" || !myPlayer() || myPlayer().status === "dod";
  if ($("logToggle").hidden && document.body.classList.contains("loggenoppen")) toggleLog(false);
  refreshJourney();
  const me = myPlayer();
  // Rummen har inga namn för spelarna; här står bara om man är i
  // källarvalven eller i mörkret.
  let here = "";
  if (me && me.status === "inne" && state.cellar > 0) here = t("rum_kallarvalven");
  else if (me && me.status === "inne" && state.dark > 0) here = t("rum_morker");
  $("roomname").textContent = here;
  renderHud(me);
  renderNow(me);
}

// Märket när ett värde bland tecknen ändras (docs/tecknen-som-ikoner.md):
// "+12" vid guldet eller "−2" vid livet en stund under tecknet. Värdena
// från förra gången tecknen ritades står i hudForra, och märkena i
// hudMarken med när de kom, så att ett märke står kvar när tecknen ritas
// om. Efter en omladdning, eller utanför vandringen, finns inget att
// jämföra med.
const HUD_MARKE_MS = 1800;
let hudForra = null;
const hudMarken = {};
function hudAndringar(me) {
  const nu = state.phase === "spel" && me.status === "inne"
    ? { liv: state.hp, guld: me.treasure, svard: state.kraft, skold: state.forsvar, dryck: state.potions || 0 }
    : null;
  const forra = hudForra;
  hudForra = nu;
  if (!nu || !forra) return;
  const at = performance.now();
  for (const k of Object.keys(nu)) {
    if (nu[k] === undefined || forra[k] === undefined || nu[k] === forra[k]) continue;
    const d = nu[k] - forra[k];
    hudMarken[k] = { text: (d > 0 ? "+" : "−") + Math.abs(d), cls: d > 0 ? "upp" : "ned", at };
  }
}
// hudMarke sätter märket på tecknet för motivet, om det kom nyss.
function hudMarke(d, motiv) {
  const m = hudMarken[motiv];
  if (!m) return;
  const gatt = performance.now() - m.at;
  if (gatt >= HUD_MARKE_MS) {
    delete hudMarken[motiv];
    return;
  }
  const s = document.createElement("span");
  s.className = "andring " + m.cls;
  s.setAttribute("aria-hidden", "true");
  s.textContent = m.text;
  s.style.animationDelay = -Math.round(gatt) + "ms";
  d.appendChild(s);
}

// Statusen står som tecken uppe till höger på kartan: klassen, liv, skatt,
// drycker, tillstånd och föremålen. Varje tecken har en förklaring som syns
// när musen är över det, eller efter ett tryck på en pekskärm.
function renderHud(me) {
  const box = $("status");
  const bag = $("bag");
  box.innerHTML = "";
  bag.innerHTML = "";
  if (!me) {
    hudForra = null;
    return;
  }
  hudAndringar(me);
  // Ett tecken är en ikon ur spelkortens motiv (Kort.ikon i web/kort.js,
  // docs/tecknen-som-ikoner.md) och ett värde.
  const icon = (motiv, value, tip, cls) => {
    const d = document.createElement("span");
    d.className = "hudicon" + (cls ? " " + cls : "");
    d.dataset.tip = tip;
    d.tabIndex = 0;
    if (motiv) {
      d.dataset.slot = "i" + motiv; // så att förklaringen står kvar när tecknen ritas om
      const g = document.createElement("span");
      g.className = "ikon";
      g.innerHTML = Kort.ikon(motiv);
      d.appendChild(g);
    }
    if (value !== "") {
      const v = document.createElement("span");
      v.className = "val";
      v.textContent = value;
      d.appendChild(v);
    }
    d.setAttribute("aria-label", tip);
    if (motiv) hudMarke(d, motiv);
    box.appendChild(d);
    return d;
  };
  const c = state.klass;
  if (c) {
    // Klassen står som ett litet klasskort; ett klick visar kortet stort.
    const tip = t("tecken_klass", { namn: c.namn, beskrivning: c.beskrivning, styrka: c.styrka, svaghet: c.svaghet });
    const old = icon("", "", tip, "klass");
    const b = document.createElement("button");
    b.type = "button";
    b.className = old.className;
    b.dataset.tip = tip;
    b.setAttribute("aria-label", tip);
    b.appendChild(Kort.mini(c.bild));
    b.addEventListener("click", () => showClassCard(c));
    old.replaceWith(b);
  }
  if (me.status === "dod") {
    icon("dod", "", t("tecken_dod"), "warn");
  } else {
    const low = state.hp <= Math.max(1, Math.floor(state.maxHp / 3));
    icon("liv", state.hp + "/" + state.maxHp, t("tecken_liv", { liv: state.hp, max: state.maxHp }), low ? "warn" : "hp");
  }
  icon("guld", String(me.treasure), t("tecken_skatt", { guld: me.treasure }), "gold");
  // Kraft och Försvar. Ett föremål som höjer värdet får det att lysa.
  const strid = (motiv, n, plus, key) => {
    let tip = t(key, { n });
    if (plus) tip = t("tecken_plus", { text: tip, plus: (plus > 0 ? "+" : "−") + Math.abs(plus) });
    icon(motiv, String(n), tip, plus > 0 ? "strid plus" : "strid");
  };
  if (state.kraft !== undefined) {
    strid("svard", state.kraft, state.kraftPlus || 0, "tecken_kraft");
    strid("skold", state.forsvar, state.forsvarPlus || 0, "tecken_forsvar");
  }
  if (state.potions > 0) {
    const tryck = pressWord("D");
    icon("dryck", String(state.potions), state.potions === 1 ? t("tecken_dryck_en", { tryck }) : t("tecken_dryck_flera", { n: state.potions, tryck }), "");
  }
  // Tillstånden är små mörka kort först i väskans rad, så länge de varar,
  // med rundorna kvar i hörnet (docs/nya-kortsorter.md). Ett klick visar
  // kortet stort med förklaringen.
  const conds = [];
  if (me.status === "inne") {
    if (state.cellar > 0) conds.push({ id: "kallare", bild: "kallare", text: t("tecken_kallare") });
    if (state.stuck > 0) conds.push({ id: "fast", bild: "fallgaller", n: state.stuck, text: t(state.stuck === 1 ? "tecken_fast_en" : "tecken_fast_flera", { n: state.stuck }) });
    if (state.poison > 0) conds.push({ id: "gift", bild: "dimma", text: t("tecken_gift") });
    if (state.dark > 0) conds.push({ id: "morker", bild: "morker", text: t("tecken_morker") });
    if (state.blick > 0) conds.push({ id: "blick", bild: "blick", n: state.blick, text: t(state.blick === 1 ? "tecken_blick_en" : "tecken_blick", { n: state.blick }) });
    if (state.skottpeng > 0) conds.push({ id: "skottpeng", bild: "skottpeng", n: state.skottpeng, text: t(state.skottpeng === 1 ? "tecken_skottpeng_en" : "tecken_skottpeng", { n: state.skottpeng }) });
    if (state.skinnet > 0) conds.push({ id: "skinnet", bild: "ormskinn", n: state.skinnet, text: t(state.skinnet === 1 ? "tecken_skinnet_en" : "tecken_skinnet", { n: state.skinnet }) });
    if (state.slipad > 0) conds.push({ id: "slipad", bild: "bryne", n: state.slipad, text: t(state.slipad === 1 ? "tecken_slipad_en" : "tecken_slipad", { n: state.slipad }) });
  }
  renderPad(me);

  // Väskan: en plats för varje föremål man kan bära, med föremålets tecken
  // och namn. Under vandringen står de tomma platserna som en prick, så att
  // man ser hur mycket det finns plats för. Ett nytt föremål lyser en stund.
  for (const c of conds) {
    const b = document.createElement("span");
    b.dataset.slot = "t" + c.id;
    b.className = "hudicon item kort mork tillstand";
    const card = { bild: c.bild, rubrik: t("tillstand_" + c.id), text: c.text, mork: true };
    if (c.n) card.hornet = String(c.n);
    const mini = Kort.mini(card.bild, { rubrik: card.rubrik, text: card.text });
    mini.dataset.kort = JSON.stringify(card);
    mini.removeAttribute("title");
    mini.setAttribute("aria-label", card.rubrik + ". " + c.text);
    b.appendChild(mini);
    if (c.n) {
      const h = document.createElement("span");
      h.className = "hornet";
      h.textContent = String(c.n);
      b.appendChild(h);
    }
    b.dataset.tip = c.text;
    bag.appendChild(b);
  }
  const items = state.foremal || [];
  const walking = state.phase === "spel" && me.status === "inne";
  const slots = walking ? Math.max(items.length, state.maxForemal || 3) : items.length;
  const now = performance.now();
  // Bara ett föremål som inte fanns i väskan förut lyser som nytt: de andra
  // byter plats när ett försvinner.
  const before = bagIds.slice(), beforeAt = bagNewAt.slice();
  bagIds.length = bagNewAt.length = slots;
  for (let i = 0; i < slots; i++) {
    const it = items[i];
    const id = it ? it.id : "";
    const j = id ? before.indexOf(id) : -1;
    bagIds[i] = id;
    bagNewAt[i] = j >= 0 ? beforeAt[j] : id && before.length ? now : 0;
    if (j >= 0) before[j] = null;
    const b = document.createElement("span");
    b.dataset.slot = "f" + i;
    if (!it) {
      b.className = "hudicon item empty";
      b.textContent = "·";
      b.tabIndex = 0;
      b.dataset.tip = t("tecken_tom_plats", { max: state.maxForemal || 3 });
      b.setAttribute("aria-label", b.dataset.tip);
      bag.appendChild(b);
      continue;
    }
    const fresh = now - (bagNewAt[i] || -Infinity);
    b.className = "hudicon item kort" + (fresh < BAG_NEW_MS ? " fresh" : "") + (it.forbannad ? " mork" : "");
    if (fresh < BAG_NEW_MS) b.style.animationDelay = -fresh + "ms";
    // Föremålet står som ett litet kort med sin bild; ett klick visar det
    // stort i kortvisningen (docs/nya-kortsorter.md). Förklaringen när man
    // håller över det står kvar.
    const card = itemCard(it);
    const mini = Kort.mini(card.bild, { rubrik: card.rubrik, text: card.text });
    mini.dataset.kort = JSON.stringify(card);
    mini.removeAttribute("title");
    b.appendChild(mini);
    const hornet = it.rundor ? String(it.rundor) : it.kvar > 1 ? "×" + it.kvar : "";
    if (hornet) {
      const h = document.createElement("span");
      h.className = "hornet";
      h.textContent = hornet;
      b.appendChild(h);
    }
    b.dataset.tip = it.namn + ". " + it.beskrivning + (it.rundor ? " " + t(it.rundor === 1 ? "foremal_vander_en" : "foremal_vander_flera", { n: it.rundor }) : "");
    mini.setAttribute("aria-label", b.dataset.tip);
    bag.appendChild(b);
  }
  if (!walking && !items.length) bagIds.length = 0;
}

// itemCard är föremålskortet: namnet, bilden, beskrivningen, Kraft och
// Försvar som märken, och ordet förbannad när förbannelsen eller den andra
// sidan har visat sig.
function itemCard(it) {
  const marken = [];
  if (it.kraft) marken.push(t("foremal_kraft", { n: it.kraft }));
  if (it.forsvar) marken.push(t("foremal_forsvar", { n: it.forsvar }));
  const c = { bild: it.bild || it.id, rubrik: it.namn, text: it.beskrivning, marken };
  if (it.forbannad) {
    c.mork = true;
    c.sigill = t("foremal_forbannad");
  }
  if (it.rundor) c.hornet = String(it.rundor);
  return c;
}

// Vilket föremål som låg på varje plats i väskan förra gången, och när ett
// nytt kom dit, så att det nya kan lysa en stund.
const BAG_NEW_MS = 2600;
const bagIds = [];
const bagNewAt = [];

// Ett tecken känns igen på sitt motiv, sitt glyftecken eller sin plats i
// väskan.
let tipKey = "";
function keyOf(el) {
  return el.dataset.slot || (el.querySelector(".glyph") || el).textContent;
}

// upperFirst ger texten med stor första bokstav.
function upperFirst(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

// renderFoeCard visar den man slåss mot som ett kort ovanför
// vandringspanelen (docs/nya-kortsorter.md): bilden, den korta
// beskrivningen eller namnet, livet som prickar och utsikterna, med
// märket trött när striden har blivit lång. Ett klick visar kortet stort.
// Kortet vänds bara upp när striden börjar eller motståndaren byts; när
// striden är slut glider det undan.
let foeKey = "";
let foeTimer = 0;
function foeCardData(f) {
  const st = state.strid || {};
  const delar = [];
  if (st.du) delar.push(t("nu_du_traffar_" + st.du));
  if (st.den) delar.push(t((f.varelse ? "nu_den_traffar_" : "nu_hen_traffar_") + st.den));
  const c = { bild: f.bild, rubrik: f.rubrik, text: delar.join(" · ") };
  if (f.varelse && f.maxLiv) {
    c.liv = f.liv;
    c.maxLiv = f.maxLiv;
  }
  if (st.trott) {
    c.hornet = t("strid_trott");
    c.text += (c.text ? ". " : "") + t("strid_trott_text");
  }
  return c;
}
// livEl ger livet som prickar, en för varje liv och tomma för det som är
// förlorat, för ett kort med liv och maxLiv.
function livEl(c) {
  const d = document.createElement("div");
  d.className = "ok-liv";
  d.setAttribute("aria-label", t("nu_dess_liv") + " " + c.liv + "/" + c.maxLiv);
  for (let i = 0; i < c.maxLiv; i++) {
    const p = document.createElement("i");
    if (i >= c.liv) p.className = "tom";
    d.appendChild(p);
  }
  return d;
}
function renderFoeCard(f) {
  const el = $("motstand");
  if (!f) {
    // Kortet kan redan vara på väg bort: låt tidtagaren gå klart.
    foeKey = "";
    if (!el.hidden && !el.classList.contains("leaving")) {
      el.classList.add("leaving");
      foeTimer = setTimeout(() => {
        el.hidden = true;
        el.classList.remove("leaving");
        measureBars();
      }, 450);
    }
    return;
  }
  clearTimeout(foeTimer);
  const c = foeCardData(f);
  const key = f.bild + "|" + f.rubrik;
  if (key !== foeKey || el.hidden) {
    foeKey = key;
    buildCard(el, c);
    el.classList.remove("leaving");
  } else {
    // Samma strid: byt livet och utsikterna utan att vända kortet igen.
    const front = el.querySelector(".ok-front");
    const old = front.querySelector(".ok-liv");
    if (old && c.maxLiv) old.replaceWith(livEl(c));
    const text = front.querySelector(".ok-text");
    if (text) text.textContent = c.text;
    let h = front.querySelector(".ok-hornet");
    if (c.hornet && !h) {
      h = document.createElement("span");
      h.className = "ok-hornet";
      front.appendChild(h);
    }
    if (h) {
      if (c.hornet) h.textContent = c.hornet;
      else h.remove();
    }
  }
  el.dataset.kort = JSON.stringify(c);
  el.setAttribute("aria-label", c.rubrik + ". " + c.text);
}
$("motstand").addEventListener("click", () => {
  try {
    showCardPopup(JSON.parse($("motstand").dataset.kort));
  } catch {}
});
$("motstand").addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  e.preventDefault();
  $("motstand").click();
});

// Panelen Nu: det som gäller just nu, som draget, striden och vad som väntar.
// nowAnswer är svaret på ett drag som inte blev av (en vägg, ingen dryck
// …). Det står i panelen Nu tills rundan eller draget byts.
let nowAnswer = null;
function renderNow(me) {
  // Nuet i vandringspanelen (docs/vandringspanelen.md): draget, svaret på
  // ett drag som inte blev av, striden och de andra i rummet överst (#me),
  // rummet på rumskortet under, och läget sist (#lage).
  const top = $("me");
  const low = $("lage");
  top.innerHTML = "";
  low.innerHTML = "";
  const line = (box, text, cls) => {
    const d = document.createElement("div");
    d.textContent = text;
    if (cls) d.className = cls;
    box.appendChild(d);
  };
  renderTouch(me);
  if (!me) {
    renderFoeCard(null);
    updatePanel();
    return;
  }
  const play = state.phase === "spel";
  // Draget först: det är det man ska göra.
  if (play && me.status === "inne" && me.ai) {
    line(top, t("nu_tornet_styr"), "plan");
  } else if (play && me.status === "inne" && state.cellar > 0) {
    // I källarvalven finns inget drag att välja; läget säger hur länge.
  } else if (play && me.status === "inne") {
    line(top, state.action ? t("nu_drag", { drag: actionWord(state.action) }) : t("nu_valj_ditt"), "plan");
  } else if (play && me.status === "ute") {
    line(top, me.treasure > 0 ? t("nu_ute", { guld: me.treasure }) : t("nu_ute_tom"), "plan");
  }
  if (nowAnswer && play && nowAnswer.round === state.round && nowAnswer.action === (state.action || "")) {
    line(top, nowAnswer.text, "svar " + (nowAnswer.cls || ""));
  } else {
    nowAnswer = null;
  }
  if (me.status === "dod" && play) line(top, t("nu_dod"), "cond");
  let foeCard = null;
  if (me.status === "inne") {
    const foe = (state.monsters || []).find((m) => m.x === me.x && m.y === me.y);
    if (foe && state.cellar === 0) {
      // Varelsen står på motståndarkortet ovanför panelen; Nu säger bara
      // hur man slåss.
      foeCard = { bild: foe.typ, rubrik: upperFirst(foe.name), liv: foe.hp, maxLiv: foe.maxHp, varelse: true };
      if (!touch()) line(top, t("nu_strid_tangenter"), "dimline");
    }
    const others = foe || state.cellar > 0 ? [] : foesHere();
    if (others.length) {
      const names = others.map((p) => p.name).join(" " + t("nu_och") + " ");
      const f = currentFoe();
      if (state.pvp === "ja") {
        foeCard = { bild: f.klassId || "vandrare", rubrik: f.name, varelse: false };
        if (!touch()) line(top, t("nu_strid_tangenter"), "dimline");
      } else {
        line(top, t("nu_har_star", { namn: names }), "dimline");
        if (state.pvp === "fredat") line(top, t("nu_fredad"), "dimline");
      }
    }
    // Läget, under rummet.
    if (state.sleep >= 0 && state.sleepText) low.appendChild(sleepMeter(state.sleep, state.sleepText, state.vaknaKort));
    if (state.stuck > 0) line(low, state.stuck === 1 ? t("nu_fast_en") : t("nu_fast", { n: state.stuck }), "cond");
    if (state.cellar > 0) line(low, state.cellar === 1 ? t("nu_kallare_en") : t("nu_kallare", { n: state.cellar }), "cond");
    const here = (state.rooms || []).find((r) => r.x === me.x && r.y === me.y);
    if (!foe && state.cellar === 0 && here && here.k === "kammare" && play) {
      line(low, t("nu_kammare", { tryck: pressWord("S", "pek_ta") }), "dimline");
    }
    if (!foe && state.cellar === 0 && here && here.kista && play) {
      line(low, t("nu_kista", { tryck: pressWord("S", "pek_kista") }), "dimline");
    }
    // Offerskålen och gömstället i rummens lek (leken.go).
    if (!foe && state.cellar === 0 && here && here.skal && play) {
      line(low, t("nu_skal", { tryck: pressWord("S", "pek_skal") }), "dimline");
    }
    if (!foe && state.cellar === 0 && here && here.gom && play) {
      line(low, t(here.gom === "ditt" ? "nu_gom_ditt" : "nu_gom", { tryck: pressWord("S", here.gom === "ditt" ? "pek_gom_ditt" : "pek_gom") }), "dimline");
    }
    // Hur många kort som är kvar i rummens lek, men inte vilka (leken.go).
    if (play && state.lek >= 0) {
      line(low, state.lek === 0 ? t("nu_leken_tom") : state.lek === 1 ? t("nu_leken_en") : t("nu_leken", { n: state.lek }), "dimline");
    }
    // Tornet drar tillbaka: den som ligger sist kan dra in den som gick ut
    // med mest (vandrarhandelser.go).
    if (state.dra && play) {
      line(low, t("nu_dra", { guld: state.dra }), "cond");
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chronBack drabtn";
      b.textContent = t("knapp_dra");
      const k = document.createElement("span");
      k.className = "key";
      k.textContent = "T";
      if (!touch()) b.appendChild(k);
      b.addEventListener("click", () => send({ t: "act", a: "dra" }));
      low.appendChild(b);
    }
  }
  // Tillbaka till krönikans skärm: för den som har dött, och för alla i
  // slutet när de har gått till kartan.
  if (wantsChron()) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chronBack";
    b.textContent = t(state.phase === "slut" ? "kronika_visa" : "vandring_visa");
    b.addEventListener("click", showChron);
    low.appendChild(b);
  }
  renderFoeCard(play ? foeCard : null);
  updatePanel();
}

// updatePanel visar vandringspanelen när någon av dess delar har något
// att säga: nuet, rumskortet eller läget.
function updatePanel() {
  const panel = $("panel");
  const empty = !$("me").childElementCount && !$("lage").childElementCount && $("rumskort").hidden && $("logToggle").hidden;
  panel.hidden = empty;
  $("me").hidden = !$("me").childElementCount;
  $("lage").hidden = !$("lage").childElementCount;
  measureBars();
}

// Spelkortet (docs/spelkort.md): rundans viktigaste kort vänds upp till
// höger på kartan med bild, rubrik och text. Under texten står rundans
// rader (liv, guld, det som ändrade dig) och resten av rundans kort som
// minikort. En runda utan eget kort får Runda N som rubrik och facklan som
// bild. Kortet glider undan när du väljer nästa drag, efter en stund eller
// vid ett klick. Ett stort kort (stor: att komma ut, en port som stängs,
// solen) vänds upp mitt på kartan i stället.
// På datorn står rundans kort i en rad, lika stora och alla med sin text:
// det viktigaste längst till höger med rundans rader, och högst ROW till
// till vänster om det, färre på en liten skärm (rowSize). De vänds upp ett i taget och står längre ju fler de
// är. Fler kort står som minikort på kortet. Ett klick på något av korten låter raden glida undan.
// Ett kort som kommer medan ett annat står uppe väntar i kön: ett
// spelkort på de stora korten, och ett stort kort på ett annat stort. Ett
// stort kort väntar inte på spelkortet. Ett ensamt kort mellan rundorna
// (en ledtråd) läggs i raden om spelkortet står uppe.
const CARD_MS = 8000;
const CARD_MORE_MS = 4000; // för varje kort till i raden
const ROW = 2;
// rowSize är hur många kort som får plats i raden till vänster om
// spelkortet utan att raden når ens rum mitt på kartan: högst ROW, och
// färre på en liten skärm, där raden annars ligger över rummet och
// dörrarna. Den mäter mot dörrarna när de syns, och
// annars mot kartans mitt.
const ROW_GAP = 10; // mellan korten i raden (.ok-rad i style.css)
function rowSize() {
  const el = $("spelkort");
  const box = el.parentElement.getBoundingClientRect();
  const cs = getComputedStyle(el);
  const width = parseFloat(cs.width) || 165;
  const right = box.right - (parseFloat(cs.right) || 0);
  let edge = box.left + box.width / 2 + 90;
  let keys = false;
  document.querySelectorAll(".isodorrar [data-key]").forEach((k) => {
    const r = k.getBoundingClientRect();
    if (!r.width) return;
    // Raden får nå dörrens mitt: kortet täcker då bara kanten av skenet.
    const mid = r.x + r.width / 2;
    edge = keys ? Math.max(edge, mid) : mid;
    keys = true;
  });
  const free = right - (edge + 8) - width;
  return Math.max(0, Math.min(ROW, Math.floor(free / (width + ROW_GAP))));
}
let shownMsg = null;
// cardTime är hur länge raden står: längre ju fler kort den har.
const cardTime = (cards) => CARD_MS + CARD_MORE_MS * Math.min(rowSize(), Math.max(0, cards.length - 1));
const BIG_MS = 5000;
let cardTimer = null;
let bigTimer = null;
let cardAction = "";
// heardCards spelar ljudet för det man hör i rummet (näven och skriket),
// dämpat (web/audio.js).
function heardCards(cards) {
  (cards || []).forEach((c) => c && Sound.heard(c.slag, c.mot));
}
const cardQueue = [];
const busy = (el) => !el.hidden && !el.classList.contains("leaving");
function canShow(msg) {
  const main = (msg.kort || [])[0];
  return !busy($("storkort")) && ((main && main.stor) || !busy($("spelkort")));
}
// En ny runda ersätter genast det spelkort som står uppe, så att den
// förra rundans kort inte blir stående när rundorna går fort. Den går
// före kort som väntar i kön.
function showRoundCard(msg, now) {
  if (!(msg.lines || []).length && !(msg.kort || []).length) return;
  hideClassCard();
  if (now) {
    const spel = $("spelkort");
    clearTimeout(cardTimer);
    spel.hidden = true;
    spel.classList.remove("leaving");
    msg.ny = true;
    // Små kort från äldre rundor som fortfarande väntar visas inte efter
    // den nya rundans kort; de står kvar som minikort i Din vandring.
    for (let i = cardQueue.length - 1; i >= 0; i--) {
      const q = cardQueue[i];
      const qMain = (q.kort || [])[0];
      if (q.round < msg.round && !(qMain && qMain.stor)) cardQueue.splice(i, 1);
    }
    cardQueue.unshift(msg);
  } else if (joinRow(msg)) {
    return;
  } else {
    cardQueue.push(msg);
  }
  nextCard();
  // Fick kortet vänta bakom ett stort kort har läget för den nya rundan
  // hunnit komma när det visas, och då följer det draget som är valt.
  if (cardQueue.includes(msg)) msg.ny = false;
}
// joinRow lägger ett ensamt kort i raden med spelkortet som står uppe.
function joinRow(msg) {
  const cards = msg.kort || [];
  const el = $("spelkort");
  if (!shownMsg || !busy(el) || cardQueue.length) return false;
  // Ett rundkort med bara rader har ingen rad att lägga kortet i.
  if (!(shownMsg.kort || []).length) return false;
  if (cards.length !== 1 || cards[0].stor || (msg.lines || []).length) return false;
  const from = shownMsg.kort.length;
  shownMsg.kort.push(cards[0]);
  renderRow(el, el.querySelector(":scope > .ok-inner > .ok-front"), shownMsg.kort, from);
  clearTimeout(cardTimer);
  cardTimer = setTimeout(hideRoundCard, cardTime(shownMsg.kort));
  return true;
}
function renderRoundCard(msg) {
  const lines = msg.lines || [];
  const cards = msg.kort || [];
  const main = cards[0];
  const big = !!(main && main.stor);
  const el = big ? $("storkort") : $("spelkort");
  const round = t("rundkort_rubrik", { runda: msg.round });
  const front = buildCard(el, main ? main : { bild: "fackla", rubrik: round });
  if (!big) shownMsg = msg;
  el.dataset.round = msg.round;
  if (main && !big) {
    const r = document.createElement("div");
    r.className = "ok-runda";
    r.textContent = round;
    front.prepend(r);
  } else if (!main) {
    front.querySelector(".ok-namn").classList.add("ok-runda-namn");
  }
  if (lines.length) {
    const rows = document.createElement("div");
    rows.className = "ok-rader";
    lines.forEach((l) => {
      const d = document.createElement("div");
      d.textContent = l.text;
      if (l.ormkort) d.prepend(miniCard(l.ormkort));
      if (l.c) d.className = l.c;
      rows.appendChild(d);
    });
    front.appendChild(rows);
  }
  renderRow(el, front, big ? [] : cards, 1, big ? cards.slice(1) : null);
  if (big) {
    clearTimeout(bigTimer);
    bigTimer = setTimeout(hideBigCard, BIG_MS);
    return;
  }
  // Läget har ännu inte kommit för den nya rundan, så rundans kort börjar
  // utan drag. Ett kort som har väntat i kön följer draget som är valt.
  cardAction = msg.ny ? "" : (state && state.action) || "";
  clearTimeout(cardTimer);
  cardTimer = setTimeout(hideRoundCard, cardTime(cards));
}
// renderRow ställer korten från och med from i raden till vänster om det
// första, lika stora och med sin text, och de som inte får plats som
// minikort på framsidan. mini: korten som ska stå som minikort, för det
// stora kortet.
// rowShown är hur många kort raden fick plats med när den ritades. Ett
// kort som läggs till en rad som står uppe (joinRow) räknar med samma
// antal: mäts platsen om kan den ha ändrats, och då hoppas ett kort över
// eller står två gånger.
let rowShown = 0;
function renderRow(el, front, cards, from, mini) {
  if (from <= 1) rowShown = rowSize();
  // Ett stort kort har ingen rad, och då mäts inget.
  const row = cards.length > 1 ? cards.slice(1, 1 + rowShown) : [];
  row.forEach((c, i) => {
    if (i + 1 < from) return;
    const b = document.createElement("div");
    b.className = "okort ok-rad";
    b.style.setProperty("--plats", i + 1);
    el.appendChild(b);
    buildCard(b, c);
    b.querySelector(".ok-inner").style.transitionDelay = 0.35 * (i + 2 - from) + "s";
  });
  const rest = mini || cards.slice(1 + row.length);
  const old = front && front.querySelector(".ok-fler");
  if (old) old.remove();
  if (!front || !rest.length) return;
  const more = document.createElement("div");
  more.className = "ok-fler";
  rest.forEach((c) => {
    const m = Kort.mini(c.bild, c);
    m.title = c.rubrik;
    more.appendChild(m);
  });
  more.setAttribute("aria-label", rest.map((c) => c.rubrik).join(", "));
  front.appendChild(more);
}
// trimRow tar bort kort ur raden när den har hamnat över dörrarna i ens
// rum: raden mäts när den ritas, men kartan flyttar sig efter draget
// och nästa rum kan ha dörrarna längre ut. Korten som inte längre ryms
// blir minikort. Raden växer aldrig tillbaka medan den står uppe.
function trimRow() {
  const el = $("spelkort");
  if (el.hidden || el.classList.contains("leaving") || !shownMsg) return;
  const rows = [...el.querySelectorAll(":scope > .ok-rad")];
  if (!rows.length) return;
  const n = rowSize();
  if (n >= rows.length) return;
  rows.slice(n).forEach((r) => r.remove());
  rowShown = n;
  const front = el.querySelector(":scope > .ok-inner > .ok-front");
  const cards = shownMsg.kort || [];
  renderRow(el, front, cards, cards.length + 1, cards.slice(1 + n));
}
setInterval(trimRow, 250);
// fadeOut låter kortet glida undan och visar sedan nästa i kön.
function fadeOut(el) {
  if (el.hidden || el.classList.contains("leaving")) return;
  el.classList.add("leaving");
  setTimeout(() => {
    if (!el.classList.contains("leaving")) return;
    el.hidden = true;
    nextCard();
  }, 400);
}
function hideRoundCard() {
  clearTimeout(cardTimer);
  fadeOut($("spelkort"));
}
function hideBigCard() {
  clearTimeout(bigTimer);
  fadeOut($("storkort"));
}
// nextCard visar nästa kort i kön, när det får plats.
function nextCard() {
  if (!cardQueue.length || !canShow(cardQueue[0])) return;
  renderRoundCard(cardQueue.shift());
}
// checkRoundCard döljer kortet när ett nytt drag är valt eller vandringen
// är slut.
function checkRoundCard() {
  if (state.phase !== "spel") {
    cardQueue.length = 0;
    hideBigCard();
  }
  if (state.action && state.action !== $("storkort").dataset.klasskort) hideClassCard();
  if ($("spelkort").hidden) return;
  if (state.phase !== "spel") {
    $("spelkort").hidden = true;
    return;
  }
  if (state.action && state.action !== cardAction) hideRoundCard();
  cardAction = state.action || "";
}
$("spelkort").addEventListener("click", hideRoundCard);

// miniCard är ett litet kort bredvid en rad i Din vandring och krönikan.
function miniCard(motiv) {
  return Kort.mini(motiv);
}

// cardRow är ormkorten vandraren drog, ihopslagna per kort: ett kort och
// namnet med antalet, "Ormen sover ×4". Ett klick på kortet visar det stort.
function cardRow(list) {
  const r = document.createElement("span");
  r.className = "kortrad";
  const groups = [];
  list.forEach((c) => {
    const g = groups.find((x) => x.id === c.id);
    if (g) g.n++;
    else groups.push({ id: c.id, namn: c.namn, n: 1 });
  });
  groups.forEach((g) => {
    const s = document.createElement("span");
    s.className = "kortgrupp";
    s.append(Kort.mini(g.id, { rubrik: g.namn }), g.namn + (g.n > 1 ? " ×" + g.n : ""));
    r.appendChild(s);
  });
  return r;
}

// buildCard bygger ett kort med baksidan och framsidan, så att det kan
// vändas: rubriken, bilden och texten, och extra längst ner. Den svarar
// med framsidan, så att den som anropar kan lägga till mer.
function buildCard(el, c, extra) {
  delete el.dataset.klasskort;
  el.innerHTML = "";
  const inner = document.createElement("div");
  inner.className = "ok-inner";
  const back = document.createElement("div");
  back.className = "ok-back";
  const front = document.createElement("div");
  front.className = "ok-front" + (c.bild === "vaknar" ? " vaknar" : "") + (c.forbannad || c.mork ? " forbannad" : "");
  const name = document.createElement("div");
  name.className = "ok-namn";
  name.textContent = c.rubrik || "";
  const art = document.createElement("div");
  art.className = "ok-bild";
  art.innerHTML = Kort.bild(c.bild, c);
  front.append(name, art);
  // Riktningen det man hör kommer ifrån, som en pil vriden som kartan,
  // där norr pekar snett uppåt höger (docs/ljuden-som-kort.md).
  const PIL = { n: "↗", no: "→", o: "↘", so: "↓", s: "↙", sv: "←", v: "↖", nv: "↑" };
  if (PIL[c.mot]) {
    const pil = document.createElement("div");
    pil.className = "ok-mot";
    pil.textContent = PIL[c.mot];
    pil.title = t("kort_mot_" + c.mot);
    art.appendChild(pil);
  }
  // Märken under bilden, som Kraft +1 på ett föremålskort, och ett ord
  // som förbannad (docs/nya-kortsorter.md).
  if (c.marken && c.marken.length) {
    const m = document.createElement("div");
    m.className = "ok-marken";
    for (const text of c.marken) {
      const sp = document.createElement("span");
      sp.textContent = text;
      m.appendChild(sp);
    }
    front.appendChild(m);
  }
  if (c.sigill) {
    const sg = document.createElement("div");
    sg.className = "ok-sigill";
    sg.textContent = c.sigill;
    front.appendChild(sg);
  }
  if (c.maxLiv) front.appendChild(livEl(c));
  if (c.hornet) {
    const h = document.createElement("span");
    h.className = "ok-hornet";
    h.textContent = c.hornet;
    front.appendChild(h);
  }
  if (c.text) {
    const text = document.createElement("div");
    text.className = "ok-text";
    text.textContent = c.text;
    front.appendChild(text);
  }
  if (extra) front.appendChild(extra);
  inner.append(back, front);
  el.appendChild(inner);
  el.hidden = false;
  el.classList.remove("leaving", "vand", "igen", "skaka");
  void el.offsetWidth; // börja med baksidan upp
  el.classList.add("vand");
  if (c.bild === "vaknar") el.classList.add("skaka");
  if (c.forbannad) el.classList.add("igen"); // vänds en gång till och visar baksidan
  return front;
}

// showWakeCard visar för alla att ormen har vaknat: kortet "Ormen vaknar"
// stort mitt på kartan, med det du märkte och, om du stod i kammaren, vad
// du förlorade. Det kommer genast, före rundans kort.
function showWakeCard(msg) {
  if (!msg.namn) return;
  hideRoundCard();
  const el = $("storkort");
  let extra = null;
  if (msg.inne) {
    extra = document.createElement("div");
    extra.className = "ok-forlust";
    extra.textContent = t("vakenkort_forlust", { guld: msg.forlust || 0, liv: msg.skada || 0 });
  }
  buildCard(el, { bild: "vaknar", rubrik: msg.namn, text: msg.text }, extra);
  clearTimeout(bigTimer);
  bigTimer = setTimeout(hideBigCard, BIG_MS);
}
$("storkort").addEventListener("click", hideBigCard);

// showCardPopup visar ett kort stort över hela sidan, när man klickar på
// ett minikort i Din vandring, på spelkortet eller i krönikan. Ett klick eller
// Escape stänger det.
function showCardPopup(c, kind) {
  const box = $("kortvisning");
  box.hidden = false;
  box.dataset.slag = kind || "";
  buildCard($("kortvisningKort"), c);
}
function hideCardPopup() {
  $("kortvisning").hidden = true;
}
$("kortvisning").addEventListener("click", hideCardPopup);
function openMini(e) {
  const m = e.target.closest && e.target.closest(".minikort[data-kort]");
  if (!m) return false;
  e.preventDefault();
  e.stopPropagation();
  // Efter ett musklick ska minikortet inte ha kvar fokus: då skulle
  // mellanslag (vänta) och Enter öppna kortet igen i stället för att spela.
  if (e.type === "click" && e.detail > 0) m.blur();
  try {
    showCardPopup(JSON.parse(m.dataset.kort));
  } catch {
    return false;
  }
  return true;
}
document.addEventListener("click", openMini, true);
document.addEventListener("keydown", (e) => {
  // Enter och mellanslag lägger undan kortet, som ett klick, och når inte
  // spelet under det: Enter vore annars en röst för Till salen innan man
  // har sett krönikan. En tangent som hålls nere räknas inte.
  if (["Escape", "Enter", " "].includes(e.key) && !$("kortvisning").hidden) {
    e.preventDefault();
    e.stopPropagation();
    if (!e.repeat) hideCardPopup();
    return;
  }
  // Ett drag medan ett kort visas stort lägger undan kortet och väljs:
  // kortet ska inte svälja en pil utan att säga det.
  if (!$("kortvisning").hidden && state && state.phase === "spel" && e.key in KEYS && !e.metaKey && !e.ctrlKey && !e.altKey) hideCardPopup();
  // De andra tangenterna (L, Z, K, T, ?) når inte spelet under ett kort
  // som visas stort: de skulle ändra något man inte ser.
  else if (!$("kortvisning").hidden && e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
    e.stopPropagation();
    return;
  }
  if (e.key === "Escape" && Repris.close()) {
    e.preventDefault();
    e.stopPropagation();
    return;
  }
  // Under reprisen gäller tangenterna bara dess egna knappar.
  if (Repris.oppen()) {
    e.stopPropagation();
    if ((e.key === "Enter" || e.key === " ") && !e.target.closest("#repris")) e.preventDefault();
    return;
  }
  if ((e.key === "Enter" || e.key === " ") && openMini(e)) return;
}, true);

// hideClassCard lägger undan klasskortet när man väljer ett drag eller
// rundans kort kommer. De andra stora korten har man inte bett om; de
// står kvar sin tid.
function hideClassCard() {
  if (busy($("storkort")) && "klasskort" in $("storkort").dataset) hideBigCard();
}

// showClassCard visar det egna klasskortet stort mitt på kartan: bilden,
// beskrivningen, styrkan och svagheten.
const CLASS_CARD_MS = 12000;
function showClassCard(c) {
  hideTip();
  const extra = document.createElement("div");
  extra.className = "ok-rader";
  [["stats", t("klasskort_strid", { kraft: c.kraft || 0, forsvar: c.forsvar || 0 })], ["good", t("klasskort_styrka", { styrka: c.styrka })], ["bad", t("klasskort_svaghet", { svaghet: c.svaghet })]].forEach(([cls, text]) => {
    const d = document.createElement("div");
    d.className = cls;
    d.textContent = text;
    extra.appendChild(d);
  });
  buildCard($("storkort"), { bild: c.bild, rubrik: c.namn, text: c.beskrivning }, extra);
  $("storkort").dataset.klasskort = (state && state.action) || ""; // draget när det öppnades (hideClassCard)
  clearTimeout(bigTimer);
  bigTimer = setTimeout(hideBigCard, CLASS_CARD_MS);
}

// Förklaringen till ett tecken på kartan. Den läggs under tecknet, inom
// kartans ruta.
function showTip(el) {
  const tip = $("tip");
  const r = el.getBoundingClientRect();
  tip.textContent = el.dataset.tip;
  tip.hidden = false;
  tipKey = keyOf(el);
  const w = tip.offsetWidth;
  // Under tecknet, inom fönstret. Tecknen på kartan står till höger, så
  // förklaringen slutar där tecknet slutar; prickarna börjar där de börjar.
  const left = el.closest("#crew") ? r.left : r.right - w;
  tip.style.top = r.bottom + 6 + "px";
  tip.style.left = Math.max(4, Math.min(window.innerWidth - w - 4, left)) + "px";
}
function hideTip() {
  $("tip").hidden = true;
  tipKey = "";
}
// Tecknen på kartan och prickarna i översta raden har samma förklaringar.
for (const id of ["hud", "crew"]) {
  const area = $(id);
  area.addEventListener("mouseover", (e) => {
    const el = e.target.closest("[data-tip]");
    if (el) showTip(el);
  });
  area.addEventListener("mouseout", (e) => {
    if (!e.relatedTarget || !e.relatedTarget.closest || !e.relatedTarget.closest("[data-tip]")) hideTip();
  });
  area.addEventListener("focusin", (e) => {
    const el = e.target.closest("[data-tip]");
    if (el) showTip(el);
  });
  area.addEventListener("focusout", () => {
    hideTip();
  });
  area.addEventListener("click", (e) => {
    // Förklaringen syns redan när musen är över tecknet, så ett klick
    // visar den bara.
    const el = e.target.closest("[data-tip]:not(button)");
    if (!el) return;
    e.stopPropagation();
    showTip(el);
  });
}
// Ett tryck någon annanstans döljer förklaringen.
document.addEventListener("click", (e) => {
  if (tipKey && !e.target.closest("#hud, #crew")) hideTip();
});

// restoreTip visar förklaringen igen efter att läget har ritats om.
function restoreTip() {
  if (!tipKey) return;
  const el = [...document.querySelectorAll("#hud [data-tip], #crew [data-tip]")].find((x) => keyOf(x) === tipKey);
  if (el) showTip(el);
  else hideTip();
}

// Styrningen ligger bakom frågetecknet. Första vandringen visas den en gång.
function toggleHelp(open) {
  const box = $("helpbox");
  const show = open === undefined ? box.hidden : open;
  box.hidden = !show;
  $("helpBtn").setAttribute("aria-expanded", String(show));
  // Sedd är den först när den syns, alltså på spelskärmen.
  if (show && $("game").classList.contains("active")) {
    try { localStorage.setItem("ormtornet-styrning", "1"); } catch {}
  }
}
$("helpBtn").addEventListener("click", (e) => {
  e.stopPropagation();
  toggleHelp();
});
$("helpbox").addEventListener("click", (e) => {
  e.stopPropagation();
  toggleHelp(false);
});
// Raden B i styrningen öppnar Vandrarens bok (web/bok.js), och i introt en
// egen knapp, som inte ska räknas som ett klick på introt.
$("helpBok").addEventListener("click", () => Bok.open());
// Språket byts för en själv, också mitt i en vandring. De kort som redan
// står i Din vandring står kvar; resten kommer på det nya språket.
function switchLanguage() {
  const lang = UI.sprak === "en" ? "sv" : "en";
  PageLang.save(lang);
  changeLanguage(lang, false).then(() => PageLang.changed());
  if (state && state.phase === "lobby") lobbyNyttSprak = true;
  send({ t: "sprak", sprak: lang });
}
$("helpSprak").addEventListener("click", switchLanguage);
$("helpSprak").addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    e.stopPropagation();
    switchLanguage();
  }
});
$("introBok").addEventListener("click", (e) => {
  e.stopPropagation();
  Bok.open();
});
let helpOffered = false;
function firstHelp() {
  // Styrningen räknar upp tangenterna: på en smal skärm öppnas den inte av
  // sig själv, där täcker den kartan.
  if (narrow()) return;
  if (helpOffered || state.phase !== "spel") return;
  helpOffered = true;
  let seen = false;
  try { seen = localStorage.getItem("ormtornet-styrning") === "1"; } catch {}
  if (!seen) toggleHelp(true);
}

// pressWord säger vilken tangent man trycker på, och på en pekskärm vilken
// av pekknapparna (button är nyckeln till knappens text).
function pressWord(key, button) {
  if (button && touch()) return t("tryck_knapp", { knapp: t(button) });
  return t("tryck_tangent", { tangent: key });
}

// playerName ger vandrarens namn och om det är du, en AI eller datorn.
function playerName(p, aiKey) {
  if (p.id === state.you) return t("vandrare_namn_du", { namn: p.name });
  if (p.ai) return t(aiKey, { namn: p.name });
  if (p.bot) return t("vandrare_namn_dator", { namn: p.name });
  return p.name;
}

// Knappen Redo i översta raden, i lobbyn och slutet (Nytt torn). Enter gör
// samma sak.
function renderReady() {
  const me = myPlayer();
  const waiting = state.phase === "lobby" || state.phase === "slut";
  const done = !!(me && me.ready);
  const slut = state.phase === "slut" && salenFinns();
  const label = slut ? t("knapp_till_salen") : done ? t("knapp_redo_klar") : t(state.phase === "slut" ? "knapp_nytt_torn" : "knapp_redo");
  const b = $("readyBtn");
  b.hidden = !waiting || !me;
  b.disabled = done && !slut;
  b.classList.toggle("done", done && !slut);
  b.textContent = label;
  if (!done || slut) {
    const k = document.createElement("span");
    k.className = "key";
    k.textContent = "Enter";
    b.appendChild(k);
  }
  // Ens torn i slutet står till höger i salen efter Till salen.
  if (slutISalen && typeof Salen !== "undefined") Salen.render();
}
$("readyBtn").addEventListener("click", () => (state && state.phase === "slut" ? tillSalen() : send({ t: "ready" })));

function hpMeter(hp, maxHp) {
  return meter("hp", t("matare_liv"), hp, maxHp);
}

function myPlayer() {
  return state && state.players.find((p) => p.id === state.you);
}

// Solmätaren byggs med fast bredd i kod. Avslöjandets gränser står som
// skåror, som tänds när solen har passerat dem och tornet har förändrats
// (granser i tillståndet).
const SUN_WIDTH = 24;
function renderTop() {
  const el = $("solmatare");
  el.innerHTML = "";
  const filled = Math.max(0, Math.round((state.sun / state.sunMax) * SUN_WIDTH));
  const m = meter("sun", t("topp_sol"), filled, SUN_WIDTH, String(state.sun));
  if (state.sun <= 3) m.classList.add("last");
  else if (state.sun <= state.sunMax / 4) m.classList.add("low");
  const segs = m.querySelector(".segs").children;
  (state.granser || []).forEach((g, j) => {
    const seg = segs[Math.round(g * SUN_WIDTH)];
    if (!seg) return;
    seg.classList.add("skara");
    if (state.level >= j + 2) seg.classList.add("tand");
  });
  el.appendChild(m);
  renderCrew();
  updateTimer();
}

// seenOnce svarar true om raden med nyckeln key redan har visats i den här
// webbläsaren, och kommer ihåg den annars (logMsg.Forsta i game.go).
function seenOnce(key) {
  const KEY = "ormtornet-forsta";
  try {
    const seen = JSON.parse(localStorage.getItem(KEY) || "[]");
    if (seen.includes(key)) return true;
    seen.push(key);
    localStorage.setItem(KEY, JSON.stringify(seen));
  } catch {}
  return false;
}

// lobbyLage är läget i lobbyn: hur många som är redo och när vandringen
// börjar, med samma ord som i översta raden.
function lobbyLage(left) {
  const n = state.players.filter((p) => p.online).length;
  const humans = state.players.filter((p) => p.online && !p.bot);
  const ready = humans.filter((p) => p.ready).length;
  let lage = left > 0 ? t("topp_borjar_om", { sek: left }) : t(n < state.minPlayers ? "topp_vantar_vandrare" : "topp_vantar_redo");
  if (humans.length > 1 && ready > 0) lage = t("topp_redo", { redo: ready, av: humans.length }) + " · " + lage;
  return lage;
}

// Lobbyn vid tornets fot (docs/lobbyn.md): en egen skärm med vandrarna som
// väntar, läget och Redo. Kartan, tecknen och Din vandring hör till vandringen
// och visas först när den börjar.
function renderLobby() {
  if (!state || state.phase !== "lobby") return;
  const om = state.lobby || {};
  $("lobbyNamn").textContent = om.torn || t("lobby_rubrik");
  const delar = [t("lobby_om", { storlek: state.size })];
  if (om.svarighet) delar.push(om.svarighet);
  if (om.solRundor) delar.push(t("lobby_sol", { rundor: om.solRundor }));
  $("lobbyOm").textContent = delar.join(" · ");
  const forra = $("lobbyForra");
  forra.hidden = !lobbyForra;
  if (lobbyForra) {
    const vann = lobbyForra.filter((r) => r.winner && r.treasure > 0);
    forra.textContent = vann.length
      ? t("lobby_forra", { namn: vann.map((r) => r.name).join(", "), guld: vann[0].treasure })
      : t("lobby_forra_ingen");
  }
  const list = $("lobbyVandrare");
  list.innerHTML = "";
  state.players.filter((p) => p.online || p.id === state.you).forEach((p) => {
    const d = document.createElement("div");
    d.className = "lobbyVandrare" + (p.ready ? " redo" : "") + (p.bot ? " dator" : "") + (p.id === state.you ? " jag" : "");
    d.setAttribute("role", "listitem");
    d.style.color = MapView.PLAYER_COLORS[p.slot];
    d.textContent = p.bot ? t("vandrare_namn_dator", { namn: p.name }) : p.name;
    d.setAttribute("aria-label", p.ready ? d.textContent + ", " + t("vandrare_redo") : d.textContent);
    d.prepend(MapView.shapeEl(p.slot, p.ready ? "fylld" : "tom"));
    // Önskan står vid namnet, så att en krock syns i tid (onskan.go).
    const wish = p.onskan && (state.erbjudande || []).find((c) => c.id === p.onskan);
    if (wish) {
      const r = document.createElement("small");
      r.className = "airost onskan";
      r.textContent = t("lobby_onskar", { klass: wish.namn.toLowerCase() });
      d.appendChild(r);
    }
    if (p.froRost) {
      const r = document.createElement("small");
      r.className = "airost";
      r.textContent = t("lobby_fro_rost", { fro: p.froRost });
      d.appendChild(r);
    }
    if (p.aiRost != null) {
      // Rösten om AI-vandrarna står vid namnet, som lyktan visar Redo.
      const r = document.createElement("small");
      r.className = "airost";
      r.textContent = t("lobby_ai_rost", { antal: p.aiRost });
      d.appendChild(r);
      d.setAttribute("aria-label", d.getAttribute("aria-label") + ", " + t("lobby_ai") + " " + p.aiRost);
    }
    list.appendChild(d);
  });
  const me = myPlayer();
  renderLobbyClasses(me);
  renderLobbyAI(om, me);
  renderLobbySeed(om, me);
  const b = $("lobbyRedo");
  const done = !!(me && me.ready);
  b.textContent = done ? t("knapp_redo_klar") : t("knapp_redo");
  b.disabled = done || !me;
  b.classList.toggle("done", done);
  if (!done) {
    const k = document.createElement("span");
    k.className = "key";
    k.textContent = "Enter";
    b.appendChild(k);
  }
  // Salen visar lobbyn till höger och lyktorna i bilden bakom.
  if (typeof Salen !== "undefined") Salen.render();
}
// renderLobbyClasses visar klasskorten att önska i lobbyn
// (docs/klassen-i-lobbyn.md): ett litet kort för varje klass, som visas
// stort vid ett klick, hur många som önskar den och knappen Önska. Ett
// klick på ens egen önskan tar bort den. Tornet fördelar klasserna när
// vandringen börjar.
let lobbyClassKey = "";
function renderLobbyClasses(me) {
  const cards = state.erbjudande || [];
  const box = $("lobbyKlass");
  box.hidden = !cards.length || !me;
  if (box.hidden) return;
  const list = $("lobbyKlasser");
  const key = cards.map((c) => c.id + c.namn).join(",");
  if (key !== lobbyClassKey) {
    lobbyClassKey = key;
    list.innerHTML = "";
    cards.forEach((c) => {
      const d = document.createElement("div");
      d.className = "lobbyKlass";
      d.setAttribute("role", "listitem");
      d.dataset.id = c.id;
      const text = [c.beskrivning, t("klasskort_strid", { kraft: c.kraft || 0, forsvar: c.forsvar || 0 }),
        t("klasskort_styrka", { styrka: c.styrka }), t("klasskort_svaghet", { svaghet: c.svaghet })].join(" ");
      const namn = document.createElement("span");
      namn.className = "lk-namn";
      namn.textContent = c.namn;
      const antal = document.createElement("span");
      antal.className = "lk-antal";
      const b = document.createElement("button");
      b.type = "button";
      b.className = "lk-onska";
      b.addEventListener("click", () => {
        const now = (state.erbjudande || []).find((x) => x.id === c.id);
        send({ t: "onska", name: now && now.din ? "" : c.id });
      });
      d.append(Kort.mini(c.bild, { rubrik: c.namn, text }), namn, antal, b);
      list.appendChild(d);
    });
  }
  cards.forEach((c, i) => {
    const d = list.children[i];
    if (!d) return;
    d.classList.toggle("din", !!c.din);
    d.querySelector(".lk-antal").textContent = c.onskas ? t("lobby_onskas", { n: c.onskas }) : "";
    const b = d.querySelector(".lk-onska");
    b.textContent = t(c.din ? "lobby_onskad" : "lobby_onska");
    b.setAttribute("aria-pressed", c.din ? "true" : "false");
  });
  const mine = cards.find((c) => c.din);
  $("lobbyKlassText").textContent = mine ? t("lobby_klass_din", { klass: mine.namn.toLowerCase() }) : t("lobby_klass_text");
}

// renderLobbyAI visar rösten om AI-vandrarna (klivin.go): tornets antal
// mellan − och +, som ändrar ens egen röst ett steg. Tornet tar mitten av
// rösterna, och en människa som kommer in tar en AI-vandrares plats.
function renderLobbyAI(om, me) {
  const box = $("lobbyAI");
  box.hidden = !om.aiRost || !me;
  $("lobbyAIText").hidden = box.hidden;
  if (box.hidden) return;
  $("lobbyAIAntal").textContent = om.ai;
  if (aiSent != null && me.aiRost === aiSent) aiSent = null;
  const mine = myAIVote(om, me);
  $("lobbyAIFarre").disabled = mine <= 0;
  $("lobbyAIFler").disabled = mine >= om.aiMax;
  const roster = state.players.filter((p) => p.aiRost != null && p.online).length;
  $("lobbyAIText").textContent = t(roster > 1 ? "lobby_ai_mitten" : "lobby_ai_text");
}
// aiSent är rösten som är skickad men inte har kommit tillbaka från tornet,
// så att flera snabba klick räknas vart och ett.
let aiSent = null;
let aiSentTimer = 0;
function myAIVote(om, me) {
  if (aiSent != null) return aiSent;
  return me.aiRost != null ? me.aiRost : om.ai;
}
function voteAI(step) {
  const om = (state && state.lobby) || {};
  const me = myPlayer();
  if (!me || !om.aiRost) return;
  const mine = myAIVote(om, me);
  const n = Math.max(0, Math.min(om.aiMax, mine + step));
  if (n === mine && me.aiRost != null) return;
  aiSent = n;
  send({ t: "ai", m: n });
  // Tornet kan ha räknat om rösten (fler kom in); då gäller dess svar.
  clearTimeout(aiSentTimer);
  aiSentTimer = setTimeout(() => {
    aiSent = null;
    renderLobby();
  }, 1500);
}
// renderLobbySeed visar rösten om fröet (frovalet.go): ett fält och en
// knapp, och vilket frö tornet får när fler än hälften har röstat på
// samma. Ett tomt fält tar bort ens röst.
function renderLobbySeed(om, me) {
  const box = $("lobbyFro");
  box.hidden = !om.froRost || !me;
  $("lobbyFroInfo").hidden = box.hidden;
  if (box.hidden) return;
  const typed = $("lobbyFroText").value.trim();
  $("lobbyFroRosta").textContent = t(!typed && me.froRost ? "lobby_fro_bort" : "lobby_fro_rosta");
  $("lobbyFroRosta").disabled = !typed && !me.froRost;
  $("lobbyFroInfo").textContent = om.fro ? t("lobby_fro_valt", { fro: om.fro }) : t("lobby_fro_text");
}
function voteSeed() {
  const typed = $("lobbyFroText").value.trim();
  if (typed && !/^[1-9][0-9]{0,8}$/.test(typed)) {
    $("lobbyFroInfo").textContent = t("lobby_fro_fel");
    return;
  }
  send({ t: "fro", m: typed ? +typed : 0 });
}
$("lobbyFroRosta").addEventListener("click", voteSeed);
$("lobbyFroText").addEventListener("input", () => state && renderLobby());
$("lobbyFroText").addEventListener("keydown", (e) => {
  // Enter röstar i fältet; tangenterna gör inget annat där (pressKey).
  e.stopPropagation();
  if (e.key === "Enter") {
    e.preventDefault();
    voteSeed();
  }
});
$("lobbyAIFarre").addEventListener("click", () => voteAI(-1));
$("lobbyAIFler").addEventListener("click", () => voteAI(1));
// lobbyScene ritar tornet i skymningen bakom salen med en lykta för varje
// vandrare vid dess fot, i vandrarens färg (docs/lobbyn.md,
// docs/salen-och-lobbyn.md). folk är vandrarna i tornet man står i eller
// tittar på ({slot, ready, bot}), eller inga. Lyktan är svag tills
// vandraren är redo och tänds då; en AI-spelare har en mindre lykta. Tomma
// krokar visar platserna upp till fyra. Bilden byggs en gång, och lyktorna
// ritas om när någon kommer, går eller blir redo.
const SVG_NS = "http://www.w3.org/2000/svg";
function svgEl(name, attrs, parent) {
  const e = document.createElementNS(SVG_NS, name);
  for (const [k, v] of Object.entries(attrs || {})) e.setAttribute(k, v);
  if (parent) parent.appendChild(e);
  return e;
}
let lobbyLyktorNyckel = "";
let lobbyForra = null; // resultaten från förra vandringen i det här tornet
function lobbyScene(folk) {
  const box = $("salenBild");
  let svg = box.querySelector("svg");
  if (!svg) {
    svg = svgEl("svg", { viewBox: "150 56 380 236", class: "lobbyScen" }, box);
    const sol = svgEl("g", { class: "sol" }, svg);
    svgEl("path", { d: "M250 240 A90 90 0 0 1 430 240 Z" }, sol);
    for (const [y, h] of [[222, 5], [205, 3.5], [190, 2]]) svgEl("rect", { x: 240, y, width: 200, height: h, class: "rand" }, sol);
    svgEl("rect", { x: 150, y: 240, width: 380, height: 2, class: "horisont" }, svg);
    const torn = svgEl("g", { class: "torn" }, svg);
    svgEl("path", { d: "M300 90 V62 H313 V74 H323 V62 H337 V74 H347 V62 H357 V74 H367 V62 H380 V90 Z" }, torn);
    svgEl("rect", { x: 306, y: 88, width: 68, height: 152 }, torn);
    const port = svgEl("path", { d: "M328 240 V224 a12 12 0 0 1 24 0 V240 Z", class: "port" }, torn);
    // Samma torn som i introt, renderat i Blender (docs/introt-i-blender.md),
    // i samma mått som introts scen. Till dess bilden har laddats, eller
    // om den inte går att ladda, står SVG:ns torn kvar.
    const bild = new Image();
    bild.onload = () => {
      const im = svgEl("image", { x: 0, y: 0, width: 680, height: 300, class: "tornbild" }, torn);
      im.setAttribute("href", bild.src);
      torn.insertBefore(im, torn.firstChild);
      port.setAttribute("d", "M347.5 248 V222.5 a4.5 4.5 0 0 1 9 0 V248 Z");
      svg.classList.add("renderad");
    };
    bild.src = "bilder/intro-skymning.webp";
    svgEl("g", { class: "lyktor" }, svg);
  }
  folk = folk || [];
  const nyckel = folk.map((p) => [p.slot, p.ready ? 1 : 0, p.bot ? 1 : 0].join(":")).join(",");
  if (nyckel === lobbyLyktorNyckel) return;
  lobbyLyktorNyckel = nyckel;
  const g = svg.querySelector(".lyktor");
  g.innerHTML = "";
  const n = Math.max(4, folk.length);
  const steg = Math.min(56, 340 / n);
  for (let i = 0; i < n; i++) {
    const x = 340 + (i - (n - 1) / 2) * steg - 7;
    const p = folk[i];
    // Stången och kroken.
    svgEl("path", { d: `M${x} 288 V248 h11`, class: "krok" }, g);
    if (!p) continue;
    const lykta = svgEl("g", { class: "lykta" + (p.ready ? " tand" : "") + (p.bot ? " dator" : ""), style: `color:${MapView.PLAYER_COLORS[p.slot]}` }, g);
    const s = p.bot ? 1.35 : 1.7;
    const lx = x + 11, ly = 249;
    svgEl("circle", { cx: lx, cy: ly + 9 * s, r: 13 * s, class: "sken" }, lykta);
    svgEl("path", { d: `M${lx - 4 * s} ${ly + 3 * s} h${8 * s} l-${1.5 * s} -${3 * s} h-${5 * s} Z`, class: "lock" }, lykta);
    svgEl("rect", { x: lx - 3.5 * s, y: ly + 3 * s, width: 7 * s, height: 11 * s, rx: 1, class: "glas" }, lykta);
    svgEl("rect", { x: lx - 4.5 * s, y: ly + 14 * s, width: 9 * s, height: 1.6 * s, class: "lock" }, lykta);
    // Formen står under lyktan, i samma ordning som namnen.
    svgEl("path", { d: MapView.PLAYER_SHAPES[p.slot], class: "lyktform", transform: `translate(${lx} 284) scale(0.42)` }, lykta);
  }
}

// Besked: något om de andra eller om tornet som inte är ett spelkort, som
// att någon lämnade eller att tornet snart stängs. Det står en stund
// överst på sidan och tonar bort; ett besked som ska stå kvar (kvar) står
// tills nästa, och ett tomt tar bort det (noticeMsg i game.go).
const Besked = (() => {
  // Ett besked står minst fem sekunder, och ett långt längre, så att det
  // hinner läsas.
  const BESKED_MS = 5000;
  const BESKED_MAX_MS = 20000;
  const tid = (text) => Math.min(BESKED_MAX_MS, Math.max(BESKED_MS, 2000 + String(text).length * 55));
  const queue = [];
  let timer = 0;
  let stay = null;
  function paint(item) {
    const box = $("besked");
    box.className = item.cls || "";
    paintNames(box, item.text);
    box.hidden = false;
    requestAnimationFrame(() => box.classList.add("syns"));
  }
  function next() {
    timer = 0;
    const item = queue.shift();
    if (item) {
      paint(item);
      timer = setTimeout(next, tid(item.text));
    } else if (stay) {
      paint(stay);
    } else {
      $("besked").classList.remove("syns");
      timer = setTimeout(() => {
        timer = 0;
        if (queue.length || stay) next(); // kom medan det förra tonade bort
        else $("besked").hidden = true;
      }, 400);
    }
  }
  function show(text, cls, kvar) {
    if (kvar) {
      stay = text ? { text, cls } : null;
      if (!timer) next();
      return;
    }
    if (!text) return;
    queue.push({ text, cls });
    if (queue.length > 4) queue.shift();
    if (!timer) next();
    else if (stay && !queue.length) next();
  }
  // clear tar bort allt, när man lämnar tornet.
  function clear() {
    queue.length = 0;
    stay = null;
    clearTimeout(timer);
    timer = 0;
    const box = $("besked");
    box.classList.remove("syns");
    box.hidden = true;
  }
  return { show, clear };
})();

// lobbyLine skriver en rad under Redo i lobbyn: välkomsten och de som
// kommer och går. De senaste åtta står kvar.
// lobbyLine lägger en rad under Redo i lobbyn. kvar är ett besked som står
// tills tornet tar bort det (varningen om att tornet stänger): det finns
// högst en sådan rad, och ett tomt kvar-besked tar bort den.
let lobbyNyttSprak = false;
function lobbyLine(text, cls, kvar) {
  const box = $("lobbyRader");
  if (kvar) box.querySelectorAll(".lobbyRad[data-kvar]").forEach((r) => r.remove());
  if (!text) return;
  // Efter ett språkbyte skickar tornet hälsningen igen på det nya språket:
  // raderna på det gamla tas bort när den kommer.
  if (lobbyNyttSprak) {
    lobbyNyttSprak = false;
    box.textContent = "";
  }
  const d = document.createElement("div");
  d.className = "lobbyRad " + (cls || "");
  if (kvar) d.dataset.kvar = "1";
  paintNames(d, text);
  box.appendChild(d);
  while (box.children.length > 8) box.firstElementChild.remove();
}
$("lobbyRedo").addEventListener("click", () => send({ t: "ready" }));
$("salenBok").addEventListener("click", () => Bok.open());
$("lobbySalen").addEventListener("click", toHall);

// toHall lämnar tornet och går till salen, utan att sidan laddas om
// (docs/salen-och-lobbyn.md). Den som går räknas inte längre i rösten om
// en vandring till.
function toHall() {
  dropTower();
  if (window.Natet && window.Natet.lamna) window.Natet.lamna();
  Salen.open();
}

// enterTower ansluter till tornet som salen just valde (byt i
// web/natet.js), utan att sidan laddas om. Står man redan i ett torn
// lämnar man det först.
function enterTower() {
  dropTower();
  try {
    sessionStorage.setItem("ormtornet-intro", "1");
  } catch {}
  myName = loadName();
  // Ljudet kan ha stängts av i ett torn som stängde (stangt): på igen,
  // nu när man klickar sig in.
  Sound.start();
  connect();
}

// dropTower stänger förbindelsen till tornet och glömmer det sidan visste
// om det, så att nästa torn börjar rent.
function dropTower() {
  clearTimeout(reconnectTimer);
  reconnectTimer = 0;
  Besked.clear(); // det gamla tornets besked hör inte till salen
  if (ws) {
    ws.onclose = null;
    ws.onmessage = null;
    ws.close();
    ws = null;
  }
  joined = false;
  state = null;
  towerClosed = false;
  lobbyForra = null;
  lobbyLyktorNyckel = "";
  nowAnswer = null;
  chronWas = "";
  phaseWas = "";
  chronMap = false;
  slutISalen = false;
  closeLayers();
  mapReady = false;
  $("conn").textContent = "";
  $("overlay").hidden = true;
  $("lobbyRader").innerHTML = "";
  $("lobbyFroText").value = "";
  document.body.classList.remove("loggenoppen", "minikarta");
  // Tidigare rundor hör till tornet: fälls ihop och töms, så att de inte
  // står öppna med förra tornets rundor i nästa.
  toggleLog(false);
  $("logJourney").innerHTML = "";
  delete document.body.dataset.niva; // tornets avslöjande hör till tornet
  Rumskort.clear();
  renderFoeCard(null);
  Sound.breath(-1);
  Sound.level(0);
}

// Vandrarna som prickar i sin färg och form i översta raden. Under vandringen är
// pricken fylld när vandraren har valt drag, i lobbyn när den är redo.
// Förklaringen säger vem det är, klassen och läget.
function renderCrew() {
  const box = $("crew");
  box.innerHTML = "";
  // Under vandringen står bara den egna pricken: man vet inte hur det går
  // för de andra förrän man ser dem (docs/bara-det-egna.md).
  const play = state.phase === "spel";
  state.players.forEach((p) => {
    if (play && p.id !== state.you) return;
    const d = document.createElement("span");
    d.className = "dot" + (p.id === state.you ? " me" : "") + (p.online ? "" : " off");
    d.dataset.slot = "p" + p.id;
    d.tabIndex = 0;
    let form;
    if (p.status === "dod" || p.status === "forlorad") form = "dod";
    else if (p.status === "ute") form = "ute";
    else form = (state.phase === "spel" ? p.chosen : p.ready) ? "fylld" : "tom";
    d.appendChild(MapView.shapeEl(p.slot, form));
    d.style.color = MapView.PLAYER_COLORS[p.slot];
    // I lobbyn och slutet står namnet bredvid pricken.
    if (state.phase !== "spel") {
      d.classList.add("named");
      const n = document.createElement("span");
      n.className = "dotname";
      n.textContent = p.name;
      d.appendChild(n);
    }
    const who = playerName(p, "vandrare_namn_ai_spelar");
    const tag = playerTag(p);
    d.dataset.tip = (p.klass ? t("vandrare_med_klass", { vem: who, klass: p.klass }) : who) + (tag ? "\n" + tag : "");
    d.setAttribute("aria-label", d.dataset.tip);
    box.appendChild(d);
  });
}

function remainingMs() {
  if (!state || state.phase !== "spel") return 0;
  return Math.max(0, state.deadlineMs - (performance.now() - state.receivedAt));
}

let lastTick = -1;
function updateTimer() {
  const el = $("turn");
  if (!state) return;
  // Nedräkningen när en majoritet är redo (rosterna.go), eller när ett
  // kliv in-torn startar självt (klivin.go).
  const left = (state.phase === "lobby" || state.phase === "slut") && state.deadlineMs > 0
    ? Math.ceil(Math.max(0, state.deadlineMs - (performance.now() - state.receivedAt)) / 1000) : 0;
  if (state.phase === "lobby") {
    const lage = lobbyLage(left);
    el.textContent = t("topp_lobby", { lage, storlek: state.size });
    if ($("lobbyLage")) $("lobbyLage").textContent = lage;
    el.classList.remove("urgent");
    return;
  }
  if (state.phase === "slut") {
    // Rösterna för att gå tillbaka till lobbyn (rosterna.go): hur många av dem som är
    // kvar som vill.
    const lage = slutLage(left);
    el.textContent = lage;
    if ($("slutLage")) $("slutLage").textContent = lage;
    el.classList.remove("urgent");
    return;
  }
  if (state.paused) {
    el.textContent = t("topp_pausad", { runda: state.round });
    el.classList.remove("urgent");
    return;
  }
  const secs = Math.ceil(remainingMs() / 1000);
  el.textContent = t("topp_runda", { runda: state.round, sekunder: secs });
  const urgent = secs <= 5;
  el.classList.toggle("urgent", urgent);
  const me = myPlayer();
  if (urgent && secs > 0 && secs !== lastTick && me && me.status === "inne" && !state.action) {
    Sound.play("tick");
  }
  lastTick = secs;
}

// En ram av fast bredd runt raderna, byggd i kod.
function frame(lines, width) {
  const pad = (t) => {
    const chars = [...t];
    if (chars.length > width) return chars.slice(0, width).join("");
    const left = Math.floor((width - chars.length) / 2);
    return " ".repeat(left) + t + " ".repeat(width - chars.length - left);
  };
  const out = ["╭" + "─".repeat(width + 2) + "╮"];
  lines.forEach((l) => {
    const text = typeof l === "string" ? l : l.text;
    out.push({ text: "│ " + pad(text) + " │", cls: l.cls });
  });
  out.push("╰" + "─".repeat(width + 2) + "╯");
  return out.map((l) => (typeof l === "string" ? { text: l } : l));
}

// backToStart går tillbaka till startsidan med tornet i solnedgången, som
// när sidan just har öppnats.
function backToStart() {
  // I molnet går man tillbaka till salen, där tornen står.
  if (window.Natet && window.Natet.lamna) {
    $("nameerr").textContent = "";
    toHall();
    return;
  }
  clearTimeout(reconnectTimer);
  reconnectTimer = 0;
  Besked.clear();
  if (ws) {
    ws.onclose = null;
    ws.close();
    ws = null;
  }
  joined = false;
  state = null;
  towerClosed = false;
  $("conn").textContent = "";
  $("overlay").hidden = true;
  Rumskort.clear();
  $("nameerr").textContent = "";
  Intro.reset();
  show("start");
  $("enter").focus();
}

// resultWord säger hur det gick för en vandrare: guldet, tomhänt, död eller
// förlorad, med guldet hen bar när solen gick ner.
// isMine är sant för den egna raden i resultaten, som får (du) efter namnet.
function isMine(r) {
  const me = state && (state.players || []).find((p) => p.id === state.you);
  return !!me && r.slot === me.slot;
}

function resultWord(r) {
  // Den som drogs tillbaka in och inte kom ut igen har guld säkert ute.
  if (r.sakert) return t(r.status === "dod" ? "slut_sakert_dod" : "slut_sakert_kvar", { n: r.treasure });
  if (r.status === "ute") return r.treasure > 0 ? t("slut_guld", { n: r.treasure }) : t("slut_tomhant");
  if (r.status === "dod") return t("slut_dod");
  return r.treasure > 0 ? t("slut_forlorad_guld", { n: r.treasure }) : t("slut_forlorad");
}

function endTitle() {
  return t(state.sun > 0 ? "slut_rubrik" : "slut_rubrik_solen");
}

function renderOverlay() {
  const el = $("overlay");
  if (state.phase !== "slut" || !state.results) {
    el.hidden = true;
    return;
  }
  const lines = [{ text: endTitle() }, { text: "" }];
  state.results.forEach((r, i) => {
    const what = resultWord(r);
    const place = (r.plats ? String(r.plats) : "").padStart(2, " ") + " ";
    const du = isMine(r) ? " " + t("slut_du") : "";
    const name = (r.winner ? "*" : " ") + (r.ai ? "~" : " ") + r.name.slice(0, Math.max(4, 15 - du.length)) + du;
    const row = place + name.padEnd(17, " ") + what.padStart(10, " ");
    lines.push({ text: row, cls: r.winner ? "win" : r.status !== "ute" ? "lost" : "" });
  });
  if (state.results.some((r) => r.ai)) lines.push({ text: "" }, { text: t("slut_ai") });
  lines.push({ text: "" }, { text: t((salenFinns() ? "slut_till_salen" : "slut_nytt_torn") + (touch() ? "_pek" : "")) });
  el.innerHTML = "";
  frame(lines, 32).forEach((l) => {
    const d = document.createElement("div");
    d.textContent = l.text;
    if (l.cls) d.className = l.cls;
    el.appendChild(d);
  });
  el.hidden = false;
}

// PageLang är vandrarens språk, i introt, salen och tornet. Valet sparas i
// webbläsaren; utan val blir det svenska om webbläsarens första språk är
// svenska, annars engelska. Tornet skickar allt på det språket
// (tvasprak.go), och knappen i frågetecknet byter det.
// Ljudval: volymen och en knapp för musiken (stormen och vinden), i
// introt, salen och frågetecknet (docs/bygg-forst.md, punkt 1). Valet
// sparas i webbläsaren av Sound. Tangenterna i reglaget flyttar inte
// vandraren.
const Ljudval = (() => {
  const all = [];
  function render() {
    all.forEach(({ range, btn, label }) => {
      range.value = String(Math.round(Sound.volume() * 100));
      range.setAttribute("aria-label", t("ljud_volym"));
      label.textContent = t("ljud");
      btn.textContent = Sound.music() ? t("ljud_musik_pa") : t("ljud_musik_av");
      btn.setAttribute("aria-pressed", Sound.music() ? "true" : "false");
    });
  }
  function build(el) {
    const label = document.createElement("span");
    label.className = "ljudval-namn";
    const range = document.createElement("input");
    range.type = "range";
    range.min = "0";
    range.max = "100";
    range.step = "5";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ljudval-musik";
    el.append(label, range, btn);
    range.addEventListener("input", () => {
      Sound.setVolume(range.value / 100);
      render();
    });
    btn.addEventListener("click", () => {
      Sound.setMusic(!Sound.music());
      render();
    });
    // Klick här ska inte gå vidare till introt eller spelet, och inte
    // reglagets tangenter. Musikknappens går vidare, som för andra knappar:
    // annars slog Enter i lobbyn om musiken igen efter ett klick på den, i
    // stället för att vara Redo (tabbedButton).
    ["click", "pointerdown", "keydown"].forEach((ev) =>
      el.addEventListener(ev, (e) => {
        if (ev !== "keydown" || e.target === range) e.stopPropagation();
        if (ev === "keydown" && e.key === "Escape") e.target.blur();
      }),
    );
    range.addEventListener("change", () => range.blur());
    all.push({ range, btn, label });
  }
  build($("ljudVal"));
  build($("helpLjud"));
  return { render };
})();

const PageLang = (() => {
  const KEY = "ormtornet-sprak";
  const hooks = [];
  function chosen() {
    try {
      const l = localStorage.getItem(KEY);
      if (l === "sv" || l === "en") return l;
    } catch {}
    // Utan eget val: svenska bara om webbläsarens första språk är svenska,
    // annars engelska.
    const first = (navigator.languages && navigator.languages[0]) || navigator.language || "";
    return /^sv\b/i.test(first) ? "sv" : "en";
  }
  // load hämtar spelarsidans texter på språket lang, som bygget lägger
  // bredvid varandra (sida.go).
  function load(lang) {
    if (lang === UI.sprak) return Promise.resolve(true);
    return new Promise((done) => {
      const s = document.createElement("script");
      s.src = "texter/spelarsidan" + (lang === "sv" ? "" : "." + lang) + ".js" + (window.ORMTORNET_V || "");
      s.onload = () => {
        applyTexts();
        hooks.forEach((f) => f());
        done(true);
      };
      s.onerror = () => done(false);
      document.head.appendChild(s);
    });
  }
  function show() {
    const b = $("sprakVal");
    b.hidden = false;
    $("ljudVal").hidden = false;
    b.onclick = () => {
      // Knappen behåller inte fokus: Enter efteråt är Redo i lobbyn, inte
      // ett språkbyte till.
      b.blur();
      // I ett torn får tornet veta språket också (switchLanguage).
      if (joined) {
        switchLanguage();
        return;
      }
      const lang = UI.sprak === "en" ? "sv" : "en";
      save(lang);
      load(lang);
    };
  }
  function save(lang) {
    try {
      localStorage.setItem(KEY, lang);
    } catch {}
  }
  function hide() {
    $("sprakVal").hidden = true;
    $("ljudVal").hidden = true;
  }
  return { chosen, load, save, show, hide, onChange: (f) => hooks.push(f), changed: () => hooks.forEach((f) => f()) };
})();
Ljudval.render();
PageLang.onChange(Ljudval.render);

// Introt: tornet i en storm vid solnedgången, med rykten som tonar fram.
// Det visas bara före salen; i ett torn går sidan direkt in.
// Ljudet får bara starta efter ett klick eller en tangent. "Gå in i tornet"
// visas först efter en stund, utom för den som redan har sett introt i
// fliken och på tornets egen dator.
const Intro = (() => {
  const reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  let seen = false; // har sett hela övergången förut i den här fliken
  try { seen = sessionStorage.getItem("ormtornet-intro") === "1"; } catch {}
  let rumors = [];
  let next = 0;
  let entering = false;
  let done = false;
  let timer = null;
  let ready = false; // knappen syns och går att använda
  let heard = false; // besökaren har startat stormens ljud
  let flashTimer = null;
  let readyTimer = null;

  // Tornet renderat i Blender (docs/introt-i-blender.md): bilderna laddas
  // i bakgrunden, och först när alla finns byts SVG:ns torn mot dem. Går
  // de inte att ladda står SVG:ns torn kvar. Porten flyttas till den
  // renderade porten, så att den glimmar och övergången går in genom den.
  // Ögat sitter där tornets översta glugg skulle ha suttit; skriptet
  // skriver ut platsen (OGAT i verktyg/rendera-introt.py).
  const TORNBILDER = [["tornSkymning", "bilder/intro-skymning.webp"], ["tornBlixt", "bilder/intro-blixt.webp"], ["tornFjall", "bilder/intro-fjall.webp"]];
  const RENDERAD_PORT = "M347.5 248 V222.5 a4.5 4.5 0 0 1 9 0 V248 Z";
  const RENDERAT_OGA = "M347.7 109.5 Q353.7 101.5 359.7 109.5 Q353.7 117.5 347.7 109.5 Z";
  let tornKvar = TORNBILDER.length;
  TORNBILDER.forEach(([id, src]) => {
    const img = new Image();
    img.onload = () => {
      $(id).setAttribute("href", src);
      if (--tornKvar > 0) return;
      $("gate").setAttribute("d", RENDERAD_PORT);
      $("eye").setAttribute("d", RENDERAT_OGA);
      $("scene").classList.add("renderad");
    };
    img.src = src;
  });
  // Introt på Pages utan länk leder till salen (docs/salen.md). cloud
  // säger vad molnet kan: "fragar", "ja" eller "nej", och cloudWhy varför inte. När molnet inte svarar
  // blir knappen Försök igen.
  let choosing = false;
  let cloud = "fragar";
  let cloudWhy = "";

  // listenText är uppmaningen under knappen: på en pekskärm trycker man,
  // man klickar inte.
  function listenText(info) {
    if (!info.ljud) return "";
    return window.matchMedia && matchMedia("(pointer: coarse)").matches ? t("intro_ljud_tryck") : info.ljud;
  }
  function renderChoice() {
    if (!choosing) return;
    $("enter").textContent = t(cloud === "nej" ? "intro_forsok_igen" : "intro_ga_in");
    $("choiceNote").textContent = cloudWhy ? t(cloudWhy) : window.Natet.gammalLank ? t("intro_gammal_lank") : "";
  }

  // askCloud frågar tornväktaren om den svarar. Det tar högst tre sekunder.
  async function askCloud() {
    const api = window.Natet.molnet;
    if (!api) {
      cloud = "nej";
      cloudWhy = "intro_moln_svarar_inte";
      renderChoice();
      return;
    }
    const health = await api.halsa();
    cloudWhy = "";
    if (!health || !health.ok || health.protokoll !== window.ORMTORNET_PROTOKOLL) {
      cloud = "nej";
      cloudWhy = health && health.ok ? "intro_ny_version" : "intro_moln_svarar_inte";
    } else cloud = "ja";
    renderChoice();
  }

  function showRumor() {
    if (!rumors.length || entering) return;
    const el = $("rumor");
    el.classList.add("fade");
    setTimeout(() => {
      el.textContent = rumors[next++ % rumors.length];
      el.classList.remove("fade");
    }, el.textContent ? 900 : 0);
  }

  // Regnet ritas på en egen duk: sneda streck som faller i vinden.
  const Rain = (() => {
    const canvas = $("rain");
    const c = canvas.getContext("2d");
    let drops = [];
    let w = 0;
    let h = 0;
    let running = false;
    let last = 0;

    function resize() {
      const dpr = window.devicePixelRatio || 1;
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(220, Math.round((w * h) / (reduced ? 30000 : 9000)));
      drops = Array.from({ length: n }, () => drop(Math.random() * h));
    }

    function drop(y) {
      const near = Math.random();
      return {
        x: Math.random() * (w + 200) - 100,
        y,
        len: 8 + near * 16,
        speed: 420 + near * 520, // bildpunkter per sekund
        alpha: 0.12 + near * 0.28,
      };
    }

    function frame(t) {
      if (!running) return;
      if (canvas.clientWidth !== w || canvas.clientHeight !== h) resize();
      const dt = Math.min(0.05, (t - last) / 1000 || 0);
      last = t;
      draw(dt);
      requestAnimationFrame(frame);
    }

    function draw(dt) {
      c.clearRect(0, 0, w, h);
      c.lineWidth = 1;
      drops.forEach((d) => {
        d.y += d.speed * dt;
        d.x -= d.speed * dt * 0.28;
        if (d.y > h + d.len) Object.assign(d, drop(-d.len));
        c.strokeStyle = "rgba(160, 175, 210, " + d.alpha + ")";
        c.beginPath();
        c.moveTo(d.x, d.y);
        c.lineTo(d.x + d.len * 0.28, d.y - d.len);
        c.stroke();
      });
    }

    return {
      start() {
        resize();
        if (reduced) {
          draw(0); // en stilla bild av regnet
          return;
        }
        if (running) return;
        running = true;
        last = performance.now();
        requestAnimationFrame(frame);
      },
      stop() { running = false; },
      resize() { if (drops.length) resize(); if (reduced) draw(0); },
    };
  })();
  window.addEventListener("resize", () => Rain.resize());

  // Blixten: himlen blir vit, tornet en svart siluett och sedan mullrar det.
  function flash(after) {
    if (entering) return;
    const scene = $("scene");
    const fl = $("flash");
    const steps = reduced
      ? [[0, 0.22, true], [900, 0, false]]
      : [[0, 0.7, true], [70, 0.1, true], [140, 0.45, true], [230, 0, false], [420, 0.25, true], [480, 0, false]];
    fl.style.transition = reduced ? "opacity 0.8s" : "none";
    steps.forEach(([ms, op, lit]) => setTimeout(() => {
      fl.style.opacity = op;
      scene.classList.toggle("lit", lit);
    }, ms));
    const near = Math.random();
    if (heard) setTimeout(() => Sound.thunder(near), 300 + (1 - near) * 2600);
    // Ibland glöder ögat i tornet en stund efter blixten.
    if (Math.random() < 0.35) {
      setTimeout(() => $("eye").classList.add("glint"), 600);
      setTimeout(() => $("eye").classList.remove("glint"), 1900);
    }
    if (after) setTimeout(after, reduced ? 700 : 480); // när blixten har slocknat
  }

  function scheduleFlash() {
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => {
      flash();
      scheduleFlash();
    }, 8000 + Math.random() * 12000);
  }

  // Knappen tonar fram, helst precis efter en blixt, och porten glimmar.
  function showEnter(withFlash) {
    if (ready) return;
    const appear = () => {
      ready = true;
      const b = $("enter");
      b.classList.remove("waiting");
      b.classList.add("appear");
      $("gate").classList.add("glow");
      if (Intro.active()) b.focus();
    };
    if (withFlash) {
      // Blixten kommer precis innan knappen, och nästa blixt dröjer en stund.
      flash(appear);
      scheduleFlash();
    } else {
      appear();
    }
  }

  function listen() {
    // På väg in i ett torn startar ingen storm: ingen stillar den sedan.
    if (heard || (done && !choosing)) return;
    heard = true;
    Sound.start();
    Sound.storm();
    $("listen").classList.add("gone");
  }

  // wakeSoundOnTouch startar ljudet vid första tangent, tryck eller klick.
  function wakeSoundOnTouch() {
    Sound.start(); // går om webbläsaren redan tillåter ljud
    const wake = () => {
      Sound.start();
      if (!Sound.running()) return;
      ["pointerdown", "keydown"].forEach((e) => removeEventListener(e, wake, true));
    };
    ["pointerdown", "keydown"].forEach((e) => addEventListener(e, wake, true));
  }

  function startStorm() {
    Rain.start();
    scheduleFlash();
    if (heard) Sound.storm();
  }

  Promise.resolve(!!(window.Natet && !window.Natet.moln))
    .then((choose) => {
      if (!choose) {
        // Med en gräns, så att ett torn som aldrig svarar ger felskärmen i
        // stället för ett intro utan knapp.
        return fetch("/intro?sprak=" + PageLang.chosen() + (document.visibilityState === "visible" ? "&synlig" : ""), { cache: "no-store", signal: AbortSignal.timeout(10000) })
          .then((r) => r.json())
          .catch(() => ({}))
          // Ett torn som är borta säger inget språk. Felet och salen ska
          // ändå stå på det språk besökaren har valt.
          .then((info) => (info && info.sprak ? info : PageLang.load(PageLang.chosen()).then(() => info || {})));
      }
      // Inget torn finns än; det som introt behöver står i texterna, på
      // det språk besökaren har valt.
      choosing = true;
      document.body.classList.add("valet");
      PageLang.onChange(() => {
        const info = window.ORMTORNET_INTRO || {};
        rumors = (info.rykten || []).slice().sort(() => Math.random() - 0.5);
        next = 0;
        $("rumor").textContent = rumors[0] || "";
        next = 1;
        $("listen").textContent = listenText(info);
        renderChoice();
      });
      return PageLang.load(PageLang.chosen()).then(() => {
        PageLang.show();
        renderChoice();
        askCloud();
        // Från Till salen i slutet: direkt till salen, utan stormen.
        let toHallNow = false;
        try {
          toHallNow = sessionStorage.getItem("ormtornet-salen") === "1";
          sessionStorage.removeItem("ormtornet-salen");
        } catch {}
        return Object.assign({ tillSalen: toHallNow }, window.ORMTORNET_INTRO);
      });
    })
    .then((info) => {
      if (!choosing && info.sprak && info.sprak !== UI.sprak) changeLanguage(info.sprak, false);
      // Den som kommer tillbaka till salen från ett torn har redan sett
      // introt, och i ett torn har alla sett det: de kommer från salen
      // (docs/utan-spelledare.md). Ljudet startar då vid första tryck
      // eller klick, eftersom webbläsaren bara släpper fram ljud efter
      // något man själv gör.
      if (info.tillSalen || !choosing) {
        wakeSoundOnTouch();
        finish();
        return;
      }
      $("listen").textContent = listenText(info);
      if (state && mapReady) MapView.draw(state);
      rumors = (info.rykten || []).slice().sort(() => Math.random() - 0.5);
      showRumor();
      setInterval(showRumor, 7500);
      if (seen) showEnter(false);
      else readyTimer = setTimeout(() => showEnter(true), (info.vanta || 5) * 1000);
    })
    .catch(() => (choosing ? showEnter(false) : finish()));
  startStorm();

  // Fönstret blinkar, en enda gång, en stund efter att sidan har öppnats.
  if (!reduced) {
    setTimeout(() => {
      const eye = $("eye");
      eye.classList.add("blink");
      setTimeout(() => eye.classList.remove("blink"), 170);
    }, 7000 + Math.random() * 9000);
  }

  function finish() {
    if (done) return;
    done = true;
    clearTimeout(timer);
    Rain.stop();
    if (choosing) {
      // Till salen med alla torn (web/salen.js). Från Till salen kommer
      // man hit innan salen.js, som står efter app.js, har laddats.
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => Salen.open(), { once: true });
      } else Salen.open();
      return;
    }
    // Tornet ger namnet. Sidan skickar det namn tornet gav förra gången,
    // inom 12 timmar, så att den som kommer tillbaka får sin vandrare.
    // Fliken kommer ihåg sitt eget namn, så att två flikar i samma
    // webbläsare inte byter vandrare med varandra.
    myName = loadName();
    // Den som klickade medan sidan väntade på tornet startade stormen
    // (listen); den följer inte med in i tornet.
    clearTimeout(flashTimer);
    clearTimeout(readyTimer);
    Sound.calm(3);
    connect();
  }

  function enter() {
    if (entering) return;
    if (!ready) {
      listen(); // innan knappen syns startar ett klick bara ljudet
      return;
    }
    if (choosing && cloud === "nej") {
      // Molnet svarade inte: knappen frågar igen.
      cloud = "fragar";
      cloudWhy = "";
      renderChoice();
      askCloud();
      return;
    }
    entering = true;
    clearTimeout(flashTimer);
    clearTimeout(readyTimer);
    Sound.start();
    Sound.calm(3);
    Sound.play("intro");
    try { sessionStorage.setItem("ormtornet-intro", "1"); } catch {}
    const quick = seen;
    seen = true;
    $("start").classList.add("leaving");
    $("intro").classList.add(quick ? "quick" : "entering");
    timer = setTimeout(finish, quick ? 600 : 3000);
  }

  function reset() {
    clearTimeout(timer);
    entering = false;
    done = false;
    $("intro").classList.remove("entering", "quick");
    $("start").classList.remove("leaving");
    showEnter(false);
    startStorm();
  }

  return {
    enter,
    // poke: ett klick någonstans på startsidan. Under övergången hoppar det
    // fram, annars startar det stormens ljud.
    poke() {
      if (entering) finish();
      else listen();
    },
    reset,
    active() { return $("start").classList.contains("active"); },
    entering() { return entering; },
  };
})();

// Zoomen: knapparna i kartans hörn och Z på tangentbordet (genom pressKey)
// går en hel nivå i taget, medan scrollhjulet zoomar gradvis.
let zoomKey = ""; // nyckeln till zoomnivåns namn
MapView.setZoomListener((name, n, min) => {
  zoomKey = name;
  $("zoomName").textContent = t(name);
  $("zoomIn").disabled = n <= min;
  $("zoomOut").disabled = n >= 3;
});
PageLang.onChange(ownTexts);
$("zoomIn").addEventListener("click", () => MapView.zoom(-1));
$("zoomOut").addEventListener("click", () => MapView.zoom(1));
$("zoomName").addEventListener("click", () => MapView.toggleWhole());
{
  // Ett hack på hjulet (100 bildpunkter) är en knapp tredjedels nivå; en
  // styrplatta ger många små steg som blir en jämn zoom.
  $("mapbox").addEventListener("wheel", (e) => {
    if (!state || state.phase !== "spel" || !e.deltaY) return;
    if (e.target.closest("#side")) return; // hjulet rullar Din vandring, inte kartan
    e.preventDefault();
    const px = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY;
    MapView.zoomBy(Math.max(-0.5, Math.min(0.5, px / 300)));
  }, { passive: false });
}

// En knapp man har klickat på behåller fokus, och Enter eller mellanslag
// skulle trycka den igen. Webbläsaren räknar fokus som synligt
// (:focus-visible) så snart en tangent trycks, så det skiljer inte
// klicket från Tab. Sidan minns därför själv knappen som fick fokus av
// ett klick eller ett tryck; fokus som kom av Tab eller av sidan själv
// (som Tillbaka) är inte den.
let clickedButton = null;
document.addEventListener("pointerdown", (e) => {
  clickedButton = e.target.closest ? e.target.closest("button, a, [role=button]") : null;
}, true);
document.addEventListener("focusin", (e) => {
  if (e.target !== clickedButton) clickedButton = null;
}, true);
// tabbedButton ger knappen som Enter eller mellanslag ska trycka: den man
// har gått till med Tab. En klickad knapp släpper fokus i stället, så att
// tangenten inte trycker den en gång till.
function tabbedButton(e) {
  const knapp = e.target.closest && e.target.closest("button, a, [role=button]");
  if (!knapp) return null;
  if (knapp !== clickedButton) return knapp;
  clickedButton = null;
  knapp.blur();
  return null;
}

$("enter").addEventListener("click", (e) => {
  e.stopPropagation();
  Intro.enter();
});
$("start").addEventListener("click", () => Intro.poke());
document.addEventListener("keydown", (e) => {
  if (!Intro.active() || e.metaKey || e.ctrlKey || e.altKey) return;
  if (Intro.entering()) {
    e.preventDefault();
    Intro.poke();
  } else if (e.key === "Enter" || e.key === " ") {
    // Boken och språket, när man har gått till dem med Tab.
    const knapp = tabbedButton(e);
    if (knapp && knapp.id !== "enter") return;
    e.preventDefault();
    Intro.enter();
  }
});

$("back").addEventListener("click", () => pressKey("Escape"));

const KEYS = {
  ArrowUp: "N", ArrowRight: "E", ArrowDown: "S", ArrowLeft: "W",
  " ": "vanta", s: "ta", S: "ta", d: "drick", D: "drick",
  a: "anfall", A: "anfall",
};
document.addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  // Enter och mellanslag i ett fält, eller på en knapp man har gått till
  // med Tab, gör det fältet eller knappen gör, inte Redo. En knapp man har
  // klickat på behåller fokus utan att synas, och där betyder Enter som
  // förut Redo och Till salen (tabbedButton). Under vandringen är de
  // dragen, var fokus än står.
  let klickad = false;
  if ((e.key === "Enter" || e.key === " ") && e.target.closest) {
    if (e.target.closest("input, textarea, select")) return;
    const fore = document.activeElement;
    const knapp = tabbedButton(e);
    if ((!state || state.phase !== "spel") && knapp) return;
    klickad = fore !== document.activeElement;
  }
  // En klickad knapp trycks inte igen, också när tangenten inte gör något.
  if (pressKey(e.key) || klickad) e.preventDefault();
});

// pressKey gör det en tangent gör. Pekknapparna använder samma väg och
// skickar namnet på den tangent de står för. Svarar true om tangenten
// betydde något.
function pressKey(key) {
  // Esc på skärmen med felet går tillbaka till startsidan.
  if (key === "Escape" && $("namescreen").classList.contains("active")) {
    backToStart();
    return true;
  }
  if (!joined) return false;
  // Styrningen ligger på kartan och finns bara på spelskärmen.
  if ((key === "?" || key === "h" || key === "H") && $("game").classList.contains("active")) {
    toggleHelp();
    return true;
  }
  if (key === "Escape" && !$("helpbox").hidden) {
    toggleHelp(false);
    return true;
  }
  if (key === "l" || key === "L") {
    toggleLog();
    return true;
  }
  if (key === "Escape" && document.body.classList.contains("loggenoppen")) {
    toggleLog(false);
    return true;
  }
  if (state && state.phase === "spel") {
    if (key === "z" || key === "Z") {
      MapView.cycle();
      return true;
    }
    if (key === "k" || key === "K") {
      Minikarta.toggle();
      return true;
    }
  }
  if ((key === "t" || key === "T") && state && state.dra && state.phase === "spel") {
    send({ t: "act", a: "dra" });
    return true;
  }
  if (key === "Enter") {
    if (state && state.phase === "slut") tillSalen();
    else send({ t: "ready" });
    return true;
  }
  const a = KEYS[key];
  if (!a) return false;
  // Utanför vandringen rullar pilarna och mellanslag sidan, men en knapp man
  // har klickat på trycks inte in igen.
  if (!state || state.phase !== "spel") return key === " " && !!document.activeElement && document.activeElement.matches("button, a, [role=button]");
  send({ t: "act", a }); // mot en annan vandrare väljer tornet vem
  return true;
}

// Dörrarna som lyser på kartan, och rummen bakom dem, går att trycka på
// (ritaDorrar i klient/src/karta.ts).
document.addEventListener("click", (e) => {
  const s = e.target.closest && e.target.closest(".isodorrar [data-key], .isobakom [data-key]");
  if (!s) return;
  e.stopPropagation();
  pressKey(s.dataset.key);
}, true);

// Två fingrar zoomar kartan (docs/mobilvyn.md): när de dras isär går
// kartan närmare, och när de nyps ihop längre ut, steglöst som hjulet.
// En dubblering av avståndet är ungefär en och en halv nivå.
{
  let dist = 0;
  const span = (e) => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
  const box = $("mapbox");
  box.addEventListener("touchstart", (e) => {
    dist = e.touches.length === 2 && state && state.phase === "spel" && !e.target.closest("#side, #helpbox") ? span(e) : 0;
  }, { passive: true });
  box.addEventListener("touchmove", (e) => {
    if (!dist || e.touches.length !== 2) return;
    e.preventDefault(); // inte sidans egen zoom
    const now = span(e);
    if (now < 1) return;
    const d = -Math.log(now / dist) / Math.log(1.6);
    if (Math.abs(d) < 0.02) return;
    MapView.zoomBy(Math.max(-0.5, Math.min(0.5, d)));
    dist = now;
  }, { passive: false });
  const end = (e) => { if (e.touches.length < 2) dist = 0; };
  box.addEventListener("touchend", end, { passive: true });
  box.addEventListener("touchcancel", end, { passive: true });
}

// Säg till tornet då och då att sidan syns, så att det inte stänger av sig
// självt medan någon sitter och tittar. En gömd flik säger ingenting.
setInterval(() => {
  if (document.visibilityState !== "visible") return;
  if (joined) send({ t: "puls" });
  // I salen utan torn finns inget att säga till (som introt ovan).
  else if (!(window.Natet && !window.Natet.moln)) fetch("/intro?synlig", { cache: "no-store" }).catch(() => {});
}, 60000);

// Rita om då och då så att den egna markören blinkar.
setInterval(() => {
  if (state && mapReady) MapView.draw(state);
  if (state) updateTimer();
}, 100);
