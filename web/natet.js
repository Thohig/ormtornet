// Vägen till tornet när sidorna kommer från GitHub Pages (docs/github-pages.md).
//
// Då finns ingen server att fråga. Tornet körs i stället i en flik i
// spelledarens webbläsare, skalet torn.html. Det här skriptet byter ut fetch
// för tornets adresser (de som börjar med /, som /intro och
// /spelledare/status) och WebSocket för /ws, så att resten av sidornas
// skript inte märker någon skillnad. Vägen dit är en av två:
//
// - I spelledarens egen webbläsare går allt över en BroadcastChannel.
// - Från länken med rumskoden (#torn=...&nyckel=...) går allt över WebRTC
//   till spelledarens webbläsare, genom web/rtc/rtc.js.
// - Från länken till ett torn i molnet (#torn=...&nyckel=...&moln=1) går allt
//   med vanlig fetch och WebSocket till tornväktaren på servern
//   (window.ORMTORNET_MOLN, docs/server.md).
//
// Meddelandena är desamma åt båda hållen. När sidorna kommer från tornets
// program (main.go) gör skriptet ingenting. Från Pages sätter texter/*.js
// window.ORMTORNET_SIDA.
"use strict";

window.Natet = (() => {
  if (!window.ORMTORNET_SIDA) return null;

  const script = document.currentScript ? document.currentScript.src : location.href;
  // Mappen sidorna ligger i, så att två torn på samma värd inte hör varandra.
  const base = new URL(".", script).pathname;
  const link = new URLSearchParams(location.hash.slice(1));
  // Värdnyckeln för torn i molnet (docs/server.md, Värdnyckeln).
  const HOST_KEY = "ormtornet-vardnyckel";
  const HOST_HEADER = "X-Ormtornet-Vardnyckel";
  const VALID_KEY = /^[A-Za-z0-9_-]{20,64}$/;
  const remote = !!(link.get("torn") && link.get("nyckel"));
  if (remote && link.get("moln") === "1" && window.ORMTORNET_MOLN) return cloud();
  if (!remote && typeof BroadcastChannel === "undefined") return null;

  const me = Math.random().toString(36).slice(2) + Date.now().toString(36);
  const realFetch = window.fetch.bind(window);
  const RealWebSocket = window.WebSocket;

  let towerSeen = false;
  let lastBeat = 0;
  let waiting = []; // det som väntar på att tornet ska höras
  const pending = new Map(); // förfrågningar som väntar på svar, på id
  const sockets = new Map(); // öppna anslutningar, på id
  let nextId = 1;

  // post skickar till tornet.
  let post;
  if (remote) {
    let room = null;
    let tower = null; // tornets flik bland dem i rummet
    const queue = [];
    post = (m) => {
      if (room && tower) room.skicka(m, tower);
      else queue.push(m);
    };
    const start = () => {
      room = window.TornetRTC.rum(link.get("torn"), link.get("nyckel"));
      room.vidMeddelande((m, from) => {
        if (m.typ === "har" || m.typ === "lever") {
          if (tower !== from) {
            tower = from;
            for (const q of queue.splice(0)) room.skicka(q, tower);
          }
        } else if (from !== tower) {
          return; // bara tornet svarar
        }
        receive(m);
      });
      room.vidNy((peer) => room.skicka({ typ: "finns", fran: me }, peer));
      room.vidBorta((peer) => {
        if (peer !== tower) return;
        tower = null;
        lost();
      });
      window.addEventListener("pagehide", () => room.lamna());
    };
    // rtc.js laddas bara när länken behöver det.
    const s = document.createElement("script");
    // Med samma versionsnummer som det här skriptet (sida.go).
    const u = new URL("rtc/rtc.js", script);
    u.search = new URL(script).search;
    s.src = u.href;
    s.onload = start;
    s.onerror = () => status("natet_fel");
    document.head.appendChild(s);
  } else {
    const channel = new BroadcastChannel("ormtornet:" + base);
    channel.onmessage = (ev) => {
      const m = ev.data;
      // Det som andra sidor skickar till tornet har fran; det tornet
      // skickar har det inte.
      if (!m || typeof m !== "object" || m.fran) return;
      if (m.till && m.till !== me) return;
      receive(m);
    };
    post = (m) => channel.postMessage(m);
  }

  function receive(m) {
    if (m.typ === "har" || m.typ === "lever") {
      lastBeat = Date.now();
      if (!towerSeen) {
        towerSeen = true;
        status(null);
        for (const fn of waiting.splice(0)) fn();
      }
      return;
    }
    if (m.typ === "borta") {
      lost();
      return;
    }
    if (m.typ === "svar") {
      const p = pending.get(m.id);
      if (!p) return;
      pending.delete(m.id);
      clearTimeout(p.timer);
      const empty = m.status === 204 || m.status === 205 || m.status === 304;
      p.resolve(new Response(empty ? null : m.kropp, { status: m.status, headers: m.innehall ? { "Content-Type": m.innehall } : {} }));
      return;
    }
    const s = sockets.get(m.conn);
    if (!s) return;
    if (m.typ === "oppen") s._opened();
    else if (m.typ === "fran") s._message(m.data);
    else if (m.typ === "stangd") s._closed();
  }

  // Tornet är borta: anslutningarna bryts, så att sidan försöker igen.
  function lost() {
    if (!towerSeen) return;
    towerSeen = false;
    for (const s of sockets.values()) s._closed();
    if (remote) searching();
  }

  // whenTower kör fn när tornet hörs, direkt om det redan har hörts.
  function whenTower(fn) {
    if (towerSeen) fn();
    else waiting.push(fn);
  }

  // Tornets flik säger då och då att den lever. Hörs den inte på länge är
  // den stängd.
  setInterval(() => {
    if (sockets.size) post({ typ: "lever", fran: me });
    if (towerSeen && Date.now() - lastBeat > 10000) lost();
  }, 3000);

  // Med länken syns en rad längst ned medan sidan letar efter tornet.
  let statusTimers = [];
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
  function searching() {
    for (const id of statusTimers) clearTimeout(id);
    statusTimers = [
      setTimeout(() => !towerSeen && status("natet_letar"), 3000),
      setTimeout(() => !towerSeen && status("natet_hittar_inte"), 30000),
    ];
  }
  if (remote) {
    if (document.body) searching();
    else document.addEventListener("DOMContentLoaded", searching);
  }

  function isTowerPath(url) {
    return typeof url === "string" && url.startsWith("/") && !url.startsWith("//");
  }

  window.fetch = function (input, init) {
    if (!isTowerPath(input)) return realFetch(input, init);
    init = init || {};
    const headers = {};
    new Headers(init.headers || {}).forEach((v, k) => (headers[k] = v));
    const id = nextId++;
    return new Promise((resolve, reject) => {
      const fail = () => {
        pending.delete(id);
        reject(new TypeError("tornet svarar inte"));
      };
      // Med länken får tornet längre tid på sig att hittas första gången.
      const p = { resolve, timer: setTimeout(fail, remote ? 60000 : 10000) };
      pending.set(id, p);
      whenTower(() => {
        if (!pending.has(id)) return;
        clearTimeout(p.timer);
        p.timer = setTimeout(fail, 10000);
        post({
          typ: "fraga", id, fran: me, metod: (init.method || "GET").toUpperCase(), vag: input,
          huvud: headers, kropp: typeof init.body === "string" ? init.body : "",
        });
      });
    });
  };

  // TornSocket ser ut som en WebSocket för web/app.js.
  class TornSocket {
    constructor() {
      this.id = me + "-" + nextId++;
      this.readyState = 0;
      this.onopen = this.onmessage = this.onclose = this.onerror = null;
      sockets.set(this.id, this);
      whenTower(() => {
        if (this.readyState !== 0) return;
        post({ typ: "oppna", conn: this.id, fran: me });
        this._timer = setTimeout(() => this._closed(), remote ? 15000 : 5000);
      });
    }
    send(data) {
      if (this.readyState !== 1) return;
      post({ typ: "till", conn: this.id, fran: me, data: String(data) });
    }
    close() {
      if (this.readyState >= 2) return;
      post({ typ: "stang", conn: this.id, fran: me });
      this._closed();
    }
    _opened() {
      if (this.readyState !== 0) return;
      clearTimeout(this._timer);
      this.readyState = 1;
      if (this.onopen) this.onopen({});
    }
    _message(data) {
      if (this.readyState === 1 && this.onmessage) this.onmessage({ data });
    }
    _closed() {
      if (this.readyState === 3) return;
      clearTimeout(this._timer);
      this.readyState = 3;
      sockets.delete(this.id);
      if (this.onclose) this.onclose({});
    }
  }
  TornSocket.CONNECTING = 0;
  TornSocket.OPEN = 1;
  TornSocket.CLOSING = 2;
  TornSocket.CLOSED = 3;

  window.WebSocket = function (url, protocols) {
    if (new URL(url, location.href).pathname === "/ws") return new TornSocket();
    return new RealWebSocket(url, protocols);
  };
  Object.assign(window.WebSocket, { CONNECTING: 0, OPEN: 1, CLOSING: 2, CLOSED: 3 });

  // Sidan stängs eller byts: säg till tornet direkt, så att vandraren inte
  // står kvar som ansluten.
  window.addEventListener("pagehide", () => {
    for (const s of sockets.values()) post({ typ: "stang", conn: s.id, fran: me });
  });

  // Introt öppnas utan länk och utan att tornet är öppet i den här
  // webbläsaren: då är det spelledaren som kommer, och tornet öppnas i
  // skalet. Finns molnet får introt i stället välja (valj blir sant), och
  // går till skalet först när spelledaren väljer sin flik (docs/server.md,
  // Introt: valet).
  let choose = Promise.resolve(false);
  if (!remote) {
    post({ typ: "finns", fran: me });
    const page = location.pathname.slice(base.length);
    if (window.top === window && (page === "" || page === "index.html")) {
      const wait = new Promise((done) => setTimeout(() => done(!towerSeen), 1200));
      if (window.ORMTORNET_MOLN) choose = wait;
      else wait.then((none) => none && location.replace(base + "torn.html" + location.search));
    }
  }

  return {
    base, remote, moln: false, towerSeen: () => towerSeen, href: (path) => path,
    valj: choose,
    molnet: window.ORMTORNET_MOLN ? cloudApi() : null,
  };

  // cloudApi är det introt behöver för att välja: fråga om molnet svarar,
  // om spelledaren redan har ett torn där, öppna ett och gå till det, eller
  // öppna tornet i fliken som förut.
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
      // oppna ger de öppna tornen i lobbyn med lediga platser.
      async oppna() {
        try {
          const r = await get("/oppna");
          return r.ok ? (await r.json()).torn || [] : [];
        } catch {
          return [];
        }
      },
      // klivIn ger ett kliv in-torn på språket, utan spelledare (docs/niva4.md).
      // Ett fel kastas med tornväktarens kod.
      async klivIn(sprak) {
        let r;
        try {
          r = await window.fetch(server + "/kliv-in", {
            method: "POST",
            cache: "no-store",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sprak }),
          });
        } catch {
          throw new Error("svarar_inte");
        }
        const d = await r.json().catch(() => ({}));
        if (!r.ok || !d.kod || !d.nyckel) throw new Error(d.fel || "fel");
        return d;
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
        let settings = "{}";
        try {
          settings = localStorage.getItem("ormtornet-installningar") || "{}";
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
      // fliken öppnar tornet i den här fliken, med värdsidan direkt.
      fliken() {
        location.replace(base + "torn.html?vardsidan");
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
      // vardlank är länken till värdsidan för en annan enhet, med
      // värdnyckeln, eller tom om webbläsaren inte har någon.
      vardlank: () => {
        const hk = hostKey();
        return hk ? new URL("spelledare.html", location.href).href.split("#")[0] + "#" + hash + "&vard=" + encodeURIComponent(hk) : "";
      },
      // vaktaren frågar tornväktaren om spelledarens torn: GET mitt, eller
      // POST oppet med {oppet: true/false} (docs/niva4.md, Öppna torn).
      // Svaret är tornet, eller null.
      vaktaren: async (path, body) => {
        const hk = hostKey();
        if (!hk) return null;
        const server = String(window.ORMTORNET_MOLN).replace(/\/+$/, "");
        const init = { cache: "no-store", headers: { [HOST_HEADER]: hk } };
        if (body) {
          init.method = "POST";
          init.headers["Content-Type"] = "application/json";
          init.body = JSON.stringify(body);
        }
        try {
          const r = await realFetch(server + "/" + path, init);
          return r.ok ? await r.json() : null;
        } catch {
          return null;
        }
      },
    };
  }
})();
