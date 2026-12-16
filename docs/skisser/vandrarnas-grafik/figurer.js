import { r as e, t } from "./GLTFLoader.js";
import { a as n, n as r, o as i, s as a, t as o } from "./rorelser.js";
import { At as s, C as c, Dt as l, J as u, K as d, M as f, Ot as p, S as m, U as h, _ as g, b as ee, bt as _, gt as te, h as v, kt as y, l as b, n as ne, o as re, p as ie, q as x, r as ae, rt as oe, v as S, vt as C, wt as se } from "./scen.js";
// src/modeller.ts
var w = /* @__PURE__ */ new Map();
function T(e, t = {}) {
	let n = new v(e), r = n.getHexString() + JSON.stringify(t), i = w.get(r);
	return i || (i = new u({
		color: n,
		flatShading: !0,
		emissive: t.emissive ?? 0,
		transparent: t.opacity !== void 0,
		opacity: t.opacity ?? 1,
		side: t.opacity === void 0 ? 0 : 2
	}), ce(i), w.set(r, i)), i;
}
function ce(e) {
	e.onBeforeCompile = (e) => {
		e.fragmentShader = e.fragmentShader.replace("#include <opaque_fragment>", "{\n        vec3 mV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);\n        float mKant = clamp(dot(normal, mV), 0.0, 1.0);\n        float mUpp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));\n        outgoingLight *= mix(0.3, 1.0, smoothstep(0.12, 0.6, mKant));\n        outgoingLight *= 1.0 - 0.4 * clamp(-mUpp, 0.0, 1.0);\n        outgoingLight += diffuseColor.rgb * 0.28 * smoothstep(0.45, 0.9, mUpp);\n      }\n      #include <opaque_fragment>");
	}, e.customProgramCacheKey = () => "malad";
}
function le(e) {
	let t = new x({
		color: 1446156,
		side: 1
	});
	return t.onBeforeCompile = (t) => {
		t.vertexShader = t.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n	transformed += normalize(normal) * " + e.toFixed(4) + ";");
	}, t.customProgramCacheKey = () => "kontur" + e, t;
}
var ue = le(.016), de = le(.016 / .7);
function fe(e) {
	let t = [];
	e.traverse((e) => {
		e instanceof d && !e.userData.kontur && e.material instanceof u && !e.material.transparent && t.push(e);
	}), t.forEach((e) => {
		let t;
		if (e instanceof C) {
			let n = new C(e.geometry, de);
			n.bind(e.skeleton, e.bindMatrix), n.frustumCulled = !1, t = n;
		} else t = new d(e.geometry, ue);
		t.userData.kontur = !0, e.add(t);
	});
}
function pe(e) {
	let t = "lys" + new v(e).getHexString(), n = w.get(t);
	return n || (n = new x({ color: e }), w.set(t, n)), n;
}
var me = /* @__PURE__ */ new Map();
function E(e, t) {
	let n = me.get(e);
	return n || (n = t(), n.name = e, me.set(e, n)), n;
}
function D(e, t, n = 0, r = 0, i = 0) {
	let a = new d(e, t);
	return a.position.set(n, r, i), a.castShadow = !0, a;
}
function he(e, t, n = 1) {
	let r = new m(), i = new m();
	i.add(D(E("sockel", () => new S(.45, .5, .09, 24)), T(3880755), 0, .045, 0)), i.add(D(E("sockelkant", () => new S(.505, .505, .035, 24)), T(t), 0, .03, 0)), i.add(D(E("sockeltopp", () => new S(.44, .44, .012, 24)), T(4866100), 0, .093, 0)), i.scale.setScalar(Math.max(.85, Math.min(1.6, n))), i.children.forEach((e) => e.receiveShadow = !0);
	let a = new m();
	return a.add(e.grupp), a.position.y = ge, r.add(i, a), r.userData.modell = a, fe(r), {
		grupp: r,
		steg: e.steg,
		dor: e.dor,
		gor: e.gor,
		klipp: e.klipp
	};
}
var ge = .1, _e = 11840924, ve = 7032622, ye = 10132114;
function O(e, t = !1) {
	let n = new v(e), r = {
		h: 0,
		s: 0,
		l: 0
	};
	return n.getHSL(r), t ? n.setHSL(r.h, r.s * .8, r.l * .72) : n.setHSL(r.h, r.s * .55, r.l * .62);
}
function be(e) {
	let t = new v(e), n = "kant" + t.getHexString(), r = w.get(n);
	if (!r) {
		let e = new u({
			color: t,
			flatShading: !0
		});
		e.onBeforeCompile = (e) => {
			e.fragmentShader = e.fragmentShader.replace("#include <opaque_fragment>", "{\n        vec3 mV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);\n        float mKant = clamp(dot(normal, mV), 0.0, 1.0);\n        float mUpp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));\n        outgoingLight *= mix(0.3, 1.0, smoothstep(0.12, 0.6, mKant));\n        outgoingLight *= 1.0 - 0.4 * clamp(-mUpp, 0.0, 1.0);\n        outgoingLight += diffuseColor.rgb * 0.28 * smoothstep(0.45, 0.9, mUpp);\n        vec3 kL = normalize((viewMatrix * vec4(-0.7, 0.45, -0.7, 0.0)).xyz);\n        float kKant = pow(1.0 - mKant, 2.0);\n        outgoingLight += vec3(0.55, 0.68, 0.95) * 1.15 * kKant * clamp(dot(normal, kL) + 0.35, 0.0, 1.0);\n      }\n      #include <opaque_fragment>");
		}, e.customProgramCacheKey = () => "maladKant", r = e, w.set(n, r);
	}
	return r;
}
function k(e, t, n = 0, r = 0, i = 0) {
	return D(e, t instanceof h ? t : be(t), n, r, i);
}
function xe(e, t, n = 10) {
	return E("lathe" + e, () => new f(t.map(([e, t]) => new y(e, t)), n));
}
function Se(e, t, n = 12) {
	return E("trasig" + e, () => {
		let e = new f(t.map(([e, t]) => new y(e, t)), n), r = e.attributes.position, i = t[0][1];
		for (let e = 0; e < r.count; e++) {
			if (r.getY(e) > i + .001) continue;
			let t = Math.atan2(r.getX(e), r.getZ(e));
			r.setY(e, r.getY(e) + Math.floor((t + Math.PI) * 6) % 3 * .05);
		}
		return e.computeVertexNormals(), e;
	});
}
function A(e, t, n, r, i = 8) {
	return E(`cyl${e}|${t}|${n}|${r}|${i}`, () => new S(t, n, r, i));
}
function j(e, t = 10) {
	return E(`klot${e}|${t}`, () => new _(e, t, Math.max(6, t - 3)));
}
function M(e, t, n) {
	return E(`låda${e}|${t}|${n}`, () => new b(e, t, n));
}
function N(e, t, n, r = !1) {
	return E(`kon${e}|${t}|${n}|${r}`, () => new g(e, t, n, 1, r));
}
function P(e, t, n, r, i = Math.PI * 2) {
	return E(`ring${e}|${t}|${n}|${r}|${i}`, () => new l(e, t, n, r, i));
}
function Ce(e, t, n, r, i = .15, a = .46, o = .5) {
	let s = new m();
	return s.position.set(n * .22, 1.08, 0), s.add(k(A("arm", .06, .05, a, 6), t, 0, -a / 2, 0)), s.add(k(j(.055, 6), _e, 0, -a - .02, 0)), s.rotation.set(-r, 0, n * i), e.armar.push({
		a: s,
		fram: -r,
		svang: o
	}), s;
}
function we() {
	let e = new m();
	return e.position.y = 1.36, e.scale.setScalar(.82), e.add(k(j(.17), _e)), e.add(k(j(.028, 5), 1709072, -.06, .02, .15), k(j(.028, 5), 1709072, .06, .02, .15)), e;
}
function Te(e, t, n = .56) {
	let r = O(4866104);
	[-1, 1].forEach((i) => {
		let a = new m();
		a.position.set(i * .1, n, 0), a.add(k(A("ben", .075, .065, n, 6), t, 0, -n / 2, 0)), a.add(k(M(.13, .07, .2), r, 0, -n + .035, .03)), e.g.add(a), e.ben.push(a);
	});
}
function Ee(e, t) {
	Te(e, O(4866104));
	let n = e.kropp;
	n.add(k(Se("vanlig", [
		[.34, .4],
		[.28, .65],
		[.2, .98],
		[.1, 1.14]
	]), t));
	let r = we();
	r.add(k(N(.23, .42, 10, !0), t, 0, .12, -.04), k(j(.2, 10), t, 0, .02, -.04)), n.add(r), [-1, 1].forEach((r) => n.add(Ce(e, t, r, .2, .18)));
}
var De = {
	legoknekt: "legoknekten",
	tjuv: "tjuven",
	ortkvinna: "ortkvinnan",
	kartritare: "kartritaren",
	ormtjusare: "ormtjusaren",
	pilgrim: "pilgrimen"
}, Oe = {
	krypare: "blekkryparen",
	yngel: "ormynglet",
	fjallvakt: "fjallvakten",
	gallgast: "gallgasten",
	benvaktare: "benvaktaren",
	fladdrare: "fladdrarna",
	fjallhund: "fjallhunden",
	ruvare: "ruvaren"
}, F = .7, I = .5, ke = " spel spelarfarg", L = (() => {
	let e = typeof document < "u" ? document.currentScript : null;
	return e && e.src ? new URL("modeller/", e.src).href : "iso/modeller/";
})(), R = /* @__PURE__ */ new Map(), z = /* @__PURE__ */ new Set(), B = [], V = null;
function Ae(e, t) {
	B.push(e), t && (L = t);
}
function je(e) {
	z.has(e) || (z.add(e), V ?? (V = new t()), V.load(L + e + ".glb", (t) => {
		Me(t), R.set(e, t), B.forEach((e) => e());
	}, void 0, (t) => console.warn("Figuren " + e + " kunde inte laddas, en vanlig form används", t)));
}
function Me(e) {
	let t = /* @__PURE__ */ new Map();
	e.scene.traverse((e) => {
		if (!(e instanceof d)) return;
		e.castShadow = !0, e.frustumCulled = !1;
		let n = e.material, r = t.get(n);
		r || (r = new u({
			name: n.name,
			map: n.map,
			normalMap: n.normalMap,
			normalScale: new y(I, I),
			color: n.color.clone(),
			emissive: n.emissive.clone(),
			emissiveIntensity: n.emissiveIntensity,
			transparent: n.transparent,
			opacity: n.opacity,
			depthWrite: n.depthWrite
		}), t.set(n, r)), e.material = r;
	});
}
function Ne(t, n, r, i = F) {
	let a = e(t.scene);
	a.scale.setScalar(i), Fe(a, r), a.traverse((e) => {
		if (e instanceof d && e.material.name.endsWith(ke)) {
			let t = e.material.clone();
			t.color.set(n), e.material = t;
		}
	});
	let o = new m();
	o.add(a);
	let s = new re(a), c = /* @__PURE__ */ new Map();
	t.animations.forEach((e) => {
		let t = s.clipAction(e);
		t.play(), t.setEffectiveWeight(+(e.name === "vila")), e.name !== "vila" && e.name !== "ga" && (t.paused = !0), c.set(e.name, t);
	});
	let l = new Map([...c.keys()].map((e) => [e, +(e === "vila")])), u = (e, t) => {
		let n = c.get(e);
		n && (n.time = Math.max(0, Math.min(1, t)) * n.getClip().duration * .999);
	}, f = -1, p = "", h = !1;
	return {
		grupp: o,
		klipp: (e) => c.has(e),
		steg(e, t) {
			let n = f < 0 ? 0 : Math.min(.1, Math.max(0, (e - f) / 1e3));
			if (f = e, h) return;
			let r = p && c.has(p) ? p : t && c.has("ga") ? "ga" : "vila", i = Math.min(1, n / .15);
			c.forEach((e, t) => {
				let n = l.get(t) + (+(t === r) - l.get(t)) * i;
				l.set(t, n), e.setEffectiveWeight(n);
			}), s.update(n);
		},
		gor(e, t) {
			c.has(e) && (u(e, t), p = t >= 1 ? "" : e);
		},
		dor(e) {
			e <= 0 || !c.has("dod") || (h = !0, c.forEach((e, t) => e.setEffectiveWeight(+(t === "dod"))), u("dod", e), s.update(0));
		}
	};
}
var Pe = [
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
function Fe(e, t) {
	if (!t.length) return;
	e.updateMatrixWorld(!0);
	let n = new m();
	t.forEach((e) => Re(n, e)), [...n.children].forEach((t) => {
		let n = Pe.find((e) => e.nar(t.position)), r = e.getObjectByName(n.ben);
		if (!r) return;
		let i = new s(...n.vid), a = new s().setFromMatrixPosition(r.matrixWorld);
		t.position.sub(i).multiplyScalar(n.skala ?? 1).add(a), t.scale.multiplyScalar(n.skala ?? 1), t.updateMatrixWorld(!0), r.attach(t);
	});
}
function Ie(e, t, n = []) {
	let r = De[e];
	r && je(r);
	let i = r ? R.get(r) : void 0;
	if (i) return Ne(i, t, n);
	let a = new m(), o = new m(), s = {
		g: new m(),
		kropp: o,
		ben: [],
		armar: []
	};
	s.g.scale.set(.9, 1.1, .9), s.g.rotation.x = .07, s.g.add(o), a.add(s.g), Ee(s, O(t, !0));
	let c = o.rotation.x;
	return n.forEach((e) => Re(o, e, .04)), {
		grupp: a,
		steg(e, t) {
			let n = t ? Math.sin(e / 115) : 0;
			s.ben.forEach((e, t) => e.rotation.x = (t ? -n : n) * .6), s.armar.forEach(({ a: e, fram: t, svang: r }, i) => e.rotation.x = t + (i % 2 ? n : -n) * r), o.position.y = t ? Math.abs(n) * .04 : Math.sin(e / 800) * .01, o.rotation.x = c + (t ? .05 : 0);
		},
		gor(e, t, n) {
			Le(s, e, t, n);
		}
	};
}
function Le(e, t, n, r) {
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
function Re(e, t, n = 0) {
	let r = (t, r, i, a, o = 0, s = 0, c = 0) => {
		t.position.set(r, i, a + Math.sign(a) * n), t.rotation.set(o, s, c), e.add(t);
	};
	switch (t) {
		case "rep":
			r(D(E("repring", () => new l(.1, .03, 4, 10)), T(10123850)), -.27, .6, .06, 0, Math.PI / 2, 0);
			break;
		case "amulett":
			r(D(E("amulett", () => new oe(.06, 0)), T(6271136, { emissive: 666148 })), 0, .9, .23);
			break;
		case "veke":
			r(D(E("veke", () => new S(.02, .02, .16, 5)), T(15788760)), .16, .6, .25, 0, 0, .4);
			break;
		case "skold":
			r(D(E("ryggsköld", () => new S(.24, .24, .05, 8)), T(6967344)), 0, .86, -.3, Math.PI / 2, 0, 0);
			break;
		case "vaska":
			r(D(E("väska", () => new b(.12, .18, .2)), T(8018484)), .3, .56, 0);
			break;
		case "kompass":
			r(D(E("kompass", () => new S(.06, .06, .025, 10)), T(13214287)), 0, .62, .27, Math.PI / 2, 0, 0);
			break;
		case "rokpulver":
			r(D(E("pung", () => new c(.07, 0)), T(9079434)), -.24, .55, .14);
			break;
		case "spegel":
			r(D(E("skärva", () => new se(.07, 0)), T(14214898, { emissive: 1713712 })), .2, .66, .22);
			break;
		case "kastkniv":
			r(D(E("kniv", () => new b(.03, .2, .04)), T(ye)), -.12, .6, .27, 0, 0, .5);
			break;
		case "benlur":
			r(D(E("benlur", () => new l(.09, .025, 5, 10, Math.PI)), T(15261900)), -.22, .62, .18, 0, 0, .6);
			break;
		case "flojt":
			r(D(E("flöjt", () => new S(.025, .025, .36, 6)), T(ve)), .08, .95, -.27, 0, 0, .8);
			break;
		case "timglas": {
			let e = new m(), t = T(15261900), n = E("timglaskon", () => new g(.05, .07, 6)), i = D(n, t, 0, .035, 0);
			i.rotation.x = Math.PI, e.add(i, D(n, t, 0, -.035, 0)), r(e, -.28, .62, .06);
			break;
		}
		case "svart_parla":
			r(D(E("pärla", () => new _(.055, 10, 8)), T(1381658)), .1, .88, .23);
			break;
		case "mynt_hal":
			r(D(E("myntring", () => new l(.05, .02, 4, 10)), T(15251530)), -.1, .88, .23);
			break;
		case "rostkrona": {
			let e = new m(), t = T(10506797);
			e.add(D(E("kronring", () => new S(.15, .16, .08, 8, 1, !0)), t));
			for (let n = 0; n < 5; n++) {
				let r = n / 5 * Math.PI * 2;
				e.add(D(E("kronudd", () => new g(.03, .08, 4)), t, Math.sin(r) * .15, .08, Math.cos(r) * .15));
			}
			r(e, 0, 1.46, 0);
			break;
		}
	}
}
function H(e) {
	return 1 - (1 - Math.min(1, Math.max(0, e))) ** 3;
}
var ze = new v(16726554), U = 15261896;
function W(e, t = !1) {
	let n = new v(e);
	t && n.lerp(new v(6969920), .25);
	let r = {
		h: 0,
		s: 0,
		l: 0
	};
	return n.getHSL(r), n.setHSL(r.h, r.s * .5, r.l * (t ? .4 : .45));
}
function G(e, t) {
	return new d(j(t * 1.3, 6), pe(new v(e).lerp(ze, .35)));
}
function K(e, t, n, r, i, a, o = .16, s = .035) {
	let c = k(N(s, o, 4), e, t, n, r);
	return c.rotation.set(i, 0, a), c;
}
function Be(e, t, n, r, i) {
	let a = k(A("stav", r, n, e.distanceTo(t), 5), i);
	return a.position.copy(e).add(t).multiplyScalar(.5), a.quaternion.setFromUnitVectors(new s(0, 1, 0), t.clone().sub(e).normalize()), a;
}
var q = (e, t, n) => new s(e, t, n);
function J(e, t, n, r, i) {
	let a = new m();
	a.position.copy(e);
	let o = t.clone().sub(e), s = n.clone().sub(e);
	return a.add(Be(q(0, 0, 0), o, r, r * .8, i), Be(o, s, r * .8, r * .35, i), k(j(r * .9, 5), i, o.x, o.y, o.z)), a;
}
function Ve(e, t, n) {
	let r = Oe[e];
	r && je(r);
	let i = r ? R.get(r) : void 0;
	return i ? Ne(i, "", [], He) : Ue(n || e, t);
}
var He = F;
function Ue(e, t) {
	let n = Ge[e];
	if (!n) return null;
	let r = new m(), i = n(r, new v(t || We[e]));
	r.scale.setScalar(1.12), r.rotation.x = .1;
	let a = new m();
	return a.add(r), {
		grupp: a,
		steg: i.steg,
		dor: i.dor,
		gor: i.gor && ((e, t, n) => i.gor.call(i, e, t, n))
	};
}
var We = {
	krypare: 14209215,
	yngel: 7176256,
	fjallvakt: 6457727,
	gallgast: 9095039,
	benvaktare: 15261900
}, Ge = {
	krypare(e, t) {
		let n = W(t, !0), r = W(t.clone().multiplyScalar(.88), !0), i = new m();
		e.add(i), [
			[
				.3,
				.32,
				-.32
			],
			[
				.26,
				.34,
				.02
			],
			[
				.18,
				.3,
				.3
			]
		].forEach(([e, t, r]) => i.add(k(E("kryparled" + e, () => new _(e, 10, 7).scale(1, .62, 1.1)), n, 0, t, r))), [-.18, .12].forEach((e) => {
			let t = k(P(.22, .03, 4, 10, Math.PI), r, 0, .32, e);
			t.rotation.y = Math.PI / 2, i.add(t);
		}), [-1, 1].forEach((e) => {
			let n = k(N(.035, .2, 4), W(t.clone().multiplyScalar(.8), !0), e * .07, .24, .48);
			n.rotation.set(Math.PI / 2, 0, -e * .5), i.add(n);
		}), i.add(k(E("kryparmun", () => new _(.09, 8, 6).scale(1, .6, .6)), 1705990, 0, .24, .47));
		for (let e = -2; e <= 2; e++) i.add(K(W(U), e * .035, .27, .5, Math.PI, 0, .07, .014));
		for (let e = 0; e < 6; e++) i.add(K(W(9076848), 0, .5, -.38 + e * .13, -.3, 0, .12, .02));
		let a = [];
		for (let t = 0; t < 4; t++) {
			let r = -.3 + t * .2, i = (t - 1.5) * .35;
			[-1, 1].forEach((o) => {
				let s = J(q(o * .18, .34, r), q(o * .42, .6, r + i * .25), q(o * .6, 0, r + i * .45), .04, n);
				e.add(s), a.push({
					b: s,
					i: t,
					s: o
				});
			});
		}
		return {
			steg(e, t) {
				let n = t ? 50 : 160;
				a.forEach(({ b: r, i, s: a }) => {
					r.rotation.y = Math.sin(e / n + i * 1.6 + (a > 0 ? Math.PI : 0)) * (t ? .25 : .05), r.rotation.z = 0;
				}), i.position.y = t ? 0 : Math.sin(e / 600) * .01;
			},
			dor(e) {
				let t = H(e);
				i.position.y = -.16 * t, a.forEach(({ b: e, s: n }) => {
					e.position.y = .34 - .16 * t, e.rotation.y = 0, e.rotation.z = n * 1.5 * t;
				});
			},
			gor(e, t) {
				let n = Math.sin(Math.PI * t);
				e === "upp" ? this.dor(1 - t) : e === "anfall" ? (i.rotation.x = -.5 * n, a.forEach(({ b: e, i: t, s: r }) => {
					t === 3 && (e.rotation.z = -r * .9 * n);
				})) : e === "traffad" && (i.scale.set(1 - .12 * n, 1, 1 - .12 * n), a.forEach(({ b: e, s: t }) => e.rotation.z = t * .5 * n));
			}
		};
	},
	yngel(e, t) {
		let n = W(t.clone().multiplyScalar(1.25)), r = W(t.clone().lerp(new v(14209168), .6));
		e.add(k(xe("damm", [
			[.56, 0],
			[.45, .08],
			[.22, .14],
			[0, .16]
		], 12), W(11049080)));
		let i = k(P(.34, .11, 6, 16, Math.PI * 1.7), n, 0, .16, 0);
		i.rotation.x = Math.PI / 2, e.add(i);
		let a = new m();
		e.add(a);
		let o = (e) => new ie(e.map(([e, t, n]) => q(e, t, n)));
		a.add(k(E("yngelhals", () => new p(o([
			[
				.34,
				.16,
				0
			],
			[
				.3,
				.45,
				.18
			],
			[
				.05,
				.75,
				.1
			],
			[
				0,
				1,
				-.05
			],
			[
				.05,
				1.22,
				.05
			]
		]), 24, .1, 8)), n)), a.add(k(E("yngelbuk", () => new p(o([
			[
				.36,
				.3,
				.12
			],
			[
				.2,
				.62,
				.22
			],
			[
				.06,
				.95,
				.07
			],
			[
				.07,
				1.15,
				.12
			]
		]), 16, .05, 6)), r));
		let s = new m();
		s.position.set(.05, 1.28, .1), s.rotation.x = .35, s.add(k(E("yngelnacke", () => new _(.24, 10, 7).scale(1, 1.15, .25)), n, 0, -.08, -.08)), s.add(k(E("yngelhuvud", () => new _(.14, 8, 6).scale(1, .6, 1.5)), n, 0, 0, .08)), [-1, 1].forEach((e) => s.add(G(16763955, .035).translateX(e * .08).translateY(.05).translateZ(.17))), s.add(k(M(.16, .03, .2), 2754566, 0, -.06, .14)), [-1, 1].forEach((e) => s.add(K(W(U), e * .05, -.08, .2, Math.PI, 0, .1, .018)));
		let c = k(M(.02, .01, .16), 9052192, 0, -.03, .3);
		return s.add(c), a.add(s), {
			steg(e) {
				a.rotation.y = Math.sin(e / 650) * .18, s.position.y = 1.28 + Math.sin(e / 400) * .03, c.visible = Math.sin(e / 300) > .3;
			},
			dor(e) {
				let t = H(e);
				a.scale.y = 1 - .8 * t, s.rotation.x = .35 + 1.1 * t, c.visible = !1;
			},
			gor(e, t) {
				let n = Math.sin(Math.PI * t);
				if (e === "upp") this.dor(1 - t), a.rotation.y += (1 - t) * 2.5;
				else if (e === "anfall") {
					let e = t < .45 ? t / .45 : 0, n = t < .45 ? 0 : Math.sin(Math.PI * (t - .45) / .55);
					a.rotation.x = -.35 * e + .55 * n, s.position.z = .1 + .15 * n, c.visible = !1;
				} else e === "traffad" && (a.rotation.y = Math.sin(t * Math.PI * 3) * .4 * n);
			}
		};
	},
	fjallvakt(e, t) {
		let n = W(t.clone().multiplyScalar(1.3)), r = W(t.clone().multiplyScalar(.8)), i = W(12633280), a = W(2761760), o = new m();
		e.add(o);
		let s = [-1, 1].map((t) => {
			let n = new m();
			return n.position.set(t * .1, .5, 0), n.add(k(A("vaktben", .075, .065, .5, 6), r, 0, -.25, 0), k(M(.13, .07, .2), r, 0, -.465, .03)), e.add(n), n;
		});
		for (let e = 0; e < 5; e++) o.add(k(N(.34 - e * .035, .2, 10, !0), e % 2 ? n : r, 0, .6 + e * .13, 0));
		o.add(k(E("vaktaxlar", () => new _(.2, 8, 6).scale(1.2, .6, 1)), n, 0, 1.12, 0)), [-1, 1].forEach((e) => {
			for (let t = 0; t < 3; t++) o.add(K(a, e * (.22 + t * .06), 1.2 - t * .03, -.02, 0, -e * (.5 + t * .25)));
		});
		let c = new m();
		c.position.y = 1.36, c.add(k(E("vakthjälm", () => new _(.17, 10, 7).scale(1, .9, 1.45)), i, 0, 0, .05)), c.add(k(M(.04, .16, .42), n, 0, .16, -.02));
		for (let e = 0; e < 4; e++) c.add(K(a, 0, .2, -.15 + e * .1, -.2, 0, .12, .025));
		[-1, 1].forEach((e) => c.add(G(16763972, .03).translateX(e * .08).translateZ(.2))), o.add(c);
		let l = new m();
		l.position.set(-.22, 1.08, 0), l.add(k(A("vaktarm", .06, .05, .46, 6), r, 0, -.23, 0)), l.rotation.set(-.4, 0, -.08);
		let u = new m();
		u.position.set(0, -.4, .06), u.rotation.x = -.15, u.add(k(E("vaktsköld", () => {
			let e = new te();
			return e.moveTo(0, .45), e.lineTo(.24, .3), e.lineTo(.2, -.2), e.lineTo(0, -.42), e.lineTo(-.2, -.2), e.lineTo(-.24, .3), e.closePath(), new ee(e, {
				depth: .05,
				bevelEnabled: !1
			});
		}), r));
		for (let e = 0; e < 3; e++) for (let t = 0; t < 3; t++) u.add(K(n, -.11 + t * .11, .22 - e * .2, .07, Math.PI, 0, .1, .06));
		l.add(u);
		let d = new m();
		d.position.set(.22, 1.08, 0), d.add(k(A("vaktarm", .06, .05, .46, 6), r, 0, -.23, 0)), d.rotation.set(-.12, 0, .15);
		let f = new m();
		return f.position.set(0, -.48, .02), f.add(k(A("vaktspjut", .025, .025, 2, 5), W(10121288), 0, .5, 0)), f.add(k(E("spjutudd", () => new _(.07, 6, 6).scale(.6, 2.2, .25)), i, 0, 1.58, 0)), d.add(f), o.add(l, d), {
			steg(e, t) {
				let n = t ? Math.sin(e / 140) : 0;
				s[0].rotation.x = n * .45, s[1].rotation.x = -n * .45, o.position.y = t ? Math.abs(n) * .03 : Math.sin(e / 900) * .008;
			},
			dor(t) {
				let n = H(t);
				e.rotation.x = .1 - n * Math.PI * .47, e.position.y = n * .3, l.rotation.z = -.08 - 1.2 * n, u.position.y = -.4 - .3 * n;
			},
			gor(t, n) {
				let r = Math.sin(Math.PI * n);
				if (t === "upp") {
					let t = Math.sin(n * Math.PI * 2);
					e.position.z = -.9 * (1 - H(n)), s[0].rotation.x = t * .5, s[1].rotation.x = -t * .5, o.position.y = Math.abs(t) * .05;
				} else t === "anfall" ? (d.rotation.x = -.12 - 1.3 * r, f.position.z = .02 + .25 * r) : (t === "traffad" || t === "garden") && (l.rotation.x = -.4 - .5 * r);
			}
		};
	},
	gallgast(e, t) {
		let n = new u({
			color: W(t.clone().multiplyScalar(1.2)),
			emissive: 2379818,
			transparent: !0,
			opacity: .72,
			flatShading: !0
		});
		ce(n);
		let r = null, i = new m();
		i.position.y = .16, e.add(i), i.add(D(E("gastkåpa", () => {
			let e = new g(.42, 1.25, 14, 3, !0), t = e.attributes.position;
			for (let e = 0; e < t.count; e++) if (t.getY(e) < -.6) {
				let n = Math.atan2(t.getX(e), t.getZ(e));
				t.setY(e, t.getY(e) + (Math.floor((n + Math.PI) * 14 / (Math.PI * 2)) % 2 ? .16 : 0));
			}
			return e.computeVertexNormals(), e;
		}), n, 0, .62, 0)), i.add(D(N(.22, .4, 10, !0), n, 0, 1.38, -.02)), i.add(new d(j(.13, 8), pe(793102)).translateY(1.28).translateZ(.04)), [-1, 1].forEach((e) => i.add(G(14745536, .035).translateX(e * .06).translateY(1.3).translateZ(.15)));
		let a = [-1, 1].map((e) => {
			let t = new m();
			t.position.set(e * .24, 1, .12);
			let r = D(N(.09, .45, 6, !0), n);
			r.rotation.x = Math.PI / 2 + .7, t.add(r);
			for (let e = -1; e <= 1; e++) t.add(K(W(13164728), e * .04, -.12, .2, Math.PI / 2 + .9, 0, .16, .016));
			return i.add(t), t;
		});
		i.add(k(A("gastbälte", .3, .31, .05, 12), W(6967344), 0, .75, 0), k(M(.08, .08, .02), W(13213760), 0, .75, .31));
		let o = k(M(.04, .3, .012), W(10528928), .28, .58, .12);
		return o.rotation.z = .25, i.add(o, k(M(.16, .03, .04), W(5917240), .25, .73, .12)), {
			steg(e) {
				i.position.y = .16 + Math.sin(e / 500) * .05, a.forEach((t, n) => t.rotation.x = Math.sin(e / 420 + n) * .12);
			},
			dor(e) {
				if (!r) {
					let e = n.clone();
					e.onBeforeCompile = n.onBeforeCompile, r = e, i.traverse((t) => {
						t instanceof d && t.material === n && (t.material = e);
					});
				}
				let t = H(e);
				i.position.y = .16 + t * .9, r.opacity = .72 * (1 - t), i.traverse((e) => {
					e instanceof d && e.material !== r && (e.visible = t < .5);
				});
			},
			gor(e, t, n) {
				let r = Math.sin(Math.PI * t);
				e === "upp" ? this.dor(1 - t) : e === "anfall" ? (i.position.z = .35 * r, i.scale.set(1 - .25 * r, 1 + .1 * r, 1 - .25 * r), a.forEach((e) => e.rotation.x = -.6 * r)) : e === "traffad" && (i.visible = r < .05 || Math.sin(n / 30) > -.6 * r, i.position.x = Math.sin(n / 25) * .05 * r), e !== "traffad" && (i.visible = !0);
			}
		};
	},
	benvaktare(e, t) {
		let n = W(t, !0), r = [-1, 1].map((t) => {
			let r = J(q(t * .12, .62, 0), q(t * .16, .34, .1), q(t * .14, .02, .02), .045, n);
			return e.add(r), r;
		});
		e.add(k(E("höft", () => new _(.14, 6, 6).scale(1.4, .6, 1)), n, 0, .62, 0));
		for (let t = 0; t < 9; t++) e.add(k(j(.06, 5), n, 0, .7 + t * .09, -.14 + Math.sin(t / 3) * .04));
		for (let t = 0; t < 5; t++) {
			let r = k(P(.3 - Math.abs(t - 1.5) * .03, .028, 4, 14, Math.PI * 1.45), n, 0, .82 + t * .1, -.1);
			r.rotation.set(Math.PI / 2 - .25, 0, Math.PI * .5 - Math.PI * .725), e.add(r);
		}
		for (let t = 0; t < 7; t++) e.add(K(n, 0, .78 + t * .1, -.24, -1.2, 0, .16, .025));
		let i = new m();
		i.position.set(0, 1.42, .02), i.rotation.x = .25, i.add(k(E("skalle", () => new _(.15, 8, 6).scale(1, .9, 1.5)), n, 0, 0, .04)), i.add(k(M(.16, .05, .28), n, 0, -.1, .12)), [-1, 1].forEach((e) => i.add(G(16738890, .035).translateX(e * .07).translateY(.03).translateZ(.18))), e.add(i);
		for (let t = -2; t <= 2; t++) e.add(K(W(U), t * .035, 1.3, .2, Math.PI + .25, 0, .07, .013));
		let a = [-1, 1].map((t) => {
			let r = J(q(t * .3, 1.22, -.05), q(t * .4, .88, .12), q(t * .34, .6, .26), .035, n);
			for (let e = -1; e <= 1; e++) r.add(K(n, t * .04 + e * .04, -.67, .35, 2.4, 0, .14, .018));
			return e.add(r), r;
		}), o = null;
		return {
			steg(e, t) {
				let n = t ? Math.sin(e / 130) : 0;
				r[0].rotation.x = n * .5, r[1].rotation.x = -n * .5, a.forEach((t, n) => t.rotation.x = Math.sin(e / 600 + n * 2) * .12), i.rotation.z = Math.sin(e / 800) * .06;
			},
			dor(t) {
				o || (o = e.children.map((e) => ({
					o: e,
					p: e.position.clone(),
					r: e.rotation.clone()
				}))), o.forEach(({ o: e, p: n, r }, i) => {
					let a = H(t * 1.4 - n.y / 1.7 * .4), o = i * 2.39;
					e.position.set(n.x + Math.cos(o) * .22 * a, n.y + (.06 + i % 3 * .04 - n.y) * a, n.z + Math.sin(o) * .22 * a), e.rotation.set(r.x + Math.PI / 2 * a, r.y + o * a, r.z + .6 * Math.sin(o) * a);
				});
			},
			gor(e, t) {
				let n = Math.sin(Math.PI * t);
				if (e === "upp") this.dor(1 - t);
				else if (e === "anfall") {
					let e = t < .5 ? t / .5 : 1 - (t - .5) / .5;
					a.forEach((r) => r.rotation.x = -1.6 * e + .4 * (t > .5 ? n : 0));
				} else e === "traffad" && (i.position.y = 1.42 + .12 * n, a.forEach((e, t) => e.position.x = (t ? 1 : -1) * (.3 + .1 * n)));
			}
		};
	}
}, Y = "#ffcc66", Ke = 1300, qe = [
	"rostkrona",
	"skold",
	"amulett",
	"kompass",
	"vaska",
	"rep"
], Je = [
	"anfall",
	"traffad",
	"garden",
	"ta",
	"sok",
	"drick",
	"fast"
], Ye = [
	"upp",
	"anfall",
	"traffad",
	"garden"
], Xe = {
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
		storlek: .55
	},
	fjallhund: {
		form: "krypare",
		farg: "#6a7a58",
		storlek: .8
	},
	ruvare: {
		form: "yngel",
		farg: "#7a6040",
		storlek: 1.4
	}
}, Ze = "#7a2418", X = 900, Qe = 1.9, $e = 1600, Z = (e) => document.getElementById(e), Q = Z("f-klass"), $ = () => Q ? Q.value : "legoknekt", et = () => $().startsWith("v:");
function tt(e) {
	let t = [{
		slag: "vila",
		ms: X
	}, {
		slag: "ga",
		ms: $e
	}];
	return e.forEach((e) => t.push({
		slag: e,
		ms: o[e] || 900
	}, {
		slag: "vila",
		ms: X
	})), t;
}
var nt = tt(Je), rt = tt(Ye), it = (e) => e.reduce((e, t) => e + t.ms, 0);
function at(e) {
	let t = et() ? rt : nt, n = e % it(t);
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
function ot(e, t, n, i) {
	let a = e.grupp;
	if (a.position.set(i * Qe, 0, -i * Qe), a.rotation.set(0, Math.PI / 4, 0), e.steg(t, n === "ga"), n === "vila" || n === "ga") return;
	let o = at(t).f;
	e.klipp?.(n) || r(a, n, o, t), e.gor?.(n, o, t), o > .97 && e.gor?.(n, 1, t);
}
var st = Z("f-drag"), ct = Z("f-slag");
if (st) {
	let e = ae(st, 960, 420, 104, new s(0, .8, 0)), t = null, r = 0, o = () => {
		let e = $();
		if (!e.startsWith("v:")) return Ie(e, Y, qe);
		let t = e.slice(2), n = Xe[t], r = Ve(t, n.farg, n.form);
		return r.grupp.scale.setScalar(n.storlek), he(r, Ze, n.storlek);
	}, c = () => {
		t && [
			t.glb,
			t.kod,
			t.dod
		].forEach((t) => e.scen.remove(t.grupp));
		let s = $(), c;
		if (s.startsWith("v:")) {
			let e = Xe[s.slice(2)], t = a(e.form || s.slice(2), e.farg);
			t.grupp.scale.setScalar(e.storlek), c = n(t, Ze, e.storlek);
		} else c = n(i(s, Y, qe), Y);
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
	Ae(c, "../../web/iso/modeller/"), c(), Q?.addEventListener("change", c), e.rita = (n) => {
		if (!t) return;
		let { slag: i } = at(n);
		ct && (ct.textContent = i), ot(t.glb, n, i, -1), ot(t.kod, n, i, 1);
		let a = t.dod;
		a.grupp.position.set(0, 0, 0), a.grupp.rotation.set(0, Math.PI / 4, 0), r < 0 && (r = n);
		let s = (n - r) % 3900;
		if (s < 1300) a.steg(n, !1);
		else {
			let i = Math.min(1, (s - 1300) / Ke);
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
ne();
