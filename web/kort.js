// Spelkortens bilder (docs/spelkort.md). Varje motiv är en liten SVG i
// jordfärger på pergament, utan text, så att bilderna är desamma på båda
// språken. Motiven ritas i modeller/kort/*.svg och ligger i kortmotiv.js
// (verktyg/rensa-motiv.py). Servern säger motivet (bild i data/ eller
// id:t); ett motiv som saknas ritas som facklan.
//
//   Kort.bild(motiv, { svag, fallen, forbannad })  SVG-text för kortets bild
//   Kort.mini(motiv, { svag, fallen, forbannad })  ett litet kort framför en rad
//   Kort.ikon(motiv)                               bara motivet, som ikon bland tecknen

const Kort = (() => {
  const { bilder, ikoner } = KortMotiv;
  const svg = (inner) => `<svg viewBox="0 0 100 100" aria-hidden="true">${inner}</svg>`;

  // Ljuset bakom föremålen och klasserna, som ikonerna är utan.
  const LJUS = `<circle cx="50" cy="52" r="38" fill="#fff6dc" opacity="0.35"/>`;

  // Krysset över en varelse som har fallit.
  const KRYSS = `<path d="M18 18L82 82M82 18L18 82" stroke="#8a2a18" stroke-width="5" stroke-linecap="round" opacity="0.75"/>`;
  // Ett förbannat föremål: mörkt, med sprickor.
  const FORBANNAD = `<rect x="4" y="4" width="92" height="92" rx="6" fill="#4a0a06" opacity="0.35"/>
<path d="M12 20l14 10 -4 12 12 8M88 80l-12 -8 4 -14 -10 -6M70 12l-6 12 8 6" fill="none" stroke="#2a0604" stroke-width="1.4" opacity="0.8"/>`;

  // Ormkorten har egna små bilder i CSS:en.
  const ORM = ["sover", "ror_sig", "vaknar"];

  return {
    // ikon ger SVG-texten för ett motiv som ikon bland tecknen.
    ikon(motiv) {
      const inner = ikoner[motiv] || (bilder[motiv] || bilder.fackla).replace(LJUS, "");
      return `<svg viewBox="4 4 92 92" aria-hidden="true">${inner}</svg>`;
    },
    bild(motiv, opt = {}) {
      let inner = bilder[motiv] || bilder.fackla;
      if (opt.svag) inner = `<g opacity="0.45" style="filter: grayscale(1)">${inner}</g>`;
      if (opt.fallen) inner = `<g opacity="0.6">${inner}</g>${KRYSS}`;
      if (opt.forbannad) inner = `${inner}${FORBANNAD}`;
      return svg(inner);
    },
    // mini ger ett litet kort. Ormkorten har egna små bilder i CSS:en;
    // de andra får sin bild i liten skala.
    // Med en rubrik går kortet att klicka på för att se det stort (app.js
    // lyssnar efter .minikort[data-kort]).
    mini(motiv, opt = {}) {
      const s = document.createElement("span");
      if (opt.rubrik) {
        s.dataset.kort = JSON.stringify({ bild: motiv, rubrik: opt.rubrik, text: opt.text || "", svag: opt.svag, fallen: opt.fallen, forbannad: opt.forbannad });
        s.setAttribute("role", "button");
        s.setAttribute("aria-label", opt.rubrik);
        s.title = opt.rubrik;
        s.tabIndex = 0;
      } else {
        s.setAttribute("aria-hidden", "true");
      }
      if (ORM.includes(motiv)) {
        s.className = "minikort " + motiv;
        if (opt.rubrik) s.innerHTML = this.bild(motiv); // syns när kortet är stort nog (krönikan)
      } else {
        s.className = "minikort bild";
        s.innerHTML = this.bild(motiv, opt);
      }
      return s;
    },
  };
})();
