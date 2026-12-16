import { r as e, t } from "./GLTFLoader.js";
import { a as n, n as r, o as i, s as a, t as o } from "./rorelser.js";
import { At as s, C as c, Dt as l, J as u, K as d, M as f, S as p, U as m, _ as h, bt as g, h as _, kt as v, l as y, n as ee, o as te, q as ne, r as re, rt as ie, v as b, vt as x, wt as ae } from "./scen.js";
// src/modeller.ts
var S = /* @__PURE__ */ new Map();
function C(e, t = {}) {
	let n = new _(e), r = n.getHexString() + JSON.stringify(t), i = S.get(r);
	return i || (i = new u({
		color: n,
		flatShading: !0,
		emissive: t.emissive ?? 0,
		transparent: t.opacity !== void 0,
		opacity: t.opacity ?? 1,
		side: t.opacity === void 0 ? 0 : 2
	}), oe(i), S.set(r, i)), i;
}
function oe(e) {
	e.onBeforeCompile = (e) => {
		e.fragmentShader = e.fragmentShader.replace("#include <opaque_fragment>", "{\n        vec3 mV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);\n        float mKant = clamp(dot(normal, mV), 0.0, 1.0);\n        float mUpp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));\n        outgoingLight *= mix(0.3, 1.0, smoothstep(0.12, 0.6, mKant));\n        outgoingLight *= 1.0 - 0.4 * clamp(-mUpp, 0.0, 1.0);\n        outgoingLight += diffuseColor.rgb * 0.28 * smoothstep(0.45, 0.9, mUpp);\n      }\n      #include <opaque_fragment>");
	}, e.customProgramCacheKey = () => "malad";
}
function w(e) {
	let t = new ne({
		color: 1446156,
		side: 1
	});
	return t.onBeforeCompile = (t) => {
		t.vertexShader = t.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n	transformed += normalize(normal) * " + e.toFixed(4) + ";");
	}, t.customProgramCacheKey = () => "kontur" + e, t;
}
var se = w(.016), ce = w(.016 / .7);
function le(e) {
	let t = [];
	e.traverse((e) => {
		e instanceof d && !e.userData.kontur && e.material instanceof u && !e.material.transparent && t.push(e);
	}), t.forEach((e) => {
		let t;
		if (e instanceof x) {
			let n = new x(e.geometry, ce);
			n.bind(e.skeleton, e.bindMatrix), n.frustumCulled = !1, t = n;
		} else t = new d(e.geometry, se);
		t.userData.kontur = !0, e.add(t);
	});
}
var T = /* @__PURE__ */ new Map();
function E(e, t) {
	let n = T.get(e);
	return n || (n = t(), n.name = e, T.set(e, n)), n;
}
function D(e, t, n = 0, r = 0, i = 0) {
	let a = new d(e, t);
	return a.position.set(n, r, i), a.castShadow = !0, a;
}
function ue(e, t, n = 1) {
	let r = new p(), i = new p();
	i.add(D(E("sockel", () => new b(.45, .5, .09, 24)), C(3880755), 0, .045, 0)), i.add(D(E("sockelkant", () => new b(.505, .505, .035, 24)), C(t), 0, .03, 0)), i.add(D(E("sockeltopp", () => new b(.44, .44, .012, 24)), C(4866100), 0, .093, 0)), i.scale.setScalar(Math.max(.85, Math.min(1.6, n))), i.children.forEach((e) => e.receiveShadow = !0);
	let a = new p();
	return a.add(e.grupp), a.position.y = de, r.add(i, a), r.userData.modell = a, le(r), {
		grupp: r,
		steg: e.steg,
		dor: e.dor,
		gor: e.gor,
		klipp: e.klipp
	};
}
var de = .1, O = 11840924, fe = 7032622, pe = 10132114;
function k(e, t = !1) {
	let n = new _(e), r = {
		h: 0,
		s: 0,
		l: 0
	};
	return n.getHSL(r), t ? n.setHSL(r.h, r.s * .8, r.l * .72) : n.setHSL(r.h, r.s * .55, r.l * .62);
}
function me(e) {
	let t = new _(e), n = "kant" + t.getHexString(), r = S.get(n);
	if (!r) {
		let e = new u({
			color: t,
			flatShading: !0
		});
		e.onBeforeCompile = (e) => {
			e.fragmentShader = e.fragmentShader.replace("#include <opaque_fragment>", "{\n        vec3 mV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);\n        float mKant = clamp(dot(normal, mV), 0.0, 1.0);\n        float mUpp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));\n        outgoingLight *= mix(0.3, 1.0, smoothstep(0.12, 0.6, mKant));\n        outgoingLight *= 1.0 - 0.4 * clamp(-mUpp, 0.0, 1.0);\n        outgoingLight += diffuseColor.rgb * 0.28 * smoothstep(0.45, 0.9, mUpp);\n        vec3 kL = normalize((viewMatrix * vec4(-0.7, 0.45, -0.7, 0.0)).xyz);\n        float kKant = pow(1.0 - mKant, 2.0);\n        outgoingLight += vec3(0.55, 0.68, 0.95) * 1.15 * kKant * clamp(dot(normal, kL) + 0.35, 0.0, 1.0);\n      }\n      #include <opaque_fragment>");
		}, e.customProgramCacheKey = () => "maladKant", r = e, S.set(n, r);
	}
	return r;
}
function A(e, t, n = 0, r = 0, i = 0) {
	return D(e, t instanceof m ? t : me(t), n, r, i);
}
function he(e, t, n = 12) {
	return E("trasig" + e, () => {
		let e = new f(t.map(([e, t]) => new v(e, t)), n), r = e.attributes.position, i = t[0][1];
		for (let e = 0; e < r.count; e++) {
			if (r.getY(e) > i + .001) continue;
			let t = Math.atan2(r.getX(e), r.getZ(e));
			r.setY(e, r.getY(e) + Math.floor((t + Math.PI) * 6) % 3 * .05);
		}
		return e.computeVertexNormals(), e;
	});
}
function j(e, t, n, r, i = 8) {
	return E(`cyl${e}|${t}|${n}|${r}|${i}`, () => new b(t, n, r, i));
}
function M(e, t = 10) {
	return E(`klot${e}|${t}`, () => new g(e, t, Math.max(6, t - 3)));
}
function ge(e, t, n) {
	return E(`låda${e}|${t}|${n}`, () => new y(e, t, n));
}
function _e(e, t, n, r = !1) {
	return E(`kon${e}|${t}|${n}|${r}`, () => new h(e, t, n, 1, r));
}
function ve(e, t, n, r, i = .15, a = .46, o = .5) {
	let s = new p();
	return s.position.set(n * .22, 1.08, 0), s.add(A(j("arm", .06, .05, a, 6), t, 0, -a / 2, 0)), s.add(A(M(.055, 6), O, 0, -a - .02, 0)), s.rotation.set(-r, 0, n * i), e.armar.push({
		a: s,
		fram: -r,
		svang: o
	}), s;
}
function ye() {
	let e = new p();
	return e.position.y = 1.36, e.scale.setScalar(.82), e.add(A(M(.17), O)), e.add(A(M(.028, 5), 1709072, -.06, .02, .15), A(M(.028, 5), 1709072, .06, .02, .15)), e;
}
function be(e, t, n = .56) {
	let r = k(4866104);
	[-1, 1].forEach((i) => {
		let a = new p();
		a.position.set(i * .1, n, 0), a.add(A(j("ben", .075, .065, n, 6), t, 0, -n / 2, 0)), a.add(A(ge(.13, .07, .2), r, 0, -n + .035, .03)), e.g.add(a), e.ben.push(a);
	});
}
function xe(e, t) {
	be(e, k(4866104));
	let n = e.kropp;
	n.add(A(he("vanlig", [
		[.34, .4],
		[.28, .65],
		[.2, .98],
		[.1, 1.14]
	]), t));
	let r = ye();
	r.add(A(_e(.23, .42, 10, !0), t, 0, .12, -.04), A(M(.2, 10), t, 0, .02, -.04)), n.add(r), [-1, 1].forEach((r) => n.add(ve(e, t, r, .2, .18)));
}
var Se = {
	legoknekt: "legoknekten",
	tjuv: "tjuven",
	ortkvinna: "ortkvinnan",
	kartritare: "kartritaren",
	ormtjusare: "ormtjusaren",
	pilgrim: "pilgrimen"
}, N = .7, P = .5, Ce = " spel spelarfarg", F = (() => {
	let e = typeof document < "u" ? document.currentScript : null;
	return e && e.src ? new URL("modeller/", e.src).href : "iso/modeller/";
})(), I = /* @__PURE__ */ new Map(), L = /* @__PURE__ */ new Set(), R = [], z = null;
function we(e, t) {
	R.push(e), t && (F = t);
}
function B(e) {
	L.has(e) || (L.add(e), z ?? (z = new t()), z.load(F + e + ".glb", (t) => {
		Te(t), I.set(e, t), R.forEach((e) => e());
	}, void 0, (t) => console.warn("Figuren " + e + " kunde inte laddas, en vanlig form används", t)));
}
function Te(e) {
	let t = /* @__PURE__ */ new Map();
	e.scene.traverse((e) => {
		if (!(e instanceof d)) return;
		e.frustumCulled = !1;
		let n = e.material;
		e.castShadow = !n.transparent;
		let r = t.get(n);
		r || (r = new u({
			name: n.name,
			map: n.map,
			normalMap: n.normalMap,
			normalScale: new v(P, P),
			color: n.color.clone(),
			emissive: n.emissive.clone(),
			emissiveIntensity: n.emissiveIntensity,
			transparent: n.transparent,
			opacity: n.opacity,
			depthWrite: n.depthWrite
		}), t.set(n, r)), e.material = r;
	});
}
function V(t, n, r, i = N, a = !1) {
	let o = e(t.scene);
	o.scale.setScalar(i), De(o, r), o.traverse((e) => {
		if (e instanceof d && e.material.name.endsWith(Ce)) {
			let t = e.material.clone();
			t.color.set(n), e.material = t;
		}
	});
	let s = new p();
	s.add(o);
	let c = new te(o), l = /* @__PURE__ */ new Map();
	t.animations.forEach((e) => {
		let t = c.clipAction(e);
		t.play(), t.setEffectiveWeight(+(e.name === "vila")), e.name !== "vila" && e.name !== "ga" && (t.paused = !0), l.set(e.name, t);
	});
	let u = new Map([...l.keys()].map((e) => [e, +(e === "vila")])), f = (e, t) => {
		let n = l.get(e);
		n && (n.time = Math.max(0, Math.min(1, t)) * n.getClip().duration * .999);
	}, m = -1, h = "", g = !1, _ = null, v = (e) => {
		_ || (_ = [], o.traverse((e) => {
			if (!(e instanceof d)) return;
			let t = e.material.clone();
			_.push([t, t.opacity]), t.transparent = !0, e.material = t, e.castShadow = !1;
		}));
		let t = 1 - Ne(Math.max(0, (e - .33) / .67));
		_.forEach(([e, n]) => e.opacity = n * t), o.visible = t > .01;
	};
	return {
		grupp: s,
		klipp: (e) => l.has(e),
		steg(e, t) {
			let n = m < 0 ? 0 : Math.min(.1, Math.max(0, (e - m) / 1e3));
			if (m = e, g) return;
			let r = h && l.has(h) ? h : t && l.has("ga") ? "ga" : "vila", i = Math.min(1, n / .15);
			l.forEach((e, t) => {
				let n = u.get(t) + (+(t === r) - u.get(t)) * i;
				u.set(t, n), e.setEffectiveWeight(n);
			}), c.update(n);
		},
		gor(e, t) {
			l.has(e) && (f(e, t), h = t >= 1 ? "" : e);
		},
		dor(e) {
			e <= 0 || !l.has("dod") || (g = !0, l.forEach((e, t) => e.setEffectiveWeight(+(t === "dod"))), f("dod", e), c.update(0), a && v(e));
		}
	};
}
var Ee = [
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
function De(e, t) {
	if (!t.length) return;
	e.updateMatrixWorld(!0);
	let n = new p();
	t.forEach((e) => H(n, e)), [...n.children].forEach((t) => {
		let n = Ee.find((e) => e.nar(t.position)), r = e.getObjectByName(n.ben);
		if (!r) return;
		let i = new s(...n.vid), a = new s().setFromMatrixPosition(r.matrixWorld);
		t.position.sub(i).multiplyScalar(n.skala ?? 1).add(a), t.scale.multiplyScalar(n.skala ?? 1), t.updateMatrixWorld(!0), r.attach(t);
	});
}
function Oe(e, t, n = []) {
	let r = Se[e];
	r && B(r);
	let i = r ? I.get(r) : void 0;
	if (i) return V(i, t, n);
	let a = new p(), o = new p(), s = {
		g: new p(),
		kropp: o,
		ben: [],
		armar: []
	};
	s.g.scale.set(.9, 1.1, .9), s.g.rotation.x = .07, s.g.add(o), a.add(s.g), xe(s, k(t, !0));
	let c = o.rotation.x;
	return n.forEach((e) => H(o, e, .04)), {
		grupp: a,
		steg(e, t) {
			let n = t ? Math.sin(e / 115) : 0;
			s.ben.forEach((e, t) => e.rotation.x = (t ? -n : n) * .6), s.armar.forEach(({ a: e, fram: t, svang: r }, i) => e.rotation.x = t + (i % 2 ? n : -n) * r), o.position.y = t ? Math.abs(n) * .04 : Math.sin(e / 800) * .01, o.rotation.x = c + (t ? .05 : 0);
		},
		gor(e, t, n) {
			ke(s, e, t, n);
		}
	};
}
function ke(e, t, n, r) {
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
function H(e, t, n = 0) {
	let r = (t, r, i, a, o = 0, s = 0, c = 0) => {
		t.position.set(r, i, a + Math.sign(a) * n), t.rotation.set(o, s, c), e.add(t);
	};
	switch (t) {
		case "rep":
			r(D(E("repring", () => new l(.1, .03, 4, 10)), C(10123850)), -.27, .6, .06, 0, Math.PI / 2, 0);
			break;
		case "amulett":
			r(D(E("amulett", () => new ie(.06, 0)), C(6271136, { emissive: 666148 })), 0, .9, .23);
			break;
		case "veke":
			r(D(E("veke", () => new b(.02, .02, .16, 5)), C(15788760)), .16, .6, .25, 0, 0, .4);
			break;
		case "skold":
			r(D(E("ryggsköld", () => new b(.24, .24, .05, 8)), C(6967344)), 0, .86, -.3, Math.PI / 2, 0, 0);
			break;
		case "vaska":
			r(D(E("väska", () => new y(.12, .18, .2)), C(8018484)), .3, .56, 0);
			break;
		case "kompass":
			r(D(E("kompass", () => new b(.06, .06, .025, 10)), C(13214287)), 0, .62, .27, Math.PI / 2, 0, 0);
			break;
		case "rokpulver":
			r(D(E("pung", () => new c(.07, 0)), C(9079434)), -.24, .55, .14);
			break;
		case "spegel":
			r(D(E("skärva", () => new ae(.07, 0)), C(14214898, { emissive: 1713712 })), .2, .66, .22);
			break;
		case "kastkniv":
			r(D(E("kniv", () => new y(.03, .2, .04)), C(pe)), -.12, .6, .27, 0, 0, .5);
			break;
		case "benlur":
			r(D(E("benlur", () => new l(.09, .025, 5, 10, Math.PI)), C(15261900)), -.22, .62, .18, 0, 0, .6);
			break;
		case "flojt":
			r(D(E("flöjt", () => new b(.025, .025, .36, 6)), C(fe)), .08, .95, -.27, 0, 0, .8);
			break;
		case "timglas": {
			let e = new p(), t = C(15261900), n = E("timglaskon", () => new h(.05, .07, 6)), i = D(n, t, 0, .035, 0);
			i.rotation.x = Math.PI, e.add(i, D(n, t, 0, -.035, 0)), r(e, -.28, .62, .06);
			break;
		}
		case "svart_parla":
			r(D(E("pärla", () => new g(.055, 10, 8)), C(1381658)), .1, .88, .23);
			break;
		case "mynt_hal":
			r(D(E("myntring", () => new l(.05, .02, 4, 10)), C(15251530)), -.1, .88, .23);
			break;
		case "rostkrona": {
			let e = new p(), t = C(10506797);
			e.add(D(E("kronring", () => new b(.15, .16, .08, 8, 1, !0)), t));
			for (let n = 0; n < 5; n++) {
				let r = n / 5 * Math.PI * 2;
				e.add(D(E("kronudd", () => new h(.03, .08, 4)), t, Math.sin(r) * .15, .08, Math.cos(r) * .15));
			}
			r(e, 0, 1.46, 0);
			break;
		}
	}
}
var Ae = {
	krypare: "blekkryparen",
	yngel: "ormynglet",
	fjallvakt: "fjallvakten",
	gallgast: "gallgasten",
	benvaktare: "benvaktaren",
	fladdrare: "fladdrarna",
	fjallhund: "fjallhunden",
	ruvare: "ruvaren"
}, je = /* @__PURE__ */ new Set(["gallgast"]);
function Me(e) {
	let t = Ae[e];
	if (!t) return null;
	B(t);
	let n = I.get(t);
	return n ? V(n, "", [], N, je.has(e)) : null;
}
function Ne(e) {
	return 1 - (1 - Math.min(1, Math.max(0, e))) ** 3;
}
// skiss/figurer.ts
var U = "#ffcc66", Pe = 1300, W = [
	"rostkrona",
	"skold",
	"amulett",
	"kompass",
	"vaska",
	"rep"
], Fe = [
	"anfall",
	"traffad",
	"garden",
	"ta",
	"sok",
	"drick",
	"fast"
], Ie = [
	"upp",
	"anfall",
	"traffad",
	"garden"
], G = {
	krypare: {
		farg: "#d8d0bf",
		storlek: 1
	},
	yngel: {
		farg: "#6d8040",
		storlek: 1
	},
	fjallvakt: {
		farg: "#62897f",
		storlek: 1
	},
	gallgast: {
		farg: "#8ac77f",
		storlek: 1
	},
	benvaktare: {
		farg: "#e8e0cc",
		storlek: 1
	},
	fladdrare: {
		form: "gallgast",
		farg: "#5a5040",
		storlek: 1
	},
	fjallhund: {
		form: "krypare",
		farg: "#6a7a58",
		storlek: 1
	},
	ruvare: {
		form: "yngel",
		farg: "#7a6040",
		storlek: 1.4
	}
}, K = "#7a2418", q = 900, J = 1.9, Le = 1600, Y = (e) => document.getElementById(e), X = Y("f-klass"), Z = () => X ? X.value : "legoknekt", Re = () => Z().startsWith("v:");
function Q(e) {
	let t = [{
		slag: "vila",
		ms: q
	}, {
		slag: "ga",
		ms: Le
	}];
	return e.forEach((e) => t.push({
		slag: e,
		ms: o[e] || 900
	}, {
		slag: "vila",
		ms: q
	})), t;
}
var ze = Q(Fe), Be = Q(Ie), Ve = (e) => e.reduce((e, t) => e + t.ms, 0);
function He(e) {
	let t = Re() ? Be : ze, n = e % Ve(t);
	for (let e of t) {
		if (n < e.ms) return {
			slag: e.slag,
			f: n / e.ms
		};
		n -= e.ms;
	}
	return {
		slag: "vila",
		f: 0
	};
}
function Ue(e, t, n, i) {
	let a = e.grupp;
	if (a.position.set(i * J, 0, -i * J), a.rotation.set(0, Math.PI / 4, 0), e.steg(t, n === "ga"), n === "vila" || n === "ga") return;
	let o = He(t).f;
	e.klipp?.(n) || r(a, n, o, t), e.gor?.(n, o, t), o > .97 && e.gor?.(n, 1, t);
}
var We = Y("f-drag"), $ = Y("f-slag");
if (We) {
	let e = re(We, 960, 420, 104, new s(0, .8, 0)), t = null, r = 0, o = () => {
		let e = Z();
		if (!e.startsWith("v:")) return Oe(e, U, W);
		let t = e.slice(2), n = G[t], r = Me(t) || {
			grupp: new p(),
			steg: () => {}
		};
		return r.grupp.scale.setScalar(n.storlek), ue(r, K, n.storlek);
	}, c = () => {
		t && [
			t.glb,
			t.kod,
			t.dod
		].forEach((t) => e.scen.remove(t.grupp));
		let s = Z(), c;
		if (s.startsWith("v:")) {
			let e = G[s.slice(2)], t = a(e.form || s.slice(2), e.farg);
			t.grupp.scale.setScalar(e.storlek), c = n(t, K, e.storlek);
		} else c = n(i(s, U, W), U);
		t = {
			glb: o(),
			dod: o(),
			kod: c
		}, [
			t.glb,
			t.kod,
			t.dod
		].forEach((t) => e.scen.add(t.grupp)), r = -1;
	};
	we(c, "../../web/iso/modeller/"), c(), X?.addEventListener("change", c), e.rita = (n) => {
		if (!t) return;
		let { slag: i } = He(n);
		$ && ($.textContent = i), Ue(t.glb, n, i, -1), Ue(t.kod, n, i, 1);
		let a = t.dod;
		a.grupp.position.set(0, 0, 0), a.grupp.rotation.set(0, Math.PI / 4, 0), r < 0 && (r = n);
		let s = (n - r) % 3900;
		if (s < 1300) a.steg(n, !1);
		else {
			let i = Math.min(1, (s - 1300) / Pe);
			if (a.steg(n, !1), a.dor) a.dor(i);
			else {
				let e = 1 - (1 - i) ** 3;
				a.grupp.rotation.x += e * Math.PI * .48;
			}
			if (s > 3800) {
				let i = o();
				e.scen.remove(a.grupp), e.scen.add(i.grupp), t.dod = i, r = n;
			}
		}
	};
}
ee();
