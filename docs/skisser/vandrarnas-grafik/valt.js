import { Ct as e, Dt as t, Et as n, G as r, H as i, K as a, Ot as o, S as s, _ as c, c as l, f as u, g as d, ht as f, j as p, kt as m, m as h, n as ee, nt as te, q as g, r as _, x as v, y as ne, yt as y } from "./scen.js";
// src/modeller.ts
var b = /* @__PURE__ */ new Map();
function x(e, t = {}) {
	let n = new h(e), r = n.getHexString() + JSON.stringify(t), i = b.get(r);
	return i || (i = new g({
		color: n,
		flatShading: !0,
		emissive: t.emissive ?? 0,
		transparent: t.opacity !== void 0,
		opacity: t.opacity ?? 1,
		side: t.opacity === void 0 ? 0 : 2
	}), S(i), b.set(r, i)), i;
}
function S(e) {
	e.onBeforeCompile = (e) => {
		e.fragmentShader = e.fragmentShader.replace("#include <opaque_fragment>", "{\n        vec3 mV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);\n        float mKant = clamp(dot(normal, mV), 0.0, 1.0);\n        float mUpp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));\n        outgoingLight *= mix(0.3, 1.0, smoothstep(0.12, 0.6, mKant));\n        outgoingLight *= 1.0 - 0.4 * clamp(-mUpp, 0.0, 1.0);\n        outgoingLight += diffuseColor.rgb * 0.28 * smoothstep(0.45, 0.9, mUpp);\n      }\n      #include <opaque_fragment>");
	}, e.customProgramCacheKey = () => "malad";
}
var C = new a({
	color: 1446156,
	side: 1
});
C.onBeforeCompile = (e) => {
	e.vertexShader = e.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n	transformed += normalize(normal) * 0.016;");
};
function re(e) {
	let t = [];
	e.traverse((e) => {
		e instanceof r && e.material instanceof g && !e.material.transparent && t.push(e);
	}), t.forEach((e) => {
		let t = new r(e.geometry, C);
		t.userData.kontur = !0, e.add(t);
	});
}
function w(e) {
	let t = "lys" + new h(e).getHexString(), n = b.get(t);
	return n || (n = new a({ color: e }), b.set(t, n)), n;
}
var ie = /* @__PURE__ */ new Map();
function T(e, t) {
	let n = ie.get(e);
	return n || (n = t(), n.name = e, ie.set(e, n)), n;
}
function E(e, t, n = 0, i = 0, a = 0) {
	let o = new r(e, t);
	return o.position.set(n, i, a), o.castShadow = !0, o;
}
function D(e, t, n = 1) {
	let r = new v(), i = new v();
	i.add(E(T("sockel", () => new c(.45, .5, .09, 24)), x(3880755), 0, .045, 0)), i.add(E(T("sockelkant", () => new c(.505, .505, .035, 24)), x(t), 0, .03, 0)), i.add(E(T("sockeltopp", () => new c(.44, .44, .012, 24)), x(4866100), 0, .093, 0)), i.scale.setScalar(Math.max(.85, Math.min(1.6, n))), i.children.forEach((e) => e.receiveShadow = !0);
	let a = new v();
	return a.add(e.grupp), a.position.y = ae, r.add(i, a), r.userData.modell = a, re(r), {
		grupp: r,
		steg: e.steg,
		dor: e.dor
	};
}
var ae = .1, O = 11840924, oe = 7032622, se = 10132114;
function k(e, t = !1) {
	let n = new h(e), r = {
		h: 0,
		s: 0,
		l: 0
	};
	return n.getHSL(r), t ? n.setHSL(r.h, r.s * .8, r.l * .72) : n.setHSL(r.h, r.s * .55, r.l * .62);
}
function ce(e) {
	let t = new h(e), n = "kant" + t.getHexString(), r = b.get(n);
	if (!r) {
		let e = new g({
			color: t,
			flatShading: !0
		});
		e.onBeforeCompile = (e) => {
			e.fragmentShader = e.fragmentShader.replace("#include <opaque_fragment>", "{\n        vec3 mV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);\n        float mKant = clamp(dot(normal, mV), 0.0, 1.0);\n        float mUpp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));\n        outgoingLight *= mix(0.3, 1.0, smoothstep(0.12, 0.6, mKant));\n        outgoingLight *= 1.0 - 0.4 * clamp(-mUpp, 0.0, 1.0);\n        outgoingLight += diffuseColor.rgb * 0.28 * smoothstep(0.45, 0.9, mUpp);\n        vec3 kL = normalize((viewMatrix * vec4(-0.7, 0.45, -0.7, 0.0)).xyz);\n        float kKant = pow(1.0 - mKant, 2.0);\n        outgoingLight += vec3(0.55, 0.68, 0.95) * 1.15 * kKant * clamp(dot(normal, kL) + 0.35, 0.0, 1.0);\n      }\n      #include <opaque_fragment>");
		}, e.customProgramCacheKey = () => "maladKant", r = e, b.set(n, r);
	}
	return r;
}
function A(e, t, n = 0, r = 0, a = 0) {
	return E(e, t instanceof i ? t : ce(t), n, r, a);
}
function j(e, t, n = 10) {
	return T("lathe" + e, () => new p(t.map(([e, t]) => new o(e, t)), n));
}
function M(e, t, n = 12) {
	return T("trasig" + e, () => {
		let e = new p(t.map(([e, t]) => new o(e, t)), n), r = e.attributes.position, i = t[0][1];
		for (let e = 0; e < r.count; e++) {
			if (r.getY(e) > i + .001) continue;
			let t = Math.atan2(r.getX(e), r.getZ(e));
			r.setY(e, r.getY(e) + Math.floor((t + Math.PI) * 6) % 3 * .05);
		}
		return e.computeVertexNormals(), e;
	});
}
function N(e, t, n, r, i = 8) {
	return T(`cyl${e}|${t}|${n}|${r}|${i}`, () => new c(t, n, r, i));
}
function P(e, t = 10) {
	return T(`klot${e}|${t}`, () => new y(e, t, Math.max(6, t - 3)));
}
function F(e, t, n) {
	return T(`låda${e}|${t}|${n}`, () => new l(e, t, n));
}
function I(e, t, n, r = !1) {
	return T(`kon${e}|${t}|${n}|${r}`, () => new d(e, t, n, 1, r));
}
function L(e, t, r, i, a = Math.PI * 2) {
	return T(`ring${e}|${t}|${r}|${i}|${a}`, () => new n(e, t, r, i, a));
}
function R(e, t, n, r, i = .15, a = .46, o = .5) {
	let s = new v();
	return s.position.set(n * .22, 1.08, 0), s.add(A(N("arm", .06, .05, a, 6), t, 0, -a / 2, 0)), s.add(A(P(.055, 6), O, 0, -a - .02, 0)), s.rotation.set(-r, 0, n * i), e.armar.push({
		a: s,
		fram: -r,
		svang: o
	}), s;
}
function z() {
	let e = new v();
	return e.position.y = 1.36, e.scale.setScalar(.82), e.add(A(P(.17), O)), e.add(A(P(.028, 5), 1709072, -.06, .02, .15), A(P(.028, 5), 1709072, .06, .02, .15)), e;
}
function B(e, t, n = .56) {
	let r = k(4866104);
	[-1, 1].forEach((i) => {
		let a = new v();
		a.position.set(i * .1, n, 0), a.add(A(N("ben", .075, .065, n, 6), t, 0, -n / 2, 0)), a.add(A(F(.13, .07, .2), r, 0, -n + .035, .03)), e.g.add(a), e.ben.push(a);
	});
}
var V = {
	morkt: k(4866104),
	lader: k(9069632),
	tra: k(10121288),
	jarn: k(11580598),
	linne: k(15656140),
	ort: k(6261310),
	guld: k(13213760)
}, le = {
	legoknekt(e, t, n) {
		B(e, V.lader);
		let r = e.kropp;
		r.add(A(j("lk", [
			[.26, .5],
			[.2, 1],
			[.16, 1.12],
			[.1, 1.16]
		]), V.jarn)), r.add(A(M("lk", [
			[.36, .42],
			[.3, .6],
			[.22, .95],
			[.17, 1.12],
			[.1, 1.16]
		]), t)), r.add(A(F(.06, .4, .02), V.linne, 0, .78, .3), A(F(.24, .06, .02), V.linne, 0, .84, .29));
		let i = z();
		i.add(A(T("järnhatt", () => new y(.19, 10, 7).scale(1, .8, 1)), V.jarn, 0, .06, 0)), i.add(A(N("brätte", .33, .33, .03, 14), V.jarn, 0, .04, 0)), r.add(i);
		let a = R(e, V.jarn, 1, .35), o = new v();
		o.position.set(0, -.5, .02), o.rotation.x = .45, o.add(A(F(.05, .62, .015), k(13159632), 0, .36, 0), A(F(.2, .035, .05), V.morkt, 0, .05, 0), A(N("fäste", .025, .025, .12, 5), V.lader, 0, -.02, 0)), a.add(o);
		let s = R(e, V.jarn, -1, .55, .12, .46, .1), c = new v();
		c.position.set(.02, -.4, .04), c.rotation.x = Math.PI / 2 - .9, c.add(A(N("sköld", .27, .27, .05, 16), t), A(N("sköldkant", .29, .29, .035, 16), n(10121288), 0, -.01, 0), A(P(.06, 8), V.jarn, 0, .04, 0)), s.add(c), r.add(a, s);
	},
	tjuv(e, t, n) {
		B(e, V.morkt, .52);
		let r = e.kropp;
		r.rotation.x = .12, r.position.z = -.03;
		let i = k(6971480);
		r.add(A(j("tj", [
			[.25, .48],
			[.2, .75],
			[.16, 1],
			[.1, 1.14]
		]), i)), r.add(A(N("bälte", .245, .245, .06, 10), V.lader, 0, .62, 0), A(P(.07, 6), n(9069632), .17, .56, .12)), r.add(A(M("tj", [
			[.4, .55],
			[.32, .8],
			[.22, 1.06],
			[.12, 1.18]
		]), t));
		let a = z();
		a.position.y = 1.32, a.add(A(I(.23, .42, 10, !0), t, 0, .12, -.04)), a.add(A(P(.2, 10), t, 0, .02, -.04)), r.add(a), [-1, 1].forEach((t) => {
			let n = R(e, i, t, .45, .35, .42, .25), a = A(F(.035, .26, .012), k(13685976), 0, -.55, .03);
			a.rotation.x = .45, n.add(a), r.add(n);
		});
	},
	ortkvinna(e, t, n) {
		let r = e.kropp;
		r.add(A(M("ok", [
			[.42, 0],
			[.36, .25],
			[.26, .65],
			[.18, .95],
			[.1, 1.13]
		]), t));
		let i = k(13153424);
		r.add(A(j("oksjal", [
			[.36, .74],
			[.28, .92],
			[.18, 1.08],
			[.1, 1.16]
		], 12), i));
		let a = A(I(.16, .36, 3), i, 0, .66, -.22);
		a.rotation.x = Math.PI + .25, r.add(a);
		let o = z();
		o.add(A(T("huvudduk", () => new y(.2, 10, 7).scale(1, 1.05, .95)), t, 0, .04, -.07)), o.add(A(I(.09, .2, 4), t, 0, -.12, -.17)), r.add(o);
		let s = R(e, t, -1, .35, .35, .46, .15), c = new v();
		c.position.set(.02, -.5, .1), c.rotation.x = .35, c.add(A(N("korg", .16, .12, .16, 10), V.tra)), c.add(A(L(.14, .018, 4, 10, Math.PI), V.tra, 0, .08, 0));
		for (let e = 0; e < 5; e++) c.add(A(I(.04, .16, 4), V.ort, Math.cos(e * 1.3) * .08, .13, Math.sin(e * 1.3) * .08));
		s.add(c);
		let l = R(e, t, 1, .4, .1, .46, .15), u = new v();
		u.position.set(0, -.48, .05), u.add(A(N("okstav", .028, .032, 1.5, 5), V.tra, 0, .3, 0)), u.add(A(L(.1, .028, 4, 8, Math.PI * 1.2), V.tra, -.1, 1.05, 0));
		let d = A(I(.06, .2, 5), n(6261310), -.19, .92, 0);
		d.rotation.x = Math.PI, u.add(d), u.rotation.x = .4, l.add(u), r.add(s, l);
	},
	kartritare(e, t, n) {
		B(e, V.morkt);
		let r = e.kropp;
		r.add(A(M("kr", [
			[.38, .28],
			[.3, .6],
			[.2, .98],
			[.15, 1.1],
			[.1, 1.15]
		]), t)), r.add(A(N("krbälte", .255, .27, .05, 10), V.lader, 0, .78, 0)), r.add(A(F(.1, .36, .02), V.linne, 0, .88, .22));
		let i = A(N("kartrulle", .08, .08, .72, 8), V.lader, 0, .95, -.27);
		i.rotation.z = .55, r.add(i, A(N("rullock", .085, .085, .06, 8), V.guld, .2, 1.24, -.27));
		let a = z(), o = k(5917244);
		a.add(A(N("mössa", .19, .2, .09, 12), o, 0, .13, 0), A(N("mössbrätte", .27, .27, .025, 12), o, 0, .09, 0));
		let s = A(I(.04, .38, 4), k(15261896), .14, .28, -.05);
		s.rotation.z = -.6, a.add(s), r.add(a);
		let c = R(e, t, -1, .55, .25, .46, .15), l = new v();
		l.position.set(.05, -.38, .08), l.rotation.z = Math.PI / 2;
		let u = n(15656140);
		for (let e = 0; e < 3; e++) l.add(A(N("karta", .045, .045, .4, 6), e === 1 ? u.clone().multiplyScalar(.85) : u, 0, 0, e * .08 - .08));
		c.add(l);
		let d = R(e, t, 1, .9, .2, .46, .2), f = A(I(.03, .3, 4), k(15788760), 0, -.55, .1);
		f.rotation.x = 1, d.add(f), r.add(c, d);
	},
	ormtjusare(e, n, r) {
		let i = e.kropp;
		[-1, 1].forEach((t) => {
			let n = new v();
			n.position.set(t * .11, .56, 0);
			let r = A(j("byxa", [
				[.06, 0],
				[.13, .1],
				[.12, .4],
				[.1, .56]
			], 8), V.linne, 0, -.56, 0);
			n.add(r), e.g.add(n), e.ben.push(n);
		}), i.add(A(M("ot", [
			[.3, .5],
			[.24, .75],
			[.17, 1.02],
			[.1, 1.14]
		], 10), n)), i.add(A(N("skärp", .275, .28, .1, 10), V.guld, 0, .62, 0));
		let a = z();
		for (let e = 0; e < 3; e++) {
			let t = A(L(.17 - e * .025, .07, 6, 12), n, 0, .1 + e * .07, 0);
			t.rotation.x = Math.PI / 2, a.add(t);
		}
		a.add(A(P(.13, 8), n, 0, .24, 0), A(P(.04, 6), k(4178080), 0, .12, .2)), i.add(a), [-1, 1].forEach((t) => i.add(R(e, k(11563070), t, 1.45, .35, .42, .05)));
		let o = A(N("flöjt", .022, .03, .44, 6), V.tra, 0, 1.26, .26);
		o.rotation.x = 1.25, i.add(o);
		let s = new v();
		s.position.set(.22, 0, .16), s.add(A(j("ormkorg", [
			[.1, 0],
			[.15, .08],
			[.13, .2],
			[.1, .22]
		], 10), V.tra));
		let c = r(7176256);
		s.add(A(T("korgorm", () => new t(new u([
			[
				0,
				.18,
				0
			],
			[
				.02,
				.35,
				.03
			],
			[
				-.03,
				.5,
				0
			],
			[
				0,
				.58,
				.06
			]
		].map(([e, t, n]) => new m(e, t, n))), 16, .035, 6)), c)), s.add(A(T("korgormhuvud", () => new y(.05, 6, 6).scale(1, .7, 1.4)), c, 0, .6, .09)), e.g.add(s);
	},
	pilgrim(e, t, n) {
		let r = e.kropp;
		r.add(A(M("pg", [
			[.4, 0],
			[.34, .3],
			[.24, .72],
			[.17, 1],
			[.1, 1.12]
		]), t));
		let i = k(9075300);
		r.add(A(j("pgkrage", [
			[.34, .8],
			[.26, .97],
			[.16, 1.1],
			[.1, 1.15]
		], 12), i)), r.add(A(F(.16, .18, .08), V.lader, -.27, .62, .05));
		let a = A(F(.04, .7, .02), V.lader, -.05, .9, .23);
		a.rotation.z = -.55, r.add(a);
		let o = z(), s = n(6969928);
		o.add(A(N("pghatt", .16, .19, .16, 12), s, 0, .17, 0));
		let c = A(N("pgbrätte", .38, .38, .03, 16), s, 0, .09, 0);
		c.rotation.x = -.25, o.add(c), o.add(A(T("mussla", () => new y(.06, 6, 6).scale(1, 1, .4)), k(15787728), 0, .2, .17)), r.add(o), r.add(R(e, i, -1, .2, .2));
		let l = R(e, i, 1, .55, .15, .46, .1), u = new v();
		u.position.set(0, -.48, .04), u.rotation.x = .55, u.add(A(N("pgstav", .03, .03, 1.9, 5), V.tra, 0, .5, 0), A(T("kalebass", () => new y(.07, 8, 6).scale(1, 1.3, 1)), k(11569728), .07, 1.18, 0)), l.add(u), r.add(l);
	}
}, ue = (e, t) => {
	B(e, V.morkt);
	let n = e.kropp;
	n.add(A(M("vanlig", [
		[.34, .4],
		[.28, .65],
		[.2, .98],
		[.1, 1.14]
	]), t));
	let r = z();
	r.add(A(I(.23, .42, 10, !0), t, 0, .12, -.04), A(P(.2, 10), t, 0, .02, -.04)), n.add(r), [-1, 1].forEach((r) => n.add(R(e, t, r, .2, .18)));
};
function H(e, t, n = [], r) {
	let i = new v(), a = new v(), o = {
		g: new v(),
		kropp: a,
		ben: [],
		armar: []
	};
	o.g.scale.set(.9, 1.1, .9), o.g.rotation.x = .07, o.g.add(a), i.add(o.g), (le[e] || ue)(o, k(t, !0), (e) => k(r || e));
	let s = a.rotation.x;
	return n.forEach((e) => de(a, e, .04)), {
		grupp: i,
		steg(e, t) {
			let n = t ? Math.sin(e / 115) : 0;
			o.ben.forEach((e, t) => e.rotation.x = (t ? -n : n) * .6), o.armar.forEach(({ a: e, fram: t, svang: r }, i) => e.rotation.x = t + (i % 2 ? n : -n) * r), a.position.y = t ? Math.abs(n) * .04 : Math.sin(e / 800) * .01, a.rotation.x = s + (t ? .05 : 0);
		}
	};
}
function de(t, r, i = 0) {
	let a = (e, n, r, a, o = 0, s = 0, c = 0) => {
		e.position.set(n, r, a + Math.sign(a) * i), e.rotation.set(o, s, c), t.add(e);
	};
	switch (r) {
		case "rep":
			a(E(T("repring", () => new n(.1, .03, 4, 10)), x(10123850)), -.27, .6, .06, 0, Math.PI / 2, 0);
			break;
		case "amulett":
			a(E(T("amulett", () => new te(.06, 0)), x(6271136, { emissive: 666148 })), 0, .9, .23);
			break;
		case "veke":
			a(E(T("veke", () => new c(.02, .02, .16, 5)), x(15788760)), .16, .6, .25, 0, 0, .4);
			break;
		case "skold":
			a(E(T("ryggsköld", () => new c(.24, .24, .05, 8)), x(6967344)), 0, .86, -.3, Math.PI / 2, 0, 0);
			break;
		case "vaska":
			a(E(T("väska", () => new l(.12, .18, .2)), x(8018484)), .3, .56, 0);
			break;
		case "kompass":
			a(E(T("kompass", () => new c(.06, .06, .025, 10)), x(13214287)), 0, .62, .27, Math.PI / 2, 0, 0);
			break;
		case "rokpulver":
			a(E(T("pung", () => new s(.07, 0)), x(9079434)), -.24, .55, .14);
			break;
		case "spegel":
			a(E(T("skärva", () => new e(.07, 0)), x(14214898, { emissive: 1713712 })), .2, .66, .22);
			break;
		case "kastkniv":
			a(E(T("kniv", () => new l(.03, .2, .04)), x(se)), -.12, .6, .27, 0, 0, .5);
			break;
		case "benlur":
			a(E(T("benlur", () => new n(.09, .025, 5, 10, Math.PI)), x(15261900)), -.22, .62, .18, 0, 0, .6);
			break;
		case "flojt":
			a(E(T("flöjt", () => new c(.025, .025, .36, 6)), x(oe)), .08, .95, -.27, 0, 0, .8);
			break;
		case "timglas": {
			let e = new v(), t = x(15261900), n = T("timglaskon", () => new d(.05, .07, 6)), r = E(n, t, 0, .035, 0);
			r.rotation.x = Math.PI, e.add(r, E(n, t, 0, -.035, 0)), a(e, -.28, .62, .06);
			break;
		}
		case "svart_parla":
			a(E(T("pärla", () => new y(.055, 10, 8)), x(1381658)), .1, .88, .23);
			break;
		case "mynt_hal":
			a(E(T("myntring", () => new n(.05, .02, 4, 10)), x(15251530)), -.1, .88, .23);
			break;
		case "rostkrona": {
			let e = new v(), t = x(10506797);
			e.add(E(T("kronring", () => new c(.15, .16, .08, 8, 1, !0)), t));
			for (let n = 0; n < 5; n++) {
				let r = n / 5 * Math.PI * 2;
				e.add(E(T("kronudd", () => new d(.03, .08, 4)), t, Math.sin(r) * .15, .08, Math.cos(r) * .15));
			}
			a(e, 0, 1.46, 0);
			break;
		}
	}
}
function U(e) {
	return 1 - (1 - Math.min(1, Math.max(0, e))) ** 3;
}
var fe = new h(16726554), W = 15261896;
function G(e, t = !1) {
	let n = new h(e);
	t && n.lerp(new h(6969920), .25);
	let r = {
		h: 0,
		s: 0,
		l: 0
	};
	return n.getHSL(r), n.setHSL(r.h, r.s * .5, r.l * (t ? .4 : .45));
}
function K(e, t) {
	return new r(P(t * 1.3, 6), w(new h(e).lerp(fe, .35)));
}
function q(e, t, n, r, i, a, o = .16, s = .035) {
	let c = A(I(s, o, 4), e, t, n, r);
	return c.rotation.set(i, 0, a), c;
}
function J(e, t, n, r, i) {
	let a = A(N("stav", r, n, e.distanceTo(t), 5), i);
	return a.position.copy(e).add(t).multiplyScalar(.5), a.quaternion.setFromUnitVectors(new m(0, 1, 0), t.clone().sub(e).normalize()), a;
}
var Y = (e, t, n) => new m(e, t, n);
function X(e, t, n, r, i) {
	let a = new v();
	a.position.copy(e);
	let o = t.clone().sub(e), s = n.clone().sub(e);
	return a.add(J(Y(0, 0, 0), o, r, r * .8, i), J(o, s, r * .8, r * .35, i), A(P(r * .9, 5), i, o.x, o.y, o.z)), a;
}
function pe(e, t) {
	let n = he[e];
	if (!n) return null;
	let r = new v(), i = n(r, new h(t || me[e]));
	r.scale.setScalar(1.12), r.rotation.x = .1;
	let a = new v();
	return a.add(r), {
		grupp: a,
		steg: i.steg,
		dor: i.dor
	};
}
var me = {
	krypare: 14209215,
	yngel: 7176256,
	fjallvakt: 6457727,
	gallgast: 9095039,
	benvaktare: 15261900
}, he = {
	krypare(e, t) {
		let n = G(t, !0), r = G(t.clone().multiplyScalar(.88), !0), i = new v();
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
		].forEach(([e, t, r]) => i.add(A(T("kryparled" + e, () => new y(e, 10, 7).scale(1, .62, 1.1)), n, 0, t, r))), [-.18, .12].forEach((e) => {
			let t = A(L(.22, .03, 4, 10, Math.PI), r, 0, .32, e);
			t.rotation.y = Math.PI / 2, i.add(t);
		}), [-1, 1].forEach((e) => {
			let n = A(I(.035, .2, 4), G(t.clone().multiplyScalar(.8), !0), e * .07, .24, .48);
			n.rotation.set(Math.PI / 2, 0, -e * .5), i.add(n);
		}), i.add(A(T("kryparmun", () => new y(.09, 8, 6).scale(1, .6, .6)), 1705990, 0, .24, .47));
		for (let e = -2; e <= 2; e++) i.add(q(G(W), e * .035, .27, .5, Math.PI, 0, .07, .014));
		for (let e = 0; e < 6; e++) i.add(q(G(9076848), 0, .5, -.38 + e * .13, -.3, 0, .12, .02));
		let a = [];
		for (let t = 0; t < 4; t++) {
			let r = -.3 + t * .2, i = (t - 1.5) * .35;
			[-1, 1].forEach((o) => {
				let s = X(Y(o * .18, .34, r), Y(o * .42, .6, r + i * .25), Y(o * .6, 0, r + i * .45), .04, n);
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
				let t = U(e);
				i.position.y = -.16 * t, a.forEach(({ b: e, s: n }) => {
					e.position.y = .34 - .16 * t, e.rotation.y = 0, e.rotation.z = n * 1.5 * t;
				});
			}
		};
	},
	yngel(e, n) {
		let r = G(n.clone().multiplyScalar(1.25)), i = G(n.clone().lerp(new h(14209168), .6));
		e.add(A(j("damm", [
			[.56, 0],
			[.45, .08],
			[.22, .14],
			[0, .16]
		], 12), G(11049080)));
		let a = A(L(.34, .11, 6, 16, Math.PI * 1.7), r, 0, .16, 0);
		a.rotation.x = Math.PI / 2, e.add(a);
		let o = new v();
		e.add(o);
		let s = (e) => new u(e.map(([e, t, n]) => Y(e, t, n)));
		o.add(A(T("yngelhals", () => new t(s([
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
		]), 24, .1, 8)), r)), o.add(A(T("yngelbuk", () => new t(s([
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
		]), 16, .05, 6)), i));
		let c = new v();
		c.position.set(.05, 1.28, .1), c.rotation.x = .35, c.add(A(T("yngelnacke", () => new y(.24, 10, 7).scale(1, 1.15, .25)), r, 0, -.08, -.08)), c.add(A(T("yngelhuvud", () => new y(.14, 8, 6).scale(1, .6, 1.5)), r, 0, 0, .08)), [-1, 1].forEach((e) => c.add(K(16763955, .035).translateX(e * .08).translateY(.05).translateZ(.17))), c.add(A(F(.16, .03, .2), 2754566, 0, -.06, .14)), [-1, 1].forEach((e) => c.add(q(G(W), e * .05, -.08, .2, Math.PI, 0, .1, .018)));
		let l = A(F(.02, .01, .16), 9052192, 0, -.03, .3);
		return c.add(l), o.add(c), {
			steg(e) {
				o.rotation.y = Math.sin(e / 650) * .18, c.position.y = 1.28 + Math.sin(e / 400) * .03, l.visible = Math.sin(e / 300) > .3;
			},
			dor(e) {
				let t = U(e);
				o.scale.y = 1 - .8 * t, c.rotation.x = .35 + 1.1 * t, l.visible = !1;
			}
		};
	},
	fjallvakt(e, t) {
		let n = G(t.clone().multiplyScalar(1.3)), r = G(t.clone().multiplyScalar(.8)), i = G(12633280), a = G(2761760), o = new v();
		e.add(o);
		let s = [-1, 1].map((t) => {
			let n = new v();
			return n.position.set(t * .1, .5, 0), n.add(A(N("vaktben", .075, .065, .5, 6), r, 0, -.25, 0), A(F(.13, .07, .2), r, 0, -.465, .03)), e.add(n), n;
		});
		for (let e = 0; e < 5; e++) o.add(A(I(.34 - e * .035, .2, 10, !0), e % 2 ? n : r, 0, .6 + e * .13, 0));
		o.add(A(T("vaktaxlar", () => new y(.2, 8, 6).scale(1.2, .6, 1)), n, 0, 1.12, 0)), [-1, 1].forEach((e) => {
			for (let t = 0; t < 3; t++) o.add(q(a, e * (.22 + t * .06), 1.2 - t * .03, -.02, 0, -e * (.5 + t * .25)));
		});
		let c = new v();
		c.position.y = 1.36, c.add(A(T("vakthjälm", () => new y(.17, 10, 7).scale(1, .9, 1.45)), i, 0, 0, .05)), c.add(A(F(.04, .16, .42), n, 0, .16, -.02));
		for (let e = 0; e < 4; e++) c.add(q(a, 0, .2, -.15 + e * .1, -.2, 0, .12, .025));
		[-1, 1].forEach((e) => c.add(K(16763972, .03).translateX(e * .08).translateZ(.2))), o.add(c);
		let l = new v();
		l.position.set(-.22, 1.08, 0), l.add(A(N("vaktarm", .06, .05, .46, 6), r, 0, -.23, 0)), l.rotation.set(-.4, 0, -.08);
		let u = new v();
		u.position.set(0, -.4, .06), u.rotation.x = -.15, u.add(A(T("vaktsköld", () => {
			let e = new f();
			return e.moveTo(0, .45), e.lineTo(.24, .3), e.lineTo(.2, -.2), e.lineTo(0, -.42), e.lineTo(-.2, -.2), e.lineTo(-.24, .3), e.closePath(), new ne(e, {
				depth: .05,
				bevelEnabled: !1
			});
		}), r));
		for (let e = 0; e < 3; e++) for (let t = 0; t < 3; t++) u.add(q(n, -.11 + t * .11, .22 - e * .2, .07, Math.PI, 0, .1, .06));
		l.add(u);
		let d = new v();
		d.position.set(.22, 1.08, 0), d.add(A(N("vaktarm", .06, .05, .46, 6), r, 0, -.23, 0)), d.rotation.set(-.12, 0, .15);
		let p = new v();
		return p.position.set(0, -.48, .02), p.add(A(N("vaktspjut", .025, .025, 2, 5), G(10121288), 0, .5, 0)), p.add(A(T("spjutudd", () => new y(.07, 6, 6).scale(.6, 2.2, .25)), i, 0, 1.58, 0)), d.add(p), o.add(l, d), {
			steg(e, t) {
				let n = t ? Math.sin(e / 140) : 0;
				s[0].rotation.x = n * .45, s[1].rotation.x = -n * .45, o.position.y = t ? Math.abs(n) * .03 : Math.sin(e / 900) * .008;
			},
			dor(t) {
				let n = U(t);
				e.rotation.x = .1 - n * Math.PI * .47, e.position.y = n * .3, l.rotation.z = -.08 - 1.2 * n, u.position.y = -.4 - .3 * n;
			}
		};
	},
	gallgast(e, t) {
		let n = new g({
			color: G(t.clone().multiplyScalar(1.2)),
			emissive: 2379818,
			transparent: !0,
			opacity: .72,
			flatShading: !0
		});
		S(n);
		let i = null, a = new v();
		a.position.y = .16, e.add(a), a.add(E(T("gastkåpa", () => {
			let e = new d(.42, 1.25, 14, 3, !0), t = e.attributes.position;
			for (let e = 0; e < t.count; e++) if (t.getY(e) < -.6) {
				let n = Math.atan2(t.getX(e), t.getZ(e));
				t.setY(e, t.getY(e) + (Math.floor((n + Math.PI) * 14 / (Math.PI * 2)) % 2 ? .16 : 0));
			}
			return e.computeVertexNormals(), e;
		}), n, 0, .62, 0)), a.add(E(I(.22, .4, 10, !0), n, 0, 1.38, -.02)), a.add(new r(P(.13, 8), w(793102)).translateY(1.28).translateZ(.04)), [-1, 1].forEach((e) => a.add(K(14745536, .035).translateX(e * .06).translateY(1.3).translateZ(.15)));
		let o = [-1, 1].map((e) => {
			let t = new v();
			t.position.set(e * .24, 1, .12);
			let r = E(I(.09, .45, 6, !0), n);
			r.rotation.x = Math.PI / 2 + .7, t.add(r);
			for (let e = -1; e <= 1; e++) t.add(q(G(13164728), e * .04, -.12, .2, Math.PI / 2 + .9, 0, .16, .016));
			return a.add(t), t;
		});
		a.add(A(N("gastbälte", .3, .31, .05, 12), G(6967344), 0, .75, 0), A(F(.08, .08, .02), G(13213760), 0, .75, .31));
		let s = A(F(.04, .3, .012), G(10528928), .28, .58, .12);
		return s.rotation.z = .25, a.add(s, A(F(.16, .03, .04), G(5917240), .25, .73, .12)), {
			steg(e) {
				a.position.y = .16 + Math.sin(e / 500) * .05, o.forEach((t, n) => t.rotation.x = Math.sin(e / 420 + n) * .12);
			},
			dor(e) {
				if (!i) {
					let e = n.clone();
					e.onBeforeCompile = n.onBeforeCompile, i = e, a.traverse((t) => {
						t instanceof r && t.material === n && (t.material = e);
					});
				}
				let t = U(e);
				a.position.y = .16 + t * .9, i.opacity = .72 * (1 - t), a.traverse((e) => {
					e instanceof r && e.material !== i && (e.visible = t < .5);
				});
			}
		};
	},
	benvaktare(e, t) {
		let n = G(t, !0), r = [-1, 1].map((t) => {
			let r = X(Y(t * .12, .62, 0), Y(t * .16, .34, .1), Y(t * .14, .02, .02), .045, n);
			return e.add(r), r;
		});
		e.add(A(T("höft", () => new y(.14, 6, 6).scale(1.4, .6, 1)), n, 0, .62, 0));
		for (let t = 0; t < 9; t++) e.add(A(P(.06, 5), n, 0, .7 + t * .09, -.14 + Math.sin(t / 3) * .04));
		for (let t = 0; t < 5; t++) {
			let r = A(L(.3 - Math.abs(t - 1.5) * .03, .028, 4, 14, Math.PI * 1.45), n, 0, .82 + t * .1, -.1);
			r.rotation.set(Math.PI / 2 - .25, 0, Math.PI * .5 - Math.PI * .725), e.add(r);
		}
		for (let t = 0; t < 7; t++) e.add(q(n, 0, .78 + t * .1, -.24, -1.2, 0, .16, .025));
		let i = new v();
		i.position.set(0, 1.42, .02), i.rotation.x = .25, i.add(A(T("skalle", () => new y(.15, 8, 6).scale(1, .9, 1.5)), n, 0, 0, .04)), i.add(A(F(.16, .05, .28), n, 0, -.1, .12)), [-1, 1].forEach((e) => i.add(K(16738890, .035).translateX(e * .07).translateY(.03).translateZ(.18))), e.add(i);
		for (let t = -2; t <= 2; t++) e.add(q(G(W), t * .035, 1.3, .2, Math.PI + .25, 0, .07, .013));
		let a = [-1, 1].map((t) => {
			let r = X(Y(t * .3, 1.22, -.05), Y(t * .4, .88, .12), Y(t * .34, .6, .26), .035, n);
			for (let e = -1; e <= 1; e++) r.add(q(n, t * .04 + e * .04, -.67, .35, 2.4, 0, .14, .018));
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
					let a = U(t * 1.4 - n.y / 1.7 * .4), o = i * 2.39;
					e.position.set(n.x + Math.cos(o) * .22 * a, n.y + (.06 + i % 3 * .04 - n.y) * a, n.z + Math.sin(o) * .22 * a), e.rotation.set(r.x + Math.PI / 2 * a, r.y + o * a, r.z + .6 * Math.sin(o) * a);
				});
			}
		};
	}
}, ge = [
	"legoknekt",
	"tjuv",
	"ortkvinna",
	"kartritare",
	"ormtjusare",
	"pilgrim"
], Z = [
	"#ffcc66",
	"#66e0ff",
	"#ff7a9a",
	"#9dff7a",
	"#c9a0ff",
	"#ff9a3c",
	"#3fd0b0",
	"#f2f2f2"
], _e = (e) => Math.floor(e / 2600) % 2 == 1, Q = (e) => document.getElementById(e), ve = Q("v-klasser");
if (ve) {
	let e = _(ve, 900, 200, 36.4, new m(0, .7, 0)), t = ge.map((t, n) => {
		let r = D(H(t, Z[n]), Z[n]);
		return r.grupp.position.set((n - 2.5) * 1.7, 0, -(n - 2.5) * 1.7), r.grupp.rotation.y = .45, e.scen.add(r.grupp), r;
	});
	e.rita = (e) => t.forEach((t, n) => t.steg(e + n * 180, _e(e)));
}
ge.forEach((e, t) => {
	let n = Q(`v-${e}`);
	if (!n) return;
	let r = _(n, 220, 230, 26 * 2.6, new m(0, .8, 0)), i = [Z[t], Z[(t + 3) % 8]].map((t, n) => {
		let i = D(H(e, t), t);
		return i.grupp.position.set((n - .5) * 1, 0, -(n - .5) * 1), i.grupp.rotation.y = .45 + n * .9, r.scen.add(i.grupp), i;
	});
	r.rita = (e) => i.forEach((t, n) => t.steg(e + n * 400, _e(e)));
});
var ye = [
	"krypare",
	"yngel",
	"fjallvakt",
	"gallgast",
	"benvaktare"
], be = 9e3, $ = Q("v-varelser");
if ($) {
	let e = _($, 900, 230, 36.4, new m(0, .8, 0)), t = ye.map((e, t) => r(e, t)), n = 0;
	function r(t, n) {
		let r = D(pe(t), "#7a2418");
		return r.grupp.position.set((n - 2) * 2.1, 0, -(n - 2) * 2.1), r.grupp.rotation.y = .45, e.scen.add(r.grupp), r;
	}
	e.rita = (i) => {
		let a = Math.floor(i / be);
		a !== n && (n = a, t.forEach((t) => e.scen.remove(t.grupp)), t = ye.map((e, t) => r(e, t)));
		let o = i % be, s = document.getElementById("v-varelser-fas"), c = o < 3500 ? "står" : o < 6e3 ? "går" : "dör";
		s && s.textContent !== c && (s.textContent = c), t.forEach((e) => {
			c === "dör" ? e.dor?.(Math.min(1, (o - 6e3) / 1300)) : e.steg(i, c === "går");
		});
	};
}
ee();
