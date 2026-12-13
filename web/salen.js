// Salen (docs/salen.md): sidan efter introt med alla torn som finns i
// molnet just nu, knappen för ett nytt torn som man går in i själv
// (docs/utan-spelledare.md), Kliv in och Dagens torn
// (samma torn för alla i dag, docs/niva4.md). Alla torn står
// här; torn som väntar (lobbyn) eller är i slutet och har lediga platser
// går att markera, och Kliv in går in i det markerade. Tornet man senast
// gick in i går att markera också när det vandrar, och då heter knappen
// Gå tillbaka. De som vandrar syns
// med rundan. Listan kommer från tornväktaren
// (GET /ormtornet/torn) och frågas om var femte sekund.
const Salen = (() => {
  const el = (id) => document.getElementById(id);
  let towers = [];
  let room = 1; // lediga platser för nya torn
  let fetchedAt = 0;
  let failed = false;
  let daily = false; // Dagens torn går att välja (dailyOpen i dagens.go)
  let busy = false;
  let chosen = null; // koden för det markerade tornet
  let pollTimer = null;
  let tickTimer = null;
  const rows = new Map(); // kod -> raden, så att en rad inte byggs om under fingret

  function open() {
    show("salen");
    render();
    ask();
    clearInterval(pollTimer);
    clearInterval(tickTimer);
    pollTimer = setInterval(ask, 5000);
    tickTimer = setInterval(render, 1000);
    el("salenNytt").focus();
  }

  async function ask() {
    const r = await window.Natet.molnet.salen();
    failed = !r;
    if (r) {
      towers = r.torn || [];
      room = r.plats;
      daily = r.dagens === true;
      fetchedAt = performance.now();
    }
    render();
  }

  // phaseText säger var tornet är: väntar (med nedräkningen), klassvalet,
  // vandringen eller slutet.
  function phaseText(tw) {
    if (tw.fas === "lobby") {
      const left = tw.start_om ? Math.ceil(tw.start_om - (performance.now() - fetchedAt) / 1000) : 0;
      return left > 0 ? t("salen_borjar_om", { sek: left }) : t("salen_vantar");
    }
    if (tw.fas === "klassval") return t("salen_klassval");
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
      // Ett klick markerar tornet; Kliv in går in i det.
      row.onclick = () => {
        const now = towers.find((x) => x.kod === row.dataset.kod);
        if (!free(now)) return;
        chosen = now.kod;
        render();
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
    set("vad", [mine(tw) ? t("salen_ditt_rad") : "", tw.dagens ? t("salen_dagens_rad") : ""].filter(Boolean).join(" · "));
    row.disabled = !free(tw);
    const on = tw.kod === chosen && free(tw);
    row.classList.toggle("vald", on);
    row.setAttribute("aria-pressed", on ? "true" : "false");
    return row;
  }

  function render() {
    if (!chosenTower()) chosen = null;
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
    el("salenTom").hidden = towers.length > 0 || failed;
    el("salenNytt").disabled = busy || !(room > 0);
    el("salenKlivIn").disabled = busy || !chosen;
    // Ens eget torn som vandrar: Kliv in heter Gå tillbaka.
    const label = t(back(chosenTower()) ? "salen_tillbaka" : "intro_kliv_in");
    if (el("salenKlivIn").textContent !== label) el("salenKlivIn").textContent = label;
    el("salenDagens").disabled = busy;
    el("salenDagens").hidden = !daily;
    el("salenDagensText").hidden = !daily;
    if (!busy) {
      el("salenNote").textContent = failed ? t("salen_svarar_inte") : !(room > 0) ? t("salen_fullt") : "";
    }
  }

  function fail(e, full, other) {
    busy = false;
    render();
    el("salenNote").textContent = t(e.message === "full" ? full : e.message === "for_manga" ? "intro_moln_for_manga" : other);
  }

  el("salenNytt").onclick = async () => {
    if (busy) return;
    busy = true;
    render();
    try {
      // Den som öppnar ett torn går in i det (docs/utan-spelledare.md).
      window.Natet.molnet.spela(await window.Natet.molnet.nytt(UI.sprak));
    } catch (e) {
      fail(e, "salen_fullt", "intro_moln_fel");
    }
  };
  // Dagens torn går in via tornväktaren, som väljer eller startar det.
  async function walkIn(dagens) {
    if (busy) return;
    busy = true;
    render();
    try {
      window.Natet.molnet.spela(await window.Natet.molnet.klivIn(UI.sprak, dagens));
    } catch (e) {
      fail(e, "intro_kliv_in_fullt", "intro_kliv_in_fel");
    }
  }
  el("salenKlivIn").onclick = () => {
    const tw = chosenTower();
    if (!busy && tw) window.Natet.molnet.spela(tw);
  };
  el("salenDagens").onclick = () => walkIn(true);

  // Språket byts i salen: knappen och raderna på det nya språket.
  PageLang.onChange(() => {
    for (const row of rows.values()) row.remove();
    rows.clear();
    render();
  });

  return { open };
})();
