// Salen (docs/salen.md, docs/salen-och-lobbyn.md): sidan efter introt med
// alla torn som finns i molnet just nu till vänster, och knappen för ett
// nytt torn som man går in i själv (docs/utan-spelledare.md). Alla torn
// står här; torn som väntar (lobbyn) eller är i slutet och har lediga
// platser går att markera. Det markerade tornet står till höger med
// vilka som väntar där och Kliv in, utan att man går in (titta först).
// Tornet man senast gick in i går att markera också när det vandrar, och
// då heter knappen Gå tillbaka. Står man i ett torn som väntar är
// högersidan dess lobby (renderLobby i web/app.js). I slutet visar knappen
// Till salen (tillSalen i web/app.js) salen med ens torn till höger: läget,
// vandrarna, Tillbaka till krönikan och Lämna tornet, tills nästa torns
// lobby står där. Tornet i
// skymningen bakom har lyktorna för det torn som står till höger. Listan
// kommer från tornväktaren (GET /ormtornet/torn) och frågas om var femte
// sekund medan salen syns.
const Salen = (() => {
  const el = (id) => document.getElementById(id);
  let towers = [];
  let room = 1; // lediga platser för nya torn
  let fetchedAt = 0;
  let failed = false;
  // tooMany: takten stoppade frågan om tornen (429).
  let tooMany = false;
  let busy = false;
  // Felet efter Starta ett nytt torn: nyckeln till texten och hur länge
  // den står kvar, så att nästa omritning inte tar bort den.
  let fel = null;
  const FEL_MS = 8000;
  let chosen = null; // koden för det markerade tornet
  let pollTimer = null;
  let tickTimer = null;
  const rows = new Map(); // kod -> raden, så att en rad inte byggs om under fingret

  // open visar salen. quiet: lobbyn i ett torn, utan att fokus flyttas.
  function open(quiet) {
    show("salen");
    if (ownCode()) chosen = ownCode();
    render();
    ask();
    clearInterval(pollTimer);
    clearInterval(tickTimer);
    pollTimer = setInterval(ask, 5000);
    tickTimer = setInterval(render, 1000);
    if (!quiet) el("salenNytt").focus();
  }
  // ownCode är tornet man står i, eller "".
  const ownCode = () => (window.Natet && window.Natet.kod) || "";
  // inLobby: man står i ett torn som väntar, och lobbyn står till höger.
  const inLobby = () => typeof joined !== "undefined" && joined && state && state.phase === "lobby";
  // inSlut: man står i ett torn i slutet och har tryckt Till salen.
  const inSlut = () => typeof joined !== "undefined" && joined && state && state.phase === "slut";

  // here: salen syns, så att listan bara frågas om och ritas då.
  const here = () => el("salen").classList.contains("active");
  async function ask() {
    if (!here()) return;
    const r = await window.Natet.molnet.salen();
    failed = !r;
    tooMany = !!(r && r.for_manga);
    if (r && !tooMany) {
      towers = r.torn || [];
      room = r.plats;
      fetchedAt = performance.now();
    }
    render();
  }

  // phaseText säger var tornet är: väntar (med nedräkningen), vandringen
  // eller slutet.
  function phaseText(tw) {
    if (tw.fas === "lobby") {
      const left = tw.start_om ? Math.ceil(tw.start_om - (performance.now() - fetchedAt) / 1000) : 0;
      return left > 0 ? t("salen_borjar_om", { sek: left }) : t("salen_vantar");
    }
    if (tw.fas === "spel") return t("salen_vandrar", { runda: tw.runda || 1 });
    return t("salen_slutet");
  }

  // mine: tornet man senast gick in i, där ens vandrare kan stå kvar mitt i
  // vandringen. Tornet känner igen den på namnet (Join i game.go).
  const mine = (tw) => !!tw && tw.kod === window.Natet.molnet.senaste();
  const back = (tw) => mine(tw) && !(tw.oppen && tw.lediga > 0);
  // free: tornet väntar eller är i slutet och har en ledig plats, eller är
  // ens eget, så att man kan gå tillbaka in i det också när det vandrar
  // eller alla platser är tagna.
  const free = (tw) => !!tw && ((tw.oppen && tw.lediga > 0) || mine(tw));
  const chosenTower = () => towers.find((x) => x.kod === chosen && free(x));

  function crowdText(tw) {
    if (!tw.oppen) return t("salen_vandrare", { antal: tw.manniskor + tw.ai });
    // AI-spelarna ger plats åt människor (klivin.go), så de lediga
    // platserna räknar redan med dem.
    return t("salen_platser", { antal: tw.manniskor, av: tw.manniskor + tw.lediga }) +
      (tw.ai > 0 ? " · " + t("salen_ai", { antal: tw.ai }) : "");
  }

  function rowFor(tw) {
    let row = rows.get(tw.kod);
    if (!row) {
      row = document.createElement("button");
      row.type = "button";
      row.className = "salenRad";
      for (const c of ["namn", "lage", "vem", "vad"]) {
        const s = document.createElement("span");
        s.className = c;
        row.append(s);
      }
      // Ett klick markerar tornet och visar det till höger; Kliv in går in
      // i det.
      row.onclick = () => {
        const now = towers.find((x) => x.kod === row.dataset.kod);
        if (!free(now)) return;
        chosen = now.kod;
        render();
        // På en smal skärm står det valda tornet under listan: rulla dit.
        if (window.matchMedia && matchMedia("(max-width: 700px)").matches) {
          el("salenTorn").scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      };
      row.dataset.kod = tw.kod;
      rows.set(tw.kod, row);
    }
    const set = (cls, text) => {
      const s = row.querySelector("." + cls);
      if (s.textContent !== text) s.textContent = text;
    };
    // Namnet på ens eget språk, och det andra svagare under, så att vänner
    // med olika språk hittar samma torn (docs/utan-spelledare.md).
    const names = tw.namnen || {};
    const own = names[UI.sprak] || tw.namn || "?";
    const other = Object.entries(names).find(([l, n]) => l !== UI.sprak && n && n !== own);
    const namn = row.querySelector(".namn");
    if (namn.dataset.text !== own + "|" + (other ? other[1] : "")) {
      namn.dataset.text = own + "|" + (other ? other[1] : "");
      namn.textContent = own;
      if (other) {
        const s = document.createElement("small");
        s.className = "annat";
        s.lang = other[0];
        s.textContent = other[1];
        namn.append(s);
      }
    }
    set("lage", phaseText(tw));
    set("vem", crowdText(tw));
    set("vad", tw.kod === ownCode() && joined ? t("salen_du_star") : mine(tw) ? t("salen_ditt_rad") : "");
    row.disabled = !free(tw);
    const on = tw.kod === chosen && free(tw);
    row.classList.toggle("vald", on);
    row.setAttribute("aria-pressed", on ? "true" : "false");
    return row;
  }

  function render() {
    if (!here()) return;
    // Ens eget torn är valt tills man väljer ett annat, också innan
    // listan har hunnit få med det.
    if (!chosenTower() && !(chosen && chosen === ownCode())) chosen = null;
    if (!chosen && ownCode()) chosen = ownCode();
    const list = el("salenLista");
    const keep = new Set(towers.map((tw) => tw.kod));
    for (const [kod, row] of rows) {
      if (!keep.has(kod)) {
        row.remove();
        rows.delete(kod);
      }
    }
    towers.forEach((tw, i) => {
      const row = rowFor(tw);
      if (list.children[i] !== row) list.insertBefore(row, list.children[i] || null);
    });
    // "Inga torn" står först när salen har fått ett svar som säger det.
    el("salenTom").hidden = towers.length > 0 || failed || !fetchedAt;
    el("salenNytt").disabled = busy || !(room > 0);
    renderSide();
    // Ens eget torn som vandrar: Kliv in heter Gå tillbaka.
    const label = t(back(chosenTower()) ? "salen_tillbaka" : "intro_kliv_in");
    if (el("salenKlivIn").textContent !== label) el("salenKlivIn").textContent = label;
    if (!busy) {
      if (fel && Date.now() >= fel.till) fel = null;
      el("salenNote").textContent = fel ? t(fel.nyckel) : tooMany ? t("salen_for_manga") : failed ? t("salen_svarar_inte") : !(room > 0) ? t("salen_fullt") : "";
    }
  }

  // renderSide visar högersidan: lobbyn i tornet man står i, ens torn i
  // slutet, tornet man tittar på med Kliv in, eller att man kan välja ett
  // torn.
  function renderSide() {
    const lobby = inLobby() && chosen === ownCode();
    const slut = !lobby && inSlut() && chosen === ownCode();
    const tw = lobby || slut ? null : chosenTower();
    el("lobbyBox").hidden = !lobby;
    el("slutBox").hidden = !slut;
    el("salenTitta").hidden = !tw;
    el("salenValj").hidden = lobby || slut || !!tw;
    if (slut) {
      renderSlut();
      return;
    }
    if (lobby) {
      lobbyScene(state.players.filter((p) => p.online || p.id === state.you));
      return;
    }
    if (!tw) {
      lobbyScene([]);
      return;
    }
    const names = tw.namnen || {};
    el("tittaNamn").textContent = names[UI.sprak] || tw.namn || "?";
    el("tittaOm").textContent = [crowdText(tw), tw.svarighet_namn].filter(Boolean).join(" · ");
    el("tittaLage").textContent = phaseText(tw);
    const folk = (tw.vandrare || []).map((p) => ({ slot: p.slot, ready: !!p.redo, bot: !!p.ai, name: (p.namnen && p.namnen[UI.sprak]) || p.namn }));
    const list = el("tittaVandrare");
    const key = JSON.stringify(folk) + UI.sprak;
    if (list.dataset.key !== key) {
      list.dataset.key = key;
      list.innerHTML = "";
      for (const p of folk) {
        const d = document.createElement("div");
        d.className = "lobbyVandrare" + (p.ready ? " redo" : "") + (p.bot ? " dator" : "");
        d.setAttribute("role", "listitem");
        d.style.color = MapView.PLAYER_COLORS[p.slot];
        d.textContent = p.bot ? t("vandrare_namn_dator", { namn: p.name }) : p.name;
        d.prepend(MapView.shapeEl(p.slot, p.ready ? "fylld" : "tom"));
        list.appendChild(d);
      }
      if (!folk.length && tw.oppen) {
        const d = document.createElement("div");
        d.className = "lobbyVandrare tom";
        d.textContent = t("salen_ingen");
        list.appendChild(d);
      }
    }
    lobbyScene(folk);
    el("salenKlivIn").disabled = busy;
  }

  // renderSlut visar ens torn i slutet: namnet, läget med rösterna och
  // nedräkningen (slutLage i web/app.js) och vandrarna, med lyktorna tända
  // för dem som vill tillbaka.
  function renderSlut() {
    const tw = towers.find((x) => x.kod === ownCode());
    const names = (tw && tw.namnen) || {};
    el("slutNamn").textContent = names[UI.sprak] || (tw && tw.namn) || (state.lobby && state.lobby.torn) || "";
    const left = state.deadlineMs > 0
      ? Math.ceil(Math.max(0, state.deadlineMs - (performance.now() - state.receivedAt)) / 1000) : 0;
    el("slutLage").textContent = slutLage(left);
    const folk = state.players.filter((p) => p.online || p.id === state.you)
      .map((p) => ({ slot: p.slot, ready: !!p.ready, bot: !!p.bot, name: p.name }));
    const list = el("slutVandrare");
    const key = JSON.stringify(folk) + UI.sprak;
    if (list.dataset.key !== key) {
      list.dataset.key = key;
      list.innerHTML = "";
      for (const p of folk) {
        const d = document.createElement("div");
        d.className = "lobbyVandrare" + (p.ready ? " redo" : "") + (p.bot ? " dator" : "");
        d.setAttribute("role", "listitem");
        d.style.color = MapView.PLAYER_COLORS[p.slot];
        d.textContent = p.bot ? t("vandrare_namn_dator", { namn: p.name }) : p.name;
        d.prepend(MapView.shapeEl(p.slot, p.ready ? "fylld" : "tom"));
        list.appendChild(d);
      }
    }
    lobbyScene(state.players.filter((p) => p.online || p.id === state.you));
  }

  function fail(e, full, other) {
    busy = false;
    fel = { nyckel: e.message === "full" ? full : e.message === "for_manga" ? "intro_moln_for_manga" : other, till: Date.now() + FEL_MS };
    render();
  }

  el("salenNytt").onclick = async () => {
    if (busy) return;
    busy = true;
    fel = null;
    render();
    try {
      // Den som öppnar ett torn går in i det (docs/utan-spelledare.md).
      const tw = await window.Natet.molnet.nytt(UI.sprak);
      chosen = tw.kod;
      window.Natet.molnet.spela(tw);
      busy = false;
    } catch (e) {
      fail(e, "salen_fullt", "intro_moln_fel");
    }
  };
  el("salenKlivIn").onclick = () => {
    const tw = chosenTower();
    if (busy || !tw) return;
    fel = null;
    window.Natet.molnet.spela(tw);
  };

  // Språket byts i salen: knappen och raderna på det nya språket.
  PageLang.onChange(() => {
    for (const row of rows.values()) row.remove();
    rows.clear();
    render();
  });

  return { open, render };
})();
