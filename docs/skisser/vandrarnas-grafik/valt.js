import { A as e, Bt as t, E as n, F as r, Ft as i, O as a, P as o, Rt as s, S as c, Vt as l, W as u, a as d, at as f, ht as p, it as m, j as h, jt as g, n as ee, ot as _, r as v, tt as te, u as y, zt as b } from "./scen.js";
// src/modeller.ts
var x = /* @__PURE__ */ new Map();
function S(e, t = {}) {
	let n = new a(e), r = n.getHexString() + JSON.stringify(t), i = x.get(r);
	return i || (i = new _({
		color: n,
		flatShading: !0,
		emissive: t.emissive ?? 0,
		transparent: t.opacity !== void 0,
		opacity: t.opacity ?? 1,
		side: t.opacity === void 0 ? 0 : 2
	}), C(i), x.set(r, i)), i;
}
function C(e) {
	e.onBeforeCompile = (e) => {
		e.fragmentShader = e.fragmentShader.replace("#include <opaque_fragment>", "{\n        vec3 mV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);\n        float mKant = clamp(dot(normal, mV), 0.0, 1.0);\n        float mUpp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));\n        outgoingLight *= mix(0.3, 1.0, smoothstep(0.12, 0.6, mKant));\n        outgoingLight *= 1.0 - 0.4 * clamp(-mUpp, 0.0, 1.0);\n        outgoingLight += diffuseColor.rgb * 0.28 * smoothstep(0.45, 0.9, mUpp);\n      }\n      #include <opaque_fragment>");
	}, e.customProgramCacheKey = () => "malad";
}
var w = new f({
	color: 1446156,
	side: 1
});
w.onBeforeCompile = (e) => {
	e.vertexShader = e.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n	transformed += normalize(normal) * 0.016;");
};
function T(e) {
	let t = [];
	e.traverse((e) => {
		e instanceof m && e.material instanceof _ && !e.material.transparent && t.push(e);
	}), t.forEach((e) => {
		let t = new m(e.geometry, w);
		t.userData.kontur = !0, e.add(t);
	});
}
var E = /* @__PURE__ */ new Map();
function D(e, t) {
	let n = E.get(e);
	return n || (n = t(), n.name = e, E.set(e, n)), n;
}
function O(e, t, n = 0, r = 0, i = 0) {
	let a = new m(e, t);
	return a.position.set(n, r, i), a.castShadow = !0, a;
}
function k(e, t, n = 1) {
	let r = new o(), i = new o();
	i.add(O(D("sockel", () => new h(.45, .5, .09, 24)), S(3880755), 0, .045, 0)), i.add(O(D("sockelkant", () => new h(.505, .505, .035, 24)), S(t), 0, .03, 0)), i.add(O(D("sockeltopp", () => new h(.44, .44, .012, 24)), S(4866100), 0, .093, 0)), i.scale.setScalar(Math.max(.85, Math.min(1.6, n))), i.children.forEach((e) => e.receiveShadow = !0);
	let a = new o();
	return a.add(e.grupp), a.position.y = A, r.add(i, a), r.userData.modell = a, T(r), {
		grupp: r,
		steg: e.steg,
		dor: e.dor
	};
}
var A = .1, j = 11840924, M = 7032622, N = 10132114;
function P(e, t = !1) {
	let n = new a(e), r = {
		h: 0,
		s: 0,
		l: 0
	};
	return n.getHSL(r), t ? n.setHSL(r.h, r.s * .8, r.l * .72) : n.setHSL(r.h, r.s * .55, r.l * .62);
}
function ne(e) {
	let t = new a(e), n = "kant" + t.getHexString(), r = x.get(n);
	if (!r) {
		let e = new _({
			color: t,
			flatShading: !0
		});
		e.onBeforeCompile = (e) => {
			e.fragmentShader = e.fragmentShader.replace("#include <opaque_fragment>", "{\n        vec3 mV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);\n        float mKant = clamp(dot(normal, mV), 0.0, 1.0);\n        float mUpp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));\n        outgoingLight *= mix(0.3, 1.0, smoothstep(0.12, 0.6, mKant));\n        outgoingLight *= 1.0 - 0.4 * clamp(-mUpp, 0.0, 1.0);\n        outgoingLight += diffuseColor.rgb * 0.28 * smoothstep(0.45, 0.9, mUpp);\n        vec3 kL = normalize((viewMatrix * vec4(-0.7, 0.45, -0.7, 0.0)).xyz);\n        float kKant = pow(1.0 - mKant, 2.0);\n        outgoingLight += vec3(0.55, 0.68, 0.95) * 1.15 * kKant * clamp(dot(normal, kL) + 0.35, 0.0, 1.0);\n      }\n      #include <opaque_fragment>");
		}, e.customProgramCacheKey = () => "maladKant", r = e, x.set(n, r);
	}
	return r;
}
function F(e, t, n = 0, r = 0, i = 0) {
	return O(e, t instanceof te ? t : ne(t), n, r, i);
}
function I(e, n, r = 10) {
	return D("lathe" + e, () => new u(n.map(([e, n]) => new t(e, n)), r));
}
function L(e, n, r = 12) {
	return D("trasig" + e, () => {
		let e = new u(n.map(([e, n]) => new t(e, n)), r), i = e.attributes.position, a = n[0][1];
		for (let e = 0; e < i.count; e++) {
			if (i.getY(e) > a + .001) continue;
			let t = Math.atan2(i.getX(e), i.getZ(e));
			i.setY(e, i.getY(e) + Math.floor((t + Math.PI) * 6) % 3 * .05);
		}
		return e.computeVertexNormals(), e;
	});
}
function R(e, t, n, r, i = 8) {
	return D(`cyl${e}|${t}|${n}|${r}|${i}`, () => new h(t, n, r, i));
}
function z(e, t = 10) {
	return D(`klot${e}|${t}`, () => new g(e, t, Math.max(6, t - 3)));
}
function B(e, t, n) {
	return D(`låda${e}|${t}|${n}`, () => new c(e, t, n));
}
function V(t, n, r, i = !1) {
	return D(`kon${t}|${n}|${r}|${i}`, () => new e(t, n, r, 1, i));
}
function H(e, t, n, r, i = Math.PI * 2) {
	return D(`ring${e}|${t}|${n}|${r}|${i}`, () => new s(e, t, n, r, i));
}
function U(e, t, n, r, i = .15, a = .46, s = .5) {
	let c = new o();
	return c.position.set(n * .22, 1.08, 0), c.add(F(R("arm", .06, .05, a, 6), t, 0, -a / 2, 0)), c.add(F(z(.055, 6), j, 0, -a - .02, 0)), c.rotation.set(-r, 0, n * i), e.armar.push({
		a: c,
		fram: -r,
		svang: s
	}), c;
}
function W() {
	let e = new o();
	return e.position.y = 1.36, e.scale.setScalar(.82), e.add(F(z(.17), j)), e.add(F(z(.028, 5), 1709072, -.06, .02, .15), F(z(.028, 5), 1709072, .06, .02, .15)), e;
}
function G(e, t, n = .56) {
	let r = P(4866104);
	[-1, 1].forEach((i) => {
		let a = new o();
		a.position.set(i * .1, n, 0), a.add(F(R("ben", .075, .065, n, 6), t, 0, -n / 2, 0)), a.add(F(B(.13, .07, .2), r, 0, -n + .035, .03)), e.g.add(a), e.ben.push(a);
	});
}
var K = {
	morkt: P(4866104),
	lader: P(9069632),
	tra: P(10121288),
	jarn: P(11580598),
	linne: P(15656140),
	ort: P(6261310),
	guld: P(13213760)
}, re = {
	legoknekt(e, t, n) {
		G(e, K.lader);
		let r = e.kropp;
		r.add(F(I("lk", [
			[.26, .5],
			[.2, 1],
			[.16, 1.12],
			[.1, 1.16]
		]), K.jarn)), r.add(F(L("lk", [
			[.36, .42],
			[.3, .6],
			[.22, .95],
			[.17, 1.12],
			[.1, 1.16]
		]), t)), r.add(F(B(.06, .4, .02), K.linne, 0, .78, .3), F(B(.24, .06, .02), K.linne, 0, .84, .29));
		let i = W();
		i.add(F(D("järnhatt", () => new g(.19, 10, 7).scale(1, .8, 1)), K.jarn, 0, .06, 0)), i.add(F(R("brätte", .33, .33, .03, 14), K.jarn, 0, .04, 0)), r.add(i);
		let a = U(e, K.jarn, 1, .5), s = new o();
		s.position.set(0, -.5, .02), s.rotation.x = 1.2, s.add(F(B(.05, .62, .015), P(13159632), 0, .36, 0), F(B(.2, .035, .05), K.morkt, 0, .05, 0), F(R("fäste", .025, .025, .12, 5), K.lader, 0, -.02, 0)), a.add(s);
		let c = U(e, K.jarn, -1, .9, .3, .46, .1), l = new o();
		l.position.set(.02, -.4, .12), l.rotation.x = Math.PI / 2 - .9, l.add(F(R("sköld", .27, .27, .05, 16), t), F(R("sköldkant", .29, .29, .035, 16), n(10121288), 0, -.01, 0), F(z(.06, 8), K.jarn, 0, .04, 0)), c.add(l), r.add(a, c);
	},
	tjuv(e, t, n) {
		G(e, K.morkt, .52);
		let r = e.kropp;
		r.rotation.x = .18, r.position.z = -.03;
		let i = P(6971480);
		r.add(F(I("tj", [
			[.25, .48],
			[.2, .75],
			[.16, 1],
			[.1, 1.14]
		]), i)), r.add(F(R("bälte", .245, .245, .06, 10), K.lader, 0, .62, 0), F(z(.07, 6), n(9069632), .17, .56, .12)), r.add(F(L("tj", [
			[.4, .55],
			[.32, .8],
			[.22, 1.06],
			[.12, 1.18]
		]), t));
		let a = W();
		a.position.y = 1.32, a.add(F(V(.23, .42, 10, !0), t, 0, .12, -.04)), a.add(F(z(.2, 10), t, 0, .02, -.04)), r.add(a), [-1, 1].forEach((t) => {
			let n = U(e, i, t, .8, .35, .42, .25), a = F(B(.035, .26, .012), P(13685976), 0, -.55, .12);
			a.rotation.x = 1.4, n.add(a), r.add(n);
		});
	},
	ortkvinna(e, t, n) {
		let r = e.kropp;
		r.add(F(L("ok", [
			[.42, 0],
			[.36, .25],
			[.26, .65],
			[.18, .95],
			[.1, 1.13]
		]), t));
		let i = P(13153424);
		r.add(F(I("oksjal", [
			[.36, .74],
			[.28, .92],
			[.18, 1.08],
			[.1, 1.16]
		], 12), i));
		let a = F(V(.16, .36, 3), i, 0, .66, -.22);
		a.rotation.x = Math.PI + .25, r.add(a);
		let s = W();
		s.add(F(D("huvudduk", () => new g(.2, 10, 7).scale(1, 1.05, .95)), t, 0, .04, -.07)), s.add(F(V(.09, .2, 4), t, 0, -.12, -.17)), r.add(s);
		let c = U(e, t, -1, .35, .35, .46, .15), l = new o();
		l.position.set(.02, -.5, .1), l.rotation.x = .35, l.add(F(R("korg", .16, .12, .16, 10), K.tra)), l.add(F(H(.14, .018, 4, 10, Math.PI), K.tra, 0, .08, 0));
		for (let e = 0; e < 5; e++) l.add(F(V(.04, .16, 4), K.ort, Math.cos(e * 1.3) * .08, .13, Math.sin(e * 1.3) * .08));
		c.add(l);
		let u = U(e, t, 1, .4, .1, .46, .15), d = new o();
		d.position.set(0, -.48, .05), d.add(F(R("okstav", .028, .032, 1.5, 5), K.tra, 0, .3, 0)), d.add(F(H(.1, .028, 4, 8, Math.PI * 1.2), K.tra, -.1, 1.05, 0));
		let f = F(V(.06, .2, 5), n(6261310), -.19, .92, 0);
		f.rotation.x = Math.PI, d.add(f), d.rotation.x = .4, u.add(d), r.add(c, u);
	},
	kartritare(e, t, n) {
		G(e, K.morkt);
		let r = e.kropp;
		r.add(F(L("kr", [
			[.38, .28],
			[.3, .6],
			[.2, .98],
			[.15, 1.1],
			[.1, 1.15]
		]), t)), r.add(F(R("krbälte", .255, .27, .05, 10), K.lader, 0, .78, 0)), r.add(F(B(.1, .36, .02), K.linne, 0, .88, .22));
		let i = F(R("kartrulle", .08, .08, .72, 8), K.lader, 0, .95, -.27);
		i.rotation.z = .55, r.add(i, F(R("rullock", .085, .085, .06, 8), K.guld, .2, 1.24, -.27));
		let a = W(), s = P(5917244);
		a.add(F(R("mössa", .19, .2, .09, 12), s, 0, .13, 0), F(R("mössbrätte", .27, .27, .025, 12), s, 0, .09, 0));
		let c = F(V(.04, .38, 4), P(15261896), .14, .28, -.05);
		c.rotation.z = -.6, a.add(c), r.add(a);
		let l = U(e, t, -1, .55, .25, .46, .15), u = new o();
		u.position.set(.05, -.38, .08), u.rotation.z = Math.PI / 2;
		let d = n(15656140);
		for (let e = 0; e < 3; e++) u.add(F(R("karta", .045, .045, .4, 6), e === 1 ? d.clone().multiplyScalar(.85) : d, 0, 0, e * .08 - .08));
		l.add(u);
		let f = U(e, t, 1, .9, .2, .46, .2), p = F(V(.03, .3, 4), P(15788760), 0, -.55, .1);
		p.rotation.x = 1, f.add(p), r.add(l, f);
	},
	ormtjusare(e, t, r) {
		let i = e.kropp;
		[-1, 1].forEach((t) => {
			let n = new o();
			n.position.set(t * .11, .56, 0);
			let r = F(I("byxa", [
				[.06, 0],
				[.13, .1],
				[.12, .4],
				[.1, .56]
			], 8), K.linne, 0, -.56, 0);
			n.add(r), e.g.add(n), e.ben.push(n);
		}), i.add(F(L("ot", [
			[.3, .5],
			[.24, .75],
			[.17, 1.02],
			[.1, 1.14]
		], 10), t)), i.add(F(R("skärp", .275, .28, .1, 10), K.guld, 0, .62, 0));
		let a = W();
		for (let e = 0; e < 3; e++) {
			let n = F(H(.17 - e * .025, .07, 6, 12), t, 0, .1 + e * .07, 0);
			n.rotation.x = Math.PI / 2, a.add(n);
		}
		a.add(F(z(.13, 8), t, 0, .24, 0), F(z(.04, 6), P(4178080), 0, .12, .2)), i.add(a), [-1, 1].forEach((t) => i.add(U(e, P(11563070), t, 1.45, .35, .42, .05)));
		let s = F(R("flöjt", .022, .03, .44, 6), K.tra, 0, 1.26, .32);
		s.rotation.x = 1.25, i.add(s);
		let c = new o();
		c.position.set(.3, 0, .32), c.add(F(I("ormkorg", [
			[.1, 0],
			[.15, .08],
			[.13, .2],
			[.1, .22]
		], 10), K.tra));
		let u = r(7176256);
		c.add(F(D("korgorm", () => new b(new n([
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
		].map(([e, t, n]) => new l(e, t, n))), 16, .035, 6)), u)), c.add(F(D("korgormhuvud", () => new g(.05, 6, 6).scale(1, .7, 1.4)), u, 0, .6, .09)), e.g.add(c);
	},
	pilgrim(e, t, n) {
		let r = e.kropp;
		r.add(F(L("pg", [
			[.4, 0],
			[.34, .3],
			[.24, .72],
			[.17, 1],
			[.1, 1.12]
		]), t));
		let i = P(9075300);
		r.add(F(I("pgkrage", [
			[.34, .8],
			[.26, .97],
			[.16, 1.1],
			[.1, 1.15]
		], 12), i)), r.add(F(B(.16, .18, .08), K.lader, -.27, .62, .05));
		let a = F(B(.04, .7, .02), K.lader, -.05, .9, .23);
		a.rotation.z = -.55, r.add(a);
		let s = W(), c = n(6969928);
		s.add(F(R("pghatt", .16, .19, .16, 12), c, 0, .17, 0));
		let l = F(R("pgbrätte", .38, .38, .03, 16), c, 0, .09, 0);
		l.rotation.x = -.25, s.add(l), s.add(F(D("mussla", () => new g(.06, 6, 6).scale(1, 1, .4)), P(15787728), 0, .2, .17)), r.add(s), r.add(U(e, i, -1, .2, .2));
		let u = U(e, i, 1, .55, .15, .46, .1), d = new o();
		d.position.set(0, -.48, .04), d.rotation.x = .55, d.add(F(R("pgstav", .03, .03, 1.9, 5), K.tra, 0, .5, 0), F(D("kalebass", () => new g(.07, 8, 6).scale(1, 1.3, 1)), P(11569728), .07, 1.18, 0)), u.add(d), r.add(u);
	}
}, ie = (e, t) => {
	G(e, K.morkt);
	let n = e.kropp;
	n.add(F(L("vanlig", [
		[.34, .4],
		[.28, .65],
		[.2, .98],
		[.1, 1.14]
	]), t));
	let r = W();
	r.add(F(V(.23, .42, 10, !0), t, 0, .12, -.04), F(z(.2, 10), t, 0, .02, -.04)), n.add(r), [-1, 1].forEach((r) => n.add(U(e, t, r, .2, .18)));
};
function q(e, t, n = [], r) {
	let i = new o(), a = new o(), s = {
		g: new o(),
		kropp: a,
		ben: [],
		armar: []
	};
	s.g.scale.set(.9, 1.1, .9), s.g.rotation.x = .07, s.g.add(a), i.add(s.g), (re[e] || ie)(s, P(t, !0), (e) => P(r || e));
	let c = a.rotation.x;
	return n.forEach((e) => ae(a, e, .04)), {
		grupp: i,
		steg(e, t) {
			let n = t ? Math.sin(e / 115) : 0;
			s.ben.forEach((e, t) => e.rotation.x = (t ? -n : n) * .6), s.armar.forEach(({ a: e, fram: t, svang: r }, i) => e.rotation.x = t + (i % 2 ? n : -n) * r), a.position.y = t ? Math.abs(n) * .04 : Math.sin(e / 800) * .01, a.rotation.x = c + (t ? .05 : 0);
		}
	};
}
function ae(t, n, a = 0) {
	let l = (e, n, r, i, o = 0, s = 0, c = 0) => {
		e.position.set(n, r, i + Math.sign(i) * a), e.rotation.set(o, s, c), t.add(e);
	};
	switch (n) {
		case "rep":
			l(O(D("repring", () => new s(.1, .03, 4, 10)), S(10123850)), -.27, .6, .06, 0, Math.PI / 2, 0);
			break;
		case "amulett":
			l(O(D("amulett", () => new p(.06, 0)), S(6271136, { emissive: 666148 })), 0, .9, .23);
			break;
		case "veke":
			l(O(D("veke", () => new h(.02, .02, .16, 5)), S(15788760)), .16, .6, .25, 0, 0, .4);
			break;
		case "skold":
			l(O(D("ryggsköld", () => new h(.24, .24, .05, 8)), S(6967344)), 0, .86, -.3, Math.PI / 2, 0, 0);
			break;
		case "vaska":
			l(O(D("väska", () => new c(.12, .18, .2)), S(8018484)), .3, .56, 0);
			break;
		case "kompass":
			l(O(D("kompass", () => new h(.06, .06, .025, 10)), S(13214287)), 0, .62, .27, Math.PI / 2, 0, 0);
			break;
		case "rokpulver":
			l(O(D("pung", () => new r(.07, 0)), S(9079434)), -.24, .55, .14);
			break;
		case "spegel":
			l(O(D("skärva", () => new i(.07, 0)), S(14214898, { emissive: 1713712 })), .2, .66, .22);
			break;
		case "kastkniv":
			l(O(D("kniv", () => new c(.03, .2, .04)), S(N)), -.12, .6, .27, 0, 0, .5);
			break;
		case "benlur":
			l(O(D("benlur", () => new s(.09, .025, 5, 10, Math.PI)), S(15261900)), -.22, .62, .18, 0, 0, .6);
			break;
		case "flojt":
			l(O(D("flöjt", () => new h(.025, .025, .36, 6)), S(M)), .08, .95, -.27, 0, 0, .8);
			break;
		case "timglas": {
			let t = new o(), n = S(15261900), r = D("timglaskon", () => new e(.05, .07, 6)), i = O(r, n, 0, .035, 0);
			i.rotation.x = Math.PI, t.add(i, O(r, n, 0, -.035, 0)), l(t, -.28, .62, .06);
			break;
		}
		case "svart_parla":
			l(O(D("pärla", () => new g(.055, 10, 8)), S(1381658)), .1, .88, .23);
			break;
		case "mynt_hal":
			l(O(D("myntring", () => new s(.05, .02, 4, 10)), S(15251530)), -.1, .88, .23);
			break;
		case "rostkrona": {
			let t = new o(), n = S(10506797);
			t.add(O(D("kronring", () => new h(.15, .16, .08, 8, 1, !0)), n));
			for (let r = 0; r < 5; r++) {
				let i = r / 5 * Math.PI * 2;
				t.add(O(D("kronudd", () => new e(.03, .08, 4)), n, Math.sin(i) * .15, .08, Math.cos(i) * .15));
			}
			l(t, 0, 1.46, 0);
			break;
		}
	}
}
// skiss/valt.ts
var J = [
	"legoknekt",
	"tjuv",
	"ortkvinna",
	"kartritare",
	"ormtjusare",
	"pilgrim"
], Y = [
	"#ffcc66",
	"#66e0ff",
	"#ff7a9a",
	"#9dff7a",
	"#c9a0ff",
	"#ff9a3c",
	"#3fd0b0",
	"#f2f2f2"
], X = (e) => Math.floor(e / 2600) % 2 == 1, Z = (e) => document.getElementById(e), Q = Z("v-klasser");
if (Q) {
	let e = v(Q, 900, 200, 36.4, new l(0, .7, 0)), t = J.map((t, n) => {
		let r = k(q(t, Y[n]), Y[n]);
		return r.grupp.position.set((n - 2.5) * 1.7, 0, -(n - 2.5) * 1.7), r.grupp.rotation.y = .45, e.scen.add(r.grupp), r;
	});
	e.rita = (e) => t.forEach((t, n) => t.steg(e + n * 180, X(e)));
}
J.forEach((e, t) => {
	let n = Z(`v-${e}`);
	if (!n) return;
	let r = v(n, 220, 230, 26 * 2.6, new l(0, .8, 0)), i = [Y[t], Y[(t + 3) % 8]].map((t, n) => {
		let i = k(q(e, t), t);
		return i.grupp.position.set((n - .5) * 1, 0, -(n - .5) * 1), i.grupp.rotation.y = .45 + n * .9, r.scen.add(i.grupp), i;
	});
	r.rita = (e) => i.forEach((t, n) => t.steg(e + n * 400, X(e)));
});
var $ = Z("v-varelser");
if ($) {
	let e = v($, 900, 220, 36.4, new l(0, .8, 0)), t = d.map(([t, , n], r) => {
		let i = y(t, n);
		return i.grupp.position.set((r - 2) * 2.1, 0, -(r - 2) * 2.1), i.grupp.rotation.y = .45, e.scen.add(i.grupp), i;
	});
	e.rita = (e) => t.forEach((t) => t.steg(e, !1));
}
ee();
