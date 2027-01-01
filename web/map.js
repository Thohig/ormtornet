// Kartan på spelskärmen. Tornet ritas snett ovanifrån med Three.js
// (IsoKarta, byggd från klient/ till web/iso/iso.js). Här räknas utsnittet
// ut, alltså vilka rum som syns och hur nära kartan går, och vilka tecken
// som står i teckenförklaringen. Där WebGL saknas visas en text i stället
// för kartan.
"use strict";

const MapView = (() => {
  // Åtta färger som skiljer sig i ljushet och ton, så att de går att skilja
  // åt även för den som har svårt att se skillnad på rött och grönt.
  const PLAYER_COLORS = ["#ffcc66", "#66e0ff", "#ff7a9a", "#9dff7a", "#c9a0ff", "#ff9a3c", "#3fd0b0", "#f2f2f2"];
  // Vandrarnas former, en per plats som färgerna: cirkel, triangel, fyrkant,
  // romb, stjärna, plus, halvmåne och timglas. De skiljer vandrarna åt för
  // den som inte ser färgerna (docs/fem-ideer.md). Var och en är en bana i
  // en ruta från −12 till 12, och används på sidan, i reprisen och på kartan.
  const PLAYER_SHAPES = [
    "M-8.5 0A8.5 8.5 0 1 0 8.5 0A8.5 8.5 0 1 0-8.5 0Z",
    "M0-10L10.5 8.5H-10.5Z",
    "M-9.3-9.3H9.3V9.3H-9.3Z",
    "M0-11.5L7.5 0L0 11.5L-7.5 0Z",
    "M0-11.5L2.9-4L10.9-3.5L4.7 1.5L6.8 9.3L0 5L-6.8 9.3L-4.7 1.5L-10.9-3.5L-2.9-4Z",
    "M-3.6-10.5H3.6V-3.6H10.5V3.6H3.6V10.5H-3.6V3.6H-10.5V-3.6H-3.6Z",
    "M5-10A11.2 11.2 0 1 0 5 10A11.6 11.6 0 0 1 5-10Z",
    "M-9-10.5H9L-9 10.5H9Z",
  ];
  const SVG = "http://www.w3.org/2000/svg";
  // shapeEl är vandrarens form som en liten bild i textens storlek och färg.
  // lage är fylld, tom, ute (streckad) eller dod (tom med ett kryss).
  function shapeEl(slot, lage = "fylld") {
    const svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("viewBox", "-13 -13 26 26");
    svg.setAttribute("class", "form " + lage);
    svg.setAttribute("aria-hidden", "true");
    const bana = (d, cls) => {
      const e = document.createElementNS(SVG, "path");
      e.setAttribute("d", d);
      if (cls) e.setAttribute("class", cls);
      svg.appendChild(e);
    };
    bana(PLAYER_SHAPES[slot] || PLAYER_SHAPES[0]);
    if (lage === "dod") bana("M-11-11L11 11M11-11L-11 11", "kryss");
    return svg;
  }

  // ---- Utsnittet ----

  // Kartan följer det rum vandraren står i, som står i mitten med lika
  // många rum åt varje håll. Vandraren väljer själv hur nära kartan går,
  // eller att den visar allt man känner till. Nivåernas namn är nycklar
  // till spelarsidans texter. Zoomen är ett tal från 0 (Nära) till 3
  // (Allt): knapparna och Z går hela steg, medan hjulet glider gradvis
  // mellan nivåerna.
  const MIN_SPAN = 3; // så nära går kartan som mest, i rum
  const ZOOM_MS = 1100; // en ny nivå: en lång, mjuk zoom
  const PAN_MS = 400; // samma nivå i ett nytt rum: kartan glider snabbt efter
  const GLIDE_MS = 160; // hjulet: kartan följer med direkt
  const LEVELS = [
    { name: "zoom_nara", span: 3 },
    { name: "zoom_mellan", span: 5 },
    { name: "zoom_langt", span: 9 },
    { name: "zoom_allt", span: 0 },
  ];
  const ALL = LEVELS.length - 1;
  function minLevel() {
    return 0;
  }
  function levelAt(n) {
    return LEVELS[Math.max(0, Math.round(n))];
  }
  const ZOOM_KEY = "ormtornet.zoom";
  let level = loadLevel();
  let before = level >= ALL ? 1 : level; // nivån som knappen för allt går tillbaka till
  let onZoom = null;
  let towerSize = 0;
  // target är rutan kartan ska visa, i rum: x, y, bredd och höjd. Kartan
  // glider dit från from, med start vid zoomAt.
  let from = null, target = null, zoomAt = -Infinity, zoomMs = ZOOM_MS, glide = false;
  let nextGlide = false; // nästa nya ruta nås med en kort glidning

  // loadLevel ger nivån som valdes senast på den här enheten, annars
  // Mellan, så att tecknen går att läsa. På en smal skärm (mobilvyn) är
  // det Nära: fem rum i bredd blir för små på en stående telefon.
  function loadLevel() {
    try {
      const n = parseFloat(localStorage.getItem(ZOOM_KEY));
      if (n >= minLevel() && n <= ALL) return n;
    } catch {}
    return window.matchMedia && matchMedia("(max-width: 700px)").matches ? 0 : 1;
  }

  // setLevel sätter zoomen. smooth betyder att den kommer från hjulet, så
  // att kartan följer med direkt i stället för en lång zoom.
  function setLevel(n, smooth) {
    n = Math.max(minLevel(), Math.min(ALL, n));
    if (Math.abs(n - Math.round(n)) < 0.02) n = Math.round(n);
    if (n < ALL) before = n;
    if (n === level) return;
    level = n;
    try {
      localStorage.setItem(ZOOM_KEY, String(Math.round(level * 1000) / 1000));
    } catch {}
    if (onZoom) onZoom(levelAt(level).name, level, minLevel());
    nextGlide = !!smooth;
    if (lastState) draw(lastState);
    nextGlide = false;
  }

  // zoom går närmare (d < 0) eller längre ut (d > 0) till nästa hela nivå.
  function zoom(d) {
    setLevel(d < 0 ? Math.ceil(level - 0.05) - 1 : Math.floor(level + 0.05) + 1);
  }

  // zoomBy glider närmare (d < 0) eller längre ut (d > 0) en bit av en
  // nivå, för hjulet.
  // Små steg, som från en styrplatta, läggs ihop tills de är större än
  // avståndet där setLevel fäster vid en hel nivå: annars drogs varje
  // litet steg tillbaka till nivån och zoomen kom aldrig förbi den.
  let carry = 0;
  function zoomBy(d) {
    carry += d;
    if (Math.abs(carry) < 0.025) return;
    d = carry;
    carry = 0;
    setLevel(level + d, true);
  }

  // cycle går runt mellan nivåerna: (Rummet,) Nära, Mellan, Långt, Allt
  // och den närmaste igen (tangenten Z).
  function cycle() {
    setLevel(level >= ALL - 0.05 ? minLevel() : Math.floor(level + 0.05) + 1);
  }

  // toggleWhole växlar mellan den valda nivån och allt man känner till.
  function toggleWhole() {
    setLevel(level >= ALL ? before : ALL);
  }

  function setZoomListener(fn) {
    onZoom = fn;
    fn(levelAt(level).name, level, minLevel());
  }

  // focus ger den egna vandraren, så länge den är inne och syns.
  function focus(state) {
    const p = state.you && state.players.find((q) => q.id === state.you);
    return p && p.status === "inne" && !p.hidden && p.x >= 0 ? p : null;
  }

  // wanted räknar ut rutan kartan ska visa: rutan runt vandraren på den
  // valda nivån, eller allt man känner till, med lite luft omkring och
  // aldrig närmare än MIN_SPAN rum.
  function wanted(state) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    const take = (x, y) => {
      if (x < 0 || y < 0) return;
      x0 = Math.min(x0, x);
      y0 = Math.min(y0, y);
      x1 = Math.max(x1, x + 1);
      y1 = Math.max(y1, y + 1);
    };
    state.rooms.forEach((r) => take(r.x, r.y));
    // Bara den egna vandraren räknas med; de andra syns inte på avstånd.
    state.players.forEach((p) => {
      if (p.id === state.you) take(p.x, p.y);
    });
    if (x0 === Infinity) return { x: 0, y: 0, w: towerSize, h: towerSize };
    const all = grow({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, MIN_SPAN);
    const me = focus(state);
    if (!me || level >= ALL) return all;
    if (level <= ALL - 1) return around(me, spanAt(level));
    // Mellan Långt och Allt glider rutan från rummet man står i ut till
    // allt man känner till.
    const a = around(me, LEVELS[ALL - 1].span);
    const f = level - (ALL - 1);
    const v = {};
    ["x", "y", "w", "h"].forEach((k) => (v[k] = a[k] + (all[k] - a[k]) * f));
    return v;
  }

  // spanAt ger hur många rum som syns vid zoomen z mellan Nära och Långt,
  // med lika stora steg i förstoring mellan nivåerna.
  function spanAt(z) {
    const i = Math.min(ALL - 2, Math.floor(z));
    const a = LEVELS[i].span, b = LEVELS[i + 1].span;
    return a * Math.pow(b / a, z - i);
  }

  // around ger en ruta på n × n rum med rummet där p står i mitten. Vid
  // tornets kanter skjuts rutan in, men den får gå lite utanför (EDGE rum),
  // så att ett rum i hörnet inte hamnar under knapparna och tecknen i
  // kartans hörn, och portarna ut syns.
  const EDGE = 0.75;
  function around(p, n) {
    const fit = (c) => (n >= towerSize ? (towerSize - n) / 2 : Math.max(-EDGE, Math.min(towerSize - n + EDGE, c + 0.5 - n / 2)));
    return { x: fit(p.x), y: fit(p.y), w: n, h: n };
  }

  function grow(v, span) {
    const w = Math.max(span, v.w);
    const h = Math.max(span, v.h);
    return { x: v.x - (w - v.w) / 2, y: v.y - (h - v.h) / 2, w, h };
  }

  function same(a, b) {
    return a && b && ["x", "y", "w", "h"].every((k) => Math.abs(a[k] - b[k]) < 0.01);
  }

  // aim sätter rutan kartan ska visa. En ny ruta nås med en mjuk zoom från
  // den som syns just nu, eller glider snabbt dit om bara platsen har bytts;
  // första gången hoppar kartan direkt dit.
  function aim(t, now) {
    if (!target) {
      target = t;
      zoomAt = -Infinity;
      return;
    }
    if (same(t, target)) return;
    from = viewAt(now);
    glide = nextGlide;
    zoomMs = glide ? GLIDE_MS : Math.abs(t.w - from.w) < 0.01 && Math.abs(t.h - from.h) < 0.01 ? PAN_MS : ZOOM_MS;
    target = t;
    zoomAt = now;
  }

  // ---- Trailerläget ----

  // regi är kameran när trailern styr den (web/trailer.js, docs/trailer.md):
  // antingen en ruta kartan glider till under ms, eller att den följer den
  // egna vandraren på span rum och glider efter långsamt (tau ms). null
  // betyder att kartan styrs som vanligt.
  let regi = null;
  function setRegi(r) {
    const now = performance.now();
    if (!r) {
      regi = null;
      target = null; // tillbaka till det vanliga utsnittet direkt
      if (lastState) draw(lastState);
      return;
    }
    const nu = viewAt(now) || r.ruta || { x: 0, y: 0, w: towerSize, h: towerSize };
    regi = { ...r, fran: { ...nu }, start: now, ms: r.ms || 4000, tau: r.tau || 900 };
  }
  // regiView ger rutan regin visar vid now. Rutan nås med en lång,
  // mjuk kurva som börjar och slutar stilla.
  function regiView(now) {
    let mal = regi.ruta;
    if (regi.folj) {
      const me = lastState && focus(lastState);
      if (!me) return regi.fran;
      mal = around(me, regi.span || 3);
    }
    const f = Math.min(1, (now - regi.start) / regi.ms);
    const e = (1 - Math.cos(Math.PI * f)) / 2;
    const v = {};
    ["x", "y", "w", "h"].forEach((k) => (v[k] = regi.fran[k] + (mal[k] - regi.fran[k]) * e));
    return v;
  }
  // regiMitt ger punkten kameran står över i en ruta från regin, i rum.
  // När regin följer vandraren står hen i mitten, som vanligt.
  function regiMitt() {
    if (!regi || regi.folj) return null;
    const v = regiView(performance.now());
    return { x: v.x + v.w / 2, y: v.y + v.h / 2 };
  }

  // viewAt ger rutan som syns vid tiden now, i rum. Kartan snett ovanifrån
  // frågar efter den varje gång den ritar.
  function viewAt(now) {
    if (regi) return regiView(now);
    if (!target) return null;
    if (zoomAt === -Infinity) return target;
    const f = Math.min(1, (now - zoomAt) / zoomMs);
    if (f >= 1) {
      zoomAt = -Infinity;
      return target;
    }
    // Glidningen från hjulet börjar i full fart, eftersom den ofta tar
    // över mitt i en annan; de långa zoomerna börjar och slutar mjukt.
    const e = glide ? 1 - (1 - f) ** 3 : f < 0.5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2;
    const v = {};
    ["x", "y", "w", "h"].forEach((k) => (v[k] = from[k] + (target[k] - from[k]) * e));
    return v;
  }

  // focusRoom ger rummet kartan följer, eller null.
  // focusRoom är rummet kartan följer. På nivån Allt följer den ingen:
  // då står allt man känner till mitt i bilden, och inget skärs av. Följde
  // den vandraren hamnade bortre delen av tornet utanför bilden när man
  // stod i kanten av det man känner, till exempel vid sin port.
  function focusRoom() {
    if (level >= ALL) return null;
    const p = lastState && focus(lastState);
    return p ? { x: p.x, y: p.y } : null;
  }

  // ---- Kartan ----

  let canvas = null;
  let iso = null;
  let lastState = null;

  // setup gör i ordning kartan på canvas för ett torn av storleken size.
  // Den anropas igen när ett nytt torn har en annan storlek.
  function setup(el, size) {
    canvas = el;
    towerSize = size;
    target = null; // hoppa direkt till rätt utsnitt
    if (!iso && window.IsoKarta && IsoKarta.stods()) {
      iso = IsoKarta.skapa(canvas, { utsnitt: () => viewAt(performance.now()), fokus: focusRoom, farger: PLAYER_COLORS, former: PLAYER_SHAPES, tackt: () => cover, tacktHoger: () => coverRight, fritt: freeBand, mitt: regiMitt, glid: () => (regi ? regi.tau : 160) });
      iso.visa(true);
    }
    if (iso) iso.storlek(size);
    if (!coverWatch && window.ResizeObserver) {
      coverWatch = new ResizeObserver(measureCover);
      coverWatch.observe(document.getElementById("mapbox"));
    }
    const none = document.getElementById("mapNone");
    if (none) none.hidden = !!iso;
    canvas.hidden = !iso;
  }

  function draw(state) {
    lastState = state;
    if (state.size) towerSize = state.size;
    const now = performance.now();
    aim(wanted(state), now);
    if (iso) iso.visaTillstand(state);
    if (typeof Minikarta !== "undefined") {
      const me = state.players.find((p) => p.id === state.you);
      Minikarta.draw(state, target, me ? PLAYER_COLORS[me.slot] : "");
    }
  }

  // cover är den del av kartans bredd som loggen täcker när den står på
  // kartan (placeSide i app.js). Den mäts när kartan byter storlek.
  // coverRight är den del som spelkortet täcker till höger när det vänds
  // upp. På en bred skärm hålls den fri hela tiden, så att kortet inte
  // ligger över ens egen figur och kartan inte hoppar när kortet kommer.
  // På en smal skärm skulle det ta för mycket av kartan.
  let cover = 0;
  let coverRight = 0;
  let coverWatch = null;
  function measureCover() {
    const side = document.getElementById("side");
    const box = document.getElementById("mapbox");
    const card = document.getElementById("spelkort");
    cover = 0;
    coverRight = 0;
    // I trailerläget syns bara kartan.
    if (document.body.classList.contains("trailer")) return;
    // En panel över hela bredden (skivan i mobilvyn) står under kartan
    // eller över hela den, och skjuter inte utsnittet åt sidan.
    if (side && box && side.parentElement === box && box.clientWidth > 0 && side.offsetWidth < box.clientWidth * 0.9) {
      cover = Math.min(0.45, (side.offsetLeft + side.offsetWidth + 8) / box.clientWidth);
    }
    if (card && box && card.parentElement === box && box.clientWidth >= 760) {
      // Kortet är ofta dolt; bredden står i stilen (#spelkort i style.css).
      const cs = getComputedStyle(card);
      const w = parseFloat(cs.width) || 190;
      coverRight = Math.min(0.3, ((parseFloat(cs.right) || 0) + w + 8) / box.clientWidth);
    }
  }

  // freeBand är den del av fönstrets höjd där kartan syns: under översta
  // raden. Tangenterna vid dörrarna hålls där.
  function freeBand() {
    const top = document.getElementById("top");
    const band = { topp: top ? top.getBoundingClientRect().bottom : 0, botten: window.innerHeight };
    // I mobilvyn står tecknen som en rad över kartans överkant och
    // vandringspanelen som en skiva över nederkanten: tangenterna hålls
    // mellan dem.
    const box = document.getElementById("mapbox");
    const wide = (e) => e && box && e.parentElement === box && e.offsetWidth >= box.clientWidth * 0.9;
    const hud = document.getElementById("hud");
    const side = document.getElementById("side");
    if (wide(hud)) band.topp = Math.max(band.topp, hud.getBoundingClientRect().bottom);
    if (wide(side) && !document.body.classList.contains("skivauppe") && !document.body.classList.contains("loggenoppen")) {
      const panel = document.getElementById("skivknapp").getBoundingClientRect();
      if (panel.height) band.botten = Math.min(band.botten, panel.top);
    }
    return band;
  }

  function resize() {
    measureCover();
    if (iso) iso.anpassa();
  }

  function ping(x, y, slot) {
    if (iso) iso.eko(x, y, slot);
  }

  function wake() {
    if (iso) iso.vakna();
  }

  return { setup, draw, resize, ping, wake, zoom, zoomBy, cycle, toggleWhole, setZoomListener, regi: setRegi, PLAYER_COLORS, PLAYER_SHAPES, shapeEl };
})();
