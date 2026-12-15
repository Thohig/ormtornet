// Trailerläget (docs/trailer.md, steg 2): spelskärmen med bara kartan,
// och en kamera som ett skript styr när trailern filmas. Inget här syns för
// spelarna: läget slås på med ?trailer i adressen eller med Trailer.pa()
// från konsolen eller Playwright (verktyg/, steg 3).
//
//   Trailer.pa()                     bara kartan
//   Trailer.visa("spelkort")         visa en del igen: spelkort, storkort,
//                                    motstand eller sol (solmätaren)
//   Trailer.kamera({x, y, w, h}, ms) glid till en ruta i rum på ms
//   Trailer.folj(span, tau)          följ den egna vandraren på span rum,
//                                    och glid efter på ungefär tau ms
//   Trailer.slapp()                  kartan som vanligt igen
"use strict";

const Trailer = (() => {
  const DELAR = ["spelkort", "storkort", "motstand", "sol"];

  // Kartan byter storlek när översta raden försvinner eller kommer; den
  // mäts om när sidan har ritats om.
  function mat() {
    MapView.resize();
    requestAnimationFrame(() => MapView.resize());
  }

  function pa(on = true) {
    document.body.classList.toggle("trailer", on);
    if (!on) DELAR.forEach((d) => document.body.classList.remove("visa-" + d));
    mat();
  }

  function visa(del, on = true) {
    if (!DELAR.includes(del)) throw new Error("Trailer.visa: okänd del " + del + " (" + DELAR.join(", ") + ")");
    document.body.classList.toggle("visa-" + del, on);
    mat();
  }

  function kamera(ruta, ms = 4000) {
    MapView.regi({ ruta, ms });
  }

  function folj(span = 3, tau = 900) {
    MapView.regi({ folj: true, span, tau, ms: 2500 });
  }

  function slapp() {
    MapView.regi(null);
  }

  if (new URLSearchParams(location.search).has("trailer")) pa(true);

  return { pa, visa, kamera, folj, slapp };
})();
