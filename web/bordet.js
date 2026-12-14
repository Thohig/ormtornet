// Bordet (docs/panelen-som-kort.md): det som gäller just nu ligger som kort
// nere till vänster på kartan, och på telefonen i en rad under kartan.
// Draget, rummet, motståndaren, läget (kammaren, kistan, Dra tillbaka och
// de andra i rummet) och högen med tidigare rundor. Över dem står handen
// med dragen som kort på datorn. Korten vänds upp när de kommer och byter
// innehåll utan att vändas så länge de ligger kvar.
//
// Filen laddas efter app.js och använder dess funktioner (buildCard, t,
// state, myPlayer …).

// layCard lägger kortet c på platsen el. vand är kortets nyckel: kortet
// vänds upp när nyckeln är ny eller kortet inte låg där förut, och annars
// byts innehållet utan att det vänds.
function layCard(el, c, vand) {
  const json = JSON.stringify(c);
  if (!el.hidden && el.dataset.json === json) return null;
  const flip = el.hidden || el.dataset.vand !== vand;
  el.dataset.json = json;
  el.dataset.vand = vand;
  el.classList.toggle("stilla", !flip);
  const front = buildCard(el, c);
  el.dataset.kort = json;
  el.setAttribute("aria-label", [c.rubrik, c.baktext, c.text, (c.stycken || []).map((s) => s.text).join(" ")].filter(Boolean).join(". "));
  if (!flip) requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove("stilla")));
  return front;
}

// liftCard tar bort kortet från bordet: det glider undan.
function liftCard(el) {
  if (el.hidden) return;
  el.hidden = true;
  el.dataset.json = "";
  el.dataset.vand = "";
}

// Ett klick på ett kort på bordet visar det stort, utom på de kort som är
// knappar (Dra tillbaka, krönikan, handen och högen).
document.addEventListener("click", (e) => {
  const el = e.target.closest && e.target.closest("#bordet .okort[data-kort]");
  if (!el || el.dataset.knapp) return;
  try {
    const c = JSON.parse(el.dataset.kort);
    showCardPopup(Object.assign({}, c, { bak: false, stor: true }), el.id === "rumskort" ? "rum" : "");
  } catch {}
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  const el = e.target.closest && e.target.closest("#bordet .okort[data-kort]");
  if (!el) return;
  e.preventDefault();
  e.stopPropagation();
  el.click();
}, true);

// Rumskortet: rummet man står i, som ett textkort utan bild på bordet.
// Rubriken är rummets korta beskrivning; texten är beskrivningen när
// rummet är nytt och det man ser. Står man kvar och något ändras står allt
// man ser nu, och ändringen en stund under. Ett känt, tomt rum ligger med
// baksidan upp. I mörkret är kortet svart, och i källarvalven står bara
// Källarvalven.
const Rumskort = (() => {
  let kort = "";
  let desc = "";
  let har = "";
  let change = "";
  let igen = false;
  let mork = false;
  let changeTimer = 0;
  let rum = 0; // räknas upp för varje nytt rum, så att kortet vänds
  function render() {
    const el = $("rumskort");
    const me = myPlayer();
    const inne = state && state.phase === "spel" && me && me.status === "inne";
    const cellar = inne && state.cellar > 0;
    if (!inne || (!cellar && !mork && !kort && !desc && !har)) {
      liftCard(el);
      updatePanel();
      return;
    }
    let c;
    if (cellar) {
      c = { utanBild: true, mork: true, rubrik: t("rum_kallarvalven"), text: t("rum_kallarvalven") + "." };
    } else if (mork) {
      c = { utanBild: true, mork: true, rubrik: t("rum_morker"), text: har || t("bord_morker_text") };
    } else if (igen) {
      c = { utanBild: true, rubrik: kort, bak: true, baktext: t("bord_igen"), text: har };
    } else {
      const stycken = [];
      if (desc) stycken.push({ text: desc });
      if (har) stycken.push({ text: har, c: "ser" });
      if (change) stycken.push({ text: change, c: "andring" });
      c = { utanBild: true, rubrik: kort, stycken };
    }
    layCard(el, c, cellar ? "kallare" : mork ? "mork" : "rum" + rum + (igen ? "igen" : ""));
    el.classList.toggle("lang", el.querySelector(".ok-text") ? el.querySelector(".ok-text").scrollHeight > el.querySelector(".ok-text").clientHeight + 1 : false);
    updatePanel();
  }
  function show(msg) {
    if (msg.kvar) {
      // Samma rum: allt man ser nu, och det som ändrades en stund.
      har = msg.nu || har;
      change = msg.har || "";
      clearTimeout(changeTimer);
      changeTimer = setTimeout(() => {
        change = "";
        render();
      }, 12000);
    } else {
      rum++;
      desc = msg.text || "";
      har = msg.har || "";
      change = "";
      igen = !!msg.igen;
    }
    mork = !!msg.mork;
    if (msg.kort) kort = msg.kort;
    if (mork) kort = "";
    render();
  }
  function clear() {
    kort = desc = har = change = "";
    igen = mork = false;
    render();
  }
  return { show, clear, render };
})();

// Bilden och pilen för varje drag på dragkortet. Pilarna är vridna som
// kartan, där norr pekar snett uppåt höger.
const DRAG_BILD = {
  N: ["gang", "↗"], E: ["gang", "↘"], S: ["gang", "↙"], W: ["gang", "↖"],
  vanta: ["timglas"], ta: ["guld"], sok: ["fackla"], drick: ["dryck"], anfall: ["svard"],
};
function dragCard(a, strid) {
  const [bild, pil] = DRAG_BILD[a] || ["fackla"];
  if (a === "vanta" && strid) return { bild: "skold", rubrik: t("bord_garden") };
  return { bild, pil, rubrik: upperFirst(actionWord(a)) };
}

// Panelen Nu: det som gäller just nu, som draget, striden och vad som väntar.
// nowAnswer är svaret på ett drag som inte blev av (en vägg, ingen dryck
// …). Det står på dragkortet tills rundan eller draget byts.
let nowAnswer = null;
function renderNow(me) {
  const drag = $("dragkort");
  if (!me || !state) {
    liftCard(drag);
    renderFoeCard(null);
    renderLage([]);
    renderHand(me);
    updatePanel();
    return;
  }
  const play = state.phase === "spel";
  const modes = padModes(me);
  // Draget först: det är det man ska göra.
  let c = null;
  let vand = "";
  if (play && me.status === "inne" && me.ai) {
    c = { bild: "ai", rubrik: t("bord_ai"), text: t("nu_tornet_styr") };
    vand = "ai";
  } else if (play && me.status === "inne") {
    const answer = nowAnswer && nowAnswer.round === state.round && nowAnswer.action === (state.action || "") ? nowAnswer : null;
    if (!answer) nowAnswer = null;
    if (state.action) {
      c = dragCard(state.action, modes.has("strid"));
      vand = "drag" + state.round + state.action;
      if (answer) {
        c.svag = true;
        c.text = answer.text;
        vand += "svar";
      }
    } else {
      // Svaret på ett drag som inte blev av står på remsan tills man väljer
      // ett annat.
      c = { bak: true, baktext: answer ? answer.text : t("nu_valj_ditt"), bakrubrik: t("rundkort_rubrik", { runda: state.round }) };
      vand = "valj" + state.round;
    }
  } else if (play && me.status === "ute") {
    c = { bild: "ut", rubrik: t("bord_ute"), text: me.treasure > 0 ? t("nu_ute", { guld: me.treasure }) : t("nu_ute_tom") };
    vand = "ute";
  } else if (play && me.status === "dod") {
    c = { bild: "dod", rubrik: t("bord_dod"), text: t("nu_dod") };
    vand = "dod";
  } else if (wantsChron()) {
    // Tillbaka till krönikan, för alla i slutet när de har gått till kartan.
    c = { bild: "sol", rubrik: t("kronika_visa") };
    vand = "kronika";
  }
  if (c) {
    layCard(drag, c, vand);
    drag.dataset.knapp = vand === "kronika" ? "kronika" : "";
  } else {
    liftCard(drag);
  }

  // Läget: motståndaren, kammaren, kistan, Dra tillbaka och de andra i
  // rummet, så länge de finns.
  let foeCard = null;
  const lage = [];
  if (play && me.status === "inne") {
    const foe = (state.monsters || []).find((m) => m.x === me.x && m.y === me.y);
    if (foe && state.cellar === 0) {
      foeCard = { bild: foe.typ, rubrik: upperFirst(foe.name), liv: foe.hp, maxLiv: foe.maxHp, varelse: true };
    }
    const others = foe || state.cellar > 0 ? [] : foesHere();
    if (others.length && state.pvp === "ja") {
      const f = currentFoe();
      foeCard = { bild: f.klassId || "vandrare", rubrik: f.name, varelse: false };
    } else {
      others.forEach((p) => {
        lage.push({ key: "vandrare" + p.id, c: { bild: p.klassId || "vandrare", rubrik: p.name, text: state.pvp === "fredat" ? t("nu_fredad") : "" }, liten: true });
      });
    }
    const here = (state.rooms || []).find((r) => r.x === me.x && r.y === me.y);
    const kammare = !foe && state.cellar === 0 && here && here.k === "kammare";
    if (state.sleep >= 0 && state.sleepText) {
      // Sömnmätaren som prickar: tre när ormen sover djupt, en när den är
      // nära att vakna.
      const level = Math.min(2, state.sleep);
      const k = {
        bild: level >= 2 ? "ror_sig" : "sover",
        rubrik: t("bord_kammaren"),
        prickar: { n: 3 - level, max: 3, slag: "somn", text: t("nu_ormen") },
        text: state.sleepText + (kammare ? ". " + t("nu_kammare", { tryck: pressWord("knapp_sok", "S") }) : ""),
      };
      if (typeof state.vaknaKort === "number") k.marken = [t("nu_vaknakort", { antal: state.vaknaKort })];
      lage.push({ key: "kammare", c: k });
    } else if (kammare) {
      lage.push({ key: "kammare", c: { bild: "sover", rubrik: t("bord_kammaren"), text: t("nu_kammare", { tryck: pressWord("knapp_sok", "S") }) } });
    }
    if (!foe && state.cellar === 0 && here && here.kista) {
      lage.push({ key: "kista", c: { bild: "kista", rubrik: t("bord_kistan"), text: t("nu_kista", { tryck: pressWord("knapp_sok", "S") }) } });
    }
    // Tornet drar tillbaka: den som ligger sist kan dra in den som gick ut
    // med mest (vandrarhandelser.go). Kortet är knappen.
    if (state.dra) {
      const k = { bild: "tillbaka", rubrik: t("knapp_dra"), text: t("nu_dra", { namn: state.dra }) };
      if (!touch) k.hornet = "T";
      lage.push({ key: "dra", c: k, knapp: "dra" });
    }
  }
  renderFoeCard(play ? foeCard : null);
  renderLage(lage);
  renderHand(me);
  updatePanel();
}

// renderLage lägger lägets kort på bordet efter motståndaren, i ordning,
// och tar bort dem som inte gäller längre.
function renderLage(list) {
  const box = $("lagekort");
  const keep = new Set(list.map((l) => l.key));
  [...box.children].forEach((el) => {
    if (!keep.has(el.dataset.key)) el.remove();
  });
  list.forEach((l, i) => {
    let el = box.querySelector(`[data-key="${l.key}"]`);
    if (!el) {
      el = document.createElement("div");
      el.className = "okort bk" + (l.liten ? " liten" : "");
      el.dataset.key = l.key;
      el.tabIndex = 0;
      el.setAttribute("role", "button");
      el.hidden = true;
    }
    if (box.children[i] !== el) box.insertBefore(el, box.children[i] || null);
    el.dataset.knapp = l.knapp || "";
    el.classList.toggle("knappkort", !!l.knapp);
    layCard(el, l.c, l.key);
  });
}
$("lagekort").addEventListener("click", (e) => {
  const el = e.target.closest(".okort[data-knapp]");
  if (el && el.dataset.knapp === "dra") send({ t: "act", a: "dra" });
});
$("dragkort").addEventListener("click", () => {
  if ($("dragkort").dataset.knapp === "kronika") showChron();
});

// Handen (docs/panelen-som-kort.md, E): dragen man kan göra som små kort
// över bordet, på datorn. Ett klick gör samma sak som tangenten; draget man
// har valt står upplyft. Att gå gör man med tangenterna vid dörrarna.
const HAND = [
  { a: "anfall", key: "a", tangent: "A", lage: "strid", bild: "svard", rubrik: "knapp_anfall" },
  { a: "vanta", key: " ", tangent: "␣", lage: "strid", bild: "skold", rubrik: "bord_garden" },
  { a: "sok", key: "s", tangent: "S", lage: "fri strid", bild: "fackla", rubrik: "knapp_sok" },
  { a: "vanta", key: " ", tangent: "␣", lage: "fri", bild: "timglas", rubrik: "knapp_vanta" },
  { a: "drick", key: "d", tangent: "D", lage: "fri strid", bild: "dryck", rubrik: "knapp_drick", dryck: true },
];
let handKey = "";
function renderHand(me) {
  const box = $("hand");
  const modes = padModes(me);
  const show = !touch && state && state.phase === "spel" && me && me.status === "inne" && !me.ai && (modes.has("fri") || modes.has("strid"));
  const cards = show ? HAND.filter((h) => h.lage.split(" ").some((m) => modes.has(m)) && (!h.dryck || state.potions > 0)) : [];
  const key = cards.map((h) => h.bild).join(",") + "|" + UI.sprak;
  if (key !== handKey) {
    handKey = key;
    box.innerHTML = "";
    cards.forEach((h, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "okort handkort vand";
      b.dataset.key = h.key;
      b.dataset.a = h.a;
      b.style.setProperty("--plats", i - (cards.length - 1) / 2);
      buildCard(b, { bild: h.bild, rubrik: t(h.rubrik), hornet: h.tangent });
      b.setAttribute("aria-label", t(h.rubrik) + " (" + h.tangent + ")");
      box.appendChild(b);
    });
  }
  box.hidden = !cards.length;
  box.querySelectorAll(".handkort").forEach((b) => b.classList.toggle("vald", !!state && state.action === b.dataset.a));
}
$("hand").addEventListener("click", (e) => {
  const b = e.target.closest(".handkort");
  if (!b) return;
  b.blur();
  pressKey(b.dataset.key);
});

// updatePanel visar bordet när något kort ligger på det.
function updatePanel() {
  const bord = $("bordet");
  const any = [...bord.querySelectorAll("#bordrad .okort, #bordrad #logToggle")].some((el) => !el.hidden);
  bord.hidden = !any && $("hand").hidden;
  measureBars();
}

// renderHog ritar högen med de tidigare rundorna på bordet: korten med
// baksidan upp, den senaste rundans nummer och vad ett klick gör.
function renderHog(open) {
  if (open === undefined) open = document.body.classList.contains("loggenoppen");
  const b = $("logToggle");
  const label = t(open ? "logg_stang" : "logg_knapp");
  b.setAttribute("aria-expanded", open ? "true" : "false");
  b.setAttribute("aria-label", label);
  b.innerHTML = "";
  for (let i = 0; i < 3; i++) {
    const k = document.createElement("span");
    k.className = "hog-bak";
    b.appendChild(k);
  }
  const runda = state ? Math.max(0, state.round - 1) : 0;
  if (runda) {
    const tal = document.createElement("span");
    tal.className = "hogtal";
    tal.textContent = String(runda);
    b.appendChild(tal);
  }
  const namn = document.createElement("span");
  namn.className = "hog-namn";
  namn.textContent = label;
  if (!touch) {
    const k = document.createElement("span");
    k.className = "key";
    k.textContent = "L";
    namn.append(" ", k);
  }
  b.appendChild(namn);
}

toggleLog(false);

// Kombinationerna (docs/panelen-som-kort.md).

// B. Stapla: kort av samma slag i samma runda blir en hög med antalet i
// hörnet, och ljuden från olika håll ett kort med en pil för varje håll.
const STAPLA = ["ljud", "nave", "skrik", "andetag", "sok"];
function stackCards(cards) {
  const out = [];
  for (const c of cards || []) {
    const g = STAPLA.includes(c.slag) && out.find((x) => x.slag === c.slag && x.antal);
    if (g) {
      g.antal++;
      if (c.text && !g.text.includes(c.text)) g.text = [g.text, c.text].filter(Boolean).join(" ");
      if (c.mot && !g.motlista.includes(c.mot)) g.motlista.push(c.mot);
    } else if (STAPLA.includes(c.slag)) {
      out.push(Object.assign({}, c, { text: c.text || "", antal: 1, motlista: c.mot ? [c.mot] : [] }));
    } else {
      out.push(c);
    }
  }
  for (const c of out) {
    if (!c.antal) continue;
    if (c.antal > 1) {
      c.hornet = "×" + c.antal;
      if (c.motlista.length > 1) delete c.mot;
      else delete c.motlista;
    } else {
      delete c.antal;
      delete c.motlista;
    }
  }
  return out;
}

// C. Para: draget man gjorde ligger bredvid rundans kort, litet och snett
// i hörnet av spelkortet.
function parCard(el, drag) {
  const old = el.querySelector(":scope > .ok-par");
  if (old) old.remove();
  if (!drag) return;
  const p = document.createElement("div");
  p.className = "okort ok-par";
  const c = dragCard(drag, false);
  buildCard(p, c);
  p.setAttribute("aria-label", c.rubrik);
  el.appendChild(p);
}

// A. Lägga på: ett kort från rundan som ändrar ett kort på bordet glider
// upp på det kortet innan det läggs i högen, och kortet under lyser till.
// En fälla, mörkret och guldet hör till rummet, en varelse och en vandrare
// till motståndaren, ormkortet till kammaren, och giftet, föremålen och
// drycken till vandraren uppe till höger.
const PA = {
  falla: "rum", morker: "rum", guld: "rum", gang: "rum",
  varelse: "motstand", vandrare: "motstand",
  ormen: "kammare",
  gift: "vandrare", foremal: "vandrare", forbannelse: "vandrare", dryck: "vandrare",
};
function paTarget(slag) {
  const vis = (el) => (el && !el.hidden && el.offsetParent ? el : null);
  switch (PA[slag]) {
    case "rum":
      return vis($("rumskort"));
    case "motstand":
      return vis($("motstand")) || vis($("rumskort"));
    case "kammare":
      return vis(document.querySelector('#lagekort [data-key="kammare"]'));
    case "vandrare":
      return vis($("vandrarkort")) || vis($("hud"));
  }
  return null;
}
const stilla = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
function layOn(cards) {
  const from = $("spelkort");
  (cards || []).forEach((c, i) => {
    if (!PA[c.slag] || c.stor) return;
    setTimeout(() => {
      const to = paTarget(c.slag);
      if (!to) return;
      const glow = () => {
        to.classList.remove("palagd");
        void to.offsetWidth;
        to.classList.add("palagd");
      };
      if (stilla() || from.hidden) {
        glow();
        return;
      }
      const a = from.getBoundingClientRect();
      const b = to.getBoundingClientRect();
      const ghost = document.createElement("div");
      ghost.className = "okort vand flygande";
      buildCard(ghost, Object.assign({}, c, { text: "" }));
      ghost.setAttribute("aria-hidden", "true");
      ghost.style.left = a.left + "px";
      ghost.style.top = a.top + "px";
      ghost.style.width = Math.min(a.width, 140) + "px";
      document.body.appendChild(ghost);
      const scale = Math.max(0.3, Math.min(1, (b.width * 0.7) / ghost.offsetWidth));
      const dx = b.left + b.width / 2 - (a.left + ghost.offsetWidth / 2);
      const dy = b.top + b.height / 3 - (a.top + ghost.offsetHeight / 2);
      requestAnimationFrame(() => {
        ghost.style.transform = `translate(${dx}px, ${dy}px) scale(${scale}) rotate(-6deg)`;
        ghost.style.opacity = "0";
      });
      setTimeout(glow, 650);
      setTimeout(() => ghost.remove(), 1100);
    }, 1500 + i * 350);
  });
}

// Vandrarkortet (docs/panelen-som-kort.md, Alternativet): klasskortet uppe
// till höger på kartan är vandrarens eget kort, med klassen och bilden,
// namnet med en rand i ens färg, livet som prickar, guldet, Kraft och
// Försvar som märken och dryckerna. Föremålen ligger instoppade under
// kortet som remsor (F), och tillstånden ligger snett över det så länge
// de varar (G). Varje del har en förklaring när musen är över den, eller
// efter ett tryck på en pekskärm. Ett klick på kortet visar klasskortet
// stort, och ett klick på en remsa eller ett tillstånd visar det kortet.
function renderHud(me) {
  const box = $("status");
  const bag = $("bag");
  bag.innerHTML = "";
  box.innerHTML = "";
  if (!me || !state.klass) return;
  const c = state.klass;
  const dod = me.status === "dod";
  const el = (tag, cls, text) => {
    const d = document.createElement(tag);
    if (cls) d.className = cls;
    if (text !== undefined) d.textContent = text;
    return d;
  };
  const tipped = (d, tip, slot) => {
    d.dataset.tip = tip;
    d.dataset.slot = slot;
    d.tabIndex = 0;
    d.setAttribute("aria-label", tip);
    return d;
  };
  const vk = el("div", "vandrarkort");
  vk.id = "vandrarkort";
  if (state.poison > 0 && me.status === "inne") vk.classList.add("gift");

  // Kortet.
  const kort = el("div", "okort vand vk-kort");
  const inner = el("div", "ok-inner");
  const front = el("div", "ok-front");
  inner.append(el("div", "ok-back"), front);
  kort.appendChild(inner);
  const namn = el("button", "ok-namn vk-klass", c.namn);
  namn.type = "button";
  tipped(namn, t("tecken_klass", { namn: c.namn, beskrivning: c.beskrivning, styrka: c.styrka, svaghet: c.svaghet }), "klass");
  namn.addEventListener("click", () => showClassCard(c));
  front.appendChild(namn);
  const vem = el("div", "vk-namn", me.name);
  vem.style.borderColor = MapView.PLAYER_COLORS[me.slot];
  front.appendChild(vem);
  const bild = el("button", "ok-bild vk-bild");
  bild.type = "button";
  bild.innerHTML = Kort.bild(c.bild, { fallen: dod });
  bild.setAttribute("aria-label", c.namn);
  bild.addEventListener("click", () => showClassCard(c));
  front.appendChild(bild);
  if (dod) {
    front.appendChild(tipped(el("div", "vk-rad varn", "✕"), t("tecken_dod"), "dod"));
  } else {
    const low = state.hp <= Math.max(1, Math.floor(state.maxHp / 3));
    const liv = el("div", "ok-liv vk-liv" + (low ? " lagt" : ""));
    for (let i = 0; i < state.maxHp; i++) liv.appendChild(el("i", i < state.hp ? "" : "tom"));
    front.appendChild(tipped(liv, t("tecken_liv", { liv: state.hp, max: state.maxHp }), "liv"));
  }
  front.appendChild(tipped(el("div", "vk-guld", "¤ " + me.treasure), t("tecken_skatt", { guld: me.treasure }), "guld"));
  if (state.kraft !== undefined) {
    const marken = el("div", "ok-marken vk-marken");
    const mark = (n, plus, key, ord, slot) => {
      let tip = t(key, { n });
      if (plus) tip = t("tecken_plus", { text: tip, plus: (plus > 0 ? "+" : "−") + Math.abs(plus) });
      const sp = tipped(el("span", plus > 0 ? "plus" : "", ord + " " + n), tip, slot);
      marken.appendChild(sp);
    };
    mark(state.kraft, state.kraftPlus || 0, "tecken_kraft", t("vk_kraft"), "kraft");
    mark(state.forsvar, state.forsvarPlus || 0, "tecken_forsvar", t("vk_forsvar"), "forsvar");
    front.appendChild(marken);
  }
  const extra = el("div", "vk-rad");
  if (state.potions > 0) {
    const tryck = pressWord("knapp_drick", "D");
    extra.appendChild(tipped(el("span", "vk-flaskor", "⚱".repeat(Math.min(state.potions, 5))), state.potions === 1 ? t("tecken_dryck_en", { tryck }) : t("tecken_dryck_flera", { n: state.potions, tryck }), "dryck"));
  }
  if (state.kompass) extra.appendChild(tipped(el("span", "vk-tecken", "✧"), state.kompass, "kompass"));
  if (state.pendel) extra.appendChild(tipped(el("span", "vk-tecken", "♁"), state.pendel, "pendel"));
  if (state.oga) extra.appendChild(tipped(el("span", "vk-tecken", "◉"), state.oga, "oga"));
  if (extra.childElementCount) front.appendChild(extra);
  vk.appendChild(kort);

  // F. Föremålen instoppade under kortet: en remsa med bilden, namnet och
  // det föremålet ger, och en streckad remsa för en tom plats.
  const items = state.foremal || [];
  const walking = state.phase === "spel" && me.status === "inne";
  const slots = walking ? Math.max(items.length, state.maxForemal || 3) : items.length;
  const under = el("div", "vk-under");
  const now = performance.now();
  for (let i = 0; i < slots; i++) {
    const it = items[i];
    const id = it ? it.id : "";
    if (bagIds[i] !== id) {
      if (id && bagIds[i] !== undefined) bagNewAt[i] = now;
      bagIds[i] = id;
    }
    if (!it) {
      under.appendChild(tipped(el("div", "vk-remsa tom", t("vk_tom")), t("tecken_tom_plats", { max: state.maxForemal || 3 }), "f" + i));
      continue;
    }
    const card = itemCard(it);
    const fresh = now - (bagNewAt[i] || -Infinity);
    const r = el("div", "vk-remsa" + (it.forbannad ? " mork" : "") + (fresh < BAG_NEW_MS ? " fresh" : ""));
    if (fresh < BAG_NEW_MS) r.style.animationDelay = -fresh + "ms";
    r.dataset.kort = JSON.stringify(card);
    const b = el("span", "vk-remsa-bild");
    b.innerHTML = Kort.bild(card.bild, card);
    r.append(b, el("span", "vk-remsa-namn", it.namn));
    const hornet = it.rundor ? String(it.rundor) : it.kvar > 1 ? "×" + it.kvar : "";
    if (hornet) r.appendChild(el("span", "vk-rakna", hornet));
    const ger = (card.marken || []).join(" ") || (it.forbannad ? t("foremal_forbannad") : "");
    if (ger) r.appendChild(el("span", "vk-ger", ger));
    under.appendChild(tipped(r, it.namn + ". " + it.beskrivning + (it.rundor ? " " + t(it.rundor === 1 ? "foremal_vander_en" : "foremal_vander_flera", { n: it.rundor }) : ""), "f" + i));
  }
  if (!walking && !items.length) bagIds.length = 0;
  if (under.childElementCount) vk.appendChild(under);

  // G. Tillstånden lagda snett över kortet, med rundorna kvar i hörnet.
  const conds = [];
  if (me.status === "inne") {
    if (state.cellar > 0) conds.push({ id: "kallare", bild: "kallare", text: t("tecken_kallare") });
    if (state.stuck > 0) conds.push({ id: "fast", bild: "fallgaller", n: state.stuck, text: t(state.stuck === 1 ? "tecken_fast_en" : "tecken_fast_flera", { n: state.stuck }) });
    if (state.poison > 0) conds.push({ id: "gift", bild: "dimma", text: t("tecken_gift") });
    if (state.dark > 0) conds.push({ id: "morker", bild: "morker", text: t("tecken_morker") });
    if (state.blick > 0) conds.push({ id: "blick", bild: "blick", n: state.blick, text: t("tecken_blick", { n: state.blick }) });
    if (state.skottpeng > 0) conds.push({ id: "skottpeng", bild: "skottpeng", n: state.skottpeng, text: t("tecken_skottpeng", { n: state.skottpeng }) });
  }
  if (conds.length) {
    const over = el("div", "vk-over");
    conds.forEach((cd, i) => {
      const card = { bild: cd.bild, rubrik: t("tillstand_" + cd.id), text: cd.text, mork: true };
      if (cd.n) card.hornet = String(cd.n);
      const d = el("div", "vk-tillstand");
      d.style.setProperty("--i", i);
      d.dataset.kort = JSON.stringify(card);
      d.innerHTML = Kort.bild(cd.bild);
      if (cd.n) d.appendChild(el("span", "vk-rakna", String(cd.n)));
      over.appendChild(tipped(d, card.rubrik + ". " + cd.text, "t" + cd.id));
    });
    vk.appendChild(over);
  }
  box.appendChild(vk);
  renderPad(me);
}
// Ett klick på en remsa eller ett tillstånd visar kortet stort; förklaringen
// står redan när musen är över det.
$("hud").addEventListener("click", (e) => {
  const d = e.target.closest(".vk-remsa[data-kort], .vk-tillstand[data-kort]");
  if (!d) return;
  hideTip();
  try {
    showCardPopup(JSON.parse(d.dataset.kort));
  } catch {}
});
