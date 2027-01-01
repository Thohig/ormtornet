// Sidan repris.html: en delad vandring från tornet i molnet (docs/niva4.md,
// Delade repriser). Länken är repris.html#id=<id>, med &sprak=en för den
// som delade på engelska. Läsaren ser den på sitt eget språk, det hen har
// valt i salen, och annars på länkens (tvasprak.go). Sidan hämtar reprisen och placeringen från tornväktaren
// (GET /ormtornet/repris/<id>, vaktare_repris.go), visar placeringen och
// spelar reprisen med web/repris.js, som på slutskärmen.
"use strict";

(() => {
  const link = new URLSearchParams(location.hash.slice(1));
  const id = link.get("id") || "";
  const $ = (id) => document.getElementById(id);
  let data = null;
  let lang = link.get("sprak") === "en" ? "en" : "sv";
  try {
    const own = localStorage.getItem("ormtornet-sprak");
    if (own === "sv" || own === "en") lang = own;
  } catch {}

  // På engelska: texterna på engelska, som bygget lägger bredvid de
  // svenska (sida.go).
  function loadTexts() {
    if (lang !== "en") return Promise.resolve();
    return new Promise((done) => {
      const s = document.createElement("script");
      s.src = "texter/spelarsidan.en.js" + (window.ORMTORNET_V || "");
      s.onload = s.onerror = () => {
        applyTexts();
        done();
      };
      document.head.appendChild(s);
    });
  }

  function say(key) {
    $("rsLage").dataset.t = key;
    $("rsLage").textContent = t(key);
    $("rsLage").hidden = false;
  }

  async function fetchReplay() {
    if (!window.ORMTORNET_MOLN || !/^[a-z0-9]{12}$/.test(id)) {
      say("rs_finns_inte");
      return;
    }
    let r;
    try {
      r = await fetch(String(window.ORMTORNET_MOLN).replace(/\/+$/, "") + "/repris/" + id + "?sprak=" + lang);
    } catch {
      say("rs_svarar_inte");
      return;
    }
    if (r.status === 404) {
      say("rs_finns_inte");
      return;
    }
    data = r.ok ? await r.json().catch(() => null) : null;
    if (!data || !data.repris) {
      say("rs_svarar_inte");
      return;
    }
    show();
    Repris.open(data.repris);
  }

  // show skriver vilket torn, när och hur länge, och placeringen: de som
  // kom ut efter plats, sedan de andra.
  function show() {
    $("rsLage").hidden = true;
    const when = new Date(data.tid);
    const parts = [];
    if (data.torn) parts.push(data.torn);
    if (!isNaN(when)) parts.push(when.toLocaleDateString(UI.sprak === "en" ? "en-GB" : "sv-SE", { day: "numeric", month: "long", year: "numeric" }));
    if (data.rundor) parts.push(t("rs_rundor", { rundor: data.rundor }));
    $("rsOm").textContent = parts.join(" · ");
    const list = $("rsLista");
    list.textContent = "";
    const people = (data.vandrare || []).slice().sort((a, b) => (a.plats || 99) - (b.plats || 99) || b.guld - a.guld);
    for (const p of people) {
      const li = document.createElement("li");
      const place = document.createElement("span");
      place.className = "plats";
      place.textContent = p.plats ? p.plats + "." : "–";
      const name = document.createElement("b");
      name.textContent = p.namn;
      name.style.color = MapView.PLAYER_COLORS[p.slot] || "";
      name.prepend(MapView.shapeEl(p.slot));
      const how = { ute: "repris_ute", dod: "repris_dod", forlorad: "repris_forlorad" }[p.status];
      const rest = [t("repris_guld", { guld: p.guld })];
      if (how) rest.push(t(how));
      if (!p.manniska) rest.push(t("rs_ai"));
      const more = document.createElement("span");
      more.className = "vad";
      more.textContent = rest.join(" · ");
      li.append(place, name, more);
      if (p.titel) {
        const title = document.createElement("i");
        title.textContent = p.titel;
        li.appendChild(title);
      }
      list.appendChild(li);
    }
    list.hidden = !people.length;
    $("rsSe").hidden = false;
  }

  $("rsSe").addEventListener("click", () => data && Repris.open(data.repris));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") Repris.close();
  });
  // En ny länk i samma flik ändrar bara delen efter #.
  window.addEventListener("hashchange", () => location.reload());
  loadTexts().then(fetchReplay);
})();
