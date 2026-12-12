// Vägen till tornet när sidorna kommer från GitHub Pages (docs/server.md,
// docs/salen.md). Då ligger tornet på servern, hos tornväktaren
// (window.ORMTORNET_MOLN):
//
// - Från länken till ett torn (#torn=...&nyckel=...&moln=1) byter skriptet
//   ut fetch för tornets adresser (de som börjar med /, som /intro och
//   /spelledare/status) och WebSocket för /ws, så att de går till tornet på
//   servern och resten av sidornas skript inte märker någon skillnad.
// - Utan länk visar introt salen med alla torn (web/salen.js), och
//   skriptet ger det som salen behöver (molnet).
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
  // Värdnyckeln för torn i molnet (docs/server.md, Värdnyckeln).
  const HOST_KEY = "ormtornet-vardnyckel";
  const HOST_HEADER = "X-Ormtornet-Vardnyckel";
  const VALID_KEY = /^[A-Za-z0-9_-]{20,64}$/;
  const remote = !!(link.get("torn") && link.get("nyckel"));
  if (remote && window.ORMTORNET_MOLN && link.get("moln") === "1") return cloud();

  // En länk utan moln=1 är från ett torn i en flik, som inte finns sedan
  // 2026-12-12. Den tas bort ur adressfältet, och introt säger det.
  if (remote) history.replaceState(history.state, "", location.pathname + location.search);

  return {
    base, remote: false, moln: false, href: (path) => path,
    gammalLank: remote,
    molnet: window.ORMTORNET_MOLN ? cloudApi() : null,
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
    el.textContent = typeof t === "function" ? t(key) : key;
  }

  function isTowerPath(url) {
    return typeof url === "string" && url.startsWith("/") && !url.startsWith("//");
  }

  // cloudApi är det introt och salen behöver: fråga om molnet svarar, om
  // spelledaren redan har ett torn där, listan med alla torn, Kliv in, och
  // öppna ett nytt torn och gå till det.
  function cloudApi() {
    const server = String(window.ORMTORNET_MOLN).replace(/\/+$/, "");
    const get = (path, headers) =>
      window.fetch(server + path, { cache: "no-store", headers, signal: AbortSignal.timeout(3000) });
    const hostKey = (make) => {
      let k = null;
      try {
        k = localStorage.getItem(HOST_KEY);
      } catch {}
      if (k && VALID_KEY.test(k)) return k;
      if (!make) return null;
      // 128 bitar, skrivna med tecken som tornväktaren godtar.
      const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
      k = Array.from(crypto.getRandomValues(new Uint8Array(22)), (b) => chars[b % 64]).join("");
      try {
        localStorage.setItem(HOST_KEY, k);
      } catch {}
      return k;
    };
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
      // null om tornväktaren inte svarar (docs/salen.md).
      async salen() {
        try {
          const r = await get("/torn");
          return r.ok ? await r.json() : null;
        } catch {
          return null;
        }
      },
      // klivIn ger ett torn som väntar på språket, eller ett nytt kliv in-torn
      // utan spelledare (docs/niva4.md, docs/salen.md).
      // Ett fel kastas med tornväktarens kod.
      async klivIn(sprak, dagens = false) {
        let r;
        try {
          r = await window.fetch(server + "/kliv-in", {
            method: "POST",
            cache: "no-store",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(dagens ? { sprak, dagens: true } : { sprak }),
          });
        } catch {
          throw new Error("svarar_inte");
        }
        const d = await r.json().catch(() => ({}));
        if (!r.ok || !d.kod || !d.nyckel) throw new Error(d.fel || "fel");
        return d;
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
      // spela går in i ett torn som spelare, med länken.
      spela(t) {
        location.hash = "torn=" + encodeURIComponent(t.kod) + "&nyckel=" + encodeURIComponent(t.nyckel) + "&moln=1";
        location.reload();
      },
      // mitt ger spelledarens öppna torn, eller null.
      async mitt() {
        const k = hostKey(false);
        if (!k) return null;
        try {
          const r = await get("/mitt", { [HOST_HEADER]: k });
          return r.ok ? await r.json() : null;
        } catch {
          return null;
        }
      },
      // nytt öppnar ett torn med inställningarna från förra gången, eller ger
      // det som redan är öppet. Ett fel kastas med tornväktarens kod.
      async nytt() {
        // Spelledarens sparade inställningar, på det språk som är valt i
        // salen (PageLang i web/app.js).
        let settings = "{}";
        try {
          const s = JSON.parse(localStorage.getItem("ormtornet-installningar") || "{}");
          if (window.UI && (UI.sprak === "sv" || UI.sprak === "en")) s.sprak = UI.sprak;
          settings = JSON.stringify(s);
        } catch {}
        let r;
        try {
          r = await window.fetch(server + "/nytt", {
            method: "POST",
            cache: "no-store",
            headers: { [HOST_HEADER]: hostKey(true), "Content-Type": "application/json" },
            body: settings,
          });
        } catch {
          throw new Error("svarar_inte");
        }
        const d = await r.json().catch(() => ({}));
        if (!r.ok || !d.kod || !d.nyckel) throw new Error(d.fel || "fel");
        return d;
      },
      // vardsidan går till värdsidan för tornet t (svaret från nytt eller mitt).
      vardsidan(t) {
        location.href = base + "spelledare.html#torn=" + encodeURIComponent(t.kod) +
          "&nyckel=" + encodeURIComponent(t.nyckel) + "&moln=1";
      },
    };
  }

  // cloud är vägen till ett torn i molnet. Spelarnyckeln går med varje
  // förfrågan, och värdnyckeln om webbläsaren har den, så att tornväktaren
  // kan göra den här sidan till spelledarens (docs/server.md, Värdnyckeln).
  function cloud() {
    const code = link.get("torn");
    const key = link.get("nyckel");
    // Värdlänken: värdnyckeln sparas i webbläsaren och tas bort ur
    // adressfältet, så att den inte följer med när adressen delas.
    const given = link.get("vard");
    if (given !== null) {
      if (VALID_KEY.test(given)) {
        try {
          localStorage.setItem(HOST_KEY, given);
        } catch {}
      }
      link.delete("vard");
      history.replaceState(history.state, "", location.pathname + location.search + "#" + link.toString());
    }
    const hash = "torn=" + encodeURIComponent(code) + "&nyckel=" + encodeURIComponent(key) + "&moln=1";
    const tower = String(window.ORMTORNET_MOLN).replace(/\/+$/, "") + "/" + encodeURIComponent(code);
    const realFetch = window.fetch.bind(window);
    const RealWebSocket = window.WebSocket;
    const hostKey = () => {
      try {
        return localStorage.getItem(HOST_KEY) || "";
      } catch {
        return "";
      }
    };
    let gone = null; // varför tornet inte går att nå längre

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
      if (!isTowerPath(input)) return realFetch(input, init);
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
      const hk = hostKey();
      if (hk) headers.set("X-Ormtornet-Vardnyckel", hk);
      init.headers = headers;
      return realFetch(tower + input, init).then(
        (r) => {
          check(r);
          return r;
        },
        (err) => {
          if (!gone) status("natet_moln_svarar_inte");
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
      if (new URL(url, location.href).pathname !== "/ws") return new RealWebSocket(url, protocols);
      if (gone) return new ClosedSocket();
      const u = new URL(tower + "/ws");
      u.protocol = u.protocol === "https:" ? "wss:" : "ws:";
      u.searchParams.set("nyckel", key);
      const hk = hostKey();
      if (hk) u.searchParams.set("vard", hk);
      const s = new RealWebSocket(u.href, protocols);
      s.addEventListener("open", () => !gone && status(null));
      s.addEventListener("close", () => !gone && probe());
      return s;
    };
    Object.assign(window.WebSocket, { CONNECTING: 0, OPEN: 1, CLOSING: 2, CLOSED: 3 });

    return {
      base,
      remote: true,
      moln: true,
      towerSeen: () => !gone,
      // href ger en adress till en annan av tornets sidor, med länken.
      href: (path) => path.split("#")[0] + "#" + hash,
      // lank är länken spelarna öppnar, till sidan där den här ligger.
      lank: () => new URL(".", location.href).href.split("#")[0] + "#" + hash,
      // molnet: annalerna och det andra från tornväktaren också i ett torn.
      molnet: cloudApi(),
      // vardlank är länken till värdsidan för en annan enhet, med
      // värdnyckeln, eller tom om webbläsaren inte har någon.
      vardlank: () => {
        const hk = hostKey();
        return hk ? new URL("spelledare.html", location.href).href.split("#")[0] + "#" + hash + "&vard=" + encodeURIComponent(hk) : "";
      },
    };
  }
})();
