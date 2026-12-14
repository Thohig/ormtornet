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
	}), re(i), b.set(r, i)), i;
}
function re(e) {
	e.onBeforeCompile = (e) => {
		e.fragmentShader = e.fragmentShader.replace("#include <opaque_fragment>", "{\n        vec3 mV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);\n        float mKant = clamp(dot(normal, mV), 0.0, 1.0);\n        float mUpp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));\n        outgoingLight *= mix(0.3, 1.0, smoothstep(0.12, 0.6, mKant));\n        outgoingLight *= 1.0 - 0.4 * clamp(-mUpp, 0.0, 1.0);\n        outgoingLight += diffuseColor.rgb * 0.28 * smoothstep(0.45, 0.9, mUpp);\n      }\n      #include <opaque_fragment>");
	}, e.customProgramCacheKey = () => "malad";
}
var ie = new a({
	color: 1446156,
	side: 1
});
ie.onBeforeCompile = (e) => {
	e.vertexShader = e.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n	transformed += normalize(normal) * 0.016;");
};
function ae(e) {
	let t = [];
	e.traverse((e) => {
		e instanceof r && e.material instanceof g && !e.material.transparent && t.push(e);
	}), t.forEach((e) => {
		let t = new r(e.geometry, ie);
		t.userData.kontur = !0, e.add(t);
	});
}
function S(e) {
	let t = "lys" + new h(e).getHexString(), n = b.get(t);
	return n || (n = new a({ color: e }), b.set(t, n)), n;
}
var oe = /* @__PURE__ */ new Map();
function C(e, t) {
	let n = oe.get(e);
	return n || (n = t(), n.name = e, oe.set(e, n)), n;
}
function w(e, t, n = 0, i = 0, a = 0) {
	let o = new r(e, t);
	return o.position.set(n, i, a), o.castShadow = !0, o;
}
function T(e, t, n = 1) {
	let r = new v(), i = new v();
	i.add(w(C("sockel", () => new c(.45, .5, .09, 24)), x(3880755), 0, .045, 0)), i.add(w(C("sockelkant", () => new c(.505, .505, .035, 24)), x(t), 0, .03, 0)), i.add(w(C("sockeltopp", () => new c(.44, .44, .012, 24)), x(4866100), 0, .093, 0)), i.scale.setScalar(Math.max(.85, Math.min(1.6, n))), i.children.forEach((e) => e.receiveShadow = !0);
	let a = new v();
	return a.add(e.grupp), a.position.y = se, r.add(i, a), r.userData.modell = a, ae(r), {
		grupp: r,
		steg: e.steg,
		dor: e.dor,
		gor: e.gor
	};
}
var se = .1, ce = 11840924, le = 7032622, ue = 10132114;
function E(e, t = !1) {
	let n = new h(e), r = {
		h: 0,
		s: 0,
		l: 0
	};
	return n.getHSL(r), t ? n.setHSL(r.h, r.s * .8, r.l * .72) : n.setHSL(r.h, r.s * .55, r.l * .62);
}
function de(e) {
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
function D(e, t, n = 0, r = 0, a = 0) {
	return w(e, t instanceof i ? t : de(t), n, r, a);
}
function O(e, t, n = 10) {
	return C("lathe" + e, () => new p(t.map(([e, t]) => new o(e, t)), n));
}
function k(e, t, n = 12) {
	return C("trasig" + e, () => {
		let e = new p(t.map(([e, t]) => new o(e, t)), n), r = e.attributes.position, i = t[0][1];
		for (let e = 0; e < r.count; e++) {
			if (r.getY(e) > i + .001) continue;
			let t = Math.atan2(r.getX(e), r.getZ(e));
			r.setY(e, r.getY(e) + Math.floor((t + Math.PI) * 6) % 3 * .05);
		}
		return e.computeVertexNormals(), e;
	});
}
function A(e, t, n, r, i = 8) {
	return C(`cyl${e}|${t}|${n}|${r}|${i}`, () => new c(t, n, r, i));
}
function j(e, t = 10) {
	return C(`klot${e}|${t}`, () => new y(e, t, Math.max(6, t - 3)));
}
function M(e, t, n) {
	return C(`låda${e}|${t}|${n}`, () => new l(e, t, n));
}
function N(e, t, n, r = !1) {
	return C(`kon${e}|${t}|${n}|${r}`, () => new d(e, t, n, 1, r));
}
function P(e, t, r, i, a = Math.PI * 2) {
	return C(`ring${e}|${t}|${r}|${i}|${a}`, () => new n(e, t, r, i, a));
}
function F(e, t, n, r, i = .15, a = .46, o = .5) {
	let s = new v();
	return s.position.set(n * .22, 1.08, 0), s.add(D(A("arm", .06, .05, a, 6), t, 0, -a / 2, 0)), s.add(D(j(.055, 6), ce, 0, -a - .02, 0)), s.rotation.set(-r, 0, n * i), e.armar.push({
		a: s,
		fram: -r,
		svang: o
	}), s;
}
function I() {
	let e = new v();
	return e.position.y = 1.36, e.scale.setScalar(.82), e.add(D(j(.17), ce)), e.add(D(j(.028, 5), 1709072, -.06, .02, .15), D(j(.028, 5), 1709072, .06, .02, .15)), e;
}
function L(e, t, n = .56) {
	let r = E(4866104);
	[-1, 1].forEach((i) => {
		let a = new v();
		a.position.set(i * .1, n, 0), a.add(D(A("ben", .075, .065, n, 6), t, 0, -n / 2, 0)), a.add(D(M(.13, .07, .2), r, 0, -n + .035, .03)), e.g.add(a), e.ben.push(a);
	});
}
var R = {
	morkt: E(4866104),
	lader: E(9069632),
	tra: E(10121288),
	jarn: E(11580598),
	linne: E(15656140),
	ort: E(6261310),
	guld: E(13213760)
}, fe = {
	legoknekt(e, t, n) {
		L(e, R.lader);
		let r = e.kropp;
		r.add(D(O("lk", [
			[.26, .5],
			[.2, 1],
			[.16, 1.12],
			[.1, 1.16]
		]), R.jarn)), r.add(D(k("lk", [
			[.36, .42],
			[.3, .6],
			[.22, .95],
			[.17, 1.12],
			[.1, 1.16]
		]), t)), r.add(D(M(.06, .4, .02), R.linne, 0, .78, .3), D(M(.24, .06, .02), R.linne, 0, .84, .29));
		let i = I();
		i.add(D(C("järnhatt", () => new y(.19, 10, 7).scale(1, .8, 1)), R.jarn, 0, .06, 0)), i.add(D(A("brätte", .33, .33, .03, 14), R.jarn, 0, .04, 0)), r.add(i);
		let a = F(e, R.jarn, 1, .35), o = new v();
		o.position.set(0, -.5, .02), o.rotation.x = .45, o.add(D(M(.05, .62, .015), E(13159632), 0, .36, 0), D(M(.2, .035, .05), R.morkt, 0, .05, 0), D(A("fäste", .025, .025, .12, 5), R.lader, 0, -.02, 0)), a.add(o);
		let s = F(e, R.jarn, -1, .55, .12, .46, .1), c = new v();
		c.position.set(.02, -.4, .04), c.rotation.x = Math.PI / 2 - .9, c.add(D(A("sköld", .27, .27, .05, 16), t), D(A("sköldkant", .29, .29, .035, 16), n(10121288), 0, -.01, 0), D(j(.06, 8), R.jarn, 0, .04, 0)), s.add(c), r.add(a, s);
	},
	tjuv(e, t, n) {
		L(e, R.morkt, .52);
		let r = e.kropp;
		r.rotation.x = .12, r.position.z = -.03;
		let i = E(6971480);
		r.add(D(O("tj", [
			[.25, .48],
			[.2, .75],
			[.16, 1],
			[.1, 1.14]
		]), i)), r.add(D(A("bälte", .245, .245, .06, 10), R.lader, 0, .62, 0), D(j(.07, 6), n(9069632), .17, .56, .12)), r.add(D(k("tj", [
			[.4, .55],
			[.32, .8],
			[.22, 1.06],
			[.12, 1.18]
		]), t));
		let a = I();
		a.position.y = 1.32, a.add(D(N(.23, .42, 10, !0), t, 0, .12, -.04)), a.add(D(j(.2, 10), t, 0, .02, -.04)), r.add(a), [-1, 1].forEach((t) => {
			let n = F(e, i, t, .45, .35, .42, .25), a = D(M(.035, .26, .012), E(13685976), 0, -.55, .03);
			a.rotation.x = .45, n.add(a), r.add(n);
		});
	},
	ortkvinna(e, t, n) {
		let r = e.kropp;
		r.add(D(k("ok", [
			[.42, 0],
			[.36, .25],
			[.26, .65],
			[.18, .95],
			[.1, 1.13]
		]), t));
		let i = E(13153424);
		r.add(D(O("oksjal", [
			[.36, .74],
			[.28, .92],
			[.18, 1.08],
			[.1, 1.16]
		], 12), i));
		let a = D(N(.16, .36, 3), i, 0, .66, -.22);
		a.rotation.x = Math.PI + .25, r.add(a);
		let o = I();
		o.add(D(C("huvudduk", () => new y(.2, 10, 7).scale(1, 1.05, .95)), t, 0, .04, -.07)), o.add(D(N(.09, .2, 4), t, 0, -.12, -.17)), r.add(o);
		let s = F(e, t, -1, .35, .35, .46, .15), c = new v();
		c.position.set(.02, -.5, .1), c.rotation.x = .35, c.add(D(A("korg", .16, .12, .16, 10), R.tra)), c.add(D(P(.14, .018, 4, 10, Math.PI), R.tra, 0, .08, 0));
		for (let e = 0; e < 5; e++) c.add(D(N(.04, .16, 4), R.ort, Math.cos(e * 1.3) * .08, .13, Math.sin(e * 1.3) * .08));
		s.add(c);
		let l = F(e, t, 1, .4, .1, .46, .15), u = new v();
		u.position.set(0, -.48, .05), u.add(D(A("okstav", .028, .032, 1.5, 5), R.tra, 0, .3, 0)), u.add(D(P(.1, .028, 4, 8, Math.PI * 1.2), R.tra, -.1, 1.05, 0));
		let d = D(N(.06, .2, 5), n(6261310), -.19, .92, 0);
		d.rotation.x = Math.PI, u.add(d), u.rotation.x = .4, l.add(u), r.add(s, l);
	},
	kartritare(e, t, n) {
		L(e, R.morkt);
		let r = e.kropp;
		r.add(D(k("kr", [
			[.38, .28],
			[.3, .6],
			[.2, .98],
			[.15, 1.1],
			[.1, 1.15]
		]), t)), r.add(D(A("krbälte", .255, .27, .05, 10), R.lader, 0, .78, 0)), r.add(D(M(.1, .36, .02), R.linne, 0, .88, .22));
		let i = D(A("kartrulle", .08, .08, .72, 8), R.lader, 0, .95, -.27);
		i.rotation.z = .55, r.add(i, D(A("rullock", .085, .085, .06, 8), R.guld, .2, 1.24, -.27));
		let a = I(), o = E(5917244);
		a.add(D(A("mössa", .19, .2, .09, 12), o, 0, .13, 0), D(A("mössbrätte", .27, .27, .025, 12), o, 0, .09, 0));
		let s = D(N(.04, .38, 4), E(15261896), .14, .28, -.05);
		s.rotation.z = -.6, a.add(s), r.add(a);
		let c = F(e, t, -1, .55, .25, .46, .15), l = new v();
		l.position.set(.05, -.38, .08), l.rotation.z = Math.PI / 2;
		let u = n(15656140);
		for (let e = 0; e < 3; e++) l.add(D(A("karta", .045, .045, .4, 6), e === 1 ? u.clone().multiplyScalar(.85) : u, 0, 0, e * .08 - .08));
		c.add(l);
		let d = F(e, t, 1, .9, .2, .46, .2), f = D(N(.03, .3, 4), E(15788760), 0, -.55, .1);
		f.rotation.x = 1, d.add(f), r.add(c, d);
	},
	ormtjusare(e, n, r) {
		let i = e.kropp;
		[-1, 1].forEach((t) => {
			let n = new v();
			n.position.set(t * .11, .56, 0);
			let r = D(O("byxa", [
				[.06, 0],
				[.13, .1],
				[.12, .4],
				[.1, .56]
			], 8), R.linne, 0, -.56, 0);
			n.add(r), e.g.add(n), e.ben.push(n);
		}), i.add(D(k("ot", [
			[.3, .5],
			[.24, .75],
			[.17, 1.02],
			[.1, 1.14]
		], 10), n)), i.add(D(A("skärp", .275, .28, .1, 10), R.guld, 0, .62, 0));
		let a = I();
		for (let e = 0; e < 3; e++) {
			let t = D(P(.17 - e * .025, .07, 6, 12), n, 0, .1 + e * .07, 0);
			t.rotation.x = Math.PI / 2, a.add(t);
		}
		a.add(D(j(.13, 8), n, 0, .24, 0), D(j(.04, 6), E(4178080), 0, .12, .2)), i.add(a), [-1, 1].forEach((t) => i.add(F(e, E(11563070), t, 1.45, .35, .42, .05)));
		let o = D(A("flöjt", .022, .03, .44, 6), R.tra, 0, 1.26, .26);
		o.rotation.x = 1.25, i.add(o);
		let s = new v();
		s.position.set(.22, 0, .16), s.add(D(O("ormkorg", [
			[.1, 0],
			[.15, .08],
			[.13, .2],
			[.1, .22]
		], 10), R.tra));
		let c = r(7176256);
		s.add(D(C("korgorm", () => new t(new u([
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
		].map(([e, t, n]) => new m(e, t, n))), 16, .035, 6)), c)), s.add(D(C("korgormhuvud", () => new y(.05, 6, 6).scale(1, .7, 1.4)), c, 0, .6, .09)), e.g.add(s);
	},
	pilgrim(e, t, n) {
		let r = e.kropp;
		r.add(D(k("pg", [
			[.4, 0],
			[.34, .3],
			[.24, .72],
			[.17, 1],
			[.1, 1.12]
		]), t));
		let i = E(9075300);
		r.add(D(O("pgkrage", [
			[.34, .8],
			[.26, .97],
			[.16, 1.1],
			[.1, 1.15]
		], 12), i)), r.add(D(M(.16, .18, .08), R.lader, -.27, .62, .05));
		let a = D(M(.04, .7, .02), R.lader, -.05, .9, .23);
		a.rotation.z = -.55, r.add(a);
		let o = I(), s = n(6969928);
		o.add(D(A("pghatt", .16, .19, .16, 12), s, 0, .17, 0));
		let c = D(A("pgbrätte", .38, .38, .03, 16), s, 0, .09, 0);
		c.rotation.x = -.25, o.add(c), o.add(D(C("mussla", () => new y(.06, 6, 6).scale(1, 1, .4)), E(15787728), 0, .2, .17)), r.add(o), r.add(F(e, i, -1, .2, .2));
		let l = F(e, i, 1, .55, .15, .46, .1), u = new v();
		u.position.set(0, -.48, .04), u.rotation.x = .55, u.add(D(A("pgstav", .03, .03, 1.9, 5), R.tra, 0, .5, 0), D(C("kalebass", () => new y(.07, 8, 6).scale(1, 1.3, 1)), E(11569728), .07, 1.18, 0)), l.add(u), r.add(l);
	}
}, pe = (e, t) => {
	L(e, R.morkt);
	let n = e.kropp;
	n.add(D(k("vanlig", [
		[.34, .4],
		[.28, .65],
		[.2, .98],
		[.1, 1.14]
	]), t));
	let r = I();
	r.add(D(N(.23, .42, 10, !0), t, 0, .12, -.04), D(j(.2, 10), t, 0, .02, -.04)), n.add(r), [-1, 1].forEach((r) => n.add(F(e, t, r, .2, .18)));
};
function z(e, t, n = [], r) {
	let i = new v(), a = new v(), o = {
		g: new v(),
		kropp: a,
		ben: [],
		armar: []
	};
	o.g.scale.set(.9, 1.1, .9), o.g.rotation.x = .07, o.g.add(a), i.add(o.g), (fe[e] || pe)(o, E(t, !0), (e) => E(r || e));
	let s = a.rotation.x;
	return n.forEach((e) => he(a, e, .04)), {
		grupp: i,
		steg(e, t) {
			let n = t ? Math.sin(e / 115) : 0;
			o.ben.forEach((e, t) => e.rotation.x = (t ? -n : n) * .6), o.armar.forEach(({ a: e, fram: t, svang: r }, i) => e.rotation.x = t + (i % 2 ? n : -n) * r), a.position.y = t ? Math.abs(n) * .04 : Math.sin(e / 800) * .01, a.rotation.x = s + (t ? .05 : 0);
		},
		gor(e, t, n) {
			me(o, e, t, n);
		}
	};
}
function me(e, t, n, r) {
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
function he(t, r, i = 0) {
	let a = (e, n, r, a, o = 0, s = 0, c = 0) => {
		e.position.set(n, r, a + Math.sign(a) * i), e.rotation.set(o, s, c), t.add(e);
	};
	switch (r) {
		case "rep":
			a(w(C("repring", () => new n(.1, .03, 4, 10)), x(10123850)), -.27, .6, .06, 0, Math.PI / 2, 0);
			break;
		case "amulett":
			a(w(C("amulett", () => new te(.06, 0)), x(6271136, { emissive: 666148 })), 0, .9, .23);
			break;
		case "veke":
			a(w(C("veke", () => new c(.02, .02, .16, 5)), x(15788760)), .16, .6, .25, 0, 0, .4);
			break;
		case "skold":
			a(w(C("ryggsköld", () => new c(.24, .24, .05, 8)), x(6967344)), 0, .86, -.3, Math.PI / 2, 0, 0);
			break;
		case "vaska":
			a(w(C("väska", () => new l(.12, .18, .2)), x(8018484)), .3, .56, 0);
			break;
		case "kompass":
			a(w(C("kompass", () => new c(.06, .06, .025, 10)), x(13214287)), 0, .62, .27, Math.PI / 2, 0, 0);
			break;
		case "rokpulver":
			a(w(C("pung", () => new s(.07, 0)), x(9079434)), -.24, .55, .14);
			break;
		case "spegel":
			a(w(C("skärva", () => new e(.07, 0)), x(14214898, { emissive: 1713712 })), .2, .66, .22);
			break;
		case "kastkniv":
			a(w(C("kniv", () => new l(.03, .2, .04)), x(ue)), -.12, .6, .27, 0, 0, .5);
			break;
		case "benlur":
			a(w(C("benlur", () => new n(.09, .025, 5, 10, Math.PI)), x(15261900)), -.22, .62, .18, 0, 0, .6);
			break;
		case "flojt":
			a(w(C("flöjt", () => new c(.025, .025, .36, 6)), x(le)), .08, .95, -.27, 0, 0, .8);
			break;
		case "timglas": {
			let e = new v(), t = x(15261900), n = C("timglaskon", () => new d(.05, .07, 6)), r = w(n, t, 0, .035, 0);
			r.rotation.x = Math.PI, e.add(r, w(n, t, 0, -.035, 0)), a(e, -.28, .62, .06);
			break;
		}
		case "svart_parla":
			a(w(C("pärla", () => new y(.055, 10, 8)), x(1381658)), .1, .88, .23);
			break;
		case "mynt_hal":
			a(w(C("myntring", () => new n(.05, .02, 4, 10)), x(15251530)), -.1, .88, .23);
			break;
		case "rostkrona": {
			let e = new v(), t = x(10506797);
			e.add(w(C("kronring", () => new c(.15, .16, .08, 8, 1, !0)), t));
			for (let n = 0; n < 5; n++) {
				let r = n / 5 * Math.PI * 2;
				e.add(w(C("kronudd", () => new d(.03, .08, 4)), t, Math.sin(r) * .15, .08, Math.cos(r) * .15));
			}
			a(e, 0, 1.46, 0);
			break;
		}
	}
}
function B(e) {
	return 1 - (1 - Math.min(1, Math.max(0, e))) ** 3;
}
var ge = new h(16726554), V = 15261896;
function H(e, t = !1) {
	let n = new h(e);
	t && n.lerp(new h(6969920), .25);
	let r = {
		h: 0,
		s: 0,
		l: 0
	};
	return n.getHSL(r), n.setHSL(r.h, r.s * .5, r.l * (t ? .4 : .45));
}
function U(e, t) {
	return new r(j(t * 1.3, 6), S(new h(e).lerp(ge, .35)));
}
function W(e, t, n, r, i, a, o = .16, s = .035) {
	let c = D(N(s, o, 4), e, t, n, r);
	return c.rotation.set(i, 0, a), c;
}
function _e(e, t, n, r, i) {
	let a = D(A("stav", r, n, e.distanceTo(t), 5), i);
	return a.position.copy(e).add(t).multiplyScalar(.5), a.quaternion.setFromUnitVectors(new m(0, 1, 0), t.clone().sub(e).normalize()), a;
}
var G = (e, t, n) => new m(e, t, n);
function K(e, t, n, r, i) {
	let a = new v();
	a.position.copy(e);
	let o = t.clone().sub(e), s = n.clone().sub(e);
	return a.add(_e(G(0, 0, 0), o, r, r * .8, i), _e(o, s, r * .8, r * .35, i), D(j(r * .9, 5), i, o.x, o.y, o.z)), a;
}
function ve(e, t) {
	let n = be[e];
	if (!n) return null;
	let r = new v(), i = n(r, new h(t || ye[e]));
	r.scale.setScalar(1.12), r.rotation.x = .1;
	let a = new v();
	return a.add(r), {
		grupp: a,
		steg: i.steg,
		dor: i.dor,
		gor: i.gor
	};
}
var ye = {
	krypare: 14209215,
	yngel: 7176256,
	fjallvakt: 6457727,
	gallgast: 9095039,
	benvaktare: 15261900
}, be = {
	krypare(e, t) {
		let n = H(t, !0), r = H(t.clone().multiplyScalar(.88), !0), i = new v();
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
		].forEach(([e, t, r]) => i.add(D(C("kryparled" + e, () => new y(e, 10, 7).scale(1, .62, 1.1)), n, 0, t, r))), [-.18, .12].forEach((e) => {
			let t = D(P(.22, .03, 4, 10, Math.PI), r, 0, .32, e);
			t.rotation.y = Math.PI / 2, i.add(t);
		}), [-1, 1].forEach((e) => {
			let n = D(N(.035, .2, 4), H(t.clone().multiplyScalar(.8), !0), e * .07, .24, .48);
			n.rotation.set(Math.PI / 2, 0, -e * .5), i.add(n);
		}), i.add(D(C("kryparmun", () => new y(.09, 8, 6).scale(1, .6, .6)), 1705990, 0, .24, .47));
		for (let e = -2; e <= 2; e++) i.add(W(H(V), e * .035, .27, .5, Math.PI, 0, .07, .014));
		for (let e = 0; e < 6; e++) i.add(W(H(9076848), 0, .5, -.38 + e * .13, -.3, 0, .12, .02));
		let a = [];
		for (let t = 0; t < 4; t++) {
			let r = -.3 + t * .2, i = (t - 1.5) * .35;
			[-1, 1].forEach((o) => {
				let s = K(G(o * .18, .34, r), G(o * .42, .6, r + i * .25), G(o * .6, 0, r + i * .45), .04, n);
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
				let t = B(e);
				i.position.y = -.16 * t, a.forEach(({ b: e, s: n }) => {
					e.position.y = .34 - .16 * t, e.rotation.y = 0, e.rotation.z = n * 1.5 * t;
				});
			}
		};
	},
	yngel(e, n) {
		let r = H(n.clone().multiplyScalar(1.25)), i = H(n.clone().lerp(new h(14209168), .6));
		e.add(D(O("damm", [
			[.56, 0],
			[.45, .08],
			[.22, .14],
			[0, .16]
		], 12), H(11049080)));
		let a = D(P(.34, .11, 6, 16, Math.PI * 1.7), r, 0, .16, 0);
		a.rotation.x = Math.PI / 2, e.add(a);
		let o = new v();
		e.add(o);
		let s = (e) => new u(e.map(([e, t, n]) => G(e, t, n)));
		o.add(D(C("yngelhals", () => new t(s([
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
		]), 24, .1, 8)), r)), o.add(D(C("yngelbuk", () => new t(s([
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
		c.position.set(.05, 1.28, .1), c.rotation.x = .35, c.add(D(C("yngelnacke", () => new y(.24, 10, 7).scale(1, 1.15, .25)), r, 0, -.08, -.08)), c.add(D(C("yngelhuvud", () => new y(.14, 8, 6).scale(1, .6, 1.5)), r, 0, 0, .08)), [-1, 1].forEach((e) => c.add(U(16763955, .035).translateX(e * .08).translateY(.05).translateZ(.17))), c.add(D(M(.16, .03, .2), 2754566, 0, -.06, .14)), [-1, 1].forEach((e) => c.add(W(H(V), e * .05, -.08, .2, Math.PI, 0, .1, .018)));
		let l = D(M(.02, .01, .16), 9052192, 0, -.03, .3);
		return c.add(l), o.add(c), {
			steg(e) {
				o.rotation.y = Math.sin(e / 650) * .18, c.position.y = 1.28 + Math.sin(e / 400) * .03, l.visible = Math.sin(e / 300) > .3;
			},
			dor(e) {
				let t = B(e);
				o.scale.y = 1 - .8 * t, c.rotation.x = .35 + 1.1 * t, l.visible = !1;
			}
		};
	},
	fjallvakt(e, t) {
		let n = H(t.clone().multiplyScalar(1.3)), r = H(t.clone().multiplyScalar(.8)), i = H(12633280), a = H(2761760), o = new v();
		e.add(o);
		let s = [-1, 1].map((t) => {
			let n = new v();
			return n.position.set(t * .1, .5, 0), n.add(D(A("vaktben", .075, .065, .5, 6), r, 0, -.25, 0), D(M(.13, .07, .2), r, 0, -.465, .03)), e.add(n), n;
		});
		for (let e = 0; e < 5; e++) o.add(D(N(.34 - e * .035, .2, 10, !0), e % 2 ? n : r, 0, .6 + e * .13, 0));
		o.add(D(C("vaktaxlar", () => new y(.2, 8, 6).scale(1.2, .6, 1)), n, 0, 1.12, 0)), [-1, 1].forEach((e) => {
			for (let t = 0; t < 3; t++) o.add(W(a, e * (.22 + t * .06), 1.2 - t * .03, -.02, 0, -e * (.5 + t * .25)));
		});
		let c = new v();
		c.position.y = 1.36, c.add(D(C("vakthjälm", () => new y(.17, 10, 7).scale(1, .9, 1.45)), i, 0, 0, .05)), c.add(D(M(.04, .16, .42), n, 0, .16, -.02));
		for (let e = 0; e < 4; e++) c.add(W(a, 0, .2, -.15 + e * .1, -.2, 0, .12, .025));
		[-1, 1].forEach((e) => c.add(U(16763972, .03).translateX(e * .08).translateZ(.2))), o.add(c);
		let l = new v();
		l.position.set(-.22, 1.08, 0), l.add(D(A("vaktarm", .06, .05, .46, 6), r, 0, -.23, 0)), l.rotation.set(-.4, 0, -.08);
		let u = new v();
		u.position.set(0, -.4, .06), u.rotation.x = -.15, u.add(D(C("vaktsköld", () => {
			let e = new f();
			return e.moveTo(0, .45), e.lineTo(.24, .3), e.lineTo(.2, -.2), e.lineTo(0, -.42), e.lineTo(-.2, -.2), e.lineTo(-.24, .3), e.closePath(), new ne(e, {
				depth: .05,
				bevelEnabled: !1
			});
		}), r));
		for (let e = 0; e < 3; e++) for (let t = 0; t < 3; t++) u.add(W(n, -.11 + t * .11, .22 - e * .2, .07, Math.PI, 0, .1, .06));
		l.add(u);
		let d = new v();
		d.position.set(.22, 1.08, 0), d.add(D(A("vaktarm", .06, .05, .46, 6), r, 0, -.23, 0)), d.rotation.set(-.12, 0, .15);
		let p = new v();
		return p.position.set(0, -.48, .02), p.add(D(A("vaktspjut", .025, .025, 2, 5), H(10121288), 0, .5, 0)), p.add(D(C("spjutudd", () => new y(.07, 6, 6).scale(.6, 2.2, .25)), i, 0, 1.58, 0)), d.add(p), o.add(l, d), {
			steg(e, t) {
				let n = t ? Math.sin(e / 140) : 0;
				s[0].rotation.x = n * .45, s[1].rotation.x = -n * .45, o.position.y = t ? Math.abs(n) * .03 : Math.sin(e / 900) * .008;
			},
			dor(t) {
				let n = B(t);
				e.rotation.x = .1 - n * Math.PI * .47, e.position.y = n * .3, l.rotation.z = -.08 - 1.2 * n, u.position.y = -.4 - .3 * n;
			}
		};
	},
	gallgast(e, t) {
		let n = new g({
			color: H(t.clone().multiplyScalar(1.2)),
			emissive: 2379818,
			transparent: !0,
			opacity: .72,
			flatShading: !0
		});
		re(n);
		let i = null, a = new v();
		a.position.y = .16, e.add(a), a.add(w(C("gastkåpa", () => {
			let e = new d(.42, 1.25, 14, 3, !0), t = e.attributes.position;
			for (let e = 0; e < t.count; e++) if (t.getY(e) < -.6) {
				let n = Math.atan2(t.getX(e), t.getZ(e));
				t.setY(e, t.getY(e) + (Math.floor((n + Math.PI) * 14 / (Math.PI * 2)) % 2 ? .16 : 0));
			}
			return e.computeVertexNormals(), e;
		}), n, 0, .62, 0)), a.add(w(N(.22, .4, 10, !0), n, 0, 1.38, -.02)), a.add(new r(j(.13, 8), S(793102)).translateY(1.28).translateZ(.04)), [-1, 1].forEach((e) => a.add(U(14745536, .035).translateX(e * .06).translateY(1.3).translateZ(.15)));
		let o = [-1, 1].map((e) => {
			let t = new v();
			t.position.set(e * .24, 1, .12);
			let r = w(N(.09, .45, 6, !0), n);
			r.rotation.x = Math.PI / 2 + .7, t.add(r);
			for (let e = -1; e <= 1; e++) t.add(W(H(13164728), e * .04, -.12, .2, Math.PI / 2 + .9, 0, .16, .016));
			return a.add(t), t;
		});
		a.add(D(A("gastbälte", .3, .31, .05, 12), H(6967344), 0, .75, 0), D(M(.08, .08, .02), H(13213760), 0, .75, .31));
		let s = D(M(.04, .3, .012), H(10528928), .28, .58, .12);
		return s.rotation.z = .25, a.add(s, D(M(.16, .03, .04), H(5917240), .25, .73, .12)), {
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
				let t = B(e);
				a.position.y = .16 + t * .9, i.opacity = .72 * (1 - t), a.traverse((e) => {
					e instanceof r && e.material !== i && (e.visible = t < .5);
				});
			}
		};
	},
	benvaktare(e, t) {
		let n = H(t, !0), r = [-1, 1].map((t) => {
			let r = K(G(t * .12, .62, 0), G(t * .16, .34, .1), G(t * .14, .02, .02), .045, n);
			return e.add(r), r;
		});
		e.add(D(C("höft", () => new y(.14, 6, 6).scale(1.4, .6, 1)), n, 0, .62, 0));
		for (let t = 0; t < 9; t++) e.add(D(j(.06, 5), n, 0, .7 + t * .09, -.14 + Math.sin(t / 3) * .04));
		for (let t = 0; t < 5; t++) {
			let r = D(P(.3 - Math.abs(t - 1.5) * .03, .028, 4, 14, Math.PI * 1.45), n, 0, .82 + t * .1, -.1);
			r.rotation.set(Math.PI / 2 - .25, 0, Math.PI * .5 - Math.PI * .725), e.add(r);
		}
		for (let t = 0; t < 7; t++) e.add(W(n, 0, .78 + t * .1, -.24, -1.2, 0, .16, .025));
		let i = new v();
		i.position.set(0, 1.42, .02), i.rotation.x = .25, i.add(D(C("skalle", () => new y(.15, 8, 6).scale(1, .9, 1.5)), n, 0, 0, .04)), i.add(D(M(.16, .05, .28), n, 0, -.1, .12)), [-1, 1].forEach((e) => i.add(U(16738890, .035).translateX(e * .07).translateY(.03).translateZ(.18))), e.add(i);
		for (let t = -2; t <= 2; t++) e.add(W(H(V), t * .035, 1.3, .2, Math.PI + .25, 0, .07, .013));
		let a = [-1, 1].map((t) => {
			let r = K(G(t * .3, 1.22, -.05), G(t * .4, .88, .12), G(t * .34, .6, .26), .035, n);
			for (let e = -1; e <= 1; e++) r.add(W(n, t * .04 + e * .04, -.67, .35, 2.4, 0, .14, .018));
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
					let a = B(t * 1.4 - n.y / 1.7 * .4), o = i * 2.39;
					e.position.set(n.x + Math.cos(o) * .22 * a, n.y + (.06 + i % 3 * .04 - n.y) * a, n.z + Math.sin(o) * .22 * a), e.rotation.set(r.x + Math.PI / 2 * a, r.y + o * a, r.z + .6 * Math.sin(o) * a);
				});
			}
		};
	}
}, q = {
	anfall: 650,
	traffad: 520,
	ta: 800,
	sok: 800,
	drick: 900,
	garden: 2400,
	fast: 2e3
};
function xe(e, t, n, r) {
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
			e.position.z -= .06 * J(n), e.position.y -= .04 * J(n), e.rotation.x += .12 * J(n);
			break;
		case "fast": e.position.x += Math.sin(r / 45) * .035 * J(n) * (Math.sin(r / 180) > 0 ? 1 : .2), e.position.y -= .06 * J(n), e.rotation.z += Math.sin(r / 70) * .06 * J(n);
	}
}
function J(e) {
	return Math.max(0, Math.min(1, e * 6, (1 - e) * 6));
}
// skiss/valt.ts
var Y = [
	"legoknekt",
	"tjuv",
	"ortkvinna",
	"kartritare",
	"ormtjusare",
	"pilgrim"
], X = [
	"#ffcc66",
	"#66e0ff",
	"#ff7a9a",
	"#9dff7a",
	"#c9a0ff",
	"#ff9a3c",
	"#3fd0b0",
	"#f2f2f2"
], Se = (e) => Math.floor(e / 2600) % 2 == 1, Z = (e) => document.getElementById(e), Q = Z("v-klasser");
if (Q) {
	let e = _(Q, 900, 200, 36.4, new m(0, .7, 0)), t = Y.map((t, n) => {
		let r = T(z(t, X[n]), X[n]);
		return r.grupp.position.set((n - 2.5) * 1.7, 0, -(n - 2.5) * 1.7), r.grupp.rotation.y = .45, e.scen.add(r.grupp), r;
	});
	e.rita = (e) => t.forEach((t, n) => t.steg(e + n * 180, Se(e)));
}
Y.forEach((e, t) => {
	let n = Z(`v-${e}`);
	if (!n) return;
	let r = _(n, 220, 230, 26 * 2.6, new m(0, .8, 0)), i = [X[t], X[(t + 3) % 8]].map((t, n) => {
		let i = T(z(e, t), t);
		return i.grupp.position.set((n - .5) * 1, 0, -(n - .5) * 1), i.grupp.rotation.y = .45 + n * .9, r.scen.add(i.grupp), i;
	});
	r.rita = (e) => i.forEach((t, n) => t.steg(e + n * 400, Se(e)));
});
var $ = [
	"anfall",
	"garden",
	"sok",
	"drick",
	"traffad",
	"fast"
], Ce = Z("v-rorelser");
if (Ce) {
	let e = _(Ce, 900, 230, 49.4, new m(0, .8, 0)), t = Y.map((t, n) => {
		let r = T(z(t, X[n]), X[n]);
		return r.grupp.position.set((n - 2.5) * 1.5, 0, -(n - 2.5) * 1.5), r.grupp.rotation.y = .45, e.scen.add(r.grupp), r;
	}), n = $.reduce((e, t) => e + q[t] + 500, 0);
	e.rita = (e) => {
		let r = e % n, i = $[0];
		for (let e of $) {
			if (r < q[e] + 500) {
				i = e;
				break;
			}
			r -= q[e] + 500;
		}
		let a = Math.min(1, r / q[i]), o = document.getElementById("v-rorelser-fas");
		o && o.textContent !== i && (o.textContent = i), t.forEach((t) => {
			let n = t.grupp.userData.modell || t.grupp;
			n.position.set(0, t.grupp.userData.modell ? se : 0, 0), n.rotation.set(0, 0, 0), t.steg(e, !1), a < 1 && (xe(n, i, a, e), t.gor?.(i, a, e));
		});
	};
}
var we = [
	"krypare",
	"yngel",
	"fjallvakt",
	"gallgast",
	"benvaktare"
], Te = 9e3, Ee = Z("v-varelser");
if (Ee) {
	let e = _(Ee, 900, 230, 36.4, new m(0, .8, 0)), t = we.map((e, t) => r(e, t)), n = 0;
	function r(t, n) {
		let r = T(ve(t), "#7a2418");
		return r.grupp.position.set((n - 2) * 2.1, 0, -(n - 2) * 2.1), r.grupp.rotation.y = .45, e.scen.add(r.grupp), r;
	}
	e.rita = (i) => {
		let a = Math.floor(i / Te);
		a !== n && (n = a, t.forEach((t) => e.scen.remove(t.grupp)), t = we.map((e, t) => r(e, t)));
		let o = i % Te, s = document.getElementById("v-varelser-fas"), c = o < 3500 ? "står" : o < 6e3 ? "går" : "dör";
		s && s.textContent !== c && (s.textContent = c), t.forEach((e) => {
			c === "dör" ? e.dor?.(Math.min(1, (o - 6e3) / 1300)) : e.steg(i, c === "går");
		});
	};
}
ee();
