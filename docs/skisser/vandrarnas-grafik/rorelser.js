import { At as e, C as t, Ct as n, Dt as r, J as i, K as a, M as o, Ot as s, S as c, St as l, U as u, _ as d, b as f, bt as p, gt as ee, h as m, i as h, kt as g, l as _, p as v, q as y, rt as te, v as b, wt as x } from "./scen.js";
// skiss/modeller-tenn.ts
var S = /* @__PURE__ */ new Map();
function C(e, t = {}) {
	let n = new m(e), r = n.getHexString() + JSON.stringify(t), a = S.get(r);
	return a || (a = new i({
		color: n,
		flatShading: !0,
		emissive: t.emissive ?? 0,
		transparent: t.opacity !== void 0,
		opacity: t.opacity ?? 1,
		side: t.opacity === void 0 ? 0 : 2
	}), w(a), S.set(r, a)), a;
}
function w(e) {
	e.onBeforeCompile = (e) => {
		e.fragmentShader = e.fragmentShader.replace("#include <opaque_fragment>", "{\n        vec3 mV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);\n        float mKant = clamp(dot(normal, mV), 0.0, 1.0);\n        float mUpp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));\n        outgoingLight *= mix(0.3, 1.0, smoothstep(0.12, 0.6, mKant));\n        outgoingLight *= 1.0 - 0.4 * clamp(-mUpp, 0.0, 1.0);\n        outgoingLight += diffuseColor.rgb * 0.28 * smoothstep(0.45, 0.9, mUpp);\n      }\n      #include <opaque_fragment>");
	}, e.customProgramCacheKey = () => "malad";
}
var T = new y({
	color: 1446156,
	side: 1
});
T.onBeforeCompile = (e) => {
	e.vertexShader = e.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n	transformed += normalize(normal) * 0.016;");
};
function ne(e) {
	let t = [];
	e.traverse((e) => {
		e instanceof a && e.material instanceof i && !e.material.transparent && t.push(e);
	}), t.forEach((e) => {
		let t = new a(e.geometry, T);
		t.userData.kontur = !0, e.add(t);
	});
}
function E(e) {
	let t = "lys" + new m(e).getHexString(), n = S.get(t);
	return n || (n = new y({ color: e }), S.set(t, n)), n;
}
var D = /* @__PURE__ */ new Map();
function O(e, t) {
	let n = D.get(e);
	return n || (n = t(), n.name = e, D.set(e, n)), n;
}
function k(e, t, n = 0, r = 0, i = 0) {
	let o = new a(e, t);
	return o.position.set(n, r, i), o.castShadow = !0, o;
}
function re(e, t, n = 1) {
	let r = new c(), i = new c();
	i.add(k(O("sockel", () => new b(.45, .5, .09, 24)), C(3880755), 0, .045, 0)), i.add(k(O("sockelkant", () => new b(.505, .505, .035, 24)), C(t), 0, .03, 0)), i.add(k(O("sockeltopp", () => new b(.44, .44, .012, 24)), C(4866100), 0, .093, 0)), i.scale.setScalar(Math.max(.85, Math.min(1.6, n))), i.children.forEach((e) => e.receiveShadow = !0);
	let a = new c();
	return a.add(e.grupp), a.position.y = A, r.add(i, a), r.userData.modell = a, ne(r), {
		grupp: r,
		steg: e.steg,
		dor: e.dor,
		gor: e.gor
	};
}
var A = .1, j = 11840924, ie = 7032622, ae = 10132114;
function M(e, t = !1) {
	let n = new m(e), r = {
		h: 0,
		s: 0,
		l: 0
	};
	return n.getHSL(r), t ? n.setHSL(r.h, r.s * .8, r.l * .72) : n.setHSL(r.h, r.s * .55, r.l * .62);
}
function oe(e) {
	let t = new m(e), n = "kant" + t.getHexString(), r = S.get(n);
	if (!r) {
		let e = new i({
			color: t,
			flatShading: !0
		});
		e.onBeforeCompile = (e) => {
			e.fragmentShader = e.fragmentShader.replace("#include <opaque_fragment>", "{\n        vec3 mV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);\n        float mKant = clamp(dot(normal, mV), 0.0, 1.0);\n        float mUpp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));\n        outgoingLight *= mix(0.3, 1.0, smoothstep(0.12, 0.6, mKant));\n        outgoingLight *= 1.0 - 0.4 * clamp(-mUpp, 0.0, 1.0);\n        outgoingLight += diffuseColor.rgb * 0.28 * smoothstep(0.45, 0.9, mUpp);\n        vec3 kL = normalize((viewMatrix * vec4(-0.7, 0.45, -0.7, 0.0)).xyz);\n        float kKant = pow(1.0 - mKant, 2.0);\n        outgoingLight += vec3(0.55, 0.68, 0.95) * 1.15 * kKant * clamp(dot(normal, kL) + 0.35, 0.0, 1.0);\n      }\n      #include <opaque_fragment>");
		}, e.customProgramCacheKey = () => "maladKant", r = e, S.set(n, r);
	}
	return r;
}
function N(e, t, n = 0, r = 0, i = 0) {
	return k(e, t instanceof u ? t : oe(t), n, r, i);
}
function P(e, t, n = 10) {
	return O("lathe" + e, () => new o(t.map(([e, t]) => new g(e, t)), n));
}
function F(e, t, n = 12) {
	return O("trasig" + e, () => {
		let e = new o(t.map(([e, t]) => new g(e, t)), n), r = e.attributes.position, i = t[0][1];
		for (let e = 0; e < r.count; e++) {
			if (r.getY(e) > i + .001) continue;
			let t = Math.atan2(r.getX(e), r.getZ(e));
			r.setY(e, r.getY(e) + Math.floor((t + Math.PI) * 6) % 3 * .05);
		}
		return e.computeVertexNormals(), e;
	});
}
function I(e, t, n, r, i = 8) {
	return O(`cyl${e}|${t}|${n}|${r}|${i}`, () => new b(t, n, r, i));
}
function L(e, t = 10) {
	return O(`klot${e}|${t}`, () => new p(e, t, Math.max(6, t - 3)));
}
function R(e, t, n) {
	return O(`låda${e}|${t}|${n}`, () => new _(e, t, n));
}
function z(e, t, n, r = !1) {
	return O(`kon${e}|${t}|${n}|${r}`, () => new d(e, t, n, 1, r));
}
function B(e, t, n, i, a = Math.PI * 2) {
	return O(`ring${e}|${t}|${n}|${i}|${a}`, () => new r(e, t, n, i, a));
}
function V(e, t, n, r, i = .15, a = .46, o = .5) {
	let s = new c();
	return s.position.set(n * .22, 1.08, 0), s.add(N(I("arm", .06, .05, a, 6), t, 0, -a / 2, 0)), s.add(N(L(.055, 6), j, 0, -a - .02, 0)), s.rotation.set(-r, 0, n * i), e.armar.push({
		a: s,
		fram: -r,
		svang: o
	}), s;
}
function H() {
	let e = new c();
	return e.position.y = 1.36, e.scale.setScalar(.82), e.add(N(L(.17), j)), e.add(N(L(.028, 5), 1709072, -.06, .02, .15), N(L(.028, 5), 1709072, .06, .02, .15)), e;
}
function U(e, t, n = .56) {
	let r = M(4866104);
	[-1, 1].forEach((i) => {
		let a = new c();
		a.position.set(i * .1, n, 0), a.add(N(I("ben", .075, .065, n, 6), t, 0, -n / 2, 0)), a.add(N(R(.13, .07, .2), r, 0, -n + .035, .03)), e.g.add(a), e.ben.push(a);
	});
}
var W = {
	morkt: M(4866104),
	lader: M(9069632),
	tra: M(10121288),
	jarn: M(11580598),
	linne: M(15656140),
	ort: M(6261310),
	guld: M(13213760)
}, se = {
	legoknekt(e, t, n) {
		U(e, W.lader);
		let r = e.kropp;
		r.add(N(P("lk", [
			[.26, .5],
			[.2, 1],
			[.16, 1.12],
			[.1, 1.16]
		]), W.jarn)), r.add(N(F("lk", [
			[.36, .42],
			[.3, .6],
			[.22, .95],
			[.17, 1.12],
			[.1, 1.16]
		]), t)), r.add(N(R(.06, .4, .02), W.linne, 0, .78, .3), N(R(.24, .06, .02), W.linne, 0, .84, .29));
		let i = H();
		i.add(N(O("järnhatt", () => new p(.19, 10, 7).scale(1, .8, 1)), W.jarn, 0, .06, 0)), i.add(N(I("brätte", .33, .33, .03, 14), W.jarn, 0, .04, 0)), r.add(i);
		let a = V(e, W.jarn, 1, .35), o = new c();
		o.position.set(0, -.5, .02), o.rotation.x = .45, o.add(N(R(.05, .62, .015), M(13159632), 0, .36, 0), N(R(.2, .035, .05), W.morkt, 0, .05, 0), N(I("fäste", .025, .025, .12, 5), W.lader, 0, -.02, 0)), a.add(o);
		let s = V(e, W.jarn, -1, .55, .12, .46, .1), l = new c();
		l.position.set(.02, -.4, .04), l.rotation.x = Math.PI / 2 - .9, l.add(N(I("sköld", .27, .27, .05, 16), t), N(I("sköldkant", .29, .29, .035, 16), n(10121288), 0, -.01, 0), N(L(.06, 8), W.jarn, 0, .04, 0)), s.add(l), r.add(a, s);
	},
	tjuv(e, t, n) {
		U(e, W.morkt, .52);
		let r = e.kropp;
		r.rotation.x = .12, r.position.z = -.03;
		let i = M(6971480);
		r.add(N(P("tj", [
			[.25, .48],
			[.2, .75],
			[.16, 1],
			[.1, 1.14]
		]), i)), r.add(N(I("bälte", .245, .245, .06, 10), W.lader, 0, .62, 0), N(L(.07, 6), n(9069632), .17, .56, .12)), r.add(N(F("tj", [
			[.4, .55],
			[.32, .8],
			[.22, 1.06],
			[.12, 1.18]
		]), t));
		let a = H();
		a.position.y = 1.32, a.add(N(z(.23, .42, 10, !0), t, 0, .12, -.04)), a.add(N(L(.2, 10), t, 0, .02, -.04)), r.add(a), [-1, 1].forEach((t) => {
			let n = V(e, i, t, .45, .35, .42, .25), a = N(R(.035, .26, .012), M(13685976), 0, -.55, .03);
			a.rotation.x = .45, n.add(a), r.add(n);
		});
	},
	ortkvinna(e, t, n) {
		let r = e.kropp;
		r.add(N(F("ok", [
			[.42, 0],
			[.36, .25],
			[.26, .65],
			[.18, .95],
			[.1, 1.13]
		]), t));
		let i = M(13153424);
		r.add(N(P("oksjal", [
			[.36, .74],
			[.28, .92],
			[.18, 1.08],
			[.1, 1.16]
		], 12), i));
		let a = N(z(.16, .36, 3), i, 0, .66, -.22);
		a.rotation.x = Math.PI + .25, r.add(a);
		let o = H();
		o.add(N(O("huvudduk", () => new p(.2, 10, 7).scale(1, 1.05, .95)), t, 0, .04, -.07)), o.add(N(z(.09, .2, 4), t, 0, -.12, -.17)), r.add(o);
		let s = V(e, t, -1, .35, .35, .46, .15), l = new c();
		l.position.set(.02, -.5, .1), l.rotation.x = .35, l.add(N(I("korg", .16, .12, .16, 10), W.tra)), l.add(N(B(.14, .018, 4, 10, Math.PI), W.tra, 0, .08, 0));
		for (let e = 0; e < 5; e++) l.add(N(z(.04, .16, 4), W.ort, Math.cos(e * 1.3) * .08, .13, Math.sin(e * 1.3) * .08));
		s.add(l);
		let u = V(e, t, 1, .4, .1, .46, .15), d = new c();
		d.position.set(0, -.48, .05), d.add(N(I("okstav", .028, .032, 1.5, 5), W.tra, 0, .3, 0)), d.add(N(B(.1, .028, 4, 8, Math.PI * 1.2), W.tra, -.1, 1.05, 0));
		let f = N(z(.06, .2, 5), n(6261310), -.19, .92, 0);
		f.rotation.x = Math.PI, d.add(f), d.rotation.x = .4, u.add(d), r.add(s, u);
	},
	kartritare(e, t, n) {
		U(e, W.morkt);
		let r = e.kropp;
		r.add(N(F("kr", [
			[.38, .28],
			[.3, .6],
			[.2, .98],
			[.15, 1.1],
			[.1, 1.15]
		]), t)), r.add(N(I("krbälte", .255, .27, .05, 10), W.lader, 0, .78, 0)), r.add(N(R(.1, .36, .02), W.linne, 0, .88, .22));
		let i = N(I("kartrulle", .08, .08, .72, 8), W.lader, 0, .95, -.27);
		i.rotation.z = .55, r.add(i, N(I("rullock", .085, .085, .06, 8), W.guld, .2, 1.24, -.27));
		let a = H(), o = M(5917244);
		a.add(N(I("mössa", .19, .2, .09, 12), o, 0, .13, 0), N(I("mössbrätte", .27, .27, .025, 12), o, 0, .09, 0));
		let s = N(z(.04, .38, 4), M(15261896), .14, .28, -.05);
		s.rotation.z = -.6, a.add(s), r.add(a);
		let l = V(e, t, -1, .55, .25, .46, .15), u = new c();
		u.position.set(.05, -.38, .08), u.rotation.z = Math.PI / 2;
		let d = n(15656140);
		for (let e = 0; e < 3; e++) u.add(N(I("karta", .045, .045, .4, 6), e === 1 ? d.clone().multiplyScalar(.85) : d, 0, 0, e * .08 - .08));
		l.add(u);
		let f = V(e, t, 1, .9, .2, .46, .2), p = N(z(.03, .3, 4), M(15788760), 0, -.55, .1);
		p.rotation.x = 1, f.add(p), r.add(l, f);
	},
	ormtjusare(t, n, r) {
		let i = t.kropp;
		[-1, 1].forEach((e) => {
			let n = new c();
			n.position.set(e * .11, .56, 0);
			let r = N(P("byxa", [
				[.06, 0],
				[.13, .1],
				[.12, .4],
				[.1, .56]
			], 8), W.linne, 0, -.56, 0);
			n.add(r), t.g.add(n), t.ben.push(n);
		}), i.add(N(F("ot", [
			[.3, .5],
			[.24, .75],
			[.17, 1.02],
			[.1, 1.14]
		], 10), n)), i.add(N(I("skärp", .275, .28, .1, 10), W.guld, 0, .62, 0));
		let a = H();
		for (let e = 0; e < 3; e++) {
			let t = N(B(.17 - e * .025, .07, 6, 12), n, 0, .1 + e * .07, 0);
			t.rotation.x = Math.PI / 2, a.add(t);
		}
		a.add(N(L(.13, 8), n, 0, .24, 0), N(L(.04, 6), M(4178080), 0, .12, .2)), i.add(a), [-1, 1].forEach((e) => i.add(V(t, M(11563070), e, 1.45, .35, .42, .05)));
		let o = N(I("flöjt", .022, .03, .44, 6), W.tra, 0, 1.26, .26);
		o.rotation.x = 1.25, i.add(o);
		let l = new c();
		l.position.set(.22, 0, .16), l.add(N(P("ormkorg", [
			[.1, 0],
			[.15, .08],
			[.13, .2],
			[.1, .22]
		], 10), W.tra));
		let u = r(7176256);
		l.add(N(O("korgorm", () => new s(new v([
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
		].map(([t, n, r]) => new e(t, n, r))), 16, .035, 6)), u)), l.add(N(O("korgormhuvud", () => new p(.05, 6, 6).scale(1, .7, 1.4)), u, 0, .6, .09)), t.g.add(l);
	},
	pilgrim(e, t, n) {
		let r = e.kropp;
		r.add(N(F("pg", [
			[.4, 0],
			[.34, .3],
			[.24, .72],
			[.17, 1],
			[.1, 1.12]
		]), t));
		let i = M(9075300);
		r.add(N(P("pgkrage", [
			[.34, .8],
			[.26, .97],
			[.16, 1.1],
			[.1, 1.15]
		], 12), i)), r.add(N(R(.16, .18, .08), W.lader, -.27, .62, .05));
		let a = N(R(.04, .7, .02), W.lader, -.05, .9, .23);
		a.rotation.z = -.55, r.add(a);
		let o = H(), s = n(6969928);
		o.add(N(I("pghatt", .16, .19, .16, 12), s, 0, .17, 0));
		let l = N(I("pgbrätte", .38, .38, .03, 16), s, 0, .09, 0);
		l.rotation.x = -.25, o.add(l), o.add(N(O("mussla", () => new p(.06, 6, 6).scale(1, 1, .4)), M(15787728), 0, .2, .17)), r.add(o), r.add(V(e, i, -1, .2, .2));
		let u = V(e, i, 1, .55, .15, .46, .1), d = new c();
		d.position.set(0, -.48, .04), d.rotation.x = .55, d.add(N(I("pgstav", .03, .03, 1.9, 5), W.tra, 0, .5, 0), N(O("kalebass", () => new p(.07, 8, 6).scale(1, 1.3, 1)), M(11569728), .07, 1.18, 0)), u.add(d), r.add(u);
	}
}, ce = (e, t) => {
	U(e, W.morkt);
	let n = e.kropp;
	n.add(N(F("vanlig", [
		[.34, .4],
		[.28, .65],
		[.2, .98],
		[.1, 1.14]
	]), t));
	let r = H();
	r.add(N(z(.23, .42, 10, !0), t, 0, .12, -.04), N(L(.2, 10), t, 0, .02, -.04)), n.add(r), [-1, 1].forEach((r) => n.add(V(e, t, r, .2, .18)));
};
function le(e, t, n = [], r) {
	let i = new c(), a = new c(), o = {
		g: new c(),
		kropp: a,
		ben: [],
		armar: []
	};
	o.g.scale.set(.9, 1.1, .9), o.g.rotation.x = .07, o.g.add(a), i.add(o.g), (se[e] || ce)(o, M(t, !0), (e) => M(r || e));
	let s = a.rotation.x;
	return n.forEach((e) => de(a, e, .04)), {
		grupp: i,
		steg(e, t) {
			let n = t ? Math.sin(e / 115) : 0;
			o.ben.forEach((e, t) => e.rotation.x = (t ? -n : n) * .6), o.armar.forEach(({ a: e, fram: t, svang: r }, i) => e.rotation.x = t + (i % 2 ? n : -n) * r), a.position.y = t ? Math.abs(n) * .04 : Math.sin(e / 800) * .01, a.rotation.x = s + (t ? .05 : 0);
		},
		gor(e, t, n) {
			ue(o, e, t, n);
		}
	};
}
function ue(e, t, n, r) {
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
function de(e, n, i = 0) {
	let a = (t, n, r, a, o = 0, s = 0, c = 0) => {
		t.position.set(n, r, a + Math.sign(a) * i), t.rotation.set(o, s, c), e.add(t);
	};
	switch (n) {
		case "rep":
			a(k(O("repring", () => new r(.1, .03, 4, 10)), C(10123850)), -.27, .6, .06, 0, Math.PI / 2, 0);
			break;
		case "amulett":
			a(k(O("amulett", () => new te(.06, 0)), C(6271136, { emissive: 666148 })), 0, .9, .23);
			break;
		case "veke":
			a(k(O("veke", () => new b(.02, .02, .16, 5)), C(15788760)), .16, .6, .25, 0, 0, .4);
			break;
		case "skold":
			a(k(O("ryggsköld", () => new b(.24, .24, .05, 8)), C(6967344)), 0, .86, -.3, Math.PI / 2, 0, 0);
			break;
		case "vaska":
			a(k(O("väska", () => new _(.12, .18, .2)), C(8018484)), .3, .56, 0);
			break;
		case "kompass":
			a(k(O("kompass", () => new b(.06, .06, .025, 10)), C(13214287)), 0, .62, .27, Math.PI / 2, 0, 0);
			break;
		case "rokpulver":
			a(k(O("pung", () => new t(.07, 0)), C(9079434)), -.24, .55, .14);
			break;
		case "spegel":
			a(k(O("skärva", () => new x(.07, 0)), C(14214898, { emissive: 1713712 })), .2, .66, .22);
			break;
		case "kastkniv":
			a(k(O("kniv", () => new _(.03, .2, .04)), C(ae)), -.12, .6, .27, 0, 0, .5);
			break;
		case "benlur":
			a(k(O("benlur", () => new r(.09, .025, 5, 10, Math.PI)), C(15261900)), -.22, .62, .18, 0, 0, .6);
			break;
		case "flojt":
			a(k(O("flöjt", () => new b(.025, .025, .36, 6)), C(ie)), .08, .95, -.27, 0, 0, .8);
			break;
		case "timglas": {
			let e = new c(), t = C(15261900), n = O("timglaskon", () => new d(.05, .07, 6)), r = k(n, t, 0, .035, 0);
			r.rotation.x = Math.PI, e.add(r, k(n, t, 0, -.035, 0)), a(e, -.28, .62, .06);
			break;
		}
		case "svart_parla":
			a(k(O("pärla", () => new p(.055, 10, 8)), C(1381658)), .1, .88, .23);
			break;
		case "mynt_hal":
			a(k(O("myntring", () => new r(.05, .02, 4, 10)), C(15251530)), -.1, .88, .23);
			break;
		case "rostkrona": {
			let e = new c(), t = C(10506797);
			e.add(k(O("kronring", () => new b(.15, .16, .08, 8, 1, !0)), t));
			for (let n = 0; n < 5; n++) {
				let r = n / 5 * Math.PI * 2;
				e.add(k(O("kronudd", () => new d(.03, .08, 4)), t, Math.sin(r) * .15, .08, Math.cos(r) * .15));
			}
			a(e, 0, 1.46, 0);
			break;
		}
	}
}
function G(e) {
	return 1 - (1 - Math.min(1, Math.max(0, e))) ** 3;
}
var fe = new m(16726554), K = 15261896;
function q(e, t = !1) {
	let n = new m(e);
	t && n.lerp(new m(6969920), .25);
	let r = {
		h: 0,
		s: 0,
		l: 0
	};
	return n.getHSL(r), n.setHSL(r.h, r.s * .5, r.l * (t ? .4 : .45));
}
function J(e, t) {
	return new a(L(t * 1.3, 6), E(new m(e).lerp(fe, .35)));
}
function Y(e, t, n, r, i, a, o = .16, s = .035) {
	let c = N(z(s, o, 4), e, t, n, r);
	return c.rotation.set(i, 0, a), c;
}
function X(t, n, r, i, a) {
	let o = N(I("stav", i, r, t.distanceTo(n), 5), a);
	return o.position.copy(t).add(n).multiplyScalar(.5), o.quaternion.setFromUnitVectors(new e(0, 1, 0), n.clone().sub(t).normalize()), o;
}
var Z = (t, n, r) => new e(t, n, r);
function Q(e, t, n, r, i) {
	let a = new c();
	a.position.copy(e);
	let o = t.clone().sub(e), s = n.clone().sub(e);
	return a.add(X(Z(0, 0, 0), o, r, r * .8, i), X(o, s, r * .8, r * .35, i), N(L(r * .9, 5), i, o.x, o.y, o.z)), a;
}
function pe(e, t) {
	let n = he[e];
	if (!n) return null;
	let r = new c(), i = n(r, new m(t || me[e]));
	r.scale.setScalar(1.12), r.rotation.x = .1;
	let a = new c();
	return a.add(r), {
		grupp: a,
		steg: i.steg,
		dor: i.dor,
		gor: i.gor && ((e, t, n) => i.gor.call(i, e, t, n))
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
		let n = q(t, !0), r = q(t.clone().multiplyScalar(.88), !0), i = new c();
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
		].forEach(([e, t, r]) => i.add(N(O("kryparled" + e, () => new p(e, 10, 7).scale(1, .62, 1.1)), n, 0, t, r))), [-.18, .12].forEach((e) => {
			let t = N(B(.22, .03, 4, 10, Math.PI), r, 0, .32, e);
			t.rotation.y = Math.PI / 2, i.add(t);
		}), [-1, 1].forEach((e) => {
			let n = N(z(.035, .2, 4), q(t.clone().multiplyScalar(.8), !0), e * .07, .24, .48);
			n.rotation.set(Math.PI / 2, 0, -e * .5), i.add(n);
		}), i.add(N(O("kryparmun", () => new p(.09, 8, 6).scale(1, .6, .6)), 1705990, 0, .24, .47));
		for (let e = -2; e <= 2; e++) i.add(Y(q(K), e * .035, .27, .5, Math.PI, 0, .07, .014));
		for (let e = 0; e < 6; e++) i.add(Y(q(9076848), 0, .5, -.38 + e * .13, -.3, 0, .12, .02));
		let a = [];
		for (let t = 0; t < 4; t++) {
			let r = -.3 + t * .2, i = (t - 1.5) * .35;
			[-1, 1].forEach((o) => {
				let s = Q(Z(o * .18, .34, r), Z(o * .42, .6, r + i * .25), Z(o * .6, 0, r + i * .45), .04, n);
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
				let t = G(e);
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
		let n = q(t.clone().multiplyScalar(1.25)), r = q(t.clone().lerp(new m(14209168), .6));
		e.add(N(P("damm", [
			[.56, 0],
			[.45, .08],
			[.22, .14],
			[0, .16]
		], 12), q(11049080)));
		let i = N(B(.34, .11, 6, 16, Math.PI * 1.7), n, 0, .16, 0);
		i.rotation.x = Math.PI / 2, e.add(i);
		let a = new c();
		e.add(a);
		let o = (e) => new v(e.map(([e, t, n]) => Z(e, t, n)));
		a.add(N(O("yngelhals", () => new s(o([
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
		]), 24, .1, 8)), n)), a.add(N(O("yngelbuk", () => new s(o([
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
		let l = new c();
		l.position.set(.05, 1.28, .1), l.rotation.x = .35, l.add(N(O("yngelnacke", () => new p(.24, 10, 7).scale(1, 1.15, .25)), n, 0, -.08, -.08)), l.add(N(O("yngelhuvud", () => new p(.14, 8, 6).scale(1, .6, 1.5)), n, 0, 0, .08)), [-1, 1].forEach((e) => l.add(J(16763955, .035).translateX(e * .08).translateY(.05).translateZ(.17))), l.add(N(R(.16, .03, .2), 2754566, 0, -.06, .14)), [-1, 1].forEach((e) => l.add(Y(q(K), e * .05, -.08, .2, Math.PI, 0, .1, .018)));
		let u = N(R(.02, .01, .16), 9052192, 0, -.03, .3);
		return l.add(u), a.add(l), {
			steg(e) {
				a.rotation.y = Math.sin(e / 650) * .18, l.position.y = 1.28 + Math.sin(e / 400) * .03, u.visible = Math.sin(e / 300) > .3;
			},
			dor(e) {
				let t = G(e);
				a.scale.y = 1 - .8 * t, l.rotation.x = .35 + 1.1 * t, u.visible = !1;
			},
			gor(e, t) {
				let n = Math.sin(Math.PI * t);
				if (e === "upp") this.dor(1 - t), a.rotation.y += (1 - t) * 2.5;
				else if (e === "anfall") {
					let e = t < .45 ? t / .45 : 0, n = t < .45 ? 0 : Math.sin(Math.PI * (t - .45) / .55);
					a.rotation.x = -.35 * e + .55 * n, l.position.z = .1 + .15 * n, u.visible = !1;
				} else e === "traffad" && (a.rotation.y = Math.sin(t * Math.PI * 3) * .4 * n);
			}
		};
	},
	fjallvakt(e, t) {
		let n = q(t.clone().multiplyScalar(1.3)), r = q(t.clone().multiplyScalar(.8)), i = q(12633280), a = q(2761760), o = new c();
		e.add(o);
		let s = [-1, 1].map((t) => {
			let n = new c();
			return n.position.set(t * .1, .5, 0), n.add(N(I("vaktben", .075, .065, .5, 6), r, 0, -.25, 0), N(R(.13, .07, .2), r, 0, -.465, .03)), e.add(n), n;
		});
		for (let e = 0; e < 5; e++) o.add(N(z(.34 - e * .035, .2, 10, !0), e % 2 ? n : r, 0, .6 + e * .13, 0));
		o.add(N(O("vaktaxlar", () => new p(.2, 8, 6).scale(1.2, .6, 1)), n, 0, 1.12, 0)), [-1, 1].forEach((e) => {
			for (let t = 0; t < 3; t++) o.add(Y(a, e * (.22 + t * .06), 1.2 - t * .03, -.02, 0, -e * (.5 + t * .25)));
		});
		let l = new c();
		l.position.y = 1.36, l.add(N(O("vakthjälm", () => new p(.17, 10, 7).scale(1, .9, 1.45)), i, 0, 0, .05)), l.add(N(R(.04, .16, .42), n, 0, .16, -.02));
		for (let e = 0; e < 4; e++) l.add(Y(a, 0, .2, -.15 + e * .1, -.2, 0, .12, .025));
		[-1, 1].forEach((e) => l.add(J(16763972, .03).translateX(e * .08).translateZ(.2))), o.add(l);
		let u = new c();
		u.position.set(-.22, 1.08, 0), u.add(N(I("vaktarm", .06, .05, .46, 6), r, 0, -.23, 0)), u.rotation.set(-.4, 0, -.08);
		let d = new c();
		d.position.set(0, -.4, .06), d.rotation.x = -.15, d.add(N(O("vaktsköld", () => {
			let e = new ee();
			return e.moveTo(0, .45), e.lineTo(.24, .3), e.lineTo(.2, -.2), e.lineTo(0, -.42), e.lineTo(-.2, -.2), e.lineTo(-.24, .3), e.closePath(), new f(e, {
				depth: .05,
				bevelEnabled: !1
			});
		}), r));
		for (let e = 0; e < 3; e++) for (let t = 0; t < 3; t++) d.add(Y(n, -.11 + t * .11, .22 - e * .2, .07, Math.PI, 0, .1, .06));
		u.add(d);
		let m = new c();
		m.position.set(.22, 1.08, 0), m.add(N(I("vaktarm", .06, .05, .46, 6), r, 0, -.23, 0)), m.rotation.set(-.12, 0, .15);
		let h = new c();
		return h.position.set(0, -.48, .02), h.add(N(I("vaktspjut", .025, .025, 2, 5), q(10121288), 0, .5, 0)), h.add(N(O("spjutudd", () => new p(.07, 6, 6).scale(.6, 2.2, .25)), i, 0, 1.58, 0)), m.add(h), o.add(u, m), {
			steg(e, t) {
				let n = t ? Math.sin(e / 140) : 0;
				s[0].rotation.x = n * .45, s[1].rotation.x = -n * .45, o.position.y = t ? Math.abs(n) * .03 : Math.sin(e / 900) * .008;
			},
			dor(t) {
				let n = G(t);
				e.rotation.x = .1 - n * Math.PI * .47, e.position.y = n * .3, u.rotation.z = -.08 - 1.2 * n, d.position.y = -.4 - .3 * n;
			},
			gor(t, n) {
				let r = Math.sin(Math.PI * n);
				if (t === "upp") {
					let t = Math.sin(n * Math.PI * 2);
					e.position.z = -.9 * (1 - G(n)), s[0].rotation.x = t * .5, s[1].rotation.x = -t * .5, o.position.y = Math.abs(t) * .05;
				} else t === "anfall" ? (m.rotation.x = -.12 - 1.3 * r, h.position.z = .02 + .25 * r) : (t === "traffad" || t === "garden") && (u.rotation.x = -.4 - .5 * r);
			}
		};
	},
	gallgast(e, t) {
		let n = new i({
			color: q(t.clone().multiplyScalar(1.2)),
			emissive: 2379818,
			transparent: !0,
			opacity: .72,
			flatShading: !0
		});
		w(n);
		let r = null, o = new c();
		o.position.y = .16, e.add(o), o.add(k(O("gastkåpa", () => {
			let e = new d(.42, 1.25, 14, 3, !0), t = e.attributes.position;
			for (let e = 0; e < t.count; e++) if (t.getY(e) < -.6) {
				let n = Math.atan2(t.getX(e), t.getZ(e));
				t.setY(e, t.getY(e) + (Math.floor((n + Math.PI) * 14 / (Math.PI * 2)) % 2 ? .16 : 0));
			}
			return e.computeVertexNormals(), e;
		}), n, 0, .62, 0)), o.add(k(z(.22, .4, 10, !0), n, 0, 1.38, -.02)), o.add(new a(L(.13, 8), E(793102)).translateY(1.28).translateZ(.04)), [-1, 1].forEach((e) => o.add(J(14745536, .035).translateX(e * .06).translateY(1.3).translateZ(.15)));
		let s = [-1, 1].map((e) => {
			let t = new c();
			t.position.set(e * .24, 1, .12);
			let r = k(z(.09, .45, 6, !0), n);
			r.rotation.x = Math.PI / 2 + .7, t.add(r);
			for (let e = -1; e <= 1; e++) t.add(Y(q(13164728), e * .04, -.12, .2, Math.PI / 2 + .9, 0, .16, .016));
			return o.add(t), t;
		});
		o.add(N(I("gastbälte", .3, .31, .05, 12), q(6967344), 0, .75, 0), N(R(.08, .08, .02), q(13213760), 0, .75, .31));
		let l = N(R(.04, .3, .012), q(10528928), .28, .58, .12);
		return l.rotation.z = .25, o.add(l, N(R(.16, .03, .04), q(5917240), .25, .73, .12)), {
			steg(e) {
				o.position.y = .16 + Math.sin(e / 500) * .05, s.forEach((t, n) => t.rotation.x = Math.sin(e / 420 + n) * .12);
			},
			dor(e) {
				if (!r) {
					let e = n.clone();
					e.onBeforeCompile = n.onBeforeCompile, r = e, o.traverse((t) => {
						t instanceof a && t.material === n && (t.material = e);
					});
				}
				let t = G(e);
				o.position.y = .16 + t * .9, r.opacity = .72 * (1 - t), o.traverse((e) => {
					e instanceof a && e.material !== r && (e.visible = t < .5);
				});
			},
			gor(e, t, n) {
				let r = Math.sin(Math.PI * t);
				e === "upp" ? this.dor(1 - t) : e === "anfall" ? (o.position.z = .35 * r, o.scale.set(1 - .25 * r, 1 + .1 * r, 1 - .25 * r), s.forEach((e) => e.rotation.x = -.6 * r)) : e === "traffad" && (o.visible = r < .05 || Math.sin(n / 30) > -.6 * r, o.position.x = Math.sin(n / 25) * .05 * r), e !== "traffad" && (o.visible = !0);
			}
		};
	},
	benvaktare(e, t) {
		let n = q(t, !0), r = [-1, 1].map((t) => {
			let r = Q(Z(t * .12, .62, 0), Z(t * .16, .34, .1), Z(t * .14, .02, .02), .045, n);
			return e.add(r), r;
		});
		e.add(N(O("höft", () => new p(.14, 6, 6).scale(1.4, .6, 1)), n, 0, .62, 0));
		for (let t = 0; t < 9; t++) e.add(N(L(.06, 5), n, 0, .7 + t * .09, -.14 + Math.sin(t / 3) * .04));
		for (let t = 0; t < 5; t++) {
			let r = N(B(.3 - Math.abs(t - 1.5) * .03, .028, 4, 14, Math.PI * 1.45), n, 0, .82 + t * .1, -.1);
			r.rotation.set(Math.PI / 2 - .25, 0, Math.PI * .5 - Math.PI * .725), e.add(r);
		}
		for (let t = 0; t < 7; t++) e.add(Y(n, 0, .78 + t * .1, -.24, -1.2, 0, .16, .025));
		let i = new c();
		i.position.set(0, 1.42, .02), i.rotation.x = .25, i.add(N(O("skalle", () => new p(.15, 8, 6).scale(1, .9, 1.5)), n, 0, 0, .04)), i.add(N(R(.16, .05, .28), n, 0, -.1, .12)), [-1, 1].forEach((e) => i.add(J(16738890, .035).translateX(e * .07).translateY(.03).translateZ(.18))), e.add(i);
		for (let t = -2; t <= 2; t++) e.add(Y(q(K), t * .035, 1.3, .2, Math.PI + .25, 0, .07, .013));
		let a = [-1, 1].map((t) => {
			let r = Q(Z(t * .3, 1.22, -.05), Z(t * .4, .88, .12), Z(t * .34, .6, .26), .035, n);
			for (let e = -1; e <= 1; e++) r.add(Y(n, t * .04 + e * .04, -.67, .35, 2.4, 0, .14, .018));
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
					let a = G(t * 1.4 - n.y / 1.7 * .4), o = i * 2.39;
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
}, ge = {
	anfall: 650,
	traffad: 520,
	ta: 800,
	sok: 800,
	drick: 900,
	garden: 2400,
	fast: 2e3,
	upp: 1300
};
function _e(e, t, n, r) {
	let i = Math.sin(Math.PI * n);
	switch (t) {
		case "anfall":
			e.position.z += .42 * i, e.rotation.x += .35 * i;
			break;
		case "traffad":
			e.position.z -= .2 * i, e.position.x += Math.sin(r / 22) * .035 * i, e.rotation.x -= .32 * i;
			break;
		case "ta":
		case "sok":
			e.position.y -= .2 * i, e.rotation.x += .5 * i;
			break;
		case "drick":
			e.rotation.x -= .28 * i;
			break;
		case "garden":
			e.position.z -= .06 * $(n), e.position.y -= .04 * $(n), e.rotation.x += .12 * $(n);
			break;
		case "fast": e.position.x += Math.sin(r / 45) * .035 * $(n) * (Math.sin(r / 180) > 0 ? 1 : .2), e.position.y -= .06 * $(n), e.rotation.z += Math.sin(r / 70) * .06 * $(n);
	}
}
function $(e) {
	return Math.max(0, Math.min(1, e * 6, (1 - e) * 6));
}
function ve(e, t, r, i) {
	if (!r.some((e) => e === "gift" || e === "blick" || e === "guld")) return t && (t.visible = !1), t;
	if (!t) {
		let r = new c(), i = new y({
			color: 9097290,
			transparent: !0,
			opacity: .8,
			depthWrite: !1
		}), o = new p(.075, 6, 4);
		for (let e = 0; e < 4; e++) {
			let t = new a(o, i);
			t.name = "gift", t.userData.i = e, r.add(t);
		}
		let s = new l(new n({
			map: h(),
			color: 16765498,
			transparent: !0,
			depthWrite: !1,
			blending: 2
		}));
		s.name = "blick", s.scale.set(1.3, 1.3, 1), r.add(s);
		let u = new a(new p(.1, 8, 6), new y({ color: 16769354 }));
		u.name = "blick", u.scale.set(1, .45, 1), r.add(u);
		let d = new n({
			map: h(),
			color: 16769162,
			transparent: !0,
			depthWrite: !1,
			blending: 2
		});
		for (let e = 0; e < 5; e++) {
			let t = new l(d);
			t.name = "guld", t.userData.i = e, r.add(t);
		}
		e.add(r), t = r;
	}
	return t.visible = !0, t.children.forEach((e) => {
		e.visible = r.includes(e.name);
		let t = e.userData.i || 0;
		if (e.name === "gift") {
			let n = ((i / 1400 + t / 4) % 1 + 1) % 1;
			e.position.set(Math.sin(t * 2.3 + i / 500) * .18, 1.5 + n * .9, Math.cos(t * 1.7) * .12), e.scale.setScalar(.6 + n * .8);
		} else if (e.name === "blick") {
			let t = .75 + .25 * Math.sin(i / 420);
			e.position.set(0, 2.75 + .05 * Math.sin(i / 700), 0), e instanceof l && e.scale.set(1.3 * t, 1.3 * t, 1);
		} else if (e.name === "guld") {
			let n = t * 1.26 + i / 900, r = Math.max(0, Math.sin(i / 160 + t * 2.1));
			e.position.set(Math.sin(n) * .32, .8 + .08 * Math.sin(t * 3.1), Math.cos(n) * .32), e.scale.setScalar(.08 + .18 * r);
		}
	}), t;
}
export { re as a, A as i, _e as n, le as o, ve as r, pe as s, ge as t };
