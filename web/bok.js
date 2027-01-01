// Vandrarens bok (docs/vandrarens-bok.md): en hjälpsida i ett lager över
// spelarsidan, med flikar. Grundernas texter är sidans egna (bok_* i
// data/spelarsidan.json). Resten kommer från tornet (GET /bok, bok.go) på
// tornets språk: klasserna, och föremålen, kombinationerna, varelserna,
// fällorna, rummens lek, händelserna och ormens kort, alla öppna från början och lika
// för alla. I salen, innan man är i ett torn, står samma innehåll i en fil
// från sidbygget (texter/bok.<språk>.json, writeSite i sida.go). Boken
// öppnas med B, knappen i styrningen, i lobbyn och i salen, och stängs med
// B, Esc, ✕ eller ett klick utanför. På GitHub Pages har boken också
// fliken Annalerna, med de bästa vandringarna i molnet från tornväktaren
// (docs/niva4.md, Annalerna), där ens egna rader märks du.
"use strict";

window.Bok = (() => {
  const $ = (id) => document.getElementById(id);
  const FLIKAR = ["grunder", "klasser", "foremal", "kombinationer", "varelser", "fallor", "leken", "handelser", "ormen"];
  const molnet = () => window.Natet && window.Natet.molnet;
  if (molnet()) FLIKAR.push("annaler");
  // Flikarna med kort, med slaget i tornets nycklar ("varelse:krypare").
  const SLAG = {
    foremal: "foremal", kombinationer: "kombination", varelser: "varelse",
    fallor: "falla", leken: "lekkort", handelser: "handelse", ormen: "ormkort",
  };
  let flik = "grunder";
  let innehall = null; // svaret från /bok
  let hamtar = null;

  // Annalerna: svaret från tornväktaren, och om veckan eller allt visas.
  let annaler = null;
  let hamtarAnnaler = null;
  let annalVy = "vecka";
  // mina är de egna vandringarna i molnet, id och namn, i den här
  // webbläsaren, så att de märks du i annalerna. Ingen annan ser det.
  const MINA = "ormtornet-mina";
  let mina = [];
  try {
    mina = JSON.parse(localStorage.getItem(MINA) || "[]");
    if (!Array.isArray(mina)) mina = [];
  } catch {}

  // minVandring sparar att vandraren namn i vandringen id var man själv.
  function minVandring(id, namn) {
    if (!id || !namn || mina.some((m) => m.id === id && m.namn === namn)) return;
    mina.push({ id, namn });
    mina = mina.slice(-200);
    try {
      localStorage.setItem(MINA, JSON.stringify(mina));
    } catch {}
  }

  function arMin(id, namn) {
    return mina.some((m) => m.id === id && m.namn === namn);
  }

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function oppen() {
    return !$("bok").hidden;
  }

  // hamta frågar tornet efter bokens innehåll, varje gång boken öppnas, så
  // att den följer tornets språk och innehåll.
  function hamta() {
    if (hamtar) return hamtar;
    // Utan torn (salen på Pages) står boken i en fil bredvid sidan.
    const utanTorn = window.Natet && !window.Natet.moln;
    const url = utanTorn ? "texter/bok." + UI.sprak + ".json" : "/bok?sprak=" + UI.sprak;
    hamtar = fetch(url, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((v) => {
        innehall = v;
      })
      .catch(() => {
        innehall = innehall || { fel: true };
      })
      .finally(() => {
        hamtar = null;
        if (oppen()) rita();
      });
    return hamtar;
  }

  function ritaFlikar() {
    const rad = $("bokFlikar");
    rad.innerHTML = "";
    for (const id of FLIKAR) {
      const b = el("button", "bok-flik", t("bok_flik_" + id));
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", id === flik ? "true" : "false");
      b.addEventListener("click", () => {
        flik = id;
        if (id === "annaler") hamtaAnnaler();
        rita();
      });
      rad.appendChild(b);
    }
    // På en smal skärm står flikarna i en rad som rullar i sidled: raden
    // byggs om vid varje val, så den valda fliken rullas fram igen.
    const vald = rad.querySelector('[aria-selected="true"]');
    if (vald && rad.scrollWidth > rad.clientWidth) rad.scrollLeft = vald.offsetLeft - (rad.clientWidth - vald.offsetWidth) / 2;
  }

  // Rundan är det enda avsnittet som nämner tangenterna, och på en pekskärm
  // står dess egen text (bok_rundan_pek) om pilarna och knapparna i stället.
  function ritaGrunder(sida) {
    for (const id of t("bok_grunder").split(/\s+/).filter(Boolean)) {
      const avsnitt = el("section", "bok-avsnitt");
      avsnitt.append(el("h3", "", t("bok_" + id + "_rubrik")), el("p", "", t("bok_" + id + (id === "rundan" && PEKSKARM ? "_pek" : ""))));
      sida.appendChild(avsnitt);
    }
  }

  // klasskort bygger ett klasskort med framsidan upp.
  function klasskort(c) {
    const kort = el("div", "card vand bok-klass");
    const inner = el("div", "kk-inner");
    const front = el("div", "kk-front");
    front.append(el("div", "cname", (c.tecken ? c.tecken + " " : "") + c.namn));
    const bild = el("div", "cbild");
    bild.innerHTML = Kort.bild(c.bild);
    front.append(bild, el("div", "desc", c.beskrivning));
    const rader = [];
    if (c.liv) rader.push(t(c.liv > 0 ? "klasskort_liv_mer" : "klasskort_liv_mindre", { n: Math.abs(c.liv) }));
    if (c.drycker) rader.push(t(c.drycker === 1 ? "klasskort_dryck_en" : "klasskort_dryck_flera", { n: c.drycker }));
    rader.push(t("klasskort_strid", { kraft: c.kraft || 0, forsvar: c.forsvar || 0 }));
    front.append(el("div", "stats", rader.join(" · ")));
    front.append(el("div", "good", t("klasskort_styrka", { styrka: c.styrka })));
    front.append(el("div", "bad", t("klasskort_svaghet", { svaghet: c.svaghet })));
    inner.appendChild(front);
    kort.appendChild(inner);
    return kort;
  }

  function ritaKlasser(sida) {
    if (!innehall) {
      sida.appendChild(el("p", "bok-inledning", t("bok_laddar")));
      return;
    }
    if (innehall.fel) {
      sida.appendChild(el("p", "bok-inledning", t("bok_fel")));
      return;
    }
    sida.appendChild(el("p", "bok-inledning", t("bok_klasser_inledning")));
    const lek = el("div", "bok-lek");
    for (const c of innehall.klasser || []) lek.appendChild(klasskort(c));
    sida.appendChild(lek);
  }

  // kort bygger ett spelkort i boken, med framsidan upp: rubriken, bilden,
  // texten och raderna under.
  function kort(c, rader) {
    const k = el("div", "okort vand bok-kort");
    const inner = el("div", "ok-inner");
    const front = el("div", "ok-front");
    front.appendChild(el("div", "ok-namn", c.rubrik));
    const bild = el("div", "ok-bild");
    bild.innerHTML = Kort.bild(c.bild);
    front.appendChild(bild);
    if (c.text) front.appendChild(el("div", "ok-text", c.text));
    for (const [cls, text] of rader) if (text) front.appendChild(el("div", "bok-rad " + cls, text));
    inner.appendChild(front);
    k.appendChild(inner);
    return k;
  }

  // ritaLek ritar en flik med kort: föremålen, kombinationerna, varelserna,
  // fällorna, händelserna eller ormens kort.
  function ritaLek(sida) {
    if (!innehall || innehall.fel) {
      sida.appendChild(el("p", "bok-inledning", t(innehall ? "bok_fel" : "bok_laddar")));
      return;
    }
    sida.appendChild(el("p", "bok-inledning", t("bok_" + flik + "_inledning")));
    const lek = el("div", "bok-lek");
    for (const c of innehall[flik] || []) {
      let rader = [];
      if (flik === "foremal") {
        if (c.forbannelse) rader.push(["bad", t("bok_forbannelse", { text: c.forbannelse })]);
        if (c.vander) rader.push(["bad", t("bok_vander", { text: c.vander })]);
      } else if (flik === "kombinationer") {
        rader = [["om", c.delar && t("bok_delar", { delar: c.delar.join(" + ") })]];
      } else if (flik !== "fallor") {
        rader = [["om", c.om]];
      } else {
        rader = [["om", c.om], ["spar", c.spar && t("bok_spar", { text: c.spar })]];
      }
      lek.appendChild(kort(c, rader));
    }
    sida.appendChild(lek);
  }

  // hamtaAnnaler frågar tornväktaren efter annalerna, varje gång fliken
  // visas.
  function hamtaAnnaler() {
    if (hamtarAnnaler || !molnet()) return;
    hamtarAnnaler = molnet()
      .annaler(UI.sprak)
      .then((v) => {
        annaler = v || { fel: true };
      })
      .finally(() => {
        hamtarAnnaler = null;
        if (oppen() && flik === "annaler") rita();
      });
  }

  // ritaAnnaler ritar annalerna: listan den här veckan eller någonsin, med
  // länken till reprisen.
  function ritaAnnaler(sida) {
    sida.appendChild(el("p", "bok-inledning", t("bok_annaler_inledning")));
    if (!annaler || annaler.fel) {
      sida.appendChild(el("p", "bok-inledning", t(annaler ? "bok_annaler_fel" : "bok_annaler_laddar")));
      return;
    }
    const val = el("div", "bok-annalval");
    for (const vy of ["vecka", "nagonsin"]) {
      const b = el("button", "bok-flik", t("bok_annaler_" + vy));
      b.type = "button";
      b.setAttribute("aria-pressed", vy === annalVy ? "true" : "false");
      b.addEventListener("click", () => {
        annalVy = vy;
        rita();
      });
      val.appendChild(b);
    }
    sida.appendChild(val);
    const datum = (s) => {
      const d = new Date(s);
      return isNaN(d) ? "" : d.toLocaleDateString(UI.sprak === "en" ? "en-GB" : "sv-SE", { day: "numeric", month: "short" });
    };
    const listor = [{ namn: "", rader: (annaler.lista && annaler.lista[annalVy]) || [] }];
    for (const l of listor) {
      const rader = l.rader;
      const avsnitt = el("section", "bok-avsnitt bok-annal");
      if (l.namn) avsnitt.appendChild(el("h3", "", l.namn));
      if (!rader.length) {
        avsnitt.appendChild(el("p", "bok-tom", t("bok_annaler_tom")));
        sida.appendChild(avsnitt);
        continue;
      }
      const ol = el("ol");
      rader.forEach((r, i) => {
        const li = el("li", arMin(r.id, r.namn) ? "min" : "");
        li.appendChild(el("span", "plats", i + 1 + "."));
        const namn = el("b", "", r.namn);
        if (arMin(r.id, r.namn)) namn.appendChild(el("span", "du", " " + t("bok_annaler_du")));
        li.append(namn, el("span", "guld", t("repris_guld", { guld: r.guld })));
        const nar = datum(r.tid);
        // En gammal vandring på en annan svårighet än tornens, som alla har
        // samma sedan 2026-12-13, är märkt med svårigheten.
        const om = [r.klass_namn, r.titel, r.torn, r.svarighet_namn, nar]
          .filter(Boolean)
          .join(" · ");
        const rad = el("span", "om", om);
        // En vandring med äldre regler än tornens är märkt, och förklaras
        // under listan (aldre_regler i vaktare_annaler.go).
        if (r.aldre_regler) rad.append(" · ", el("span", "aldre", t("bok_annaler_aldre")));
        const a = el("a", "", t("bok_annaler_repris"));
        a.href = "repris.html#id=" + encodeURIComponent(r.id) + (UI.sprak === "en" ? "&sprak=en" : "");
        a.target = "_blank";
        a.rel = "noopener";
        rad.append(" · ", a);
        li.appendChild(rad);
        ol.appendChild(li);
      });
      avsnitt.appendChild(ol);
      if (rader.some((r) => r.aldre_regler)) {
        const dagar = (annaler.lista && annaler.lista.aldre_regler_dagar) || 30;
        avsnitt.appendChild(el("p", "bok-tom bok-aldre", t("bok_annaler_aldre_text", { dagar })));
      }
      sida.appendChild(avsnitt);
    }
  }

  function rita() {
    ritaFlikar();
    const sida = $("bokSida");
    sida.innerHTML = "";
    sida.dataset.flik = flik;
    if (flik === "klasser") ritaKlasser(sida);
    else if (flik === "annaler") ritaAnnaler(sida);
    else if (SLAG[flik]) ritaLek(sida);
    else ritaGrunder(sida);
  }

  function open() {
    const bok = $("bok");
    if (!oppen()) {
      bok.hidden = false;
      $("bokSida").scrollTop = 0;
    }
    rita();
    hamta();
    if (flik === "annaler") hamtaAnnaler();
    $("bokSida").focus({ preventScroll: true });
  }

  function close() {
    if (!oppen()) return false;
    $("bok").hidden = true;
    if (document.activeElement && $("bok").contains(document.activeElement)) document.activeElement.blur();
    return true;
  }

  function toggle() {
    if (oppen()) close();
    else open();
  }

  $("bokStang").addEventListener("click", close);
  // Ett klick utanför sidan stänger boken. Flikarna ritas om när man
  // klickar på dem, så det är bara klick på själva lagret som räknas.
  $("bok").addEventListener("click", (e) => {
    if (e.target === $("bok")) close();
  });
  // Boken tar tangenterna medan den är öppen, så att de inte blir drag; B
  // öppnar den var man än är, utom när man skriver. Skriptet läses före
  // app.js, så att den här lyssnaren kommer först.
  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const skriver = e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA");
    if (oppen()) {
      if (e.key === "Escape" || e.key === "b" || e.key === "B") {
        e.preventDefault();
        close();
      } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        const i = FLIKAR.indexOf(flik) + (e.key === "ArrowRight" ? 1 : -1);
        flik = FLIKAR[(i + FLIKAR.length) % FLIKAR.length];
        if (flik === "annaler") hamtaAnnaler();
        rita();
      }
      e.stopImmediatePropagation();
      return;
    }
    if (!skriver && (e.key === "b" || e.key === "B")) {
      // Under reprisen gäller bara dess egna knappar (web/app.js).
      if (typeof Repris !== "undefined" && Repris.oppen()) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      // Ett kort som visas stort ligger över boken: det läggs undan först.
      if (typeof hideCardPopup === "function") hideCardPopup();
      open();
    }
  }, true);

  // visaAnnaler öppnar boken på fliken Annalerna, på listan vy om den ges
  // (vecka eller nagonsin).
  function visaAnnaler(vy) {
    if (!molnet()) return;
    flik = "annaler";
    if (["vecka", "nagonsin"].includes(vy)) annalVy = vy;
    open();
  }

  return { open, close, toggle, oppen, minVandring, visaAnnaler };
})();
