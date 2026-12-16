import { a as e, n as t, s as n, t as r } from "./rorelser.js";
import { B as i, C as a, E as o, L as s, P as c, R as l, S as u, T as d, V as f, _ as p, a as ee, b as m, g as h, h as g, m as te, o as ne, u as _, w as re, x as v, y, z as ie } from "./GLTFLoader.js";
// skiss/modeller-tenn.ts
var b = /* @__PURE__ */ new Map();
function x(e, t = {}) {
	let n = new g(e), r = n.getHexString() + JSON.stringify(t), i = b.get(r);
	return i || (i = new d({
		color: n,
		flatShading: !0,
		emissive: t.emissive ?? 0,
		transparent: t.opacity !== void 0,
		opacity: t.opacity ?? 1,
		side: t.opacity === void 0 ? 0 : 2
	}), ae(i), b.set(r, i)), i;
}
function ae(e) {
	e.onBeforeCompile = (e) => {
		e.fragmentShader = e.fragmentShader.replace("#include <opaque_fragment>", "{\n        vec3 mV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);\n        float mKant = clamp(dot(normal, mV), 0.0, 1.0);\n        float mUpp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));\n        outgoingLight *= mix(0.3, 1.0, smoothstep(0.12, 0.6, mKant));\n        outgoingLight *= 1.0 - 0.4 * clamp(-mUpp, 0.0, 1.0);\n        outgoingLight += diffuseColor.rgb * 0.28 * smoothstep(0.45, 0.9, mUpp);\n      }\n      #include <opaque_fragment>");
	}, e.customProgramCacheKey = () => "malad";
}
var S = new re({
	color: 1446156,
	side: 1
});
S.onBeforeCompile = (e) => {
	e.vertexShader = e.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n	transformed += normalize(normal) * 0.016;");
};
function oe(e) {
	let t = [];
	e.traverse((e) => {
		e instanceof a && e.material instanceof d && !e.material.transparent && t.push(e);
	}), t.forEach((e) => {
		let t = new a(e.geometry, S);
		t.userData.kontur = !0, e.add(t);
	});
}
var C = /* @__PURE__ */ new Map();
function w(e, t) {
	let n = C.get(e);
	return n || (n = t(), C.set(e, n)), n;
}
function T(e, t, n = 0, r = 0, i = 0) {
	let o = new a(e, t);
	return o.position.set(n, r, i), o.castShadow = !0, o;
}
function se(e, t, n = 1) {
	let r = new y(), i = new y();
	i.add(T(w("sockel", () => new p(.45, .5, .09, 24)), x(3880755), 0, .045, 0)), i.add(T(w("sockelkant", () => new p(.505, .505, .035, 24)), x(t), 0, .03, 0)), i.add(T(w("sockeltopp", () => new p(.44, .44, .012, 24)), x(4866100), 0, .093, 0)), i.scale.setScalar(Math.max(.85, Math.min(1.6, n))), i.children.forEach((e) => e.receiveShadow = !0);
	let a = new y();
	return a.add(e.grupp), a.position.y = ce, r.add(i, a), r.userData.modell = a, oe(r), {
		grupp: r,
		steg: e.steg,
		dor: e.dor,
		gor: e.gor
	};
}
var ce = .1, E = 11840924, le = 7032622, ue = 10132114;
function D(e, t = !1) {
	let n = new g(e), r = {
		h: 0,
		s: 0,
		l: 0
	};
	return n.getHSL(r), t ? n.setHSL(r.h, r.s * .8, r.l * .72) : n.setHSL(r.h, r.s * .55, r.l * .62);
}
function de(e) {
	let t = new g(e), n = "kant" + t.getHexString(), r = b.get(n);
	if (!r) {
		let e = new d({
			color: t,
			flatShading: !0
		});
		e.onBeforeCompile = (e) => {
			e.fragmentShader = e.fragmentShader.replace("#include <opaque_fragment>", "{\n        vec3 mV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);\n        float mKant = clamp(dot(normal, mV), 0.0, 1.0);\n        float mUpp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));\n        outgoingLight *= mix(0.3, 1.0, smoothstep(0.12, 0.6, mKant));\n        outgoingLight *= 1.0 - 0.4 * clamp(-mUpp, 0.0, 1.0);\n        outgoingLight += diffuseColor.rgb * 0.28 * smoothstep(0.45, 0.9, mUpp);\n        vec3 kL = normalize((viewMatrix * vec4(-0.7, 0.45, -0.7, 0.0)).xyz);\n        float kKant = pow(1.0 - mKant, 2.0);\n        outgoingLight += vec3(0.55, 0.68, 0.95) * 1.15 * kKant * clamp(dot(normal, kL) + 0.35, 0.0, 1.0);\n      }\n      #include <opaque_fragment>");
		}, e.customProgramCacheKey = () => "maladKant", r = e, b.set(n, r);
	}
	return r;
}
function O(e, t, n = 0, r = 0, i = 0) {
	return T(e, t instanceof u ? t : de(t), n, r, i);
}
function k(e, t, n = 10) {
	return w("lathe" + e, () => new v(t.map(([e, t]) => new i(e, t)), n));
}
function A(e, t, n = 12) {
	return w("trasig" + e, () => {
		let e = new v(t.map(([e, t]) => new i(e, t)), n), r = e.attributes.position, a = t[0][1];
		for (let e = 0; e < r.count; e++) {
			if (r.getY(e) > a + .001) continue;
			let t = Math.atan2(r.getX(e), r.getZ(e));
			r.setY(e, r.getY(e) + Math.floor((t + Math.PI) * 6) % 3 * .05);
		}
		return e.computeVertexNormals(), e;
	});
}
function j(e, t, n, r, i = 8) {
	return w(`cyl${e}|${t}|${n}|${r}|${i}`, () => new p(t, n, r, i));
}
function M(e, t = 10) {
	return w(`klot${e}|${t}`, () => new c(e, t, Math.max(6, t - 3)));
}
function N(e, t, n) {
	return w(`låda${e}|${t}|${n}`, () => new _(e, t, n));
}
function P(e, t, n, r = !1) {
	return w(`kon${e}|${t}|${n}|${r}`, () => new h(e, t, n, 1, r));
}
function F(e, t, n, r, i = Math.PI * 2) {
	return w(`ring${e}|${t}|${n}|${r}|${i}`, () => new l(e, t, n, r, i));
}
function I(e, t, n, r, i = .15, a = .46, o = .5) {
	let s = new y();
	return s.position.set(n * .22, 1.08, 0), s.add(O(j("arm", .06, .05, a, 6), t, 0, -a / 2, 0)), s.add(O(M(.055, 6), E, 0, -a - .02, 0)), s.rotation.set(-r, 0, n * i), e.armar.push({
		a: s,
		fram: -r,
		svang: o
	}), s;
}
function L() {
	let e = new y();
	return e.position.y = 1.36, e.scale.setScalar(.82), e.add(O(M(.17), E)), e.add(O(M(.028, 5), 1709072, -.06, .02, .15), O(M(.028, 5), 1709072, .06, .02, .15)), e;
}
function R(e, t, n = .56) {
	let r = D(4866104);
	[-1, 1].forEach((i) => {
		let a = new y();
		a.position.set(i * .1, n, 0), a.add(O(j("ben", .075, .065, n, 6), t, 0, -n / 2, 0)), a.add(O(N(.13, .07, .2), r, 0, -n + .035, .03)), e.g.add(a), e.ben.push(a);
	});
}
var z = {
	morkt: D(4866104),
	lader: D(9069632),
	tra: D(10121288),
	jarn: D(11580598),
	linne: D(15656140),
	ort: D(6261310),
	guld: D(13213760)
}, fe = {
	legoknekt(e, t, n) {
		R(e, z.lader);
		let r = e.kropp;
		r.add(O(k("lk", [
			[.26, .5],
			[.2, 1],
			[.16, 1.12],
			[.1, 1.16]
		]), z.jarn)), r.add(O(A("lk", [
			[.36, .42],
			[.3, .6],
			[.22, .95],
			[.17, 1.12],
			[.1, 1.16]
		]), t)), r.add(O(N(.06, .4, .02), z.linne, 0, .78, .3), O(N(.24, .06, .02), z.linne, 0, .84, .29));
		let i = L();
		i.add(O(w("järnhatt", () => new c(.19, 10, 7).scale(1, .8, 1)), z.jarn, 0, .06, 0)), i.add(O(j("brätte", .33, .33, .03, 14), z.jarn, 0, .04, 0)), r.add(i);
		let a = I(e, z.jarn, 1, .35), o = new y();
		o.position.set(0, -.5, .02), o.rotation.x = .45, o.add(O(N(.05, .62, .015), D(13159632), 0, .36, 0), O(N(.2, .035, .05), z.morkt, 0, .05, 0), O(j("fäste", .025, .025, .12, 5), z.lader, 0, -.02, 0)), a.add(o);
		let s = I(e, z.jarn, -1, .55, .12, .46, .1), l = new y();
		l.position.set(.02, -.4, .04), l.rotation.x = Math.PI / 2 - .9, l.add(O(j("sköld", .27, .27, .05, 16), t), O(j("sköldkant", .29, .29, .035, 16), n(10121288), 0, -.01, 0), O(M(.06, 8), z.jarn, 0, .04, 0)), s.add(l), r.add(a, s);
	},
	tjuv(e, t, n) {
		R(e, z.morkt, .52);
		let r = e.kropp;
		r.rotation.x = .12, r.position.z = -.03;
		let i = D(6971480);
		r.add(O(k("tj", [
			[.25, .48],
			[.2, .75],
			[.16, 1],
			[.1, 1.14]
		]), i)), r.add(O(j("bälte", .245, .245, .06, 10), z.lader, 0, .62, 0), O(M(.07, 6), n(9069632), .17, .56, .12)), r.add(O(A("tj", [
			[.4, .55],
			[.32, .8],
			[.22, 1.06],
			[.12, 1.18]
		]), t));
		let a = L();
		a.position.y = 1.32, a.add(O(P(.23, .42, 10, !0), t, 0, .12, -.04)), a.add(O(M(.2, 10), t, 0, .02, -.04)), r.add(a), [-1, 1].forEach((t) => {
			let n = I(e, i, t, .45, .35, .42, .25), a = O(N(.035, .26, .012), D(13685976), 0, -.55, .03);
			a.rotation.x = .45, n.add(a), r.add(n);
		});
	},
	ortkvinna(e, t, n) {
		let r = e.kropp;
		r.add(O(A("ok", [
			[.42, 0],
			[.36, .25],
			[.26, .65],
			[.18, .95],
			[.1, 1.13]
		]), t));
		let i = D(13153424);
		r.add(O(k("oksjal", [
			[.36, .74],
			[.28, .92],
			[.18, 1.08],
			[.1, 1.16]
		], 12), i));
		let a = O(P(.16, .36, 3), i, 0, .66, -.22);
		a.rotation.x = Math.PI + .25, r.add(a);
		let o = L();
		o.add(O(w("huvudduk", () => new c(.2, 10, 7).scale(1, 1.05, .95)), t, 0, .04, -.07)), o.add(O(P(.09, .2, 4), t, 0, -.12, -.17)), r.add(o);
		let s = I(e, t, -1, .35, .35, .46, .15), l = new y();
		l.position.set(.02, -.5, .1), l.rotation.x = .35, l.add(O(j("korg", .16, .12, .16, 10), z.tra)), l.add(O(F(.14, .018, 4, 10, Math.PI), z.tra, 0, .08, 0));
		for (let e = 0; e < 5; e++) l.add(O(P(.04, .16, 4), z.ort, Math.cos(e * 1.3) * .08, .13, Math.sin(e * 1.3) * .08));
		s.add(l);
		let u = I(e, t, 1, .4, .1, .46, .15), d = new y();
		d.position.set(0, -.48, .05), d.add(O(j("okstav", .028, .032, 1.5, 5), z.tra, 0, .3, 0)), d.add(O(F(.1, .028, 4, 8, Math.PI * 1.2), z.tra, -.1, 1.05, 0));
		let f = O(P(.06, .2, 5), n(6261310), -.19, .92, 0);
		f.rotation.x = Math.PI, d.add(f), d.rotation.x = .4, u.add(d), r.add(s, u);
	},
	kartritare(e, t, n) {
		R(e, z.morkt);
		let r = e.kropp;
		r.add(O(A("kr", [
			[.38, .28],
			[.3, .6],
			[.2, .98],
			[.15, 1.1],
			[.1, 1.15]
		]), t)), r.add(O(j("krbälte", .255, .27, .05, 10), z.lader, 0, .78, 0)), r.add(O(N(.1, .36, .02), z.linne, 0, .88, .22));
		let i = O(j("kartrulle", .08, .08, .72, 8), z.lader, 0, .95, -.27);
		i.rotation.z = .55, r.add(i, O(j("rullock", .085, .085, .06, 8), z.guld, .2, 1.24, -.27));
		let a = L(), o = D(5917244);
		a.add(O(j("mössa", .19, .2, .09, 12), o, 0, .13, 0), O(j("mössbrätte", .27, .27, .025, 12), o, 0, .09, 0));
		let s = O(P(.04, .38, 4), D(15261896), .14, .28, -.05);
		s.rotation.z = -.6, a.add(s), r.add(a);
		let c = I(e, t, -1, .55, .25, .46, .15), l = new y();
		l.position.set(.05, -.38, .08), l.rotation.z = Math.PI / 2;
		let u = n(15656140);
		for (let e = 0; e < 3; e++) l.add(O(j("karta", .045, .045, .4, 6), e === 1 ? u.clone().multiplyScalar(.85) : u, 0, 0, e * .08 - .08));
		c.add(l);
		let d = I(e, t, 1, .9, .2, .46, .2), f = O(P(.03, .3, 4), D(15788760), 0, -.55, .1);
		f.rotation.x = 1, d.add(f), r.add(c, d);
	},
	ormtjusare(e, t, n) {
		let r = e.kropp;
		[-1, 1].forEach((t) => {
			let n = new y();
			n.position.set(t * .11, .56, 0);
			let r = O(k("byxa", [
				[.06, 0],
				[.13, .1],
				[.12, .4],
				[.1, .56]
			], 8), z.linne, 0, -.56, 0);
			n.add(r), e.g.add(n), e.ben.push(n);
		}), r.add(O(A("ot", [
			[.3, .5],
			[.24, .75],
			[.17, 1.02],
			[.1, 1.14]
		], 10), t)), r.add(O(j("skärp", .275, .28, .1, 10), z.guld, 0, .62, 0));
		let i = L();
		for (let e = 0; e < 3; e++) {
			let n = O(F(.17 - e * .025, .07, 6, 12), t, 0, .1 + e * .07, 0);
			n.rotation.x = Math.PI / 2, i.add(n);
		}
		i.add(O(M(.13, 8), t, 0, .24, 0), O(M(.04, 6), D(4178080), 0, .12, .2)), r.add(i), [-1, 1].forEach((t) => r.add(I(e, D(11563070), t, 1.45, .35, .42, .05)));
		let a = O(j("flöjt", .022, .03, .44, 6), z.tra, 0, 1.26, .26);
		a.rotation.x = 1.25, r.add(a);
		let o = new y();
		o.position.set(.22, 0, .16), o.add(O(k("ormkorg", [
			[.1, 0],
			[.15, .08],
			[.13, .2],
			[.1, .22]
		], 10), z.tra));
		let s = n(7176256);
		o.add(O(w("korgorm", () => new ie(new te([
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
		].map(([e, t, n]) => new f(e, t, n))), 16, .035, 6)), s)), o.add(O(w("korgormhuvud", () => new c(.05, 6, 6).scale(1, .7, 1.4)), s, 0, .6, .09)), e.g.add(o);
	},
	pilgrim(e, t, n) {
		let r = e.kropp;
		r.add(O(A("pg", [
			[.4, 0],
			[.34, .3],
			[.24, .72],
			[.17, 1],
			[.1, 1.12]
		]), t));
		let i = D(9075300);
		r.add(O(k("pgkrage", [
			[.34, .8],
			[.26, .97],
			[.16, 1.1],
			[.1, 1.15]
		], 12), i)), r.add(O(N(.16, .18, .08), z.lader, -.27, .62, .05));
		let a = O(N(.04, .7, .02), z.lader, -.05, .9, .23);
		a.rotation.z = -.55, r.add(a);
		let o = L(), s = n(6969928);
		o.add(O(j("pghatt", .16, .19, .16, 12), s, 0, .17, 0));
		let l = O(j("pgbrätte", .38, .38, .03, 16), s, 0, .09, 0);
		l.rotation.x = -.25, o.add(l), o.add(O(w("mussla", () => new c(.06, 6, 6).scale(1, 1, .4)), D(15787728), 0, .2, .17)), r.add(o), r.add(I(e, i, -1, .2, .2));
		let u = I(e, i, 1, .55, .15, .46, .1), d = new y();
		d.position.set(0, -.48, .04), d.rotation.x = .55, d.add(O(j("pgstav", .03, .03, 1.9, 5), z.tra, 0, .5, 0), O(w("kalebass", () => new c(.07, 8, 6).scale(1, 1.3, 1)), D(11569728), .07, 1.18, 0)), u.add(d), r.add(u);
	}
}, B = (e, t) => {
	R(e, z.morkt);
	let n = e.kropp;
	n.add(O(A("vanlig", [
		[.34, .4],
		[.28, .65],
		[.2, .98],
		[.1, 1.14]
	]), t));
	let r = L();
	r.add(O(P(.23, .42, 10, !0), t, 0, .12, -.04), O(M(.2, 10), t, 0, .02, -.04)), n.add(r), [-1, 1].forEach((r) => n.add(I(e, t, r, .2, .18)));
};
function pe(e, t, n = [], r) {
	let i = new y(), a = new y(), o = {
		g: new y(),
		kropp: a,
		ben: [],
		armar: []
	};
	o.g.scale.set(.9, 1.1, .9), o.g.rotation.x = .07, o.g.add(a), i.add(o.g), (fe[e] || B)(o, D(t, !0), (e) => D(r || e));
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
function he(e, t, n = 0) {
	let r = (t, r, i, a, o = 0, s = 0, c = 0) => {
		t.position.set(r, i, a + Math.sign(a) * n), t.rotation.set(o, s, c), e.add(t);
	};
	switch (t) {
		case "rep":
			r(T(w("repring", () => new l(.1, .03, 4, 10)), x(10123850)), -.27, .6, .06, 0, Math.PI / 2, 0);
			break;
		case "amulett":
			r(T(w("amulett", () => new o(.06, 0)), x(6271136, { emissive: 666148 })), 0, .9, .23);
			break;
		case "veke":
			r(T(w("veke", () => new p(.02, .02, .16, 5)), x(15788760)), .16, .6, .25, 0, 0, .4);
			break;
		case "skold":
			r(T(w("ryggsköld", () => new p(.24, .24, .05, 8)), x(6967344)), 0, .86, -.3, Math.PI / 2, 0, 0);
			break;
		case "vaska":
			r(T(w("väska", () => new _(.12, .18, .2)), x(8018484)), .3, .56, 0);
			break;
		case "kompass":
			r(T(w("kompass", () => new p(.06, .06, .025, 10)), x(13214287)), 0, .62, .27, Math.PI / 2, 0, 0);
			break;
		case "rokpulver":
			r(T(w("pung", () => new m(.07, 0)), x(9079434)), -.24, .55, .14);
			break;
		case "spegel":
			r(T(w("skärva", () => new s(.07, 0)), x(14214898, { emissive: 1713712 })), .2, .66, .22);
			break;
		case "kastkniv":
			r(T(w("kniv", () => new _(.03, .2, .04)), x(ue)), -.12, .6, .27, 0, 0, .5);
			break;
		case "benlur":
			r(T(w("benlur", () => new l(.09, .025, 5, 10, Math.PI)), x(15261900)), -.22, .62, .18, 0, 0, .6);
			break;
		case "flojt":
			r(T(w("flöjt", () => new p(.025, .025, .36, 6)), x(le)), .08, .95, -.27, 0, 0, .8);
			break;
		case "timglas": {
			let e = new y(), t = x(15261900), n = w("timglaskon", () => new h(.05, .07, 6)), i = T(n, t, 0, .035, 0);
			i.rotation.x = Math.PI, e.add(i, T(n, t, 0, -.035, 0)), r(e, -.28, .62, .06);
			break;
		}
		case "svart_parla":
			r(T(w("pärla", () => new c(.055, 10, 8)), x(1381658)), .1, .88, .23);
			break;
		case "mynt_hal":
			r(T(w("myntring", () => new l(.05, .02, 4, 10)), x(15251530)), -.1, .88, .23);
			break;
		case "rostkrona": {
			let e = new y(), t = x(10506797);
			e.add(T(w("kronring", () => new p(.15, .16, .08, 8, 1, !0)), t));
			for (let n = 0; n < 5; n++) {
				let r = n / 5 * Math.PI * 2;
				e.add(T(w("kronudd", () => new h(.03, .08, 4)), t, Math.sin(r) * .15, .08, Math.cos(r) * .15));
			}
			r(e, 0, 1.46, 0);
			break;
		}
	}
}
new g(16726554);
// skiss/figurer.ts
var V = "#ffcc66", ge = 1300, H = [
	"rostkrona",
	"skold",
	"amulett",
	"kompass",
	"vaska",
	"rep"
], _e = [
	"anfall",
	"traffad",
	"garden",
	"ta",
	"sok",
	"drick",
	"fast"
], U = 900, W = 1.9, G = 1600, K = (e) => document.getElementById(e), q = K("f-klass"), J = () => q ? q.value : "legoknekt", Y = [{
	slag: "vila",
	ms: U
}, {
	slag: "ga",
	ms: G
}];
_e.forEach((e) => Y.push({
	slag: e,
	ms: r[e]
}, {
	slag: "vila",
	ms: U
}));
var ve = Y.reduce((e, t) => e + t.ms, 0);
function X(e) {
	let t = e % ve;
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
function Z(e, n, r, i) {
	let a = e.grupp;
	if (a.position.set(i * W, 0, -i * W), a.rotation.set(0, Math.PI / 4, 0), e.steg(n, r === "ga"), r === "vila" || r === "ga") return;
	let o = X(n).f;
	e.klipp?.(r) || t(a, r, o, n), e.gor?.(r, o, n), o > .97 && e.gor?.(r, 1, n);
}
var Q = K("f-drag"), $ = K("f-slag");
if (Q) {
	let t = ne(Q, 960, 420, 104, new f(0, .8, 0)), r = null, i = 0, a = () => {
		r && [
			r.glb,
			r.kod,
			r.dod
		].forEach((e) => t.scen.remove(e.grupp));
		let e = J(), a = se(pe(e, V, H), V);
		r = {
			glb: n(e, V, H),
			dod: n(e, V, H),
			kod: a
		}, [
			r.glb,
			r.kod,
			r.dod
		].forEach((e) => t.scen.add(e.grupp)), i = -1;
	};
	e(a, "../../web/iso/modeller/"), a(), q?.addEventListener("change", a), t.rita = (e) => {
		if (!r) return;
		let { slag: a } = X(e);
		$ && ($.textContent = a), Z(r.glb, e, a, -1), Z(r.kod, e, a, 1);
		let o = r.dod;
		o.grupp.position.set(0, 0, 0), o.grupp.rotation.set(0, Math.PI / 4, 0), i < 0 && (i = e);
		let s = (e - i) % 3900;
		if (s < 1300) o.steg(e, !1);
		else {
			let a = Math.min(1, (s - 1300) / ge);
			if (o.steg(e, !1), o.dor) o.dor(a);
			else {
				let e = 1 - (1 - a) ** 3;
				o.grupp.rotation.x += e * Math.PI * .48;
			}
			if (s > 3800) {
				let a = n(J(), V, H);
				t.scen.remove(o.grupp), t.scen.add(a.grupp), r.dod = a, i = e;
			}
		}
	};
}
ee();
