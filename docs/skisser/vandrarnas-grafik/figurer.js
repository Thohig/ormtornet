import { r as e, t } from "./GLTFLoader.js";
import { a as n, n as r, o as i, t as a } from "./rorelser.js";
import { At as o, C as s, Dt as c, J as l, K as u, M as d, S as f, U as p, _ as m, bt as h, h as g, kt as _, l as v, n as ee, o as te, q as ne, r as re, rt as y, v as b, wt as ie } from "./scen.js";
// src/modeller.ts
var x = /* @__PURE__ */ new Map();
function S(e, t = {}) {
	let n = new g(e), r = n.getHexString() + JSON.stringify(t), i = x.get(r);
	return i || (i = new l({
		color: n,
		flatShading: !0,
		emissive: t.emissive ?? 0,
		transparent: t.opacity !== void 0,
		opacity: t.opacity ?? 1,
		side: t.opacity === void 0 ? 0 : 2
	}), ae(i), x.set(r, i)), i;
}
function ae(e) {
	e.onBeforeCompile = (e) => {
		e.fragmentShader = e.fragmentShader.replace("#include <opaque_fragment>", "{\n        vec3 mV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);\n        float mKant = clamp(dot(normal, mV), 0.0, 1.0);\n        float mUpp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));\n        outgoingLight *= mix(0.3, 1.0, smoothstep(0.12, 0.6, mKant));\n        outgoingLight *= 1.0 - 0.4 * clamp(-mUpp, 0.0, 1.0);\n        outgoingLight += diffuseColor.rgb * 0.28 * smoothstep(0.45, 0.9, mUpp);\n      }\n      #include <opaque_fragment>");
	}, e.customProgramCacheKey = () => "malad";
}
function C(e) {
	let t = new ne({
		color: 1446156,
		side: 1
	});
	return t.onBeforeCompile = (t) => {
		t.vertexShader = t.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n	transformed += normalize(normal) * " + e.toFixed(4) + ";");
	}, t.customProgramCacheKey = () => "kontur" + e, t;
}
C(.016), C(.016 / .7);
var w = /* @__PURE__ */ new Map();
function T(e, t) {
	let n = w.get(e);
	return n || (n = t(), n.name = e, w.set(e, n)), n;
}
function E(e, t, n = 0, r = 0, i = 0) {
	let a = new u(e, t);
	return a.position.set(n, r, i), a.castShadow = !0, a;
}
var D = 11840924, O = 7032622, oe = 10132114;
function k(e, t = !1) {
	let n = new g(e), r = {
		h: 0,
		s: 0,
		l: 0
	};
	return n.getHSL(r), t ? n.setHSL(r.h, r.s * .8, r.l * .72) : n.setHSL(r.h, r.s * .55, r.l * .62);
}
function se(e) {
	let t = new g(e), n = "kant" + t.getHexString(), r = x.get(n);
	if (!r) {
		let e = new l({
			color: t,
			flatShading: !0
		});
		e.onBeforeCompile = (e) => {
			e.fragmentShader = e.fragmentShader.replace("#include <opaque_fragment>", "{\n        vec3 mV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);\n        float mKant = clamp(dot(normal, mV), 0.0, 1.0);\n        float mUpp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));\n        outgoingLight *= mix(0.3, 1.0, smoothstep(0.12, 0.6, mKant));\n        outgoingLight *= 1.0 - 0.4 * clamp(-mUpp, 0.0, 1.0);\n        outgoingLight += diffuseColor.rgb * 0.28 * smoothstep(0.45, 0.9, mUpp);\n        vec3 kL = normalize((viewMatrix * vec4(-0.7, 0.45, -0.7, 0.0)).xyz);\n        float kKant = pow(1.0 - mKant, 2.0);\n        outgoingLight += vec3(0.55, 0.68, 0.95) * 1.15 * kKant * clamp(dot(normal, kL) + 0.35, 0.0, 1.0);\n      }\n      #include <opaque_fragment>");
		}, e.customProgramCacheKey = () => "maladKant", r = e, x.set(n, r);
	}
	return r;
}
function A(e, t, n = 0, r = 0, i = 0) {
	return E(e, t instanceof p ? t : se(t), n, r, i);
}
function j(e, t, n = 12) {
	return T("trasig" + e, () => {
		let e = new d(t.map(([e, t]) => new _(e, t)), n), r = e.attributes.position, i = t[0][1];
		for (let e = 0; e < r.count; e++) {
			if (r.getY(e) > i + .001) continue;
			let t = Math.atan2(r.getX(e), r.getZ(e));
			r.setY(e, r.getY(e) + Math.floor((t + Math.PI) * 6) % 3 * .05);
		}
		return e.computeVertexNormals(), e;
	});
}
function M(e, t, n, r, i = 8) {
	return T(`cyl${e}|${t}|${n}|${r}|${i}`, () => new b(t, n, r, i));
}
function N(e, t = 10) {
	return T(`klot${e}|${t}`, () => new h(e, t, Math.max(6, t - 3)));
}
function ce(e, t, n) {
	return T(`låda${e}|${t}|${n}`, () => new v(e, t, n));
}
function le(e, t, n, r = !1) {
	return T(`kon${e}|${t}|${n}|${r}`, () => new m(e, t, n, 1, r));
}
function ue(e, t, n, r, i = .15, a = .46, o = .5) {
	let s = new f();
	return s.position.set(n * .22, 1.08, 0), s.add(A(M("arm", .06, .05, a, 6), t, 0, -a / 2, 0)), s.add(A(N(.055, 6), D, 0, -a - .02, 0)), s.rotation.set(-r, 0, n * i), e.armar.push({
		a: s,
		fram: -r,
		svang: o
	}), s;
}
function de() {
	let e = new f();
	return e.position.y = 1.36, e.scale.setScalar(.82), e.add(A(N(.17), D)), e.add(A(N(.028, 5), 1709072, -.06, .02, .15), A(N(.028, 5), 1709072, .06, .02, .15)), e;
}
function fe(e, t, n = .56) {
	let r = k(4866104);
	[-1, 1].forEach((i) => {
		let a = new f();
		a.position.set(i * .1, n, 0), a.add(A(M("ben", .075, .065, n, 6), t, 0, -n / 2, 0)), a.add(A(ce(.13, .07, .2), r, 0, -n + .035, .03)), e.g.add(a), e.ben.push(a);
	});
}
function pe(e, t) {
	fe(e, k(4866104));
	let n = e.kropp;
	n.add(A(j("vanlig", [
		[.34, .4],
		[.28, .65],
		[.2, .98],
		[.1, 1.14]
	]), t));
	let r = de();
	r.add(A(le(.23, .42, 10, !0), t, 0, .12, -.04), A(N(.2, 10), t, 0, .02, -.04)), n.add(r), [-1, 1].forEach((r) => n.add(ue(e, t, r, .2, .18)));
}
var me = {
	legoknekt: "legoknekten",
	tjuv: "tjuven",
	ortkvinna: "ortkvinnan",
	kartritare: "kartritaren",
	ormtjusare: "ormtjusaren",
	pilgrim: "pilgrimen"
}, he = .7, P = .5, ge = " spel spelarfarg", F = (() => {
	let e = typeof document < "u" ? document.currentScript : null;
	return e && e.src ? new URL("modeller/", e.src).href : "iso/modeller/";
})(), I = /* @__PURE__ */ new Map(), L = /* @__PURE__ */ new Set(), R = [], z = null;
function _e(e, t) {
	R.push(e), t && (F = t);
}
function ve(e) {
	L.has(e) || (L.add(e), z ?? (z = new t()), z.load(F + e + ".glb", (t) => {
		ye(t), I.set(e, t), R.forEach((e) => e());
	}, void 0, (t) => console.warn("Figuren " + e + " kunde inte laddas, en vanlig form används", t)));
}
function ye(e) {
	let t = /* @__PURE__ */ new Map();
	e.scene.traverse((e) => {
		if (!(e instanceof u)) return;
		e.castShadow = !0, e.frustumCulled = !1;
		let n = e.material, r = t.get(n);
		r || (r = new l({
			name: n.name,
			map: n.map,
			normalMap: n.normalMap,
			normalScale: new _(P, P),
			color: n.color.clone(),
			emissive: n.emissive.clone(),
			emissiveIntensity: n.emissiveIntensity,
			transparent: n.transparent,
			opacity: n.opacity,
			depthWrite: n.depthWrite
		}), t.set(n, r)), e.material = r;
	});
}
function be(t, n, r) {
	let i = e(t.scene);
	i.scale.setScalar(he), Se(i, r), i.traverse((e) => {
		if (e instanceof u && e.material.name.endsWith(ge)) {
			let t = e.material.clone();
			t.color.set(n), e.material = t;
		}
	});
	let a = new f();
	a.add(i);
	let o = new te(i), s = /* @__PURE__ */ new Map();
	t.animations.forEach((e) => {
		let t = o.clipAction(e);
		t.play(), t.setEffectiveWeight(+(e.name === "vila")), e.name !== "vila" && e.name !== "ga" && (t.paused = !0), s.set(e.name, t);
	});
	let c = new Map([...s.keys()].map((e) => [e, +(e === "vila")])), l = (e, t) => {
		let n = s.get(e);
		n && (n.time = Math.max(0, Math.min(1, t)) * n.getClip().duration * .999);
	}, d = -1, p = "", m = !1;
	return {
		grupp: a,
		klipp: (e) => s.has(e),
		steg(e, t) {
			let n = d < 0 ? 0 : Math.min(.1, Math.max(0, (e - d) / 1e3));
			if (d = e, m) return;
			let r = p && s.has(p) ? p : t && s.has("ga") ? "ga" : "vila", i = Math.min(1, n / .15);
			s.forEach((e, t) => {
				let n = c.get(t) + (+(t === r) - c.get(t)) * i;
				c.set(t, n), e.setEffectiveWeight(n);
			}), o.update(n);
		},
		gor(e, t) {
			s.has(e) && (l(e, t), p = t >= 1 ? "" : e);
		},
		dor(e) {
			e <= 0 || !s.has("dod") || (m = !0, s.forEach((e, t) => e.setEffectiveWeight(+(t === "dod"))), l("dod", e), o.update(0));
		}
	};
}
var xe = [
	{
		ben: "faste_huvud",
		vid: [
			0,
			1.46,
			0
		],
		nar: (e) => e.y > 1.2,
		skala: .75
	},
	{
		ben: "faste_rygg",
		vid: [
			0,
			.86,
			-.24
		],
		nar: (e) => e.z < -.15
	},
	{
		ben: "faste_brost",
		vid: [
			0,
			.9,
			.23
		],
		nar: (e) => e.z > .15 && e.y >= .75
	},
	{
		ben: "faste_balte_fram",
		vid: [
			0,
			.6,
			.25
		],
		nar: (e) => e.z > .15
	},
	{
		ben: "faste_balte_hoger",
		vid: [
			.27,
			.6,
			0
		],
		nar: (e) => e.x > 0
	},
	{
		ben: "faste_balte_vanster",
		vid: [
			-.27,
			.6,
			0
		],
		nar: () => !0
	}
];
function Se(e, t) {
	if (!t.length) return;
	e.updateMatrixWorld(!0);
	let n = new f();
	t.forEach((e) => V(n, e)), [...n.children].forEach((t) => {
		let n = xe.find((e) => e.nar(t.position)), r = e.getObjectByName(n.ben);
		if (!r) return;
		let i = new o(...n.vid), a = new o().setFromMatrixPosition(r.matrixWorld);
		t.position.sub(i).multiplyScalar(n.skala ?? 1).add(a), t.scale.multiplyScalar(n.skala ?? 1), t.updateMatrixWorld(!0), r.attach(t);
	});
}
function B(e, t, n = []) {
	let r = me[e];
	r && ve(r);
	let i = r ? I.get(r) : void 0;
	if (i) return be(i, t, n);
	let a = new f(), o = new f(), s = {
		g: new f(),
		kropp: o,
		ben: [],
		armar: []
	};
	s.g.scale.set(.9, 1.1, .9), s.g.rotation.x = .07, s.g.add(o), a.add(s.g), pe(s, k(t, !0));
	let c = o.rotation.x;
	return n.forEach((e) => V(o, e, .04)), {
		grupp: a,
		steg(e, t) {
			let n = t ? Math.sin(e / 115) : 0;
			s.ben.forEach((e, t) => e.rotation.x = (t ? -n : n) * .6), s.armar.forEach(({ a: e, fram: t, svang: r }, i) => e.rotation.x = t + (i % 2 ? n : -n) * r), o.position.y = t ? Math.abs(n) * .04 : Math.sin(e / 800) * .01, o.rotation.x = c + (t ? .05 : 0);
		},
		gor(e, t, n) {
			Ce(s, e, t, n);
		}
	};
}
function Ce(e, t, n, r) {
	let i = Math.sin(Math.PI * n), a = Math.max(0, Math.min(1, n * 6, (1 - n) * 6));
	if (e.armar.forEach(({ a: e, fram: o }) => {
		let s = e.position.x > 0;
		switch (t) {
			case "anfall": {
				if (!s) {
					e.rotation.x = o - .4 * i;
					break;
				}
				let t = n < .45 ? n / .45 : 1 - (n - .45) / .55, r = n < .45 ? 0 : Math.sin(Math.PI * (n - .45) / .55);
				e.rotation.x = o - 2.2 * t - .6 * r;
				break;
			}
			case "garden":
				e.rotation.x = o - (s ? .9 : 1.2) * a;
				break;
			case "traffad":
				e.rotation.x = o + .5 * i;
				break;
			case "ta":
			case "sok":
				s && (e.rotation.x = o - .9 * i);
				break;
			case "drick":
				s && (e.rotation.x = o - 2.4 * i);
				break;
			case "fast": e.rotation.x = o + Math.sin(r / 90 + (s ? 0 : 2)) * .3 * a;
		}
	}), t === "fast") {
		let t = Math.max(0, Math.min(1, n * 6, (1 - n) * 6));
		e.ben.forEach((e, n) => e.rotation.x = Math.max(0, Math.sin(r / 60 + n * 2.1)) * .5 * t);
	}
}
function V(e, t, n = 0) {
	let r = (t, r, i, a, o = 0, s = 0, c = 0) => {
		t.position.set(r, i, a + Math.sign(a) * n), t.rotation.set(o, s, c), e.add(t);
	};
	switch (t) {
		case "rep":
			r(E(T("repring", () => new c(.1, .03, 4, 10)), S(10123850)), -.27, .6, .06, 0, Math.PI / 2, 0);
			break;
		case "amulett":
			r(E(T("amulett", () => new y(.06, 0)), S(6271136, { emissive: 666148 })), 0, .9, .23);
			break;
		case "veke":
			r(E(T("veke", () => new b(.02, .02, .16, 5)), S(15788760)), .16, .6, .25, 0, 0, .4);
			break;
		case "skold":
			r(E(T("ryggsköld", () => new b(.24, .24, .05, 8)), S(6967344)), 0, .86, -.3, Math.PI / 2, 0, 0);
			break;
		case "vaska":
			r(E(T("väska", () => new v(.12, .18, .2)), S(8018484)), .3, .56, 0);
			break;
		case "kompass":
			r(E(T("kompass", () => new b(.06, .06, .025, 10)), S(13214287)), 0, .62, .27, Math.PI / 2, 0, 0);
			break;
		case "rokpulver":
			r(E(T("pung", () => new s(.07, 0)), S(9079434)), -.24, .55, .14);
			break;
		case "spegel":
			r(E(T("skärva", () => new ie(.07, 0)), S(14214898, { emissive: 1713712 })), .2, .66, .22);
			break;
		case "kastkniv":
			r(E(T("kniv", () => new v(.03, .2, .04)), S(oe)), -.12, .6, .27, 0, 0, .5);
			break;
		case "benlur":
			r(E(T("benlur", () => new c(.09, .025, 5, 10, Math.PI)), S(15261900)), -.22, .62, .18, 0, 0, .6);
			break;
		case "flojt":
			r(E(T("flöjt", () => new b(.025, .025, .36, 6)), S(O)), .08, .95, -.27, 0, 0, .8);
			break;
		case "timglas": {
			let e = new f(), t = S(15261900), n = T("timglaskon", () => new m(.05, .07, 6)), i = E(n, t, 0, .035, 0);
			i.rotation.x = Math.PI, e.add(i, E(n, t, 0, -.035, 0)), r(e, -.28, .62, .06);
			break;
		}
		case "svart_parla":
			r(E(T("pärla", () => new h(.055, 10, 8)), S(1381658)), .1, .88, .23);
			break;
		case "mynt_hal":
			r(E(T("myntring", () => new c(.05, .02, 4, 10)), S(15251530)), -.1, .88, .23);
			break;
		case "rostkrona": {
			let e = new f(), t = S(10506797);
			e.add(E(T("kronring", () => new b(.15, .16, .08, 8, 1, !0)), t));
			for (let n = 0; n < 5; n++) {
				let r = n / 5 * Math.PI * 2;
				e.add(E(T("kronudd", () => new m(.03, .08, 4)), t, Math.sin(r) * .15, .08, Math.cos(r) * .15));
			}
			r(e, 0, 1.46, 0);
			break;
		}
	}
}
new g(16726554);
// skiss/figurer.ts
var H = "#ffcc66", we = 1300, U = [
	"rostkrona",
	"skold",
	"amulett",
	"kompass",
	"vaska",
	"rep"
], Te = [
	"anfall",
	"traffad",
	"garden",
	"ta",
	"sok",
	"drick",
	"fast"
], W = 900, G = 1.9, Ee = 1600, K = (e) => document.getElementById(e), q = K("f-klass"), J = () => q ? q.value : "legoknekt", Y = [{
	slag: "vila",
	ms: W
}, {
	slag: "ga",
	ms: Ee
}];
Te.forEach((e) => Y.push({
	slag: e,
	ms: a[e]
}, {
	slag: "vila",
	ms: W
}));
var De = Y.reduce((e, t) => e + t.ms, 0);
function X(e) {
	let t = e % De;
	for (let e of Y) {
		if (t < e.ms) return {
			slag: e.slag,
			f: t / e.ms
		};
		t -= e.ms;
	}
	return {
		slag: "vila",
		f: 0
	};
}
function Z(e, t, n, i) {
	let a = e.grupp;
	if (a.position.set(i * G, 0, -i * G), a.rotation.set(0, Math.PI / 4, 0), e.steg(t, n === "ga"), n === "vila" || n === "ga") return;
	let o = X(t).f;
	e.klipp?.(n) || r(a, n, o, t), e.gor?.(n, o, t), o > .97 && e.gor?.(n, 1, t);
}
var Q = K("f-drag"), $ = K("f-slag");
if (Q) {
	let e = re(Q, 960, 420, 104, new o(0, .8, 0)), t = null, r = 0, a = () => {
		t && [
			t.glb,
			t.kod,
			t.dod
		].forEach((t) => e.scen.remove(t.grupp));
		let a = J(), o = n(i(a, H, U), H);
		t = {
			glb: B(a, H, U),
			dod: B(a, H, U),
			kod: o
		}, [
			t.glb,
			t.kod,
			t.dod
		].forEach((t) => e.scen.add(t.grupp)), r = -1;
	};
	_e(a, "../../web/iso/modeller/"), a(), q?.addEventListener("change", a), e.rita = (n) => {
		if (!t) return;
		let { slag: i } = X(n);
		$ && ($.textContent = i), Z(t.glb, n, i, -1), Z(t.kod, n, i, 1);
		let a = t.dod;
		a.grupp.position.set(0, 0, 0), a.grupp.rotation.set(0, Math.PI / 4, 0), r < 0 && (r = n);
		let o = (n - r) % 3900;
		if (o < 1300) a.steg(n, !1);
		else {
			let i = Math.min(1, (o - 1300) / we);
			if (a.steg(n, !1), a.dor) a.dor(i);
			else {
				let e = 1 - (1 - i) ** 3;
				a.grupp.rotation.x += e * Math.PI * .48;
			}
			if (o > 3800) {
				let i = B(J(), H, U);
				e.scen.remove(a.grupp), e.scen.add(i.grupp), t.dod = i, r = n;
			}
		}
	};
}
ee();
