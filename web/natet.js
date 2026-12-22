// Vägen till tornet när sidorna kommer från GitHub Pages (docs/server.md,
// docs/salen.md). Då ligger tornet på servern, hos tornväktaren
// (window.ORMTORNET_MOLN):
//
// - I ett torn (#torn=...&nyckel=...&moln=1 i adressfältet, som salen
//   sätter) byter skriptet ut fetch för tornets adresser (de som börjar
//   med /, som /intro och /bok) och WebSocket för /ws, så att de går till
//   tornet på servern och resten av sidornas skript inte märker någon
//   skillnad. Tornen har ingen spelledare (docs/utan-spelledare.md).
// - Utan länk visar introt salen med alla torn (web/salen.js), och
//   skriptet ger det som salen behöver (molnet).
// - Salen byter torn utan att sidan laddas om (byt och lamna,
//   docs/salen-och-lobbyn.md): skriptet byter då tornet som fetch och
//   WebSocket går till, och länken i adressfältet följer med, så att en
//   omladdning hamnar i samma torn.
//
// Tornet i spelledarens flik, med WebRTC, togs bort 2026-12-12. När
// sidorna kommer från tornets program (main.go) gör skriptet ingenting.
// Från Pages sätter texter/*.js window.ORMTORNET_SIDA.
"use strict";

window.Natet = (() => {
  if (!window.ORMTORNET_SIDA) return null;

  const script = document.currentScript ? document.currentScript.src : location.href;
  // Mappen sidorna ligger i.
  const base = new URL(".", script).pathname;
  const link = new URLSearchParams(location.hash.slice(1));
  const LAST_KEY = "ormtornet-senaste"; // tornet man senast gick in i (senaste)
  const remote = !!(link.get("torn") && link.get("nyckel"));
  if (window.ORMTORNET_MOLN) {
    const old = remote && link.get("moln") !== "1";
    if (old) history.replaceState(history.state, "", location.pathname + location.search);
    return cloud(remote && !old ? { kod: link.get("torn"), nyckel: link.get("nyckel") } : null, old);
  }

  // En länk utan moln=1 är från ett torn i en flik, som inte finns sedan
  // 2026-12-12. Den tas bort ur adressfältet, och introt säger det.
  if (remote) history.replaceState(history.state, "", location.pathname + location.search);

  return {
    base, remote: false, moln: false, href: (path) => path,
    gammalLank: remote,
    molnet: null,
  };

  // Medan tornet inte går att nå syns en rad längst ned.
  function status(key) {
    let el = document.getElementById("natetLage");
    if (!key) {
      if (el) el.remove();
      return;
    }
    if (!el) {
      el = document.createElement("div");
      el.id = "natetLage";
      el.setAttribute("role", "status");
      el.style.cssText = "position:fixed;left:0;right:0;bottom:0;padding:10px 16px;text-align:center;" +
        "font-size:13px;color:var(--warn,#e0b060);background:rgba(0,0,0,.85);z-index:1000";
      document.body.appendChild(el);
    }
    // Nyckeln står kvar, så att raden följer med när sidan byter språk.
    el.dataset.t = key;
    el.textContent = typeof t === "function" ? t(key) : key;
  }

  function isTowerPath(url) {
    return typeof url === "string" && url.startsWith("/") && !url.startsWith("//");
  }

  // cloudApi är det introt och salen behöver: fråga om molnet svarar,
  // listan med alla torn, Kliv in och öppna ett nytt torn.
  function cloudApi() {
    const server = String(window.ORMTORNET_MOLN).replace(/\/+$/, "");
    const get = (path, headers) =>
      window.fetch(server + path, { cache: "no-store", headers, signal: AbortSignal.timeout(3000) });
    return {
      // halsa ger tornväktarens hälsa, eller null om den inte svarar.
      async halsa() {
        try {
          const r = await get("/halsa");
          return r.ok ? await r.json() : null;
        } catch {
          return null;
        }
      },
      // salen ger alla torn i molnet och hur många nya som får plats, eller
      // null om tornväktaren inte svarar (docs/salen.md), eller for_manga
      // när takten har stoppat frågan.
      async salen() {
        try {
          const r = await get("/torn");
          if (r.status === 429) return { for_manga: true };
          return r.ok ? await r.json() : null;
        } catch {
          return null;
        }
      },
      // annaler ger tornets annaler på språket sprak (docs/niva4.md,
      // Annalerna), med platserna i vandringen id om den ges, eller null om
      // tornväktaren inte svarar.
      async annaler(sprak, id) {
        const q = new URLSearchParams({ sprak: sprak || "sv" });
        if (id) q.set("id", id);
        try {
          const r = await window.fetch(server + "/annaler?" + q, { cache: id ? "no-store" : "default", signal: AbortSignal.timeout(5000) });
          return r.ok ? await r.json() : null;
        } catch {
          return null;
        }
      },
      // spela går in i ett torn som spelare utan att sidan laddas om
      // (byt), och spelarsidan ansluter till det (enterTower i app.js).
      spela(t) {
        window.Natet.byt(t);
        if (typeof enterTower === "function") enterTower();
      },
      // senaste är koden för tornet man senast gick in i, i 12 timmar som
      // namnet (NAME_MS i app.js), eller "". Tornet känner igen ens vandrare
      // på namnet, så man kan gå tillbaka in i det mitt i en vandring.
      senaste() {
        try {
          const v = JSON.parse(localStorage.getItem(LAST_KEY) || "null");
          if (v && typeof v.kod === "string" && Date.now() - v.tid < 12 * 60 * 60 * 1000) return v.kod;
        } catch {}
        return "";
      },
      // nytt öppnar ett torn på språket sprak, som den som öppnar det går in
      // i. Ett fel kastas med tornväktarens kod.
      async nytt(sprak) {
        let r;
        try {
          r = await window.fetch(server + "/nytt", {
            method: "POST",
            cache: "no-store",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sprak }),
            // Utan gräns låser en server som aldrig svarar salens knappar.
            signal: AbortSignal.timeout(15000),
          });
        } catch {
          throw new Error("svarar_inte");
        }
        const d = await r.json().catch(() => ({}));
        if (!r.ok || !d.kod || !d.nyckel) throw new Error(d.fel || "fel");
        return d;
      },
    };
  }

  // cloud är vägen till ett torn i molnet. Spelarnyckeln går med varje
  // förfrågan. first är tornet i länken, eller null i salen; old är en
  // gammal länk från ett torn i en flik.
  function cloud(first, old) {
    const server = String(window.ORMTORNET_MOLN).replace(/\/+$/, "");
    const realFetch = window.fetch.bind(window);
    const RealWebSocket = window.WebSocket;
    let code = "";
    let key = "";
    let hash = "";
    let tower = "";
    let gone = null; // varför tornet inte går att nå längre

    // use sätter tornet som fetch och WebSocket går till, eller inget.
    function use(t) {
      code = t ? t.kod : "";
      key = t ? t.nyckel : "";
      hash = t ? "torn=" + encodeURIComponent(code) + "&nyckel=" + encodeURIComponent(key) + "&moln=1" : "";
      tower = t ? server + "/" + encodeURIComponent(code) : "";
      gone = null;
      status(null);
    }
    use(first);

    function stop(why) {
      gone = why;
      status(why);
    }

    // check läser tornväktarens svar: 410 är ett torn som har stängt, 404
    // med okant en länk som inte stämmer och 429 för många försök.
    function check(r) {
      if (r.status === 410) stop("natet_moln_stangt");
      else if (r.status === 429) status("natet_moln_for_manga");
      else if (r.status === 404) {
        r.clone().json().then((d) => d && d.fel === "okant" && stop("natet_moln_okand"), () => {});
      } else if (!gone) status(null);
    }

    window.fetch = function (input, init) {
      if (!tower || !isTowerPath(input)) return realFetch(input, init);
      // Ett torn som har stängt eller inte finns svarar sidan själv på, så
      // att en sida som står kvar inte frågar servern varje sekund.
      if (gone) {
        const why = gone === "natet_moln_stangt" ? ["stangt", 410] : ["okant", 404];
        return Promise.resolve(new Response(JSON.stringify({ fel: why[0] }), {
          status: why[1],
          headers: { "Content-Type": "application/json" },
        }));
      }
      init = Object.assign({}, init);
      const headers = new Headers(init.headers || {});
      headers.set("X-Ormtornet-Nyckel", key);
      init.headers = headers;
      // Ett svar från ett torn man redan har lämnat säger inget om det man
      // står i nu.
      const mine = tower;
      return realFetch(tower + input, init).then(
        (r) => {
          if (mine === tower) check(r);
          return r;
        },
        (err) => {
          if (mine === tower && !gone) status("natet_moln_svarar_inte");
          throw err;
        },
      );
    };

    // En förbindelse som bryts kan vara servern som byter version, ett
    // torn som har stängt eller ett nät som hackar: en fråga till tornet
    // säger vilket. Spelarsidan försöker själv igen.
    function probe() {
      window.fetch("/intro", { cache: "no-store" }).catch(() => {});
    }

    // ClosedSocket är en förbindelse som aldrig öppnas, när tornet är borta.
    class ClosedSocket {
      constructor() {
        this.readyState = 3;
        this.onopen = this.onmessage = this.onclose = this.onerror = null;
        setTimeout(() => this.onclose && this.onclose({}), 0);
      }
      send() {}
      close() {}
      addEventListener() {}
      removeEventListener() {}
    }

    window.WebSocket = function (url, protocols) {
      if (!tower || new URL(url, location.href).pathname !== "/ws") return new RealWebSocket(url, protocols);
      if (gone) return new ClosedSocket();
      const u = new URL(tower + "/ws");
      u.protocol = u.protocol === "https:" ? "wss:" : "ws:";
      u.searchParams.set("nyckel", key);
      const s = new RealWebSocket(u.href, protocols);
      const mine = tower;
      s.addEventListener("open", () => mine === tower && !gone && status(null));
      s.addEventListener("close", () => mine === tower && !gone && probe());
      return s;
    };
    Object.assign(window.WebSocket, { CONNECTING: 0, OPEN: 1, CLOSING: 2, CLOSED: 3 });

    return {
      base,
      // remote och moln: sidan står i ett torn i molnet.
      get remote() {
        return !!tower;
      },
      get moln() {
        return !!tower;
      },
      // kod är tornet man står i, eller "".
      get kod() {
        return code;
      },
      gammalLank: !!old,
      towerSeen: () => !gone,
      // href ger en adress till en annan av tornets sidor, med länken.
      href: (path) => (hash ? path.split("#")[0] + "#" + hash : path),
      // byt går in i tornet t ({kod, nyckel}): fetch och WebSocket går dit,
      // och länken står i adressfältet. Tornet sparas först när det har
      // släppt in en (inne).
      byt(t) {
        use(t);
        history.replaceState(history.state, "", location.pathname + location.search + "#" + hash);
      },
      // inne sparar tornet som det man senast gick in i, så att salen kan
      // låta en gå tillbaka in i det (senaste). Spelarsidan säger till när
      // tornet har svarat med ett läge.
      inne() {
        if (!code) return;
        try {
          localStorage.setItem(LAST_KEY, JSON.stringify({ kod: code, tid: Date.now() }));
        } catch {}
      },
      // glom tar bort det sparade tornet om det är det här: tornet sa nej.
      glom() {
        try {
          const v = JSON.parse(localStorage.getItem(LAST_KEY) || "null");
          if (v && v.kod === code) localStorage.removeItem(LAST_KEY);
        } catch {}
      },
      // lamna lämnar tornet: ingen länk, och fetch och WebSocket går inte
      // längre till något torn.
      lamna() {
        use(null);
        history.replaceState(history.state, "", location.pathname + location.search);
      },
      // molnet: salen, annalerna och det andra från tornväktaren.
      molnet: cloudApi(),
    };
  }
})();
