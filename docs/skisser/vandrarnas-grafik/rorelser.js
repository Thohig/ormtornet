import { B as e, C as t, E as n, F as r, I as i, L as a, M as o, N as s, P as c, R as l, S as u, T as d, V as f, _ as p, b as m, c as ee, g as h, h as g, m as _, r as te, s as v, t as ne, u as y, v as re, w as b, x, y as S, z as C } from "./GLTFLoader.js";
// src/modeller.ts
var w = /* @__PURE__ */ new Map();
function T(e, t = {}) {
	let n = new g(e), r = n.getHexString() + JSON.stringify(t), i = w.get(r);
	return i || (i = new d({
		color: n,
		flatShading: !0,
		emissive: t.emissive ?? 0,
		transparent: t.opacity !== void 0,
		opacity: t.opacity ?? 1,
		side: t.opacity === void 0 ? 0 : 2
	}), ie(i), w.set(r, i)), i;
}
function ie(e) {
	e.onBeforeCompile = (e) => {
		e.fragmentShader = e.fragmentShader.replace("#include <opaque_fragment>", "{\n        vec3 mV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);\n        float mKant = clamp(dot(normal, mV), 0.0, 1.0);\n        float mUpp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));\n        outgoingLight *= mix(0.3, 1.0, smoothstep(0.12, 0.6, mKant));\n        outgoingLight *= 1.0 - 0.4 * clamp(-mUpp, 0.0, 1.0);\n        outgoingLight += diffuseColor.rgb * 0.28 * smoothstep(0.45, 0.9, mUpp);\n      }\n      #include <opaque_fragment>");
	}, e.customProgramCacheKey = () => "malad";
}
function E(e) {
	let t = new b({
		color: 1446156,
		side: 1
	});
	return t.onBeforeCompile = (t) => {
		t.vertexShader = t.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n	transformed += normalize(normal) * " + e.toFixed(4) + ";");
	}, t.customProgramCacheKey = () => "kontur" + e, t;
}
var ae = E(.016), oe = E(.016 / .7);
function se(e) {
	let n = [];
	e.traverse((e) => {
		e instanceof t && !e.userData.kontur && e.material instanceof d && !e.material.transparent && n.push(e);
	}), n.forEach((e) => {
		let n;
		if (e instanceof s) {
			let t = new s(e.geometry, oe);
			t.bind(e.skeleton, e.bindMatrix), t.frustumCulled = !1, n = t;
		} else n = new t(e.geometry, ae);
		n.userData.kontur = !0, e.add(n);
	});
}
function D(e) {
	let t = "lys" + new g(e).getHexString(), n = w.get(t);
	return n || (n = new b({ color: e }), w.set(t, n)), n;
}
var O = /* @__PURE__ */ new Map();
function k(e, t) {
	let n = O.get(e);
	return n || (n = t(), n.name = e, O.set(e, n)), n;
}
function A(e, n, r = 0, i = 0, a = 0) {
	let o = new t(e, n);
	return o.position.set(r, i, a), o.castShadow = !0, o;
}
function ce(e, t, n = 1) {
	let r = new S(), i = new S();
	i.add(A(k("sockel", () => new p(.45, .5, .09, 24)), T(3880755), 0, .045, 0)), i.add(A(k("sockelkant", () => new p(.505, .505, .035, 24)), T(t), 0, .03, 0)), i.add(A(k("sockeltopp", () => new p(.44, .44, .012, 24)), T(4866100), 0, .093, 0)), i.scale.setScalar(Math.max(.85, Math.min(1.6, n))), i.children.forEach((e) => e.receiveShadow = !0);
	let a = new S();
	return a.add(e.grupp), a.position.y = le, r.add(i, a), r.userData.modell = a, se(r), {
		grupp: r,
		steg: e.steg,
		dor: e.dor,
		gor: e.gor
	};
}
var le = .1, ue = 11840924, de = 7032622, fe = 10132114;
function j(e, t = !1) {
	let n = new g(e), r = {
		h: 0,
		s: 0,
		l: 0
	};
	return n.getHSL(r), t ? n.setHSL(r.h, r.s * .8, r.l * .72) : n.setHSL(r.h, r.s * .55, r.l * .62);
}
function pe(e) {
	let t = new g(e), n = "kant" + t.getHexString(), r = w.get(n);
	if (!r) {
		let e = new d({
			color: t,
			flatShading: !0
		});
		e.onBeforeCompile = (e) => {
			e.fragmentShader = e.fragmentShader.replace("#include <opaque_fragment>", "{\n        vec3 mV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);\n        float mKant = clamp(dot(normal, mV), 0.0, 1.0);\n        float mUpp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));\n        outgoingLight *= mix(0.3, 1.0, smoothstep(0.12, 0.6, mKant));\n        outgoingLight *= 1.0 - 0.4 * clamp(-mUpp, 0.0, 1.0);\n        outgoingLight += diffuseColor.rgb * 0.28 * smoothstep(0.45, 0.9, mUpp);\n        vec3 kL = normalize((viewMatrix * vec4(-0.7, 0.45, -0.7, 0.0)).xyz);\n        float kKant = pow(1.0 - mKant, 2.0);\n        outgoingLight += vec3(0.55, 0.68, 0.95) * 1.15 * kKant * clamp(dot(normal, kL) + 0.35, 0.0, 1.0);\n      }\n      #include <opaque_fragment>");
		}, e.customProgramCacheKey = () => "maladKant", r = e, w.set(n, r);
	}
	return r;
}
function M(e, t, n = 0, r = 0, i = 0) {
	return A(e, t instanceof u ? t : pe(t), n, r, i);
}
function N(t, n, r = 10) {
	return k("lathe" + t, () => new x(n.map(([t, n]) => new e(t, n)), r));
}
function P(t, n, r = 12) {
	return k("trasig" + t, () => {
		let t = new x(n.map(([t, n]) => new e(t, n)), r), i = t.attributes.position, a = n[0][1];
		for (let e = 0; e < i.count; e++) {
			if (i.getY(e) > a + .001) continue;
			let t = Math.atan2(i.getX(e), i.getZ(e));
			i.setY(e, i.getY(e) + Math.floor((t + Math.PI) * 6) % 3 * .05);
		}
		return t.computeVertexNormals(), t;
	});
}
function F(e, t, n, r, i = 8) {
	return k(`cyl${e}|${t}|${n}|${r}|${i}`, () => new p(t, n, r, i));
}
function I(e, t = 10) {
	return k(`klot${e}|${t}`, () => new c(e, t, Math.max(6, t - 3)));
}
function L(e, t, n) {
	return k(`låda${e}|${t}|${n}`, () => new y(e, t, n));
}
function R(e, t, n, r = !1) {
	return k(`kon${e}|${t}|${n}|${r}`, () => new h(e, t, n, 1, r));
}
function z(e, t, n, r, i = Math.PI * 2) {
	return k(`ring${e}|${t}|${n}|${r}|${i}`, () => new l(e, t, n, r, i));
}
function B(e, t, n, r, i = .15, a = .46, o = .5) {
	let s = new S();
	return s.position.set(n * .22, 1.08, 0), s.add(M(F("arm", .06, .05, a, 6), t, 0, -a / 2, 0)), s.add(M(I(.055, 6), ue, 0, -a - .02, 0)), s.rotation.set(-r, 0, n * i), e.armar.push({
		a: s,
		fram: -r,
		svang: o
	}), s;
}
function V() {
	let e = new S();
	return e.position.y = 1.36, e.scale.setScalar(.82), e.add(M(I(.17), ue)), e.add(M(I(.028, 5), 1709072, -.06, .02, .15), M(I(.028, 5), 1709072, .06, .02, .15)), e;
}
function H(e, t, n = .56) {
	let r = j(4866104);
	[-1, 1].forEach((i) => {
		let a = new S();
		a.position.set(i * .1, n, 0), a.add(M(F("ben", .075, .065, n, 6), t, 0, -n / 2, 0)), a.add(M(L(.13, .07, .2), r, 0, -n + .035, .03)), e.g.add(a), e.ben.push(a);
	});
}
var U = {
	morkt: j(4866104),
	lader: j(9069632),
	tra: j(10121288),
	jarn: j(11580598),
	linne: j(15656140),
	ort: j(6261310),
	guld: j(13213760)
}, me = {
	legoknekt(e, t, n) {
		H(e, U.lader);
		let r = e.kropp;
		r.add(M(N("lk", [
			[.26, .5],
			[.2, 1],
			[.16, 1.12],
			[.1, 1.16]
		]), U.jarn)), r.add(M(P("lk", [
			[.36, .42],
			[.3, .6],
			[.22, .95],
			[.17, 1.12],
			[.1, 1.16]
		]), t)), r.add(M(L(.06, .4, .02), U.linne, 0, .78, .3), M(L(.24, .06, .02), U.linne, 0, .84, .29));
		let i = V();
		i.add(M(k("järnhatt", () => new c(.19, 10, 7).scale(1, .8, 1)), U.jarn, 0, .06, 0)), i.add(M(F("brätte", .33, .33, .03, 14), U.jarn, 0, .04, 0)), r.add(i);
		let a = B(e, U.jarn, 1, .35), o = new S();
		o.position.set(0, -.5, .02), o.rotation.x = .45, o.add(M(L(.05, .62, .015), j(13159632), 0, .36, 0), M(L(.2, .035, .05), U.morkt, 0, .05, 0), M(F("fäste", .025, .025, .12, 5), U.lader, 0, -.02, 0)), a.add(o);
		let s = B(e, U.jarn, -1, .55, .12, .46, .1), l = new S();
		l.position.set(.02, -.4, .04), l.rotation.x = Math.PI / 2 - .9, l.add(M(F("sköld", .27, .27, .05, 16), t), M(F("sköldkant", .29, .29, .035, 16), n(10121288), 0, -.01, 0), M(I(.06, 8), U.jarn, 0, .04, 0)), s.add(l), r.add(a, s);
	},
	tjuv(e, t, n) {
		H(e, U.morkt, .52);
		let r = e.kropp;
		r.rotation.x = .12, r.position.z = -.03;
		let i = j(6971480);
		r.add(M(N("tj", [
			[.25, .48],
			[.2, .75],
			[.16, 1],
			[.1, 1.14]
		]), i)), r.add(M(F("bälte", .245, .245, .06, 10), U.lader, 0, .62, 0), M(I(.07, 6), n(9069632), .17, .56, .12)), r.add(M(P("tj", [
			[.4, .55],
			[.32, .8],
			[.22, 1.06],
			[.12, 1.18]
		]), t));
		let a = V();
		a.position.y = 1.32, a.add(M(R(.23, .42, 10, !0), t, 0, .12, -.04)), a.add(M(I(.2, 10), t, 0, .02, -.04)), r.add(a), [-1, 1].forEach((t) => {
			let n = B(e, i, t, .45, .35, .42, .25), a = M(L(.035, .26, .012), j(13685976), 0, -.55, .03);
			a.rotation.x = .45, n.add(a), r.add(n);
		});
	},
	ortkvinna(e, t, n) {
		let r = e.kropp;
		r.add(M(P("ok", [
			[.42, 0],
			[.36, .25],
			[.26, .65],
			[.18, .95],
			[.1, 1.13]
		]), t));
		let i = j(13153424);
		r.add(M(N("oksjal", [
			[.36, .74],
			[.28, .92],
			[.18, 1.08],
			[.1, 1.16]
		], 12), i));
		let a = M(R(.16, .36, 3), i, 0, .66, -.22);
		a.rotation.x = Math.PI + .25, r.add(a);
		let o = V();
		o.add(M(k("huvudduk", () => new c(.2, 10, 7).scale(1, 1.05, .95)), t, 0, .04, -.07)), o.add(M(R(.09, .2, 4), t, 0, -.12, -.17)), r.add(o);
		let s = B(e, t, -1, .35, .35, .46, .15), l = new S();
		l.position.set(.02, -.5, .1), l.rotation.x = .35, l.add(M(F("korg", .16, .12, .16, 10), U.tra)), l.add(M(z(.14, .018, 4, 10, Math.PI), U.tra, 0, .08, 0));
		for (let e = 0; e < 5; e++) l.add(M(R(.04, .16, 4), U.ort, Math.cos(e * 1.3) * .08, .13, Math.sin(e * 1.3) * .08));
		s.add(l);
		let u = B(e, t, 1, .4, .1, .46, .15), d = new S();
		d.position.set(0, -.48, .05), d.add(M(F("okstav", .028, .032, 1.5, 5), U.tra, 0, .3, 0)), d.add(M(z(.1, .028, 4, 8, Math.PI * 1.2), U.tra, -.1, 1.05, 0));
		let f = M(R(.06, .2, 5), n(6261310), -.19, .92, 0);
		f.rotation.x = Math.PI, d.add(f), d.rotation.x = .4, u.add(d), r.add(s, u);
	},
	kartritare(e, t, n) {
		H(e, U.morkt);
		let r = e.kropp;
		r.add(M(P("kr", [
			[.38, .28],
			[.3, .6],
			[.2, .98],
			[.15, 1.1],
			[.1, 1.15]
		]), t)), r.add(M(F("krbälte", .255, .27, .05, 10), U.lader, 0, .78, 0)), r.add(M(L(.1, .36, .02), U.linne, 0, .88, .22));
		let i = M(F("kartrulle", .08, .08, .72, 8), U.lader, 0, .95, -.27);
		i.rotation.z = .55, r.add(i, M(F("rullock", .085, .085, .06, 8), U.guld, .2, 1.24, -.27));
		let a = V(), o = j(5917244);
		a.add(M(F("mössa", .19, .2, .09, 12), o, 0, .13, 0), M(F("mössbrätte", .27, .27, .025, 12), o, 0, .09, 0));
		let s = M(R(.04, .38, 4), j(15261896), .14, .28, -.05);
		s.rotation.z = -.6, a.add(s), r.add(a);
		let c = B(e, t, -1, .55, .25, .46, .15), l = new S();
		l.position.set(.05, -.38, .08), l.rotation.z = Math.PI / 2;
		let u = n(15656140);
		for (let e = 0; e < 3; e++) l.add(M(F("karta", .045, .045, .4, 6), e === 1 ? u.clone().multiplyScalar(.85) : u, 0, 0, e * .08 - .08));
		c.add(l);
		let d = B(e, t, 1, .9, .2, .46, .2), f = M(R(.03, .3, 4), j(15788760), 0, -.55, .1);
		f.rotation.x = 1, d.add(f), r.add(c, d);
	},
	ormtjusare(e, t, n) {
		let r = e.kropp;
		[-1, 1].forEach((t) => {
			let n = new S();
			n.position.set(t * .11, .56, 0);
			let r = M(N("byxa", [
				[.06, 0],
				[.13, .1],
				[.12, .4],
				[.1, .56]
			], 8), U.linne, 0, -.56, 0);
			n.add(r), e.g.add(n), e.ben.push(n);
		}), r.add(M(P("ot", [
			[.3, .5],
			[.24, .75],
			[.17, 1.02],
			[.1, 1.14]
		], 10), t)), r.add(M(F("skärp", .275, .28, .1, 10), U.guld, 0, .62, 0));
		let i = V();
		for (let e = 0; e < 3; e++) {
			let n = M(z(.17 - e * .025, .07, 6, 12), t, 0, .1 + e * .07, 0);
			n.rotation.x = Math.PI / 2, i.add(n);
		}
		i.add(M(I(.13, 8), t, 0, .24, 0), M(I(.04, 6), j(4178080), 0, .12, .2)), r.add(i), [-1, 1].forEach((t) => r.add(B(e, j(11563070), t, 1.45, .35, .42, .05)));
		let a = M(F("flöjt", .022, .03, .44, 6), U.tra, 0, 1.26, .26);
		a.rotation.x = 1.25, r.add(a);
		let o = new S();
		o.position.set(.22, 0, .16), o.add(M(N("ormkorg", [
			[.1, 0],
			[.15, .08],
			[.13, .2],
			[.1, .22]
		], 10), U.tra));
		let s = n(7176256);
		o.add(M(k("korgorm", () => new C(new _([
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
		].map(([e, t, n]) => new f(e, t, n))), 16, .035, 6)), s)), o.add(M(k("korgormhuvud", () => new c(.05, 6, 6).scale(1, .7, 1.4)), s, 0, .6, .09)), e.g.add(o);
	},
	pilgrim(e, t, n) {
		let r = e.kropp;
		r.add(M(P("pg", [
			[.4, 0],
			[.34, .3],
			[.24, .72],
			[.17, 1],
			[.1, 1.12]
		]), t));
		let i = j(9075300);
		r.add(M(N("pgkrage", [
			[.34, .8],
			[.26, .97],
			[.16, 1.1],
			[.1, 1.15]
		], 12), i)), r.add(M(L(.16, .18, .08), U.lader, -.27, .62, .05));
		let a = M(L(.04, .7, .02), U.lader, -.05, .9, .23);
		a.rotation.z = -.55, r.add(a);
		let o = V(), s = n(6969928);
		o.add(M(F("pghatt", .16, .19, .16, 12), s, 0, .17, 0));
		let l = M(F("pgbrätte", .38, .38, .03, 16), s, 0, .09, 0);
		l.rotation.x = -.25, o.add(l), o.add(M(k("mussla", () => new c(.06, 6, 6).scale(1, 1, .4)), j(15787728), 0, .2, .17)), r.add(o), r.add(B(e, i, -1, .2, .2));
		let u = B(e, i, 1, .55, .15, .46, .1), d = new S();
		d.position.set(0, -.48, .04), d.rotation.x = .55, d.add(M(F("pgstav", .03, .03, 1.9, 5), U.tra, 0, .5, 0), M(k("kalebass", () => new c(.07, 8, 6).scale(1, 1.3, 1)), j(11569728), .07, 1.18, 0)), u.add(d), r.add(u);
	}
}, he = (e, t) => {
	H(e, U.morkt);
	let n = e.kropp;
	n.add(M(P("vanlig", [
		[.34, .4],
		[.28, .65],
		[.2, .98],
		[.1, 1.14]
	]), t));
	let r = V();
	r.add(M(R(.23, .42, 10, !0), t, 0, .12, -.04), M(I(.2, 10), t, 0, .02, -.04)), n.add(r), [-1, 1].forEach((r) => n.add(B(e, t, r, .2, .18)));
}, W = { legoknekt: "legoknekten" }, ge = .7, _e = .5, ve = " spel spelarfarg", ye = (() => {
	let e = typeof document < "u" ? document.currentScript : null;
	return e && e.src ? new URL("modeller/", e.src).href : "iso/modeller/";
})(), be = /* @__PURE__ */ new Map(), xe = [], Se = !1;
function Ce(e, t = ye) {
	if (xe.push(e), Se) return;
	Se = !0;
	let n = new ne();
	new Set(Object.values(W)).forEach((e) => {
		n.load(t + e + ".glb", (t) => {
			we(t), be.set(e, t), xe.forEach((e) => e());
		}, void 0, (t) => console.warn("Figuren " + e + " kunde inte laddas, klassens form i kod används", t));
	});
}
function we(n) {
	let r = /* @__PURE__ */ new Map();
	n.scene.traverse((n) => {
		if (!(n instanceof t)) return;
		n.castShadow = !0, n.frustumCulled = !1;
		let i = n.material, a = r.get(i);
		a || (a = new d({
			name: i.name,
			map: i.map,
			normalMap: i.normalMap,
			normalScale: new e(_e, _e),
			color: i.color.clone(),
			emissive: i.emissive.clone(),
			emissiveIntensity: i.emissiveIntensity,
			transparent: i.transparent,
			opacity: i.opacity,
			depthWrite: i.depthWrite
		}), r.set(i, a)), n.material = a;
	});
}
function Te(e, n, r) {
	let i = te(e.scene);
	i.scale.setScalar(ge), De(i, r), i.traverse((e) => {
		if (e instanceof t && e.material.name.endsWith(ve)) {
			let t = e.material.clone();
			t.color.set(n), e.material = t;
		}
	});
	let a = new S();
	a.add(i);
	let o = new ee(i), s = /* @__PURE__ */ new Map();
	e.animations.forEach((e) => {
		let t = o.clipAction(e);
		t.play(), t.setEffectiveWeight(+(e.name === "vila")), e.name !== "vila" && e.name !== "ga" && (t.paused = !0), s.set(e.name, t);
	});
	let c = new Map([...s.keys()].map((e) => [e, +(e === "vila")])), l = (e, t) => {
		let n = s.get(e);
		n && (n.time = Math.max(0, Math.min(1, t)) * n.getClip().duration * .999);
	}, u = -1, d = "", f = !1;
	return {
		grupp: a,
		klipp: (e) => s.has(e),
		steg(e, t) {
			let n = u < 0 ? 0 : Math.min(.1, Math.max(0, (e - u) / 1e3));
			if (u = e, f) return;
			let r = d && s.has(d) ? d : t && s.has("ga") ? "ga" : "vila", i = Math.min(1, n / .15);
			s.forEach((e, t) => {
				let n = c.get(t) + (+(t === r) - c.get(t)) * i;
				c.set(t, n), e.setEffectiveWeight(n);
			}), o.update(n);
		},
		gor(e, t) {
			s.has(e) && (l(e, t), d = t >= 1 ? "" : e);
		},
		dor(e) {
			e <= 0 || !s.has("dod") || (f = !0, s.forEach((e, t) => e.setEffectiveWeight(+(t === "dod"))), l("dod", e), o.update(0));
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
		nar: (e) => e.y > 1.2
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
	let n = new S();
	t.forEach((e) => Ae(n, e)), [...n.children].forEach((t) => {
		let n = Ee.find((e) => e.nar(t.position)), r = e.getObjectByName(n.ben);
		if (!r) return;
		let i = new f(...n.vid), a = new f().setFromMatrixPosition(r.matrixWorld);
		t.position.sub(i).add(a), t.updateMatrixWorld(!0), r.attach(t);
	});
}
function Oe(e, t, n = [], r) {
	let i = W[e], a = i ? be.get(i) : void 0;
	if (a) return Te(a, t, n);
	let o = new S(), s = new S(), c = {
		g: new S(),
		kropp: s,
		ben: [],
		armar: []
	};
	c.g.scale.set(.9, 1.1, .9), c.g.rotation.x = .07, c.g.add(s), o.add(c.g), (me[e] || he)(c, j(t, !0), (e) => j(r || e));
	let l = s.rotation.x;
	return n.forEach((e) => Ae(s, e, .04)), {
		grupp: o,
		steg(e, t) {
			let n = t ? Math.sin(e / 115) : 0;
			c.ben.forEach((e, t) => e.rotation.x = (t ? -n : n) * .6), c.armar.forEach(({ a: e, fram: t, svang: r }, i) => e.rotation.x = t + (i % 2 ? n : -n) * r), s.position.y = t ? Math.abs(n) * .04 : Math.sin(e / 800) * .01, s.rotation.x = l + (t ? .05 : 0);
		},
		gor(e, t, n) {
			ke(c, e, t, n);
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
function Ae(e, t, r = 0) {
	let i = (t, n, i, a, o = 0, s = 0, c = 0) => {
		t.position.set(n, i, a + Math.sign(a) * r), t.rotation.set(o, s, c), e.add(t);
	};
	switch (t) {
		case "rep":
			i(A(k("repring", () => new l(.1, .03, 4, 10)), T(10123850)), -.27, .6, .06, 0, Math.PI / 2, 0);
			break;
		case "amulett":
			i(A(k("amulett", () => new n(.06, 0)), T(6271136, { emissive: 666148 })), 0, .9, .23);
			break;
		case "veke":
			i(A(k("veke", () => new p(.02, .02, .16, 5)), T(15788760)), .16, .6, .25, 0, 0, .4);
			break;
		case "skold":
			i(A(k("ryggsköld", () => new p(.24, .24, .05, 8)), T(6967344)), 0, .86, -.3, Math.PI / 2, 0, 0);
			break;
		case "vaska":
			i(A(k("väska", () => new y(.12, .18, .2)), T(8018484)), .3, .56, 0);
			break;
		case "kompass":
			i(A(k("kompass", () => new p(.06, .06, .025, 10)), T(13214287)), 0, .62, .27, Math.PI / 2, 0, 0);
			break;
		case "rokpulver":
			i(A(k("pung", () => new m(.07, 0)), T(9079434)), -.24, .55, .14);
			break;
		case "spegel":
			i(A(k("skärva", () => new a(.07, 0)), T(14214898, { emissive: 1713712 })), .2, .66, .22);
			break;
		case "kastkniv":
			i(A(k("kniv", () => new y(.03, .2, .04)), T(fe)), -.12, .6, .27, 0, 0, .5);
			break;
		case "benlur":
			i(A(k("benlur", () => new l(.09, .025, 5, 10, Math.PI)), T(15261900)), -.22, .62, .18, 0, 0, .6);
			break;
		case "flojt":
			i(A(k("flöjt", () => new p(.025, .025, .36, 6)), T(de)), .08, .95, -.27, 0, 0, .8);
			break;
		case "timglas": {
			let e = new S(), t = T(15261900), n = k("timglaskon", () => new h(.05, .07, 6)), r = A(n, t, 0, .035, 0);
			r.rotation.x = Math.PI, e.add(r, A(n, t, 0, -.035, 0)), i(e, -.28, .62, .06);
			break;
		}
		case "svart_parla":
			i(A(k("pärla", () => new c(.055, 10, 8)), T(1381658)), .1, .88, .23);
			break;
		case "mynt_hal":
			i(A(k("myntring", () => new l(.05, .02, 4, 10)), T(15251530)), -.1, .88, .23);
			break;
		case "rostkrona": {
			let e = new S(), t = T(10506797);
			e.add(A(k("kronring", () => new p(.15, .16, .08, 8, 1, !0)), t));
			for (let n = 0; n < 5; n++) {
				let r = n / 5 * Math.PI * 2;
				e.add(A(k("kronudd", () => new h(.03, .08, 4)), t, Math.sin(r) * .15, .08, Math.cos(r) * .15));
			}
			i(e, 0, 1.46, 0);
			break;
		}
	}
}
function G(e) {
	return 1 - (1 - Math.min(1, Math.max(0, e))) ** 3;
}
var je = new g(16726554), K = 15261896;
function q(e, t = !1) {
	let n = new g(e);
	t && n.lerp(new g(6969920), .25);
	let r = {
		h: 0,
		s: 0,
		l: 0
	};
	return n.getHSL(r), n.setHSL(r.h, r.s * .5, r.l * (t ? .4 : .45));
}
function J(e, n) {
	return new t(I(n * 1.3, 6), D(new g(e).lerp(je, .35)));
}
function Y(e, t, n, r, i, a, o = .16, s = .035) {
	let c = M(R(s, o, 4), e, t, n, r);
	return c.rotation.set(i, 0, a), c;
}
function X(e, t, n, r, i) {
	let a = M(F("stav", r, n, e.distanceTo(t), 5), i);
	return a.position.copy(e).add(t).multiplyScalar(.5), a.quaternion.setFromUnitVectors(new f(0, 1, 0), t.clone().sub(e).normalize()), a;
}
var Z = (e, t, n) => new f(e, t, n);
function Q(e, t, n, r, i) {
	let a = new S();
	a.position.copy(e);
	let o = t.clone().sub(e), s = n.clone().sub(e);
	return a.add(X(Z(0, 0, 0), o, r, r * .8, i), X(o, s, r * .8, r * .35, i), M(I(r * .9, 5), i, o.x, o.y, o.z)), a;
}
function Me(e, t) {
	let n = Pe[e];
	if (!n) return null;
	let r = new S(), i = n(r, new g(t || Ne[e]));
	r.scale.setScalar(1.12), r.rotation.x = .1;
	let a = new S();
	return a.add(r), {
		grupp: a,
		steg: i.steg,
		dor: i.dor,
		gor: i.gor && ((e, t, n) => i.gor.call(i, e, t, n))
	};
}
var Ne = {
	krypare: 14209215,
	yngel: 7176256,
	fjallvakt: 6457727,
	gallgast: 9095039,
	benvaktare: 15261900
}, Pe = {
	krypare(e, t) {
		let n = q(t, !0), r = q(t.clone().multiplyScalar(.88), !0), i = new S();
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
		].forEach(([e, t, r]) => i.add(M(k("kryparled" + e, () => new c(e, 10, 7).scale(1, .62, 1.1)), n, 0, t, r))), [-.18, .12].forEach((e) => {
			let t = M(z(.22, .03, 4, 10, Math.PI), r, 0, .32, e);
			t.rotation.y = Math.PI / 2, i.add(t);
		}), [-1, 1].forEach((e) => {
			let n = M(R(.035, .2, 4), q(t.clone().multiplyScalar(.8), !0), e * .07, .24, .48);
			n.rotation.set(Math.PI / 2, 0, -e * .5), i.add(n);
		}), i.add(M(k("kryparmun", () => new c(.09, 8, 6).scale(1, .6, .6)), 1705990, 0, .24, .47));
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
		let n = q(t.clone().multiplyScalar(1.25)), r = q(t.clone().lerp(new g(14209168), .6));
		e.add(M(N("damm", [
			[.56, 0],
			[.45, .08],
			[.22, .14],
			[0, .16]
		], 12), q(11049080)));
		let i = M(z(.34, .11, 6, 16, Math.PI * 1.7), n, 0, .16, 0);
		i.rotation.x = Math.PI / 2, e.add(i);
		let a = new S();
		e.add(a);
		let o = (e) => new _(e.map(([e, t, n]) => Z(e, t, n)));
		a.add(M(k("yngelhals", () => new C(o([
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
		]), 24, .1, 8)), n)), a.add(M(k("yngelbuk", () => new C(o([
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
		let s = new S();
		s.position.set(.05, 1.28, .1), s.rotation.x = .35, s.add(M(k("yngelnacke", () => new c(.24, 10, 7).scale(1, 1.15, .25)), n, 0, -.08, -.08)), s.add(M(k("yngelhuvud", () => new c(.14, 8, 6).scale(1, .6, 1.5)), n, 0, 0, .08)), [-1, 1].forEach((e) => s.add(J(16763955, .035).translateX(e * .08).translateY(.05).translateZ(.17))), s.add(M(L(.16, .03, .2), 2754566, 0, -.06, .14)), [-1, 1].forEach((e) => s.add(Y(q(K), e * .05, -.08, .2, Math.PI, 0, .1, .018)));
		let l = M(L(.02, .01, .16), 9052192, 0, -.03, .3);
		return s.add(l), a.add(s), {
			steg(e) {
				a.rotation.y = Math.sin(e / 650) * .18, s.position.y = 1.28 + Math.sin(e / 400) * .03, l.visible = Math.sin(e / 300) > .3;
			},
			dor(e) {
				let t = G(e);
				a.scale.y = 1 - .8 * t, s.rotation.x = .35 + 1.1 * t, l.visible = !1;
			},
			gor(e, t) {
				let n = Math.sin(Math.PI * t);
				if (e === "upp") this.dor(1 - t), a.rotation.y += (1 - t) * 2.5;
				else if (e === "anfall") {
					let e = t < .45 ? t / .45 : 0, n = t < .45 ? 0 : Math.sin(Math.PI * (t - .45) / .55);
					a.rotation.x = -.35 * e + .55 * n, s.position.z = .1 + .15 * n, l.visible = !1;
				} else e === "traffad" && (a.rotation.y = Math.sin(t * Math.PI * 3) * .4 * n);
			}
		};
	},
	fjallvakt(e, t) {
		let n = q(t.clone().multiplyScalar(1.3)), r = q(t.clone().multiplyScalar(.8)), i = q(12633280), a = q(2761760), s = new S();
		e.add(s);
		let l = [-1, 1].map((t) => {
			let n = new S();
			return n.position.set(t * .1, .5, 0), n.add(M(F("vaktben", .075, .065, .5, 6), r, 0, -.25, 0), M(L(.13, .07, .2), r, 0, -.465, .03)), e.add(n), n;
		});
		for (let e = 0; e < 5; e++) s.add(M(R(.34 - e * .035, .2, 10, !0), e % 2 ? n : r, 0, .6 + e * .13, 0));
		s.add(M(k("vaktaxlar", () => new c(.2, 8, 6).scale(1.2, .6, 1)), n, 0, 1.12, 0)), [-1, 1].forEach((e) => {
			for (let t = 0; t < 3; t++) s.add(Y(a, e * (.22 + t * .06), 1.2 - t * .03, -.02, 0, -e * (.5 + t * .25)));
		});
		let u = new S();
		u.position.y = 1.36, u.add(M(k("vakthjälm", () => new c(.17, 10, 7).scale(1, .9, 1.45)), i, 0, 0, .05)), u.add(M(L(.04, .16, .42), n, 0, .16, -.02));
		for (let e = 0; e < 4; e++) u.add(Y(a, 0, .2, -.15 + e * .1, -.2, 0, .12, .025));
		[-1, 1].forEach((e) => u.add(J(16763972, .03).translateX(e * .08).translateZ(.2))), s.add(u);
		let d = new S();
		d.position.set(-.22, 1.08, 0), d.add(M(F("vaktarm", .06, .05, .46, 6), r, 0, -.23, 0)), d.rotation.set(-.4, 0, -.08);
		let f = new S();
		f.position.set(0, -.4, .06), f.rotation.x = -.15, f.add(M(k("vaktsköld", () => {
			let e = new o();
			return e.moveTo(0, .45), e.lineTo(.24, .3), e.lineTo(.2, -.2), e.lineTo(0, -.42), e.lineTo(-.2, -.2), e.lineTo(-.24, .3), e.closePath(), new re(e, {
				depth: .05,
				bevelEnabled: !1
			});
		}), r));
		for (let e = 0; e < 3; e++) for (let t = 0; t < 3; t++) f.add(Y(n, -.11 + t * .11, .22 - e * .2, .07, Math.PI, 0, .1, .06));
		d.add(f);
		let p = new S();
		p.position.set(.22, 1.08, 0), p.add(M(F("vaktarm", .06, .05, .46, 6), r, 0, -.23, 0)), p.rotation.set(-.12, 0, .15);
		let m = new S();
		return m.position.set(0, -.48, .02), m.add(M(F("vaktspjut", .025, .025, 2, 5), q(10121288), 0, .5, 0)), m.add(M(k("spjutudd", () => new c(.07, 6, 6).scale(.6, 2.2, .25)), i, 0, 1.58, 0)), p.add(m), s.add(d, p), {
			steg(e, t) {
				let n = t ? Math.sin(e / 140) : 0;
				l[0].rotation.x = n * .45, l[1].rotation.x = -n * .45, s.position.y = t ? Math.abs(n) * .03 : Math.sin(e / 900) * .008;
			},
			dor(t) {
				let n = G(t);
				e.rotation.x = .1 - n * Math.PI * .47, e.position.y = n * .3, d.rotation.z = -.08 - 1.2 * n, f.position.y = -.4 - .3 * n;
			},
			gor(t, n) {
				let r = Math.sin(Math.PI * n);
				if (t === "upp") {
					let t = Math.sin(n * Math.PI * 2);
					e.position.z = -.9 * (1 - G(n)), l[0].rotation.x = t * .5, l[1].rotation.x = -t * .5, s.position.y = Math.abs(t) * .05;
				} else t === "anfall" ? (p.rotation.x = -.12 - 1.3 * r, m.position.z = .02 + .25 * r) : (t === "traffad" || t === "garden") && (d.rotation.x = -.4 - .5 * r);
			}
		};
	},
	gallgast(e, n) {
		let r = new d({
			color: q(n.clone().multiplyScalar(1.2)),
			emissive: 2379818,
			transparent: !0,
			opacity: .72,
			flatShading: !0
		});
		ie(r);
		let i = null, a = new S();
		a.position.y = .16, e.add(a), a.add(A(k("gastkåpa", () => {
			let e = new h(.42, 1.25, 14, 3, !0), t = e.attributes.position;
			for (let e = 0; e < t.count; e++) if (t.getY(e) < -.6) {
				let n = Math.atan2(t.getX(e), t.getZ(e));
				t.setY(e, t.getY(e) + (Math.floor((n + Math.PI) * 14 / (Math.PI * 2)) % 2 ? .16 : 0));
			}
			return e.computeVertexNormals(), e;
		}), r, 0, .62, 0)), a.add(A(R(.22, .4, 10, !0), r, 0, 1.38, -.02)), a.add(new t(I(.13, 8), D(793102)).translateY(1.28).translateZ(.04)), [-1, 1].forEach((e) => a.add(J(14745536, .035).translateX(e * .06).translateY(1.3).translateZ(.15)));
		let o = [-1, 1].map((e) => {
			let t = new S();
			t.position.set(e * .24, 1, .12);
			let n = A(R(.09, .45, 6, !0), r);
			n.rotation.x = Math.PI / 2 + .7, t.add(n);
			for (let e = -1; e <= 1; e++) t.add(Y(q(13164728), e * .04, -.12, .2, Math.PI / 2 + .9, 0, .16, .016));
			return a.add(t), t;
		});
		a.add(M(F("gastbälte", .3, .31, .05, 12), q(6967344), 0, .75, 0), M(L(.08, .08, .02), q(13213760), 0, .75, .31));
		let s = M(L(.04, .3, .012), q(10528928), .28, .58, .12);
		return s.rotation.z = .25, a.add(s, M(L(.16, .03, .04), q(5917240), .25, .73, .12)), {
			steg(e) {
				a.position.y = .16 + Math.sin(e / 500) * .05, o.forEach((t, n) => t.rotation.x = Math.sin(e / 420 + n) * .12);
			},
			dor(e) {
				if (!i) {
					let e = r.clone();
					e.onBeforeCompile = r.onBeforeCompile, i = e, a.traverse((n) => {
						n instanceof t && n.material === r && (n.material = e);
					});
				}
				let n = G(e);
				a.position.y = .16 + n * .9, i.opacity = .72 * (1 - n), a.traverse((e) => {
					e instanceof t && e.material !== i && (e.visible = n < .5);
				});
			},
			gor(e, t, n) {
				let r = Math.sin(Math.PI * t);
				e === "upp" ? this.dor(1 - t) : e === "anfall" ? (a.position.z = .35 * r, a.scale.set(1 - .25 * r, 1 + .1 * r, 1 - .25 * r), o.forEach((e) => e.rotation.x = -.6 * r)) : e === "traffad" && (a.visible = r < .05 || Math.sin(n / 30) > -.6 * r, a.position.x = Math.sin(n / 25) * .05 * r), e !== "traffad" && (a.visible = !0);
			}
		};
	},
	benvaktare(e, t) {
		let n = q(t, !0), r = [-1, 1].map((t) => {
			let r = Q(Z(t * .12, .62, 0), Z(t * .16, .34, .1), Z(t * .14, .02, .02), .045, n);
			return e.add(r), r;
		});
		e.add(M(k("höft", () => new c(.14, 6, 6).scale(1.4, .6, 1)), n, 0, .62, 0));
		for (let t = 0; t < 9; t++) e.add(M(I(.06, 5), n, 0, .7 + t * .09, -.14 + Math.sin(t / 3) * .04));
		for (let t = 0; t < 5; t++) {
			let r = M(z(.3 - Math.abs(t - 1.5) * .03, .028, 4, 14, Math.PI * 1.45), n, 0, .82 + t * .1, -.1);
			r.rotation.set(Math.PI / 2 - .25, 0, Math.PI * .5 - Math.PI * .725), e.add(r);
		}
		for (let t = 0; t < 7; t++) e.add(Y(n, 0, .78 + t * .1, -.24, -1.2, 0, .16, .025));
		let i = new S();
		i.position.set(0, 1.42, .02), i.rotation.x = .25, i.add(M(k("skalle", () => new c(.15, 8, 6).scale(1, .9, 1.5)), n, 0, 0, .04)), i.add(M(L(.16, .05, .28), n, 0, -.1, .12)), [-1, 1].forEach((e) => i.add(J(16738890, .035).translateX(e * .07).translateY(.03).translateZ(.18))), e.add(i);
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
}, Fe = {
	anfall: 650,
	traffad: 520,
	ta: 800,
	sok: 800,
	drick: 900,
	garden: 2400,
	fast: 2e3,
	upp: 1300
};
function Ie(e, t, n, r) {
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
function Le(e, n, a, o) {
	if (!a.some((e) => e === "gift" || e === "blick" || e === "guld")) return n && (n.visible = !1), n;
	if (!n) {
		let a = new S(), o = new b({
			color: 9097290,
			transparent: !0,
			opacity: .8,
			depthWrite: !1
		}), s = new c(.075, 6, 4);
		for (let e = 0; e < 4; e++) {
			let n = new t(s, o);
			n.name = "gift", n.userData.i = e, a.add(n);
		}
		let l = new r(new i({
			map: v(),
			color: 16765498,
			transparent: !0,
			depthWrite: !1,
			blending: 2
		}));
		l.name = "blick", l.scale.set(1.3, 1.3, 1), a.add(l);
		let u = new t(new c(.1, 8, 6), new b({ color: 16769354 }));
		u.name = "blick", u.scale.set(1, .45, 1), a.add(u);
		let d = new i({
			map: v(),
			color: 16769162,
			transparent: !0,
			depthWrite: !1,
			blending: 2
		});
		for (let e = 0; e < 5; e++) {
			let t = new r(d);
			t.name = "guld", t.userData.i = e, a.add(t);
		}
		e.add(a), n = a;
	}
	return n.visible = !0, n.children.forEach((e) => {
		e.visible = a.includes(e.name);
		let t = e.userData.i || 0;
		if (e.name === "gift") {
			let n = ((o / 1400 + t / 4) % 1 + 1) % 1;
			e.position.set(Math.sin(t * 2.3 + o / 500) * .18, 1.5 + n * .9, Math.cos(t * 1.7) * .12), e.scale.setScalar(.6 + n * .8);
		} else if (e.name === "blick") {
			let t = .75 + .25 * Math.sin(o / 420);
			e.position.set(0, 2.75 + .05 * Math.sin(o / 700), 0), e instanceof r && e.scale.set(1.3 * t, 1.3 * t, 1);
		} else if (e.name === "guld") {
			let n = t * 1.26 + o / 900, r = Math.max(0, Math.sin(o / 160 + t * 2.1));
			e.position.set(Math.sin(n) * .32, .8 + .08 * Math.sin(t * 3.1), Math.cos(n) * .32), e.scale.setScalar(.08 + .18 * r);
		}
	}), n;
}
export { Ce as a, Me as c, le as i, Ie as n, ce as o, Le as r, Oe as s, Fe as t };
