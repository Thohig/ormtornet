import { $ as e, A as t, At as n, B as r, C as i, Ct as a, D as o, Dt as s, E as c, Et as l, F as u, G as d, H as f, I as p, J as m, K as h, L as g, M as _, N as v, O as ee, Ot as y, P as te, Q as ne, R as re, S as b, St as ie, T as ae, Tt as oe, U as se, V as ce, W as le, X as ue, Y as x, Z as de, _ as S, _t as fe, a as pe, at as me, b as he, bt as C, c as ge, ct as _e, d as ve, dt as ye, et as be, f as xe, ft as Se, g as Ce, gt as we, h as w, ht as Te, it as Ee, j as De, jt as Oe, k as ke, kt as Ae, l as T, lt as je, m as Me, mt as Ne, n as Pe, nt as Fe, o as Ie, ot as Le, p as Re, pt as ze, q as E, r as D, rt as Be, s as Ve, st as He, t as Ue, tt as We, u as Ge, ut as Ke, v as O, vt as qe, w as Je, wt as Ye, x as Xe, xt as Ze, y as Qe, yt as $e, z as et } from "./scen.js";
// \0rolldown/runtime.js
var tt = Object.defineProperty, nt = (e, t) => {
	let n = {};
	for (var r in e) tt(n, r, {
		get: e[r],
		enumerable: !0
	});
	return t || tt(n, Symbol.toStringTag, { value: "Module" }), n;
}, rt = /* @__PURE__ */ new Map();
function k(e, t = {}) {
	let n = new w(e), r = n.getHexString() + JSON.stringify(t), i = rt.get(r);
	return i || (i = new m({
		color: n,
		flatShading: !0,
		emissive: t.emissive ?? 0,
		transparent: t.opacity !== void 0,
		opacity: t.opacity ?? 1,
		side: t.opacity === void 0 ? 0 : 2
	}), it(i), rt.set(r, i)), i;
}
function it(e) {
	e.onBeforeCompile = (e) => {
		e.fragmentShader = e.fragmentShader.replace("#include <opaque_fragment>", "{\n        vec3 mV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);\n        float mKant = clamp(dot(normal, mV), 0.0, 1.0);\n        float mUpp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));\n        outgoingLight *= mix(0.3, 1.0, smoothstep(0.12, 0.6, mKant));\n        outgoingLight *= 1.0 - 0.4 * clamp(-mUpp, 0.0, 1.0);\n        outgoingLight += diffuseColor.rgb * 0.28 * smoothstep(0.45, 0.9, mUpp);\n      }\n      #include <opaque_fragment>");
	}, e.customProgramCacheKey = () => "malad";
}
var at = new E({
	color: 1446156,
	side: 1
});
at.onBeforeCompile = (e) => {
	e.vertexShader = e.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n	transformed += normalize(normal) * 0.016;");
};
function ot(e) {
	let t = [];
	e.traverse((e) => {
		e instanceof h && e.material instanceof m && !e.material.transparent && t.push(e);
	}), t.forEach((e) => {
		let t = new h(e.geometry, at);
		t.userData.kontur = !0, e.add(t);
	});
}
function st(e) {
	let t = "lys" + new w(e).getHexString(), n = rt.get(t);
	return n || (n = new E({ color: e }), rt.set(t, n)), n;
}
function ct(e, t) {
	return new w(e).multiplyScalar(t);
}
var lt = /* @__PURE__ */ new Map();
function A(e, t) {
	let n = lt.get(e);
	return n || (n = t(), n.name = e, lt.set(e, n)), n;
}
function j(e, t, n, r, i = 6) {
	return A(e, () => {
		let e = new O(t, n, r, i);
		return e.translate(0, -r / 2, 0), e;
	});
}
function M(e, t, n = 0, r = 0, i = 0) {
	let a = new h(e, t);
	return a.position.set(n, r, i), a.castShadow = !0, a;
}
function N(e, t, n = 1) {
	let r = new b(), i = new b();
	i.add(M(A("sockel", () => new O(.45, .5, .09, 24)), k(3880755), 0, .045, 0)), i.add(M(A("sockelkant", () => new O(.505, .505, .035, 24)), k(t), 0, .03, 0)), i.add(M(A("sockeltopp", () => new O(.44, .44, .012, 24)), k(4866100), 0, .093, 0)), i.scale.setScalar(Math.max(.85, Math.min(1.6, n))), i.children.forEach((e) => e.receiveShadow = !0);
	let a = new b();
	return a.add(e.grupp), a.position.y = ut, r.add(i, a), r.userData.modell = a, ot(r), {
		grupp: r,
		steg: e.steg,
		dor: e.dor
	};
}
var ut = .1, dt = 14995378, ft = 3025446, pt = 7032622, mt = 10132114, ht = 15326400, gt = {
	legoknekt: {
		topp: .24,
		botten: .33,
		kappa: .55,
		axel: .28
	},
	tjuv: {
		topp: .14,
		botten: .22,
		nere: .5,
		lut: .14,
		kappa: .78,
		axel: .18
	},
	ortkvinna: {
		topp: .16,
		botten: .37,
		nere: .1,
		kappa: .42
	},
	kartritare: { kappa: 0 },
	ormtjusare: { kappa: .5 },
	pilgrim: {
		topp: .17,
		botten: .4,
		nere: .02,
		kappa: 0
	}
}, _t = {
	topp: .17,
	botten: .3,
	nere: .44,
	lut: 0,
	kappa: .5,
	axel: .21
}, vt = 1.08, yt = 1.29;
function P(e, t, n = [], r) {
	let a = (e) => r || e, o = {
		..._t,
		...gt[e]
	}, c = new b(), l = k(t), u = k(ct(t, .5)), d = [-.11, .11].map((e) => {
		let t = M(j("ben", .075, .07, .46), k(ft), e, .46, 0);
		return c.add(t), t;
	}), f = new b();
	c.add(f), f.rotation.x = o.lut, f.position.z = -Math.sin(o.lut) * .46;
	let p = vt - o.nere, m = `torso${o.topp}|${o.botten}|${o.nere}`;
	f.add(M(A(m, () => new O(o.topp, o.botten, p, 8)), l, 0, o.nere + p / 2, 0)), f.add(M(A("hals", () => new O(.07, .08, .1, 6)), k(dt), 0, 1.1, 0)), f.add(M(A("stortHuvud", () => new i(.2, 1)), k(dt), 0, yt, 0)), [-1, 1].forEach((e) => f.add(M(A("vandraröga", () => new T(.045, .05, .04)), k(1709072), e * .075, 1.27, .18))), f.add(M(A("mantel" + o.topp, () => new O(.15, o.topp + .16, .17, 9)), l, 0, 1.04, 0));
	let h = null;
	if (o.kappa > 0) {
		let e = o.kappa;
		h = M(A("kappa" + e, () => {
			let t = new T(.44, e, .035);
			return t.translate(0, -e / 2, 0), t;
		}), l, 0, 1.04, -o.topp - .04), h.rotation.x = .3, f.add(h);
	}
	let [g, _] = [1, -1].map((e) => {
		let t = new b();
		return t.position.set(e * o.axel, 1.02, 0), t.rotation.z = e * .22, t.add(M(j("arm", .05, .045, .42, 5), l)), t.add(M(A("hand", () => new i(.055, 0)), k(dt), 0, -.44, 0)), f.add(t), t;
	}), v = 0, ee = (e, t) => {
		f.add(M(A("brätte" + e, () => new O(e, e, .03, 10)), k(t), 0, 1.44, 0)), f.add(M(A("kulle", () => new O(.15, .19, .2, 8)), k(t), 0, 1.55, 0));
	}, y = (e) => {
		let t = M(A("storHuva", () => new S(.25, .44, 8)), e, 0, 1.49, -.05);
		t.rotation.x = -.28, f.add(t);
	}, te = (e, t) => {
		let n = M(A("stav" + e, () => new O(.025, .03, e, 5)), k(pt), 0, -.44 + e * .4, .05);
		g.add(n), t && (t.position.set(0, -.44 + e * .9, .05), g.add(t)), v = -.2;
	};
	switch (e) {
		case "legoknekt": {
			let e = k(mt);
			f.add(M(A("storHjälm", () => new C(.23, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2)), e, 0, 1.3, 0)), f.add(M(A("hjälmkant", () => new O(.245, .245, .04, 9)), e, 0, 1.31, 0)), f.add(M(A("näsa", () => new T(.035, .13, .03)), e, 0, 1.26, .22)), [-1, 1].forEach((t) => {
				let n = M(A("axelskydd", () => new C(.14, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2)), e, t * .27, 1.02, 0);
				n.rotation.z = -t * .35, f.add(n);
			});
			let t = M(A("sköld", () => new O(.28, .28, .05, 8)), k(a(8018482)), -.42, .78, .06);
			t.rotation.z = Math.PI / 2, f.add(t), f.add(M(A("buckla", () => new i(.06, 0)), e, -.46, .78, .06)), g.add(M(A("svärd", () => new T(.04, .55, .06)), e, 0, -.64, .08));
			break;
		}
		case "tjuv":
			y(k(a(2763312))), f.add(M(A("säck", () => new i(.17, 0)), k(6968372), .1, .78, -.3)), g.add(M(A("dolk", () => new T(.03, .22, .05)), k(mt), 0, -.52, .06));
			break;
		case "ortkvinna":
			y(u), te(1.35, M(A("blomma", () => new i(.08, 0)), k(a(14708912)))), f.add(M(A("korg", () => new O(.14, .1, .15, 8)), k(9071162), -.36, .62, .1));
			break;
		case "kartritare": {
			y(u);
			let e = k(a(ht));
			f.add(M(A("koger", () => new O(.13, .11, .42, 8)), k(8018484), 0, .86, -.27)), [
				[-.06, .02],
				[.05, .05],
				[0, -.05]
			].forEach(([t, n], r) => {
				let i = M(A("ryggrulle", () => new O(.045, .045, .5, 7)), e, t, 1.05 + r * .03, -.27 + n);
				i.rotation.z = t * 2, f.add(i);
			});
			let t = M(A("rulle", () => new O(.055, .055, .44, 8)), e, 0, -.46, .08);
			t.rotation.z = Math.PI / 2, g.add(t), v = -.6;
			break;
		}
		case "ormtjusare": {
			let e = k(14273966), t = M(A("turban", () => new s(.17, .08, 6, 12)), e, 0, 1.42, 0);
			t.rotation.x = Math.PI / 2, f.add(t), f.add(M(A("turbantopp", () => new C(.17, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2)), e, 0, 1.44, 0));
			let n = M(A("axelorm", () => new s(.23, .05, 5, 14)), k(a(7176256)), 0, 1.1300000000000001, 0);
			n.rotation.x = Math.PI / 2, f.add(n);
			let r = M(A("flöjt", () => new O(.025, .025, .36, 6)), k(pt), 0, -.48, .1);
			r.rotation.x = Math.PI / 2, g.add(r), v = -.9;
			break;
		}
		case "pilgrim":
			ee(.4, a(3814704)), te(1.7, M(A("kalebass", () => new i(.09, 0)), k(10119738)));
			break;
		default: y(u);
	}
	return n.forEach((e) => bt(f, e, o.topp - _t.topp)), {
		grupp: c,
		steg(e, t) {
			let n = t ? Math.sin(e / 115) : 0;
			d[0].rotation.x = n * .6, d[1].rotation.x = -n * .6, _.rotation.x = n * .5, g.rotation.x = v + (v ? n * .15 : -n * .5), f.position.y = t ? Math.abs(n) * .04 : Math.sin(e / 700) * .01, h && (h.rotation.x = .3 + (t ? .15 + Math.abs(n) * .12 : Math.sin(e / 900) * .02));
		}
	};
}
function bt(e, t, n = 0) {
	let r = (t, r, i, a, o = 0, s = 0, c = 0) => {
		t.position.set(r, i, a + Math.sign(a) * n), t.rotation.set(o, s, c), e.add(t);
	};
	switch (t) {
		case "rep":
			r(M(A("repring", () => new s(.1, .03, 4, 10)), k(10123850)), -.27, .6, .06, 0, Math.PI / 2, 0);
			break;
		case "amulett":
			r(M(A("amulett", () => new Be(.06, 0)), k(6271136, { emissive: 666148 })), 0, .9, .23);
			break;
		case "veke":
			r(M(A("veke", () => new O(.02, .02, .16, 5)), k(15788760)), .16, .6, .25, 0, 0, .4);
			break;
		case "skold":
			r(M(A("ryggsköld", () => new O(.24, .24, .05, 8)), k(6967344)), 0, .86, -.3, Math.PI / 2, 0, 0);
			break;
		case "vaska":
			r(M(A("väska", () => new T(.12, .18, .2)), k(8018484)), .3, .56, 0);
			break;
		case "kompass":
			r(M(A("kompass", () => new O(.06, .06, .025, 10)), k(13214287)), 0, .62, .27, Math.PI / 2, 0, 0);
			break;
		case "rokpulver":
			r(M(A("pung", () => new i(.07, 0)), k(9079434)), -.24, .55, .14);
			break;
		case "spegel":
			r(M(A("skärva", () => new Ye(.07, 0)), k(14214898, { emissive: 1713712 })), .2, .66, .22);
			break;
		case "kastkniv":
			r(M(A("kniv", () => new T(.03, .2, .04)), k(mt)), -.12, .6, .27, 0, 0, .5);
			break;
		case "benlur":
			r(M(A("benlur", () => new s(.09, .025, 5, 10, Math.PI)), k(15261900)), -.22, .62, .18, 0, 0, .6);
			break;
		case "flojt":
			r(M(A("flöjt", () => new O(.025, .025, .36, 6)), k(pt)), .08, .95, -.27, 0, 0, .8);
			break;
		case "timglas": {
			let e = new b(), t = k(15261900), n = A("timglaskon", () => new S(.05, .07, 6)), i = M(n, t, 0, .035, 0);
			i.rotation.x = Math.PI, e.add(i, M(n, t, 0, -.035, 0)), r(e, -.28, .62, .06);
			break;
		}
		case "svart_parla":
			r(M(A("pärla", () => new C(.055, 10, 8)), k(1381658)), .1, .88, .23);
			break;
		case "mynt_hal":
			r(M(A("myntring", () => new s(.05, .02, 4, 10)), k(15251530)), -.1, .88, .23);
			break;
		case "rostkrona": {
			let e = new b(), t = k(10506797);
			e.add(M(A("kronring", () => new O(.15, .16, .08, 8, 1, !0)), t));
			for (let n = 0; n < 5; n++) {
				let r = n / 5 * Math.PI * 2;
				e.add(M(A("kronudd", () => new S(.03, .08, 4)), t, Math.sin(r) * .15, .08, Math.cos(r) * .15));
			}
			r(e, 0, 1.46, 0);
			break;
		}
	}
}
function F(e) {
	return 1 - (1 - Math.min(1, Math.max(0, e))) ** 3;
}
function xt(e, t) {
	switch (e) {
		case "krypare": return St(t);
		case "yngel": return Ct(t);
		case "fjallvakt": return wt(t);
		case "gallgast": return Tt(t);
		case "benvaktare": return Et(t);
	}
	return null;
}
function St(e) {
	let t = new b(), n = k(e || 14209215), r = M(A("kryparkropp", () => new C(.5, 10, 6)), n, 0, .26, 0);
	r.scale.set(.75, .38, 1), t.add(r);
	let i = M(A("kryparhuvud", () => new C(.2, 8, 6)), n, 0, .24, .5);
	i.scale.set(1, .65, 1), t.add(i);
	let a = [];
	return [-1, 1].forEach((e) => {
		for (let r = 0; r < 3; r++) {
			let i = M(j("kryparben", .035, .03, .56, 4), n, e * .3, .32, -.28 + r * .27);
			i.rotation.z = e * .95, t.add(i), a.push({
				b: i,
				i: r,
				s: e
			});
		}
	}), {
		grupp: t,
		steg(e, t) {
			let n = t ? 50 : 90;
			a.forEach(({ b: t, i: r, s: i }) => t.rotation.x = Math.sin(e / n + r * 1.6 + (i > 0 ? Math.PI : 0)) * .25);
		},
		dor(e) {
			let t = F(e);
			r.position.y = .26 - .15 * t, i.position.y = .24 - .14 * t, a.forEach(({ b: e, s: n }) => {
				e.position.y = .32 - .15 * t, e.rotation.x = 0, e.rotation.z = n * (.95 + 1.7 * t);
			});
		}
	};
}
function Ct(e) {
	let t = new b(), r = k(e || 7176256), i = new Re([
		[
			0,
			.09,
			-.75
		],
		[
			.38,
			.09,
			-.38
		],
		[
			0,
			.1,
			0
		],
		[
			-.32,
			.12,
			.25
		],
		[
			-.12,
			.45,
			.42
		],
		[
			.04,
			.85,
			.32
		],
		[
			.1,
			1.06,
			.16
		]
	].map(([e, t, r]) => new n(e, t, r))), a = new b();
	t.add(a), a.add(M(A("yngel", () => new y(i, 48, .1, 7)), r));
	let o = new b();
	o.position.set(.1, 1.1, .2);
	let s = M(A("yngelhuvud", () => new C(.16, 8, 6)), r);
	return s.scale.set(1, .72, 1.45), o.add(s), [-1, 1].forEach((e) => o.add(M(A("öga", () => new C(.035, 6, 4)), st(16763955), e * .09, .05, .14))), a.add(o), {
		grupp: t,
		steg(e) {
			a.rotation.y = Math.sin(e / 650) * .25, o.position.y = 1.1 + Math.sin(e / 400) * .04;
		},
		dor(e) {
			let t = F(e);
			a.scale.y = 1 - .8 * t, o.rotation.x = 1.1 * t;
		}
	};
}
function wt(e) {
	let t = new b(), n = new w(e || 6457727), r = k(n), i = k(n.clone().multiplyScalar(.64)), a = k(mt), o = [-.14, .14].map((e) => {
		let n = M(j("vaktben", .1, .09, .55), i, e, .55, 0);
		return t.add(n), n;
	}), s = new b();
	t.add(s), s.add(M(A("vakttorso", () => new O(.26, .34, .8, 8)), r, 0, .95, 0));
	for (let e = 0; e < 3; e++) for (let t = 0; t < 4; t++) {
		let n = M(A("fjäll", () => new S(.07, .1, 4)), i, -.15 + t * .1 + e % 2 * .05, 1.18 - e * .15, .27 - e * .012);
		n.rotation.x = Math.PI, s.add(n);
	}
	s.add(M(A("vakthjälm", () => new O(.17, .2, .3, 8)), a, 0, 1.52, 0)), s.add(M(A("vaktkam", () => new T(.04, .12, .34)), r, 0, 1.72, 0)), [-1, 1].forEach((e) => s.add(new h(A("vaktöga", () => new T(.06, .03, .02)), st(16763972)).translateX(e * .07).translateY(1.53).translateZ(.2)));
	let c = M(A("vaktsköld", () => new T(.62, .86, .07)), i, -.05, .92, .42);
	s.add(c);
	let l = M(A("spjut", () => new O(.025, .025, 2, 5)), k(pt), .4, 1, .15);
	s.add(l);
	let u = M(A("udd", () => new S(.06, .22, 5)), a, .4, 2.1, .15);
	return s.add(u), {
		grupp: t,
		steg(e, t) {
			let n = t ? Math.sin(e / 140) : 0;
			o[0].rotation.x = n * .45, o[1].rotation.x = -n * .45, s.position.y = t ? Math.abs(n) * .03 : 0, c.position.z = .42 + Math.sin(e / 900) * .02;
		},
		dor(e) {
			let n = F(e);
			t.rotation.x = -n * Math.PI * .47, t.position.y = n * .25, c.position.set(-.05 - .55 * n, .92, .42 - .64 * n), c.rotation.z = .4 * n;
		}
	};
}
function Tt(e) {
	let t = new b(), n = new b();
	t.add(n);
	let r = k(e || 9095039, {
		opacity: .72,
		emissive: 1718808
	}), a = null;
	n.add(M(A("gastkåpa", () => new S(.42, 1.25, 9, 1, !0)), r, 0, .72, 0)), n.add(M(A("gasthuvud", () => new i(.18, 1)), r, 0, 1.45, 0)), [-1, 1].forEach((e) => n.add(new h(A("gastöga", () => new C(.035, 6, 4)), st(14221232)).translateX(e * .07).translateY(1.47).translateZ(.15)));
	let o = [-1, 1].map((e) => {
		let t = M(j("gastarm", .05, .03, .55, 5), r, e * .24, 1.15, .05);
		return t.rotation.x = -.9, n.add(t), t;
	});
	for (let e = 0; e < 7; e++) {
		let t = e / 7 * Math.PI * 2, i = M(A("trasa", () => new Le(.16, .3)), r, Math.sin(t) * .4, .02, Math.cos(t) * .4);
		i.rotation.y = t, n.add(i);
	}
	return {
		grupp: t,
		steg(e) {
			n.position.y = .12 + Math.sin(e / 500) * .07, o.forEach((t, n) => t.rotation.x = -.9 + Math.sin(e / 420 + n) * .12);
		},
		dor(e) {
			a || (a = r.clone(), n.traverse((e) => {
				e instanceof h && e.material === r && (e.material = a);
			}));
			let t = F(e);
			n.position.y = .12 + t * .9, a.opacity = .72 * (1 - t), n.traverse((e) => {
				e instanceof h && e.material !== a && (e.visible = t < .5);
			});
		}
	};
}
function Et(e) {
	let t = new b(), n = k(e || 15261900), r = new b();
	t.add(r);
	let a = null;
	for (let e = 0; e < 8; e++) r.add(M(A("kota", () => new i(.065, 0)), n, 0, .55 + e * .12, -.08));
	for (let e = 0; e < 4; e++) {
		let t = .26 - e * .02, i = M(A("revben" + e, () => new s(t, .025, 4, 12, Math.PI * 1.3)), n, 0, .85 + e * .13, -.08);
		i.rotation.set(Math.PI / 2, 0, Math.PI * .5 - Math.PI * .65), r.add(i);
	}
	let o = M(A("skalle", () => new i(.17, 1)), n, 0, 1.58, 0);
	o.scale.set(1, 1.05, 1.2), r.add(o), r.add(M(A("käke", () => new T(.18, .06, .16)), n, 0, 1.44, .05)), [-1, 1].forEach((e) => r.add(new h(A("benöga", () => new C(.035, 6, 4)), st(16743002)).translateX(e * .07).translateY(1.6).translateZ(.17)));
	let c = [-1, 1].map((e) => {
		let t = M(j("benarm", .035, .025, .75, 5), n, e * .3, 1.28, 0);
		return t.rotation.z = e * .25, r.add(t), t;
	}), l = [-.12, .12].map((e) => {
		let r = M(j("benlår", .04, .035, .56, 5), n, e, .56, 0);
		return t.add(r), r;
	});
	return {
		grupp: t,
		steg(e, t) {
			let n = t ? Math.sin(e / 130) : 0;
			l[0].rotation.x = n * .5, l[1].rotation.x = -n * .5, r.rotation.z = Math.sin(e / 800) * .04, c.forEach((t, n) => t.rotation.x = -.3 + Math.sin(e / 600 + n * 2) * .15);
		},
		dor(e) {
			a || (a = [...r.children, ...l].map((e) => ({
				o: e,
				p: e.position.clone(),
				r: e.rotation.clone()
			}))), r.rotation.z = 0, a.forEach(({ o: t, p: n, r }, i) => {
				let a = F(e * 1.4 - n.y / 1.7 * .4), o = i * 2.39;
				t.position.set(n.x + Math.cos(o) * .22 * a, n.y + (.06 + i % 3 * .04 - n.y) * a, n.z + Math.sin(o) * .22 * a), t.rotation.set(r.x + Math.PI / 2 * a, r.y + o * a, r.z + .6 * Math.sin(o) * a);
			});
		}
	};
}
var Dt = {
	0: [4200, .018],
	1: [3e3, .03],
	2: [1700, .05],
	[-1]: [3600, .022]
}, Ot = 3500;
function kt() {
	let e = new b(), t = k(4873774), r = k(9079378), i = (e) => .03 + Math.max(0, .47 * (.92 - e)), a = (e) => {
		let t = .98 - .62 * e, r = Math.PI * .25 + e * 2 * Math.PI * 2;
		return new n(Math.sin(r) * t, i(t) + .12, Math.cos(r) * t);
	}, o = new Re(Array.from({ length: 40 }, (e, t) => a(t / 39))), s = (e) => .2 + .8 * Math.sin(Math.min(1, e * 1.6) * Math.PI * .5) - .15 * Math.max(0, e - .8) / .2, c = new b();
	e.add(c), c.add(M(A("ormkropp", () => {
		let e = new y(o, 180, .13, 8), t = e.attributes.position, r = new n();
		for (let e = 0; e <= 180; e++) {
			let n = o.getPointAt(e / 180), i = s(e / 180);
			for (let a = 0; a <= 8; a++) {
				let o = e * 9 + a;
				r.fromBufferAttribute(t, o).sub(n).multiplyScalar(i), r.y *= .8, t.setXYZ(o, n.x + r.x, n.y + r.y, n.z + r.z);
			}
		}
		return e.computeVertexNormals(), e;
	}), t));
	for (let e = 3; e < 34; e++) {
		let t = e / 38, n = o.getPointAt(t), i = M(A("ormkam", () => new S(.045, .09, 4)), r, n.x, n.y + .1 * s(t), n.z);
		i.rotation.y = t * 9, c.add(i);
	}
	let l = o.getPointAt(1), u = new n(Math.SQRT1_2, 0, Math.SQRT1_2), d = l.clone().addScaledVector(u, .12), f = new b();
	f.position.copy(d), f.rotation.y = Math.PI / 4, e.add(f);
	let p = M(A("ormhals", () => {
		let e = new O(.1, .11, 1, 8);
		return e.translate(0, .5, 0), e;
	}), t);
	p.position.copy(l), e.add(p);
	let m = new n(0, 1, 0), g = new n(), _ = M(A("ormskalle", () => new C(.2, 10, 7)), t, 0, .04, .16);
	_.scale.set(1, .55, 1.45), f.add(_);
	let v = new b();
	v.position.set(0, -.02, .02);
	let ee = M(A("ormkäke", () => {
		let e = new T(.24, .05, .36);
		return e.translate(0, 0, .18), e;
	}), r);
	v.add(ee), f.add(v);
	let te = M(A("ormtunga", () => {
		let e = new T(.03, .012, .22);
		return e.translate(0, 0, .11), e;
	}), st(11545130), 0, .01, .38);
	te.visible = !1, f.add(te);
	let ne = [], re = [];
	return [-1, 1].forEach((e) => {
		let t = e * .13, n = .24, r = M(A("ormlock", () => new T(.09, .02, .05)), k(1910292), t, .1, n);
		r.rotation.y = e * .4, ne.push(r);
		let i = new h(A("ormöga", () => new C(.055, 8, 6)), st(16769354));
		i.position.set(t, .11, n), i.scale.set(1, .7, 1), i.visible = !1, re.push(i), f.add(r, i);
	}), ot(e), {
		grupp: e,
		steg(e, t, n) {
			let [r, i] = Dt[t] || Dt[-1], a = Math.sin(e / r * Math.PI * 2);
			c.scale.set(1 + a * i, 1 + a * i * 1.6, 1 + a * i);
			let o = t === 2 ? Math.sin(e / 380) * .06 : 0, s = n / Ot, h = s < 1 ? F(s * 7) * (1 - F((s - .75) * 4)) : 0;
			f.position.copy(d).addScaledVector(u, h * .15), f.position.y += .03 * a + h * .85, f.rotation.set(-.35 * h + o * .5, Math.PI / 4 + o, 0), g.copy(f.position).sub(l), p.scale.set(1, g.length(), 1), p.quaternion.setFromUnitVectors(m, g.normalize()), v.rotation.x = .55 * h, te.visible = h > .5 && Math.floor(e / 140) % 2 == 0;
			let _ = h > .15;
			ne.forEach((e) => e.visible = !_), re.forEach((e) => e.visible = _);
		}
	};
}
// skiss/egna.ts
function At(e, t) {
	let n = e.clone(), r = e.onBeforeCompile;
	return n.onBeforeCompile = (n, i) => {
		r.call(e, n, i), t && (n.fragmentShader = n.fragmentShader.replace("#include <opaque_fragment>", "{\n        vec3 kV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);\n        vec3 kL = normalize((viewMatrix * vec4(-0.7, 0.45, -0.7, 0.0)).xyz);\n        float kKant = pow(1.0 - clamp(dot(normal, kV), 0.0, 1.0), 2.0);\n        outgoingLight += vec3(0.55, 0.68, 0.95) * 1.15 * kKant * clamp(dot(normal, kL) + 0.35, 0.0, 1.0);\n      }\n      #include <opaque_fragment>"));
	}, n.customProgramCacheKey = () => t ? "maladKant" : "malad", n;
}
function jt(e) {
	e.onBeforeCompile = (e) => {
		e.fragmentShader = e.fragmentShader.replace("#include <opaque_fragment>", "{\n        vec3 mV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);\n        float mKant = clamp(dot(normal, mV), 0.0, 1.0);\n        float mUpp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));\n        outgoingLight *= mix(0.3, 1.0, smoothstep(0.12, 0.6, mKant));\n        outgoingLight *= 1.0 - 0.4 * clamp(-mUpp, 0.0, 1.0);\n        outgoingLight += diffuseColor.rgb * 0.28 * smoothstep(0.45, 0.9, mUpp);\n      }\n      #include <opaque_fragment>");
	}, e.customProgramCacheKey = () => "malad";
}
var I = {
	hud: 15388590,
	morkt: 4866104,
	lader: 9069632,
	tra: 10121288,
	jarn: 11580598,
	linne: 15656140,
	ort: 6261310,
	guld: 13213760
};
function Mt(e) {
	let t = new m({
		color: e,
		flatShading: !0
	});
	return jt(t), t;
}
function L(e, t, n = 0, r = 0, i = 0) {
	let a = new h(e, t instanceof se ? t : Mt(t));
	return a.position.set(n, r, i), a.castShadow = !0, a;
}
function R(e, t = 10) {
	return new _(e.map(([e, t]) => new Ae(e, t)), t);
}
function z(e, t, n, r = 8) {
	return new O(e, t, n, r);
}
function B(e, t = 10) {
	return new C(e, t, Math.max(6, t - 3));
}
function V(e, t, n, r = .15, i = .46) {
	let a = new b();
	a.position.set(t * .22, 1.08, 0);
	let o = L(z(.06, .05, i, 6), e, 0, -i / 2, 0);
	return a.add(o), a.add(L(B(.055, 6), I.hud, 0, -i - .02, 0)), a.rotation.set(-n, 0, t * r), a;
}
function Nt() {
	let e = new b();
	return e.name = "huvud", e.position.y = 1.36, e.add(L(B(.17), I.hud)), e.add(L(B(.028, 5), I.morkt, -.06, .02, .15), L(B(.028, 5), I.morkt, .06, .02, .15)), e;
}
function Pt(e, t = .56) {
	let n = new b();
	return [-1, 1].forEach((r) => {
		n.add(L(z(.075, .065, t, 6), e, r * .1, t / 2, 0)), n.add(L(new T(.13, .07, .2), I.morkt, r * .1, .035, .03));
	}), n;
}
function Ft(e) {
	let t = new b();
	t.add(Pt(I.lader)), t.add(L(R([
		[.26, .5],
		[.2, 1],
		[.16, 1.12],
		[.1, 1.16]
	]), I.jarn)), t.add(L(R([
		[.36, .42],
		[.3, .6],
		[.22, .95],
		[.17, 1.12],
		[.1, 1.16]
	], 12), e)), t.add(L(new T(.06, .4, .02), I.linne, 0, .78, .3), L(new T(.24, .06, .02), I.linne, 0, .84, .29));
	let n = Nt();
	n.add(L(B(.19, 10).scale(1, .8, 1), I.jarn, 0, .06, 0)), n.add(L(z(.33, .33, .03, 14), I.jarn, 0, .04, 0)), t.add(n);
	let r = V(I.jarn, 1, .5), i = new b();
	i.position.set(0, -.5, .02), i.rotation.x = 1.2, i.add(L(new T(.05, .62, .015), 13159632, 0, .36, 0), L(new T(.2, .035, .05), I.morkt, 0, .05, 0), L(z(.025, .025, .12, 5), I.lader, 0, -.02, 0)), r.add(i);
	let a = V(I.jarn, -1, .9, .3), o = new b();
	return o.position.set(.02, -.4, .12), o.rotation.x = Math.PI / 2 - .9, o.add(L(z(.27, .27, .05, 16), e), L(z(.29, .29, .035, 16), I.tra, 0, -.01, 0), L(B(.06, 8), I.jarn, 0, .04, 0)), a.add(o), t.add(r, a), t;
}
function It(e) {
	let t = new b();
	t.add(Pt(I.morkt, .52));
	let n = new b();
	n.rotation.x = .18, n.position.z = -.03, t.add(n), n.add(L(R([
		[.25, .48],
		[.2, .75],
		[.16, 1],
		[.1, 1.14]
	]), 6971480)), n.add(L(z(.245, .245, .06, 10), I.lader, 0, .62, 0), L(B(.07, 6), I.lader, .17, .56, .12)), n.add(L(R([
		[.4, .55],
		[.32, .8],
		[.22, 1.06],
		[.12, 1.18]
	], 12), e));
	let r = Nt();
	return r.position.y = 1.32, r.add(L(new S(.23, .42, 10, 1, !0), e, 0, .12, -.04)), r.add(L(B(.2, 10), e, 0, .02, -.04)), r.children[0].scale.setScalar(.92), n.add(r), [-1, 1].forEach((e) => {
		let t = V(6971480, e, .8, .35, .42), r = L(new T(.035, .26, .012), 13685976, 0, -.55, .12);
		r.rotation.x = 1.4, t.add(r), n.add(t);
	}), t;
}
function Lt(e) {
	let t = new b();
	t.add(L(R([
		[.42, 0],
		[.36, .25],
		[.26, .65],
		[.18, .95],
		[.1, 1.13]
	], 12), e)), t.add(L(R([
		[.36, .74],
		[.28, .92],
		[.18, 1.08],
		[.1, 1.16]
	], 12), 13153424));
	let n = L(new S(.16, .36, 3), 13153424, 0, .66, -.22);
	n.rotation.x = Math.PI + .25, t.add(n);
	let r = Nt();
	r.add(L(B(.2, 10).scale(1, 1.05, .95), e, 0, .04, -.07)), r.add(L(new S(.09, .2, 4), e, 0, -.12, -.17)), t.add(r);
	let i = V(e, -1, .35, .35), a = new b();
	a.position.set(.02, -.5, .1), a.rotation.x = .35, a.add(L(z(.16, .12, .16, 10), I.tra)), a.add(L(new s(.14, .018, 4, 10, Math.PI), I.tra, 0, .08, 0));
	for (let e = 0; e < 5; e++) a.add(L(new S(.04, .16, 4), I.ort, Math.cos(e * 1.3) * .08, .13, Math.sin(e * 1.3) * .08));
	i.add(a);
	let o = V(e, 1, .4, .1), c = new b();
	c.position.set(0, -.48, .05), c.add(L(z(.028, .032, 1.5, 5), I.tra, 0, .3, 0));
	let l = L(new s(.1, .028, 4, 8, Math.PI * 1.2), I.tra, -.1, 1.05, 0);
	c.add(l);
	let u = L(new S(.06, .2, 5), I.ort, -.19, .92, 0);
	return u.rotation.x = Math.PI, c.add(u), c.rotation.x = .4, o.add(c), t.add(i, o), t;
}
function Rt(e) {
	let t = new b();
	t.add(Pt(4866104)), t.add(L(R([
		[.38, .28],
		[.3, .6],
		[.2, .98],
		[.15, 1.1],
		[.1, 1.15]
	], 12), e)), t.add(L(z(.255, .27, .05, 10), I.lader, 0, .78, 0)), t.add(L(new T(.1, .36, .02), I.linne, 0, .88, .22));
	let n = L(z(.08, .08, .72, 8), I.lader, 0, .95, -.27);
	n.rotation.z = .55, t.add(n, L(z(.085, .085, .06, 8), I.guld, .2, 1.24, -.27));
	let r = Nt();
	r.add(L(z(.19, .2, .09, 12), 5917244, 0, .13, 0), L(z(.27, .27, .025, 12), 5917244, 0, .09, 0));
	let i = L(new S(.04, .38, 4), 15261896, .14, .28, -.05);
	i.rotation.z = -.6, r.add(i), t.add(r);
	let a = V(e, -1, .55, .25), o = new b();
	o.position.set(.05, -.38, .08), o.rotation.z = Math.PI / 2;
	for (let e = 0; e < 3; e++) o.add(L(z(.045, .045, .4, 6), [
		I.linne,
		13154448,
		I.linne
	][e], 0, 0, e * .08 - .08));
	a.add(o);
	let s = V(e, 1, .9, .2), c = L(new S(.03, .3, 4), 15788760, 0, -.55, .1);
	return c.rotation.x = 1, s.add(c), t.add(a, s), t;
}
function zt(e) {
	let t = new b();
	[-1, 1].forEach((e) => t.add(L(R([
		[.06, 0],
		[.13, .1],
		[.12, .4],
		[.1, .56]
	], 8), I.linne, e * .11, 0, 0))), t.add(L(R([
		[.3, .5],
		[.24, .75],
		[.17, 1.02],
		[.1, 1.14]
	], 10), e)), t.add(L(z(.275, .28, .1, 10), I.guld, 0, .62, 0));
	let r = Nt();
	for (let t = 0; t < 3; t++) r.add(L(new s(.17 - t * .025, .07, 6, 12), e, 0, .1 + t * .07, 0));
	r.children.slice(-3).forEach((e) => e.rotation.x = Math.PI / 2), r.add(L(B(.13, 8), e, 0, .24, 0), L(B(.04, 6), 4178080, 0, .12, .2)), t.add(r), [-1, 1].forEach((e) => t.add(V(11563070, e, 1.45, .35, .42)));
	let i = L(z(.022, .03, .44, 6), I.tra, 0, 1.26, .32);
	i.rotation.x = 1.25, t.add(i);
	let a = new b();
	a.position.set(.3, 0, .32), a.add(L(R([
		[.1, 0],
		[.15, .08],
		[.13, .2],
		[.1, .22]
	], 10), I.tra));
	let o = new Re([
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
	].map(([e, t, r]) => new n(e, t, r)));
	return a.add(L(new y(o, 16, .035, 6), 7176256)), a.add(L(B(.05, 6).scale(1, .7, 1.4), 7176256, 0, .6, .09)), t.add(a), t;
}
function Bt(e) {
	let t = new b();
	t.add(L(R([
		[.4, 0],
		[.34, .3],
		[.24, .72],
		[.17, 1],
		[.1, 1.12]
	], 12), e)), t.add(L(R([
		[.34, .8],
		[.26, .97],
		[.16, 1.1],
		[.1, 1.15]
	], 12), 9075300)), t.add(L(new T(.16, .18, .08), I.lader, -.27, .62, .05));
	let n = L(new T(.04, .7, .02), I.lader, -.05, .9, .23);
	n.rotation.z = -.55, t.add(n);
	let r = Nt();
	r.add(L(z(.16, .19, .16, 12), 6969928, 0, .17, 0));
	let i = L(z(.38, .38, .03, 16), 6969928, 0, .09, 0);
	i.rotation.x = -.25, r.add(i), r.add(L(B(.06, 6).scale(1, 1, .4), 15787728, 0, .2, .17)), t.add(r), t.add(V(9075300, -1, .2, .2));
	let a = V(9075300, 1, .55, .15), o = new b();
	return o.position.set(0, -.48, .04), o.rotation.x = .55, o.add(L(z(.03, .03, 1.9, 5), I.tra, 0, .5, 0), L(B(.07, 8).scale(1, 1.3, 1), 11569728, .07, 1.18, 0)), a.add(o), t.add(a), t;
}
var Vt = [
	[
		"legoknekt",
		"Legoknekten",
		Ft
	],
	[
		"tjuv",
		"Tjuven",
		It
	],
	[
		"ortkvinna",
		"Örtkvinnan",
		Lt
	],
	[
		"kartritare",
		"Kartritaren",
		Rt
	],
	[
		"ormtjusare",
		"Ormtjusaren",
		zt
	],
	[
		"pilgrim",
		"Pilgrimen",
		Bt
	]
], H = [
	"#c0392b",
	"#2f7fd0",
	"#3fa34d",
	"#e0a030",
	"#9b59b6",
	"#e07b39"
];
function Ht(e, t) {
	let n = e(t);
	return {
		grupp: N({
			grupp: n,
			steg: () => {}
		}, t).grupp,
		steg(e) {
			n.scale.y = 1 + Math.sin(e / 700) * .012, n.rotation.z = Math.sin(e / 1300) * .02;
		}
	};
}
function Ut(e, t = .035) {
	return new h(B(t, 6), new E({ color: e }));
}
function Wt(e, t, r, i, a) {
	let o = new b(), s = (e, t, r, i) => {
		let o = L(z(i, r, e.distanceTo(t), 5), a);
		return o.position.copy(e).add(t).multiplyScalar(.5), o.quaternion.setFromUnitVectors(new n(0, 1, 0), t.clone().sub(e).normalize()), o;
	};
	return o.add(s(e, t, i, i * .8), s(t, r, i * .8, i * .35), L(B(i * .9, 5), a, t.x, t.y, t.z)), o;
}
var U = (e, t, r) => new n(e, t, r);
function Gt() {
	let e = new b(), t = 15261643;
	[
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
	].forEach(([n, r, i]) => e.add(L(B(n, 10).scale(1, .62, 1.1), t, 0, r, i))), [-.18, .12].forEach((t) => e.add(L(new s(.22, .03, 4, 10, Math.PI), 13616300, 0, .32, t))), e.children.slice(-2).forEach((e) => e.rotation.y = Math.PI / 2), [-1, 1].forEach((t) => {
		let n = L(new S(.035, .2, 4), 12101768, t * .07, .24, .48);
		n.rotation.set(Math.PI / 2, 0, -t * .5), e.add(n);
	});
	for (let n = 0; n < 4; n++) {
		let r = -.3 + n * .2;
		[-1, 1].forEach((i) => {
			let a = (n - 1.5) * .35;
			e.add(Wt(U(i * .18, .34, r), U(i * .48, .62, r + a * .3), U(i * .72, 0, r + a * .6), .04, t));
		});
	}
	return e;
}
function Kt() {
	let e = new b(), t = 9085008;
	e.add(L(R([
		[.62, 0],
		[.5, .08],
		[.25, .14],
		[0, .16]
	], 12), 11049080));
	let n = L(new s(.34, .11, 6, 16, Math.PI * 1.7), t, 0, .16, 0);
	n.rotation.x = Math.PI / 2, e.add(n);
	let r = new Re([
		U(.34, .16, 0),
		U(.3, .45, .18),
		U(.05, .75, .1),
		U(0, 1, -.05),
		U(.05, 1.22, .05)
	]);
	e.add(L(new y(r, 24, .1, 8), t));
	let i = new Re([
		U(.36, .3, .12),
		U(.2, .62, .22),
		U(.06, .95, .07),
		U(.07, 1.15, .12)
	]);
	e.add(L(new y(i, 16, .05, 6), 14209168));
	let a = new b();
	a.name = "huvud", a.position.set(.05, 1.28, .1), a.rotation.x = .35;
	let o = L(B(.24, 10).scale(1, 1.15, .25), t, 0, -.08, -.08);
	a.add(o), a.add(L(B(.14, 8).scale(1, .6, 1.5), t, 0, 0, .08)), [-1, 1].forEach((e) => a.add(Ut(16763955, .035).translateX(e * .08).translateY(.05).translateZ(.17)));
	let c = L(new T(.02, .01, .16), 11545130, 0, -.03, .3);
	return a.add(c), e.add(a), e;
}
function qt() {
	let e = new b(), t = 8367772, n = 5208684, r = 12633280;
	e.add(Pt(n, .5));
	for (let r = 0; r < 5; r++) {
		let i = .5 + r * .13, a = .34 - r * .035;
		e.add(L(new S(a, .2, 10, 1, !0), r % 2 ? t : n, 0, i + .1, 0));
	}
	e.add(L(B(.2, 8).scale(1.2, .6, 1), t, 0, 1.12, 0));
	let i = new b();
	i.position.y = 1.36, i.add(L(B(.17, 10).scale(1, .9, 1.45), r, 0, 0, .05)), i.add(L(new T(.04, .16, .42), t, 0, .16, -.02)), [-1, 1].forEach((e) => i.add(Ut(16763972, .03).translateX(e * .08).translateY(0).translateZ(.2))), e.add(i);
	let a = V(n, -1, .8, .25), o = new b();
	o.position.set(0, -.4, .16), o.rotation.x = -.15;
	let s = new we();
	s.moveTo(0, .45), s.lineTo(.24, .3), s.lineTo(.2, -.2), s.lineTo(0, -.42), s.lineTo(-.2, -.2), s.lineTo(-.24, .3), s.closePath(), o.add(L(new he(s, {
		depth: .05,
		bevelEnabled: !1
	}), n));
	for (let e = 0; e < 3; e++) for (let n = 0; n < 3; n++) {
		let r = L(new S(.06, .1, 4), t, -.11 + n * .11, .22 - e * .2, .07);
		r.rotation.x = Math.PI, o.add(r);
	}
	a.add(o);
	let c = V(n, 1, .3, .15), l = new b();
	return l.position.set(0, -.48, .02), l.add(L(z(.025, .025, 2, 5), I.tra, 0, .5, 0)), l.add(L(B(.07, 6).scale(.6, 2.2, .25), r, 0, 1.58, 0)), c.add(l), e.add(a, c), e;
}
function Jt() {
	let e = new b(), t = new m({
		color: 11067546,
		emissive: 2379818,
		transparent: !0,
		opacity: .72,
		flatShading: !0
	});
	jt(t);
	let n = new S(.42, 1.25, 14, 3, !0), r = n.attributes.position;
	for (let e = 0; e < r.count; e++) if (r.getY(e) < -.6) {
		let t = Math.atan2(r.getX(e), r.getZ(e));
		r.setY(e, r.getY(e) + (Math.floor((t + Math.PI) * 14 / (Math.PI * 2)) % 2 ? .16 : 0));
	}
	n.computeVertexNormals();
	let i = new b();
	i.position.y = .16, i.add(L(n, t, 0, .62, 0)), i.add(L(new S(.22, .4, 10, 1, !0), t, 0, 1.38, -.02)), i.add(L(B(.13, 8), new E({ color: 793102 }), 0, 1.28, .04)), [-1, 1].forEach((e) => i.add(Ut(14745536, .035).translateX(e * .06).translateY(1.3).translateZ(.15))), [-1, 1].forEach((e) => {
		let n = L(new S(.09, .6, 6, 1, !0), t, e * .24, 1, .25);
		n.rotation.x = Math.PI / 2 + .3, i.add(n);
	}), i.add(L(z(.3, .31, .05, 12), 6967344, 0, .75, 0), L(new T(.08, .08, .02), 13213760, 0, .75, .31));
	let a = L(new T(.04, .3, .012), 10528928, .28, .58, .12);
	return a.rotation.z = .25, i.add(a, L(new T(.16, .03, .04), 5917240, .25, .73, .12)), e.add(i), e;
}
function Yt() {
	let e = new b(), t = 15919830;
	[-1, 1].forEach((n) => e.add(Wt(U(n * .12, .62, 0), U(n * .16, .34, .1), U(n * .14, .02, .02), .045, t))), e.add(L(B(.14, 6).scale(1.4, .6, 1), t, 0, .62, 0));
	for (let n = 0; n < 9; n++) e.add(L(B(.06, 5), t, 0, .7 + n * .09, -.14 + Math.sin(n / 3) * .04));
	for (let n = 0; n < 5; n++) {
		let r = .3 - Math.abs(n - 1.5) * .03, i = L(new s(r, .028, 4, 14, Math.PI * 1.45), t, 0, .82 + n * .1, -.1);
		i.rotation.set(Math.PI / 2 - .25, 0, Math.PI * .5 - Math.PI * .725), e.add(i);
	}
	let n = new b();
	return n.position.set(0, 1.42, .02), n.rotation.x = .25, n.add(L(B(.15, 8).scale(1, .9, 1.5), t, 0, 0, .04)), n.add(L(new T(.16, .05, .28), t, 0, -.1, .12)), [-1, 1].forEach((e) => n.add(Ut(16738890, .035).translateX(e * .07).translateY(.03).translateZ(.18))), e.add(n), [-1, 1].forEach((n) => {
		e.add(Wt(U(n * .3, 1.22, -.05), U(n * .42, .88, .18), U(n * .34, .6, .4), .035, t));
		for (let r = -1; r <= 1; r++) {
			let i = L(new S(.018, .14, 4), t, n * .34 + r * .04, .55, .44);
			i.rotation.x = 2.4, e.add(i);
		}
	}), e;
}
var Xt = [
	[
		"krypare",
		"Det bleka mångbenta",
		Gt
	],
	[
		"yngel",
		"Det långa väsande",
		Kt
	],
	[
		"fjallvakt",
		"Gestalten i fjällrustning",
		qt
	],
	[
		"gallgast",
		"Den grönaktiga skepnaden",
		Jt
	],
	[
		"benvaktare",
		"Väsenet av vita ben",
		Yt
	]
];
function Zt(e) {
	let t = e();
	return {
		grupp: N({
			grupp: t,
			steg: () => {}
		}, "#7a2418").grupp,
		steg(n) {
			t.scale.y = 1 + Math.sin(n / 650) * .015, t.position.y = t.children.length && e === Jt ? Math.sin(n / 500) * .05 : 0;
		}
	};
}
function Qt(e, t, n) {
	let r = {
		h: 0,
		s: 0,
		l: 0
	};
	e.getHSL(r), e.setHSL(r.h, r.s * n, r.l * t);
}
var $t = new w(16726554);
function en(e, t) {
	let n = t ? new w(t) : null, r = new w(I.hud), i = [];
	if (e.traverse((e) => {
		if (!(e instanceof h)) return;
		if (e.material instanceof E) {
			i.push(e);
			return;
		}
		let a = e.material, o = a.color;
		if (n && o.equals(n) ? Qt(o, .72, .8) : o.equals(r) ? o.set(11840924) : Qt(o, t ? .62 : .45, .5), n && o.getHex() !== 0 && e.geometry instanceof _ && a.color.getHSL({
			h: 0,
			s: 0,
			l: 0
		}).s > .2) {
			let t = e.geometry.attributes.position, n = Infinity;
			for (let e = 0; e < t.count; e++) n = Math.min(n, t.getY(e));
			let r = e.geometry.clone(), i = r.attributes.position;
			for (let e = 0; e < i.count; e++) {
				if (i.getY(e) > n + .001) continue;
				let t = Math.atan2(i.getX(e), i.getZ(e));
				i.setY(e, i.getY(e) + Math.floor((t + Math.PI) * 6) % 3 * .05);
			}
			r.computeVertexNormals(), e.geometry = r;
		}
		e.material = At(a, !0);
	}), t) {
		e.scale.set(.9, 1.1, .9), e.rotation.x = .07;
		let t = e.getObjectByName("huvud");
		t && t.scale.setScalar(.82);
	} else e.scale.setScalar(1.22), e.rotation.x = .1, i.forEach((e) => {
		let t = e.material.clone();
		t.color.getHSL({
			h: 0,
			s: 0,
			l: 0
		}).l < .3 || (t.color.lerp($t, .35), e.material = t, e.scale.multiplyScalar(1.3));
	});
}
var tn = 15261896;
function W(e, t, n, r, i, a = .16, o = .035, s = 2761760) {
	let c = L(new S(o, a, 4), s, e, t, n);
	return c.rotation.set(r, 0, i), c;
}
var nn = {
	krypare(e) {
		e.add(L(B(.09, 8).scale(1, .6, .6), 2755080, 0, .24, .47));
		for (let t = -2; t <= 2; t++) e.add(W(t * .035, .27, .5, Math.PI, 0, .07, .014, tn));
		for (let t = 0; t < 6; t++) e.add(W(0, .5, -.38 + t * .13, -.3, 0, .12, .02, 9076848));
	},
	yngel(e) {
		let t = e.getObjectByName("huvud");
		t && (t.add(L(new T(.16, .03, .2), 3803656, 0, -.06, .14)), [-1, 1].forEach((e) => t.add(W(e * .05, -.08, .2, Math.PI, 0, .1, .018, tn))));
	},
	fjallvakt(e) {
		[-1, 1].forEach((t) => {
			for (let n = 0; n < 3; n++) e.add(W(t * (.22 + n * .06), 1.2 - n * .03, -.02, 0, -t * (.5 + n * .25)));
		});
		for (let t = 0; t < 4; t++) e.add(W(0, 1.56, -.15 + t * .1, -.2, 0, .12, .025));
	},
	gallgast(e) {
		[-1, 1].forEach((t) => {
			for (let n = -1; n <= 1; n++) e.add(W(t * .24 + n * .04, 1.1, .56, Math.PI / 2 + .5, 0, .18, .016, 13164728));
		});
	},
	benvaktare(e) {
		for (let t = 0; t < 7; t++) e.add(W(0, .78 + t * .1, -.24, -1.2, 0, .16, .025, 14734520));
		for (let t = -2; t <= 2; t++) e.add(W(t * .035, 1.3, .2, Math.PI + .25, 0, .07, .013, tn));
	}
};
function rn(e, t) {
	let n = e(t);
	return en(n, t), {
		grupp: N({
			grupp: n,
			steg: () => {}
		}, t).grupp,
		steg(e) {
			n.scale.y = 1.1 * (1 + Math.sin(e / 800) * .01);
		}
	};
}
function an(e, t) {
	let n = t();
	return nn[e]?.(n), en(n, null), {
		grupp: N({
			grupp: n,
			steg: () => {}
		}, "#7a2418", 1.2).grupp,
		steg(t) {
			n.scale.y = 1.22 * (1 + Math.sin(t / 600) * .02), e === "gallgast" && (n.position.y = Math.sin(t / 500) * .05);
		}
	};
}
// node_modules/three/examples/jsm/utils/BufferGeometryUtils.js
function on(e, t) {
	if (t === 0) return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."), e;
	if (t === 2 || t === 1) {
		let n = e.getIndex();
		if (n === null) {
			let t = [], r = e.getAttribute("position");
			if (r !== void 0) {
				for (let e = 0; e < r.count; e++) t.push(e);
				e.setIndex(t), n = e.getIndex();
			} else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."), e;
		}
		let r = n.count - 2, i = [];
		if (t === 2) for (let e = 1; e <= r; e++) i.push(n.getX(0)), i.push(n.getX(e)), i.push(n.getX(e + 1));
		else for (let e = 0; e < r; e++) e % 2 == 0 ? (i.push(n.getX(e)), i.push(n.getX(e + 1)), i.push(n.getX(e + 2))) : (i.push(n.getX(e + 2)), i.push(n.getX(e + 1)), i.push(n.getX(e)));
		return i.length / 3 !== r && console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."), e.setIndex(i), e.clearGroups(), e;
	}
	return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:", t), e;
}
// node_modules/three/examples/jsm/utils/SkeletonUtils.js
var sn = /* @__PURE__ */ nt({ clone: () => cn });
function cn(e) {
	let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), r = e.clone();
	return ln(e, r, function(e, r) {
		t.set(r, e), n.set(e, r);
	}), r.traverse(function(e) {
		if (!e.isSkinnedMesh) return;
		let r = e, i = t.get(e), a = i.skeleton.bones;
		r.skeleton = i.skeleton.clone(), r.bindMatrix.copy(i.bindMatrix), r.skeleton.bones = a.map(function(e) {
			return n.get(e);
		}), r.bind(r.skeleton, r.bindMatrix);
	}), r;
}
function ln(e, t, n) {
	n(e, t);
	for (let r = 0; r < e.children.length; r++) ln(e.children[r], t.children[r], n);
}
// node_modules/three/examples/jsm/loaders/GLTFLoader.js
var un = class extends ce {
	constructor(e) {
		super(e), this.dracoLoader = null, this.ktx2Loader = null, this.meshoptDecoder = null, this.pluginCallbacks = [], this.register(function(e) {
			return new hn(e);
		}), this.register(function(e) {
			return new gn(e);
		}), this.register(function(e) {
			return new _n(e);
		}), this.register(function(e) {
			return new En(e);
		}), this.register(function(e) {
			return new Dn(e);
		}), this.register(function(e) {
			return new On(e);
		}), this.register(function(e) {
			return new yn(e);
		}), this.register(function(e) {
			return new bn(e);
		}), this.register(function(e) {
			return new xn(e);
		}), this.register(function(e) {
			return new Sn(e);
		}), this.register(function(e) {
			return new mn(e);
		}), this.register(function(e) {
			return new Cn(e);
		}), this.register(function(e) {
			return new vn(e);
		}), this.register(function(e) {
			return new Tn(e);
		}), this.register(function(e) {
			return new wn(e);
		}), this.register(function(e) {
			return new fn(e);
		}), this.register(function(e) {
			return new kn(e, K.EXT_MESHOPT_COMPRESSION);
		}), this.register(function(e) {
			return new kn(e, K.KHR_MESHOPT_COMPRESSION);
		}), this.register(function(e) {
			return new An(e);
		});
	}
	load(e, t, n, r) {
		let i = this, a;
		if (this.resourcePath !== "") a = this.resourcePath;
		else if (this.path !== "") {
			let t = f.extractUrlBase(e);
			a = f.resolveURL(t, this.path);
		} else a = f.extractUrlBase(e);
		this.manager.itemStart(e);
		let o = function(t) {
			r ? r(t) : console.error(t), i.manager.itemError(e), i.manager.itemEnd(e);
		}, s = new Xe(this.manager);
		s.setPriority(this.priority), s.setCache(this.cache), s.setPath(this.path), s.setResponseType("arraybuffer"), s.setRequestHeader(this.requestHeader), s.setWithCredentials(this.withCredentials), s.load(e, function(n) {
			try {
				i.parse(n, a, function(n) {
					t(n), i.manager.itemEnd(e);
				}, o);
			} catch (e) {
				o(e);
			}
		}, n, o);
	}
	setDRACOLoader(e) {
		return this.dracoLoader = e, this;
	}
	setKTX2Loader(e) {
		return this.ktx2Loader = e, this;
	}
	setMeshoptDecoder(e) {
		return this.meshoptDecoder = e, this;
	}
	register(e) {
		return this.pluginCallbacks.indexOf(e) === -1 && this.pluginCallbacks.push(e), this;
	}
	unregister(e) {
		return this.pluginCallbacks.indexOf(e) !== -1 && this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e), 1), this;
	}
	parse(e, t, n, r) {
		let i, a = {}, o = {}, s = new TextDecoder();
		if (typeof e == "string") i = JSON.parse(e);
		else if (e instanceof ArrayBuffer) {
			if (s.decode(new Uint8Array(e, 0, 4)) === jn) {
				try {
					a[K.KHR_BINARY_GLTF] = new Pn(e);
				} catch (e) {
					r && r(e);
					return;
				}
				i = JSON.parse(a[K.KHR_BINARY_GLTF].content);
			} else i = JSON.parse(s.decode(e));
		} else i = e;
		if (i.asset === void 0 || i.asset.version[0] < 2) {
			r && r(/* @__PURE__ */ Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));
			return;
		}
		let c = new nr(i, {
			path: t || this.resourcePath || "",
			crossOrigin: this.crossOrigin,
			priority: this.priority,
			cache: this.cache,
			withCredentials: this.withCredentials,
			requestHeader: this.requestHeader,
			manager: this.manager,
			ktx2Loader: this.ktx2Loader,
			meshoptDecoder: this.meshoptDecoder
		});
		c.fileLoader.setRequestHeader(this.requestHeader);
		for (let e = 0; e < this.pluginCallbacks.length; e++) {
			let t = this.pluginCallbacks[e](c);
			t.name || console.error("THREE.GLTFLoader: Invalid plugin found: missing name"), o[t.name] = t, a[t.name] = !0;
		}
		if (i.extensionsUsed) for (let e = 0; e < i.extensionsUsed.length; ++e) {
			let t = i.extensionsUsed[e], n = i.extensionsRequired || [];
			switch (t) {
				case K.KHR_MATERIALS_UNLIT:
					a[t] = new pn();
					break;
				case K.KHR_DRACO_MESH_COMPRESSION:
					a[t] = new Fn(i, this.dracoLoader);
					break;
				case K.KHR_TEXTURE_TRANSFORM:
					a[t] = new In();
					break;
				case K.KHR_MESH_QUANTIZATION:
					a[t] = new Ln();
					break;
				default: n.indexOf(t) >= 0 && o[t] === void 0 && console.warn("THREE.GLTFLoader: Unknown extension \"" + t + "\".");
			}
		}
		c.setExtensions(a), c.setPlugins(o), c.parse(n, r);
	}
	parseAsync(e, t) {
		let n = this;
		return new Promise(function(r, i) {
			n.parse(e, t, r, i);
		});
	}
};
function dn() {
	let e = {};
	return {
		get: function(t) {
			return e[t];
		},
		add: function(t, n) {
			e[t] = n;
		},
		remove: function(t) {
			delete e[t];
		},
		removeAll: function() {
			e = {};
		}
	};
}
function G(e, t, n) {
	let r = e.json.materials[t];
	return r.extensions && r.extensions[n] ? r.extensions[n] : null;
}
var K = {
	KHR_BINARY_GLTF: "KHR_binary_glTF",
	KHR_DRACO_MESH_COMPRESSION: "KHR_draco_mesh_compression",
	KHR_LIGHTS_PUNCTUAL: "KHR_lights_punctual",
	KHR_MATERIALS_CLEARCOAT: "KHR_materials_clearcoat",
	KHR_MATERIALS_DIFFUSE_ROUGHNESS: "KHR_materials_diffuse_roughness",
	KHR_MATERIALS_DISPERSION: "KHR_materials_dispersion",
	KHR_MATERIALS_IOR: "KHR_materials_ior",
	KHR_MATERIALS_SHEEN: "KHR_materials_sheen",
	KHR_MATERIALS_SPECULAR: "KHR_materials_specular",
	KHR_MATERIALS_TRANSMISSION: "KHR_materials_transmission",
	KHR_MATERIALS_IRIDESCENCE: "KHR_materials_iridescence",
	KHR_MATERIALS_ANISOTROPY: "KHR_materials_anisotropy",
	KHR_MATERIALS_UNLIT: "KHR_materials_unlit",
	KHR_MATERIALS_VOLUME: "KHR_materials_volume",
	KHR_TEXTURE_BASISU: "KHR_texture_basisu",
	KHR_TEXTURE_TRANSFORM: "KHR_texture_transform",
	KHR_MESH_QUANTIZATION: "KHR_mesh_quantization",
	KHR_MATERIALS_EMISSIVE_STRENGTH: "KHR_materials_emissive_strength",
	EXT_MATERIALS_BUMP: "EXT_materials_bump",
	EXT_TEXTURE_WEBP: "EXT_texture_webp",
	EXT_TEXTURE_AVIF: "EXT_texture_avif",
	EXT_MESHOPT_COMPRESSION: "EXT_meshopt_compression",
	KHR_MESHOPT_COMPRESSION: "KHR_meshopt_compression",
	EXT_MESH_GPU_INSTANCING: "EXT_mesh_gpu_instancing"
}, fn = class {
	constructor(e) {
		this.parser = e, this.name = K.KHR_LIGHTS_PUNCTUAL, this.cache = {
			refs: {},
			uses: {}
		};
	}
	_markDefs() {
		let e = this.parser, t = this.parser.json.nodes || [];
		for (let n = 0, r = t.length; n < r; n++) {
			let r = t[n];
			r.extensions && r.extensions[this.name] && r.extensions[this.name].light !== void 0 && e._addNodeRef(this.cache, r.extensions[this.name].light);
		}
	}
	_loadLight(e) {
		let t = this.parser, n = "light:" + e, i = t.cache.get(n);
		if (i) return i;
		let a = t.json, o = ((a.extensions && a.extensions[this.name] || {}).lights || [])[e], s, c = new w(16777215);
		o.color !== void 0 && c.setRGB(o.color[0], o.color[1], o.color[2], r);
		let l = o.range === void 0 ? 0 : o.range;
		switch (o.type) {
			case "directional":
				s = new Qe(c), s.target.position.set(0, 0, -1), s.add(s.target);
				break;
			case "point":
				s = new He(c), s.distance = l;
				break;
			case "spot":
				s = new Ze(c), s.distance = l, o.spot = o.spot || {}, o.spot.innerConeAngle = o.spot.innerConeAngle === void 0 ? 0 : o.spot.innerConeAngle, o.spot.outerConeAngle = o.spot.outerConeAngle === void 0 ? Math.PI / 4 : o.spot.outerConeAngle, s.angle = o.spot.outerConeAngle, s.penumbra = 1 - o.spot.innerConeAngle / o.spot.outerConeAngle, s.target.position.set(0, 0, -1), s.add(s.target);
				break;
			default: throw Error("THREE.GLTFLoader: Unexpected light type: " + o.type);
		}
		return s.position.set(0, 0, 0), X(s, o), o.intensity !== void 0 && (s.intensity = o.intensity), s.name = t.createUniqueName(o.name || "light_" + e), i = Promise.resolve(s), t.cache.add(n, i), i;
	}
	getDependency(e, t) {
		if (e === "light") return this._loadLight(t);
	}
	createNodeAttachment(e) {
		let t = this, n = this.parser, r = n.json.nodes[e], i = (r.extensions && r.extensions[this.name] || {}).light;
		return i === void 0 ? null : this._loadLight(i).then(function(e) {
			return n._getNodeRef(t.cache, i, e);
		});
	}
}, pn = class {
	constructor() {
		this.name = K.KHR_MATERIALS_UNLIT;
	}
	getMaterialType() {
		return E;
	}
	extendParams(e, t, n) {
		let i = [];
		e.color = new w(1, 1, 1), e.opacity = 1;
		let a = t.pbrMetallicRoughness;
		if (a) {
			if (Array.isArray(a.baseColorFactor)) {
				let t = a.baseColorFactor;
				e.color.setRGB(t[0], t[1], t[2], r), e.opacity = t[3];
			}
			a.baseColorTexture !== void 0 && i.push(n.assignTexture(e, "map", a.baseColorTexture, Te));
		}
		return Promise.all(i);
	}
}, mn = class {
	constructor(e) {
		this.parser = e, this.name = K.KHR_MATERIALS_EMISSIVE_STRENGTH;
	}
	extendMaterialParams(e, t) {
		let n = G(this.parser, e, this.name);
		return n === null || n.emissiveStrength !== void 0 && (t.emissiveIntensity = n.emissiveStrength), Promise.resolve();
	}
}, hn = class {
	constructor(e) {
		this.parser = e, this.name = K.KHR_MATERIALS_CLEARCOAT;
	}
	getMaterialType(e) {
		return G(this.parser, e, this.name) === null ? null : x;
	}
	extendMaterialParams(e, t) {
		let n = G(this.parser, e, this.name);
		if (n === null) return Promise.resolve();
		let r = [];
		if (n.clearcoatFactor !== void 0 && (t.clearcoat = n.clearcoatFactor), n.clearcoatTexture !== void 0 && r.push(this.parser.assignTexture(t, "clearcoatMap", n.clearcoatTexture)), n.clearcoatRoughnessFactor !== void 0 && (t.clearcoatRoughness = n.clearcoatRoughnessFactor), n.clearcoatRoughnessTexture !== void 0 && r.push(this.parser.assignTexture(t, "clearcoatRoughnessMap", n.clearcoatRoughnessTexture)), n.clearcoatNormalTexture !== void 0 && (r.push(this.parser.assignTexture(t, "clearcoatNormalMap", n.clearcoatNormalTexture)), n.clearcoatNormalTexture.scale !== void 0)) {
			let e = n.clearcoatNormalTexture.scale;
			t.clearcoatNormalScale = new Ae(e, e);
		}
		return Promise.all(r);
	}
}, gn = class {
	constructor(e) {
		this.parser = e, this.name = K.KHR_MATERIALS_DIFFUSE_ROUGHNESS;
	}
	getMaterialType(e) {
		return G(this.parser, e, this.name) === null ? null : x;
	}
	extendMaterialParams(e, t) {
		let n = G(this.parser, e, this.name);
		if (n === null) return Promise.resolve();
		let r = [];
		return t.diffuseRoughness = n.diffuseRoughnessFactor === void 0 ? 0 : n.diffuseRoughnessFactor, n.diffuseRoughnessTexture !== void 0 && r.push(this.parser.assignTexture(t, "diffuseRoughnessMap", n.diffuseRoughnessTexture)), Promise.all(r);
	}
}, _n = class {
	constructor(e) {
		this.parser = e, this.name = K.KHR_MATERIALS_DISPERSION;
	}
	getMaterialType(e) {
		return G(this.parser, e, this.name) === null ? null : x;
	}
	extendMaterialParams(e, t) {
		let n = G(this.parser, e, this.name);
		return n === null || (t.dispersion = n.dispersion === void 0 ? 0 : n.dispersion), Promise.resolve();
	}
}, vn = class {
	constructor(e) {
		this.parser = e, this.name = K.KHR_MATERIALS_IRIDESCENCE;
	}
	getMaterialType(e) {
		return G(this.parser, e, this.name) === null ? null : x;
	}
	extendMaterialParams(e, t) {
		let n = G(this.parser, e, this.name);
		if (n === null) return Promise.resolve();
		let r = [];
		return n.iridescenceFactor !== void 0 && (t.iridescence = n.iridescenceFactor), n.iridescenceTexture !== void 0 && r.push(this.parser.assignTexture(t, "iridescenceMap", n.iridescenceTexture)), n.iridescenceIor !== void 0 && (t.iridescenceIOR = n.iridescenceIor), n.iridescenceThicknessMinimum !== void 0 && (t.iridescenceThicknessMinimum = n.iridescenceThicknessMinimum), n.iridescenceThicknessMaximum !== void 0 && (t.iridescenceThicknessMaximum = n.iridescenceThicknessMaximum), n.iridescenceThicknessTexture !== void 0 && r.push(this.parser.assignTexture(t, "iridescenceThicknessMap", n.iridescenceThicknessTexture)), Promise.all(r);
	}
}, yn = class {
	constructor(e) {
		this.parser = e, this.name = K.KHR_MATERIALS_SHEEN;
	}
	getMaterialType(e) {
		return G(this.parser, e, this.name) === null ? null : x;
	}
	extendMaterialParams(e, t) {
		let n = G(this.parser, e, this.name);
		if (n === null) return Promise.resolve();
		let i = [];
		if (t.sheenColor = new w(0, 0, 0), t.sheenRoughness = 0, t.sheen = 1, n.sheenColorFactor !== void 0) {
			let e = n.sheenColorFactor;
			t.sheenColor.setRGB(e[0], e[1], e[2], r);
		}
		return n.sheenRoughnessFactor !== void 0 && (t.sheenRoughness = n.sheenRoughnessFactor), n.sheenColorTexture !== void 0 && i.push(this.parser.assignTexture(t, "sheenColorMap", n.sheenColorTexture, Te)), n.sheenRoughnessTexture !== void 0 && i.push(this.parser.assignTexture(t, "sheenRoughnessMap", n.sheenRoughnessTexture)), Promise.all(i);
	}
}, bn = class {
	constructor(e) {
		this.parser = e, this.name = K.KHR_MATERIALS_TRANSMISSION;
	}
	getMaterialType(e) {
		return G(this.parser, e, this.name) === null ? null : x;
	}
	extendMaterialParams(e, t) {
		let n = G(this.parser, e, this.name);
		if (n === null) return Promise.resolve();
		let r = [];
		return n.transmissionFactor !== void 0 && (t.transmission = n.transmissionFactor), n.transmissionTexture !== void 0 && r.push(this.parser.assignTexture(t, "transmissionMap", n.transmissionTexture)), Promise.all(r);
	}
}, xn = class {
	constructor(e) {
		this.parser = e, this.name = K.KHR_MATERIALS_VOLUME;
	}
	getMaterialType(e) {
		return G(this.parser, e, this.name) === null ? null : x;
	}
	extendMaterialParams(e, t) {
		let n = G(this.parser, e, this.name);
		if (n === null) return Promise.resolve();
		let i = [];
		t.thickness = n.thicknessFactor === void 0 ? 0 : n.thicknessFactor, n.thicknessTexture !== void 0 && i.push(this.parser.assignTexture(t, "thicknessMap", n.thicknessTexture)), t.attenuationDistance = n.attenuationDistance || Infinity;
		let a = n.attenuationColor || [
			1,
			1,
			1
		];
		return t.attenuationColor = new w().setRGB(a[0], a[1], a[2], r), Promise.all(i);
	}
}, Sn = class {
	constructor(e) {
		this.parser = e, this.name = K.KHR_MATERIALS_IOR;
	}
	getMaterialType(e) {
		return G(this.parser, e, this.name) === null ? null : x;
	}
	extendMaterialParams(e, t) {
		let n = G(this.parser, e, this.name);
		return n === null || (t.ior = n.ior === void 0 ? 1.5 : n.ior, t.ior === 0 && (t.ior = 1e3)), Promise.resolve();
	}
}, Cn = class {
	constructor(e) {
		this.parser = e, this.name = K.KHR_MATERIALS_SPECULAR;
	}
	getMaterialType(e) {
		return G(this.parser, e, this.name) === null ? null : x;
	}
	extendMaterialParams(e, t) {
		let n = G(this.parser, e, this.name);
		if (n === null) return Promise.resolve();
		let i = [];
		t.specularIntensity = n.specularFactor === void 0 ? 1 : n.specularFactor, n.specularTexture !== void 0 && i.push(this.parser.assignTexture(t, "specularIntensityMap", n.specularTexture));
		let a = n.specularColorFactor || [
			1,
			1,
			1
		];
		return t.specularColor = new w().setRGB(a[0], a[1], a[2], r), n.specularColorTexture !== void 0 && i.push(this.parser.assignTexture(t, "specularColorMap", n.specularColorTexture, Te)), Promise.all(i);
	}
}, wn = class {
	constructor(e) {
		this.parser = e, this.name = K.EXT_MATERIALS_BUMP;
	}
	getMaterialType(e) {
		return G(this.parser, e, this.name) === null ? null : x;
	}
	extendMaterialParams(e, t) {
		let n = G(this.parser, e, this.name);
		if (n === null) return Promise.resolve();
		let r = [];
		return t.bumpScale = n.bumpFactor === void 0 ? 1 : n.bumpFactor, n.bumpTexture !== void 0 && r.push(this.parser.assignTexture(t, "bumpMap", n.bumpTexture)), Promise.all(r);
	}
}, Tn = class {
	constructor(e) {
		this.parser = e, this.name = K.KHR_MATERIALS_ANISOTROPY;
	}
	getMaterialType(e) {
		return G(this.parser, e, this.name) === null ? null : x;
	}
	extendMaterialParams(e, t) {
		let n = G(this.parser, e, this.name);
		if (n === null) return Promise.resolve();
		let r = [];
		return n.anisotropyStrength !== void 0 && (t.anisotropy = n.anisotropyStrength), n.anisotropyRotation !== void 0 && (t.anisotropyRotation = n.anisotropyRotation), n.anisotropyTexture !== void 0 && r.push(this.parser.assignTexture(t, "anisotropyMap", n.anisotropyTexture)), Promise.all(r);
	}
}, En = class {
	constructor(e) {
		this.parser = e, this.name = K.KHR_TEXTURE_BASISU;
	}
	loadTexture(e) {
		let t = this.parser, n = t.json, r = n.textures[e];
		if (!r.extensions || !r.extensions[this.name]) return null;
		let i = r.extensions[this.name], a = t.options.ktx2Loader;
		if (!a) {
			if (n.extensionsRequired && n.extensionsRequired.indexOf(this.name) >= 0) throw Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");
			return null;
		}
		return t.loadTextureImage(e, i.source, a);
	}
}, Dn = class {
	constructor(e) {
		this.parser = e, this.name = K.EXT_TEXTURE_WEBP;
	}
	loadTexture(e) {
		let t = this.name, n = this.parser, r = n.json, i = r.textures[e];
		if (!i.extensions || !i.extensions[t]) return null;
		let a = i.extensions[t], o = r.images[a.source], s = n.textureLoader;
		if (o.uri) {
			let e = n.options.manager.getHandler(o.uri);
			e !== null && (s = e);
		}
		return n.loadTextureImage(e, a.source, s);
	}
}, On = class {
	constructor(e) {
		this.parser = e, this.name = K.EXT_TEXTURE_AVIF;
	}
	loadTexture(e) {
		let t = this.name, n = this.parser, r = n.json, i = r.textures[e];
		if (!i.extensions || !i.extensions[t]) return null;
		let a = i.extensions[t], o = r.images[a.source], s = n.textureLoader;
		if (o.uri) {
			let e = n.options.manager.getHandler(o.uri);
			e !== null && (s = e);
		}
		return n.loadTextureImage(e, a.source, s);
	}
}, kn = class {
	constructor(e, t) {
		this.name = t, this.parser = e;
	}
	loadBufferView(e) {
		let t = this.parser.json, n = t.bufferViews[e];
		if (n.extensions && n.extensions[this.name]) {
			let e = n.extensions[this.name], r = this.parser.getDependency("buffer", e.buffer), i = this.parser.options.meshoptDecoder;
			if (!i || !i.supported) {
				if (t.extensionsRequired && t.extensionsRequired.indexOf(this.name) >= 0) throw Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");
				return null;
			}
			return r.then(function(t) {
				let n = e.byteOffset || 0, r = e.byteLength || 0, a = e.count, o = e.byteStride, s = new Uint8Array(t, n, r);
				return i.decodeGltfBufferAsync ? i.decodeGltfBufferAsync(a, o, s, e.mode, e.filter).then(function(e) {
					return e.buffer;
				}) : i.ready.then(function() {
					let t = new ArrayBuffer(a * o);
					return i.decodeGltfBuffer(new Uint8Array(t), a, o, s, e.mode, e.filter), t;
				});
			});
		}
		return null;
	}
}, An = class {
	constructor(e) {
		this.name = K.EXT_MESH_GPU_INSTANCING, this.parser = e;
	}
	createNodeMesh(e) {
		let t = this.parser.json, r = t.nodes[e];
		if (!r.extensions || !r.extensions[this.name] || r.mesh === void 0) return null;
		let i = t.meshes[r.mesh];
		for (let e of i.primitives) if (e.mode !== q.TRIANGLES && e.mode !== q.TRIANGLE_STRIP && e.mode !== q.TRIANGLE_FAN && e.mode !== void 0) return null;
		let a = r.extensions[this.name].attributes, o = [], s = {};
		for (let e in a) o.push(this.parser.getDependency("accessor", a[e]).then((t) => (s[e] = t, s[e])));
		return o.length < 1 ? null : (o.push(this.parser.createNodeMesh(e)), Promise.all(o).then((e) => {
			let t = e.pop(), r = t.isGroup ? t.children : [t], i = e[0].count, a = [];
			for (let e of r) {
				let t = new d(), r = new n(), o = new ye(), l = new n(1, 1, 1), u = new c(e.geometry, e.material, i);
				for (let e = 0; e < i; e++) s.TRANSLATION && r.fromBufferAttribute(s.TRANSLATION, e), s.ROTATION && o.fromBufferAttribute(s.ROTATION, e), s.SCALE && l.fromBufferAttribute(s.SCALE, e), u.setMatrixAt(e, t.compose(r, o, l));
				let f = null;
				for (let e in s) if (e === "_COLOR_0") {
					let t = s[e];
					u.instanceColor = new ae(t.array, t.itemSize, t.normalized);
				} else if (e !== "TRANSLATION" && e !== "ROTATION" && e !== "SCALE") {
					if (f === null) {
						let e = u.geometry;
						f = new ve(), f.name = e.name;
						for (let t in e.attributes) f.setAttribute(t, e.attributes[t]);
						for (let t in e.morphAttributes) f.morphAttributes[t] = e.morphAttributes[t];
						e.index !== null && f.setIndex(e.index), f.morphTargetsRelative = e.morphTargetsRelative;
						for (let t of e.groups) f.addGroup(t.start, t.count, t.materialIndex);
						e.boundingBox !== null && (f.boundingBox = e.boundingBox.clone()), e.boundingSphere !== null && (f.boundingSphere = e.boundingSphere.clone()), f.drawRange.start = e.drawRange.start, f.drawRange.count = e.drawRange.count, f.userData = Object.assign({}, e.userData), u.geometry = f;
					}
					let t = s[e];
					f.setAttribute(e, new ae(t.array, t.itemSize, t.normalized));
				}
				Fe.prototype.copy.call(u, e), this.parser.assignFinalMaterial(u), a.push(u);
			}
			return t.isGroup ? (t.clear(), t.add(...a), t) : a[0];
		}));
	}
}, jn = "glTF", Mn = 12, Nn = {
	JSON: 1313821514,
	BIN: 5130562
}, Pn = class {
	constructor(e) {
		this.name = K.KHR_BINARY_GLTF, this.content = null, this.body = null;
		let t = new DataView(e, 0, Mn), n = new TextDecoder();
		if (this.header = {
			magic: n.decode(new Uint8Array(e.slice(0, 4))),
			version: t.getUint32(4, !0),
			length: t.getUint32(8, !0)
		}, this.header.magic !== jn) throw Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");
		if (this.header.version < 2) throw Error("THREE.GLTFLoader: Legacy binary file detected.");
		let r = this.header.length - Mn, i = new DataView(e, Mn), a = 0;
		for (; a < r;) {
			let t = i.getUint32(a, !0);
			a += 4;
			let r = i.getUint32(a, !0);
			if (a += 4, r === Nn.JSON) {
				let r = new Uint8Array(e, Mn + a, t);
				this.content = n.decode(r);
			} else if (r === Nn.BIN) {
				let n = Mn + a;
				this.body = e.slice(n, n + t);
			}
			a += t;
		}
		if (this.content === null) throw Error("THREE.GLTFLoader: JSON content not found.");
	}
}, Fn = class {
	constructor(e, t) {
		if (!t) throw Error("THREE.GLTFLoader: No DRACOLoader instance provided.");
		this.name = K.KHR_DRACO_MESH_COMPRESSION, this.json = e, this.dracoLoader = t, this.dracoLoader.preload();
	}
	decodePrimitive(e, t) {
		let n = this.json, i = this.dracoLoader, a = e.extensions[this.name].bufferView, o = e.extensions[this.name].attributes, s = {}, c = {}, l = {};
		for (let e in o) {
			let t = Gn[e] || e.toLowerCase();
			s[t] = o[e];
		}
		for (let t in e.attributes) {
			let r = Gn[t] || t.toLowerCase();
			if (o[t] !== void 0) {
				let i = n.accessors[e.attributes[t]];
				l[r] = Vn[i.componentType].name, c[r] = i.normalized === !0;
			}
		}
		return t.getDependency("bufferView", a).then(function(e) {
			return new Promise(function(t, n) {
				i.decodeDracoFile(e, function(e) {
					for (let t in e.attributes) {
						let n = e.attributes[t], r = c[t];
						r !== void 0 && (n.normalized = r);
					}
					t(e);
				}, s, l, r, n);
			});
		});
	}
}, In = class {
	constructor() {
		this.name = K.KHR_TEXTURE_TRANSFORM;
	}
	extendTexture(e, t) {
		if ((t.texCoord === void 0 || t.texCoord === e.channel) && t.offset === void 0 && t.rotation === void 0 && t.scale === void 0) return e;
		if (e = e.clone(), t.texCoord !== void 0 && (e.channel = t.texCoord), t.offset !== void 0 && e.offset.fromArray(t.offset), t.rotation !== void 0 && (e.rotation = t.rotation), t.scale !== void 0 && e.repeat.fromArray(t.scale), t.rotation !== void 0) {
			let t = Math.cos(e.rotation), n = Math.sin(e.rotation);
			e.matrix.set(e.repeat.x * t, e.repeat.y * n, e.offset.x, -e.repeat.x * n, e.repeat.y * t, e.offset.y, 0, 0, 1), e.matrixAutoUpdate = !1;
		}
		return e.needsUpdate = !0, e;
	}
}, Ln = class {
	constructor() {
		this.name = K.KHR_MESH_QUANTIZATION;
	}
}, Rn = class extends ke {
	constructor(e, t, n, r) {
		super(e, t, n, r);
	}
	copySampleValue_(e) {
		let t = this.resultBuffer, n = this.sampleValues, r = this.valueSize, i = e * r * 3 + r;
		for (let e = 0; e !== r; e++) t[e] = n[i + e];
		return t;
	}
	interpolate_(e, t, n, r) {
		let i = this.resultBuffer, a = this.sampleValues, o = this.valueSize, s = o * 2, c = o * 3, l = r - t, u = (n - t) / l, d = u * u, f = d * u, p = e * c, m = p - c, h = -2 * f + 3 * d, g = f - d, _ = 1 - h, v = g - d + u;
		for (let e = 0; e !== o; e++) {
			let t = a[m + e + o], n = a[m + e + s] * l, r = a[p + e + o], c = a[p + e] * l;
			i[e] = _ * t + v * n + h * r + g * c;
		}
		return i;
	}
}, zn = new ye(), Bn = class extends Rn {
	interpolate_(e, t, n, r) {
		let i = super.interpolate_(e, t, n, r);
		return zn.fromArray(i).normalize().toArray(i), i;
	}
}, q = {
	FLOAT: 5126,
	FLOAT_MAT3: 35675,
	FLOAT_MAT4: 35676,
	FLOAT_VEC2: 35664,
	FLOAT_VEC3: 35665,
	FLOAT_VEC4: 35666,
	LINEAR: 9729,
	REPEAT: 10497,
	SAMPLER_2D: 35678,
	POINTS: 0,
	LINES: 1,
	LINE_LOOP: 2,
	LINE_STRIP: 3,
	TRIANGLES: 4,
	TRIANGLE_STRIP: 5,
	TRIANGLE_FAN: 6,
	UNSIGNED_BYTE: 5121,
	UNSIGNED_SHORT: 5123
}, Vn = {
	5120: Int8Array,
	5121: Uint8Array,
	5122: Int16Array,
	5123: Uint16Array,
	5125: Uint32Array,
	5126: Float32Array
}, Hn = {
	9728: ne,
	9729: g,
	9984: be,
	9985: et,
	9986: e,
	9987: re
}, Un = {
	33071: Me,
	33648: de,
	10497: ze
}, Wn = {
	SCALAR: 1,
	VEC2: 2,
	VEC3: 3,
	VEC4: 4,
	MAT2: 4,
	MAT3: 9,
	MAT4: 16
}, Gn = {
	POSITION: "position",
	NORMAL: "normal",
	TANGENT: "tangent",
	TEXCOORD_0: "uv",
	TEXCOORD_1: "uv1",
	TEXCOORD_2: "uv2",
	TEXCOORD_3: "uv3",
	COLOR_0: "color",
	WEIGHTS_0: "skinWeight",
	JOINTS_0: "skinIndex"
}, J = {
	scale: "scale",
	translation: "position",
	rotation: "quaternion",
	weights: "morphTargetInfluences"
}, Kn = {
	CUBICSPLINE: void 0,
	LINEAR: De,
	STEP: t
}, qn = {
	OPAQUE: "OPAQUE",
	MASK: "MASK",
	BLEND: "BLEND"
};
function Jn(e) {
	return e.DefaultMaterial === void 0 && (e.DefaultMaterial = new ue({
		color: 16777215,
		emissive: 0,
		metalness: 1,
		roughness: 1,
		transparent: !1,
		depthTest: !0,
		side: 0
	})), e.DefaultMaterial;
}
function Y(e, t, n) {
	for (let r in n.extensions) e[r] === void 0 && (t.userData.gltfExtensions = t.userData.gltfExtensions || {}, t.userData.gltfExtensions[r] = n.extensions[r]);
}
function X(e, t) {
	t.extras !== void 0 && (typeof t.extras == "object" ? Object.assign(e.userData, t.extras) : console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, " + t.extras));
}
function Yn(e, t, n) {
	let r = !1, i = !1, a = !1;
	for (let e = 0, n = t.length; e < n; e++) {
		let n = t[e];
		if (n.POSITION !== void 0 && (r = !0), n.NORMAL !== void 0 && (i = !0), n.COLOR_0 !== void 0 && (a = !0), r && i && a) break;
	}
	if (!r && !i && !a) return Promise.resolve(e);
	let o = [], s = [], c = [];
	for (let l = 0, u = t.length; l < u; l++) {
		let u = t[l];
		if (r) {
			let t = u.POSITION === void 0 ? e.attributes.position : n.getDependency("accessor", u.POSITION);
			o.push(t);
		}
		if (i) {
			let t = u.NORMAL === void 0 ? e.attributes.normal : n.getDependency("accessor", u.NORMAL);
			s.push(t);
		}
		if (a) {
			let t = u.COLOR_0 === void 0 ? e.attributes.color : n.getDependency("accessor", u.COLOR_0);
			c.push(t);
		}
	}
	return Promise.all([
		Promise.all(o),
		Promise.all(s),
		Promise.all(c)
	]).then(function(t) {
		let n = t[0], o = t[1], s = t[2];
		return r && (e.morphAttributes.position = n), i && (e.morphAttributes.normal = o), a && (e.morphAttributes.color = s), e.morphTargetsRelative = !0, e;
	});
}
function Xn(e, t) {
	if (e.updateMorphTargets(), t.weights !== void 0) for (let n = 0, r = t.weights.length; n < r; n++) e.morphTargetInfluences[n] = t.weights[n];
	if (t.extras && Array.isArray(t.extras.targetNames)) {
		let n = t.extras.targetNames;
		if (e.morphTargetInfluences.length === n.length) {
			e.morphTargetDictionary = {};
			for (let t = 0, r = n.length; t < r; t++) e.morphTargetDictionary[n[t]] = t;
		} else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.");
	}
}
function Zn(e) {
	let t, n = e.extensions && e.extensions[K.KHR_DRACO_MESH_COMPRESSION];
	if (t = n ? "draco:" + n.bufferView + ":" + n.indices + ":" + Qn(n.attributes) : e.indices + ":" + Qn(e.attributes) + ":" + e.mode, e.targets !== void 0) for (let n = 0, r = e.targets.length; n < r; n++) t += ":" + Qn(e.targets[n]);
	return t;
}
function Qn(e) {
	let t = "", n = Object.keys(e).sort();
	for (let r = 0, i = n.length; r < i; r++) t += n[r] + ":" + e[n[r]] + ";";
	return t;
}
function $n(e) {
	switch (e) {
		case Int8Array: return 1 / 127;
		case Uint8Array: return 1 / 255;
		case Int16Array: return 1 / 32767;
		case Uint16Array: return 1 / 65535;
		default: throw Error("THREE.GLTFLoader: Unsupported normalized accessor component type.");
	}
}
function er(e) {
	return e.search(/\.jpe?g($|\?)/i) > 0 || e.search(/^data\:image\/jpeg/) === 0 ? "image/jpeg" : e.search(/\.webp($|\?)/i) > 0 || e.search(/^data\:image\/webp/) === 0 ? "image/webp" : e.search(/\.ktx2($|\?)/i) > 0 || e.search(/^data\:image\/ktx2/) === 0 ? "image/ktx2" : "image/png";
}
var tr = new d(), nr = class {
	constructor(e = {}, t = {}) {
		this.json = e, this.extensions = {}, this.plugins = {}, this.options = t, this.cache = new dn(), this.associations = /* @__PURE__ */ new Map(), this.primitiveCache = {}, this.nodeCache = {}, this.meshCache = {
			refs: {},
			uses: {}
		}, this.cameraCache = {
			refs: {},
			uses: {}
		}, this.lightCache = {
			refs: {},
			uses: {}
		}, this.sourceCache = {}, this.textureCache = {}, this.nodeNamesUsed = {};
		let n = !1, r = -1, i = !1, a = -1;
		if (typeof navigator < "u" && navigator.userAgent !== void 0) {
			let e = navigator.userAgent;
			n = /^((?!chrome|android).)*safari/i.test(e) === !0;
			let t = e.match(/Version\/(\d+)/);
			r = n && t ? parseInt(t[1], 10) : -1, i = e.indexOf("Firefox") > -1, a = i ? e.match(/Firefox\/([0-9]+)\./)[1] : -1;
		}
		typeof createImageBitmap > "u" || n && r < 17 || i && a < 98 ? (this.textureLoader = new l(this.options.manager), this.textureLoader.setPriority(this.options.priority), this.textureLoader.setCache(this.options.cache)) : (this.textureLoader = new Je(this.options.manager), this.textureLoader.setPriority(this.options.priority), this.textureLoader.setCache(this.options.cache)), this.textureLoader.setCrossOrigin(this.options.crossOrigin), this.textureLoader.setWithCredentials(this.options.withCredentials), this.textureLoader.setRequestHeader(this.options.requestHeader), this.fileLoader = new Xe(this.options.manager), this.fileLoader.setPriority(this.options.priority), this.fileLoader.setCache(this.options.cache), this.fileLoader.setResponseType("arraybuffer"), (this.options.withCredentials || this.options.crossOrigin === "use-credentials") && this.fileLoader.setWithCredentials(!0);
	}
	setExtensions(e) {
		this.extensions = e;
	}
	setPlugins(e) {
		this.plugins = e;
	}
	parse(e, t) {
		let n = this, r = this.json, i = this.extensions;
		this.cache.removeAll(), this.nodeCache = {}, this._invokeAll(function(e) {
			return e._markDefs && e._markDefs();
		}), Promise.all(this._invokeAll(function(e) {
			return e.beforeRoot && e.beforeRoot();
		})).then(function() {
			return Promise.all([
				n.getDependencies("scene"),
				n.getDependencies("animation"),
				n.getDependencies("camera")
			]);
		}).then(function(t) {
			let a = {
				scene: t[0][r.scene || 0],
				scenes: t[0],
				animations: t[1],
				cameras: t[2],
				asset: r.asset,
				parser: n,
				userData: {}
			};
			return Y(i, a, r), X(a, r), Promise.all(n._invokeAll(function(e) {
				return e.afterRoot && e.afterRoot(a);
			})).then(function() {
				for (let e of a.scenes) e.updateMatrixWorld();
				e(a);
			});
		}).catch(t);
	}
	_markDefs() {
		let e = this.json.nodes || [], t = this.json.skins || [], n = this.json.meshes || [];
		for (let n = 0, r = t.length; n < r; n++) {
			let r = t[n].joints;
			for (let t = 0, n = r.length; t < n; t++) e[r[t]].isBone = !0;
		}
		for (let t = 0, r = e.length; t < r; t++) {
			let r = e[t];
			r.mesh !== void 0 && (this._addNodeRef(this.meshCache, r.mesh), r.skin !== void 0 && (n[r.mesh].isSkinnedMesh = !0)), r.camera !== void 0 && this._addNodeRef(this.cameraCache, r.camera);
		}
	}
	_addNodeRef(e, t) {
		t !== void 0 && (e.refs[t] === void 0 && (e.refs[t] = e.uses[t] = 0), e.refs[t]++);
	}
	_getNodeRef(e, t, n) {
		if (e.refs[t] <= 1) return n;
		let r = n.clone(), i = (e, t) => {
			let n = this.associations.get(e);
			n != null && this.associations.set(t, n);
			for (let [n, r] of e.children.entries()) i(r, t.children[n]);
		};
		return i(n, r), r.name += "_instance_" + e.uses[t]++, r;
	}
	_invokeOne(e) {
		let t = Object.values(this.plugins);
		t.push(this);
		for (let n = 0; n < t.length; n++) {
			let r = e(t[n]);
			if (r) return r;
		}
		return null;
	}
	_invokeAll(e) {
		let t = Object.values(this.plugins);
		t.unshift(this);
		let n = [];
		for (let r = 0; r < t.length; r++) {
			let i = e(t[r]);
			i && n.push(i);
		}
		return n;
	}
	getDependency(e, t) {
		let n = e + ":" + t, r = this.cache.get(n);
		if (!r) {
			switch (e) {
				case "scene":
					r = this.loadScene(t);
					break;
				case "node":
					r = this._invokeOne(function(e) {
						return e.loadNode && e.loadNode(t);
					});
					break;
				case "mesh":
					r = this._invokeOne(function(e) {
						return e.loadMesh && e.loadMesh(t);
					});
					break;
				case "accessor":
					r = this.loadAccessor(t);
					break;
				case "bufferView":
					r = this._invokeOne(function(e) {
						return e.loadBufferView && e.loadBufferView(t);
					});
					break;
				case "buffer":
					r = this.loadBuffer(t);
					break;
				case "material":
					r = this._invokeOne(function(e) {
						return e.loadMaterial && e.loadMaterial(t);
					});
					break;
				case "texture":
					r = this._invokeOne(function(e) {
						return e.loadTexture && e.loadTexture(t);
					});
					break;
				case "skin":
					r = this.loadSkin(t);
					break;
				case "animation":
					r = this._invokeOne(function(e) {
						return e.loadAnimation && e.loadAnimation(t);
					});
					break;
				case "camera":
					r = this.loadCamera(t);
					break;
				default: if (r = this._invokeOne(function(n) {
					return n != this && n.getDependency && n.getDependency(e, t);
				}), !r) throw Error("Unknown type: " + e);
			}
			this.cache.add(n, r);
		}
		return r;
	}
	getDependencies(e) {
		let t = this.cache.get(e);
		if (!t) {
			let n = this, r = this.json[e + (e === "mesh" ? "es" : "s")] || [];
			t = Promise.all(r.map(function(t, r) {
				return n.getDependency(e, r);
			})), this.cache.add(e, t);
		}
		return t;
	}
	loadBuffer(e) {
		let t = this.json.buffers[e], n = this.fileLoader;
		if (t.type && t.type !== "arraybuffer") throw Error("THREE.GLTFLoader: " + t.type + " buffer type is not supported.");
		if (t.uri === void 0 && e === 0) return Promise.resolve(this.extensions[K.KHR_BINARY_GLTF].body);
		let r = this.options;
		return new Promise(function(e, i) {
			n.load(f.resolveURL(t.uri, r.path), e, void 0, function() {
				i(/* @__PURE__ */ Error("THREE.GLTFLoader: Failed to load buffer \"" + t.uri + "\"."));
			});
		});
	}
	loadBufferView(e) {
		let t = this.json.bufferViews[e];
		return this.getDependency("buffer", t.buffer).then(function(e) {
			let n = t.byteLength || 0, r = t.byteOffset || 0;
			return e.slice(r, r + n);
		});
	}
	loadAccessor(e) {
		let t = this, n = this.json, r = this.json.accessors[e];
		if (r.bufferView === void 0 && r.sparse === void 0) {
			let e = Wn[r.type], t = Vn[r.componentType], n = r.normalized === !0, i = new t(r.count * e);
			return Promise.resolve(new Ge(i, e, n));
		}
		let i = [];
		return r.bufferView === void 0 ? i.push(null) : i.push(this.getDependency("bufferView", r.bufferView)), r.sparse !== void 0 && (i.push(this.getDependency("bufferView", r.sparse.indices.bufferView)), i.push(this.getDependency("bufferView", r.sparse.values.bufferView))), Promise.all(i).then(function(e) {
			let i = e[0], a = Wn[r.type], s = Vn[r.componentType], c = s.BYTES_PER_ELEMENT, l = c * a, u = r.byteOffset || 0, d = r.bufferView === void 0 ? void 0 : n.bufferViews[r.bufferView].byteStride, f = r.normalized === !0, p, m;
			if (d && d !== l) {
				let e = Math.floor(u / d), n = "InterleavedBuffer:" + r.bufferView + ":" + r.componentType + ":" + e + ":" + r.count, l = t.cache.get(n);
				l || (p = new s(i, e * d, r.count * d / c), l = new o(p, d / c), t.cache.add(n, l)), m = new ee(l, a, u % d / c, f);
			} else p = i === null ? new s(r.count * a) : new s(i, u, r.count * a), m = new Ge(p, a, f);
			if (r.sparse !== void 0) {
				let t = Wn.SCALAR, n = Vn[r.sparse.indices.componentType], o = r.sparse.indices.byteOffset || 0, c = r.sparse.values.byteOffset || 0, l = new n(e[1], o, r.sparse.count * t), u = new s(e[2], c, r.sparse.count * a);
				i !== null && (m = new Ge(m.array.slice(), m.itemSize, m.normalized)), m.normalized = !1;
				for (let e = 0, t = l.length; e < t; e++) {
					let t = l[e];
					if (m.setX(t, u[e * a]), a >= 2 && m.setY(t, u[e * a + 1]), a >= 3 && m.setZ(t, u[e * a + 2]), a >= 4 && m.setW(t, u[e * a + 3]), a >= 5) throw Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.");
				}
				m.normalized = f;
			}
			return m;
		});
	}
	loadTexture(e) {
		let t = this.json, n = this.options, r = t.textures[e].source, i = t.images[r], a = this.textureLoader;
		if (i.uri) {
			let e = n.manager.getHandler(i.uri);
			e !== null && (a = e);
		}
		return this.loadTextureImage(e, r, a);
	}
	loadTextureImage(e, t, n) {
		let r = this, i = this.json, a = i.textures[e], o = i.images[t], s = (o.uri || o.bufferView) + ":" + a.sampler;
		if (this.textureCache[s]) return this.textureCache[s];
		let c = this.loadImageSource(t, n).then(function(t) {
			t.flipY = !1, t.name = a.name || o.name || "", t.name === "" && typeof o.uri == "string" && o.uri.startsWith("data:image/") === !1 && (t.name = o.uri);
			let n = (i.samplers || {})[a.sampler] || {};
			return t.magFilter = Hn[n.magFilter] || 1006, t.minFilter = Hn[n.minFilter] || 1008, t.wrapS = Un[n.wrapS] || 1e3, t.wrapT = Un[n.wrapT] || 1e3, t.generateMipmaps = !t.isCompressedTexture && t.minFilter !== 1003 && t.minFilter !== 1006, r.associations.set(t, { textures: e }), t;
		}).catch(function() {
			return null;
		});
		return this.textureCache[s] = c, c;
	}
	loadImageSource(e, t) {
		let n = this, r = this.json, i = this.options;
		if (this.sourceCache[e] !== void 0) return this.sourceCache[e].then((e) => e.clone());
		let a = r.images[e], o = self.URL || self.webkitURL, s = a.uri || "", c = !1, l;
		if (t.isKTX2Loader === !0 && a.bufferView !== void 0) l = n.getDependency("bufferView", a.bufferView).then(function(e) {
			return new Promise(function(n, r) {
				t.parse(e, n, r);
			});
		});
		else {
			if (a.bufferView !== void 0) s = n.getDependency("bufferView", a.bufferView).then(function(e) {
				c = !0;
				let t = new Blob([e], { type: a.mimeType });
				return s = o.createObjectURL(t), s;
			});
			else if (a.uri === void 0) throw Error("THREE.GLTFLoader: Image " + e + " is missing URI and bufferView");
			l = Promise.resolve(s).then(function(e) {
				return new Promise(function(n, r) {
					let a = n;
					t.isImageBitmapLoader === !0 && (a = function(e) {
						let t = new oe(e);
						t.needsUpdate = !0, n(t);
					}), t.load(f.resolveURL(e, i.path), a, void 0, r);
				});
			});
		}
		let u = l.then(function(e) {
			return c === !0 && o.revokeObjectURL(s), X(e, a), e.userData.mimeType = a.mimeType || er(a.uri), e;
		}).catch(function(e) {
			throw console.error("THREE.GLTFLoader: Couldn't load texture", s), e;
		});
		return this.sourceCache[e] = u, u;
	}
	assignTexture(e, t, n, r) {
		let i = this;
		return this.getDependency("texture", n.index).then(function(a) {
			if (!a) return null;
			if (n.texCoord !== void 0 && n.texCoord > 0 && (a = a.clone(), a.channel = n.texCoord), i.extensions[K.KHR_TEXTURE_TRANSFORM]) {
				let e = n.extensions === void 0 ? void 0 : n.extensions[K.KHR_TEXTURE_TRANSFORM];
				if (e) {
					let t = i.associations.get(a);
					a = i.extensions[K.KHR_TEXTURE_TRANSFORM].extendTexture(a, e), i.associations.set(a, t);
				}
			}
			return r !== void 0 && (a.colorSpace = r), e[t] = a, a;
		});
	}
	assignFinalMaterial(e) {
		let t = e.geometry, n = e.material, r = t.attributes.tangent === void 0, i = t.attributes.color !== void 0, a = t.attributes.normal === void 0;
		if (e.isPoints) {
			let e = "PointsMaterial:" + n.uuid, t = this.cache.get(e);
			t || (t = new je(), se.prototype.copy.call(t, n), t.color.copy(n.color), t.map = n.map, t.sizeAttenuation = !1, this.cache.add(e, t)), n = t;
		} else if (e.isLine) {
			let e = "LineBasicMaterial:" + n.uuid, t = this.cache.get(e);
			t || (t = new te(), se.prototype.copy.call(t, n), t.color.copy(n.color), t.map = n.map, this.cache.add(e, t)), n = t;
		}
		if (r || i || a) {
			let e = "ClonedMaterial:" + n.uuid + ":";
			r && (e += "derivative-tangents:"), i && (e += "vertex-colors:"), a && (e += "flat-shading:");
			let t = this.cache.get(e);
			t || (t = n.clone(), i && (t.vertexColors = !0), a && (t.flatShading = !0), r && (t.normalScale && (t.normalScale.y *= -1), t.clearcoatNormalScale && (t.clearcoatNormalScale.y *= -1)), this.cache.add(e, t), this.associations.set(t, this.associations.get(n))), n = t;
		}
		e.material = n;
	}
	getMaterialType() {
		return ue;
	}
	loadMaterial(e) {
		let t = this, n = this.json, i = this.extensions, a = n.materials[e], o, s = {}, c = a.extensions || {}, l = [];
		if (c[K.KHR_MATERIALS_UNLIT]) {
			let e = i[K.KHR_MATERIALS_UNLIT];
			o = e.getMaterialType(), l.push(e.extendParams(s, a, t));
		} else {
			let n = a.pbrMetallicRoughness || {};
			if (s.color = new w(1, 1, 1), s.opacity = 1, Array.isArray(n.baseColorFactor)) {
				let e = n.baseColorFactor;
				s.color.setRGB(e[0], e[1], e[2], r), s.opacity = e[3];
			}
			n.baseColorTexture !== void 0 && l.push(t.assignTexture(s, "map", n.baseColorTexture, Te)), s.metalness = n.metallicFactor === void 0 ? 1 : n.metallicFactor, s.roughness = n.roughnessFactor === void 0 ? 1 : n.roughnessFactor, n.metallicRoughnessTexture !== void 0 && (l.push(t.assignTexture(s, "metalnessMap", n.metallicRoughnessTexture)), l.push(t.assignTexture(s, "roughnessMap", n.metallicRoughnessTexture))), o = this._invokeOne(function(t) {
				return t.getMaterialType && t.getMaterialType(e);
			}), l.push(Promise.all(this._invokeAll(function(t) {
				return t.extendMaterialParams && t.extendMaterialParams(e, s);
			})));
		}
		a.doubleSided === !0 && (s.side = 2);
		let u = a.alphaMode || qn.OPAQUE;
		if (u === qn.BLEND ? (s.transparent = !0, s.depthWrite = !1) : (s.transparent = !1, u === qn.MASK && (s.alphaTest = a.alphaCutoff === void 0 ? .5 : a.alphaCutoff)), a.normalTexture !== void 0 && o !== E && (l.push(t.assignTexture(s, "normalMap", a.normalTexture)), s.normalScale = new Ae(1, 1), a.normalTexture.scale !== void 0)) {
			let e = a.normalTexture.scale;
			s.normalScale.set(e, e);
		}
		if (a.occlusionTexture !== void 0 && o !== E && (l.push(t.assignTexture(s, "aoMap", a.occlusionTexture)), a.occlusionTexture.strength !== void 0 && (s.aoMapIntensity = a.occlusionTexture.strength)), a.emissiveFactor !== void 0 && o !== E) {
			let e = a.emissiveFactor;
			s.emissive = new w().setRGB(e[0], e[1], e[2], r);
		}
		return a.emissiveTexture !== void 0 && o !== E && l.push(t.assignTexture(s, "emissiveMap", a.emissiveTexture, Te)), Promise.all(l).then(function() {
			let n = new o(s);
			return a.name && (n.name = a.name), X(n, a), t.associations.set(n, { materials: e }), a.extensions && Y(i, n, a), n;
		});
	}
	createUniqueName(e) {
		let t = Ke.sanitizeNodeName(e || "");
		return t in this.nodeNamesUsed ? t + "_" + ++this.nodeNamesUsed[t] : (this.nodeNamesUsed[t] = 0, t);
	}
	loadGeometries(e) {
		let t = this, n = this.extensions, r = this.primitiveCache;
		function i(e) {
			return n[K.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(e, t).then(function(n) {
				return ir(n, e, t);
			});
		}
		let a = [];
		for (let n = 0, o = e.length; n < o; n++) {
			let o = e[n], s = Zn(o), c = r[s];
			if (c) a.push(c.promise);
			else {
				let e;
				e = o.extensions && o.extensions[K.KHR_DRACO_MESH_COMPRESSION] ? i(o) : ir(new ve(), o, t), o.mode === q.TRIANGLE_STRIP ? e = e.then((e) => on(e, 1)) : o.mode === q.TRIANGLE_FAN && (e = e.then((e) => on(e, 2))), r[s] = {
					primitive: o,
					promise: e
				}, a.push(e);
			}
		}
		return Promise.all(a);
	}
	loadMesh(e) {
		let t = this, n = this.json, r = this.extensions, i = n.meshes[e], a = i.primitives, o = [];
		for (let e = 0, t = a.length; e < t; e++) {
			let t = a[e].material === void 0 ? Jn(this.cache) : this.getDependency("material", a[e].material);
			o.push(t);
		}
		return o.push(t.loadGeometries(a)), Promise.all(o).then(async function(n) {
			let o = n.slice(0, n.length - 1), s = n[n.length - 1], c = [];
			for (let n = 0, l = s.length; n < l; n++) {
				let l = s[n], d = a[n], f, m = o[n];
				if (d.mode === q.TRIANGLES || d.mode === q.TRIANGLE_STRIP || d.mode === q.TRIANGLE_FAN || d.mode === void 0) {
					let e = i.isSkinnedMesh === !0, t = l.hasAttribute("skinIndex") && l.hasAttribute("skinWeight");
					e && t === !1 && console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."), f = e && t ? new qe(l, m) : new h(l, m), f.isSkinnedMesh === !0 && f.normalizeSkinWeights();
				} else if (d.mode === q.LINES) f = new p(l, m);
				else if (d.mode === q.LINE_STRIP) f = new v(l, m);
				else if (d.mode === q.LINE_LOOP) f = new u(l, m);
				else if (d.mode === q.POINTS) f = new _e(l, m);
				else throw Error("THREE.GLTFLoader: Primitive mode unsupported: " + d.mode);
				Object.keys(f.geometry.morphAttributes).length > 0 && Xn(f, i), f.name = t.createUniqueName(i.name || "mesh_" + e), X(f, i), d.extensions && Y(r, f, d), t.assignFinalMaterial(f), c.push(f);
			}
			for (let n = 0, r = c.length; n < r; n++) t.associations.set(c[n], {
				meshes: e,
				primitives: n
			});
			if (c.length === 1) return i.extensions && Y(r, c[0], i), c[0];
			let l = new b();
			i.extensions && Y(r, l, i), t.associations.set(l, { meshes: e });
			for (let e = 0, t = c.length; e < t; e++) l.add(c[e]);
			return l;
		});
	}
	loadCamera(e) {
		let t, n = this.json.cameras[e], r = n[n.type];
		if (!r) console.warn("THREE.GLTFLoader: Missing camera parameters.");
		else return n.type === "perspective" ? t = new me(le.radToDeg(r.yfov), r.aspectRatio || 1, r.znear || 1, r.zfar || 2e6) : n.type === "orthographic" && (t = new Ee(-r.xmag, r.xmag, r.ymag, -r.ymag, r.znear, r.zfar)), n.name && (t.name = this.createUniqueName(n.name)), X(t, n), Promise.resolve(t);
	}
	loadSkin(e) {
		let t = this.json.skins[e], n = [];
		for (let e = 0, r = t.joints.length; e < r; e++) n.push(this._loadNodeShallow(t.joints[e]));
		return t.inverseBindMatrices === void 0 ? n.push(null) : n.push(this.getDependency("accessor", t.inverseBindMatrices)), Promise.all(n).then(function(e) {
			let n = e.pop(), r = e, i = [], a = [];
			for (let e = 0, o = r.length; e < o; e++) {
				let o = r[e];
				if (o) {
					i.push(o);
					let t = new d();
					n !== null && t.fromArray(n.array, e * 16), a.push(t);
				} else console.warn("THREE.GLTFLoader: Joint \"%s\" could not be found.", t.joints[e]);
			}
			return new fe(i, a);
		});
	}
	loadAnimation(e) {
		let t = this.json, n = this, r = t.animations[e], i = r.name ? r.name : "animation_" + e, a = [], o = [], s = [], c = [], l = [];
		for (let e = 0, t = r.channels.length; e < t; e++) {
			let t = r.channels[e], n = r.samplers[t.sampler], i = t.target, u = i.node, d = r.parameters === void 0 ? n.input : r.parameters[n.input], f = r.parameters === void 0 ? n.output : r.parameters[n.output];
			i.node !== void 0 && (a.push(this.getDependency("node", u)), o.push(this.getDependency("accessor", d)), s.push(this.getDependency("accessor", f)), c.push(n), l.push(i));
		}
		return Promise.all([
			Promise.all(a),
			Promise.all(o),
			Promise.all(s),
			Promise.all(c),
			Promise.all(l)
		]).then(function(e) {
			let t = e[0], a = e[1], o = e[2], s = e[3], c = e[4], l = [];
			for (let e = 0, r = t.length; e < r; e++) {
				let r = t[e], i = a[e], u = o[e], d = s[e], f = c[e];
				if (r === void 0) continue;
				r.updateMatrix && r.updateMatrix();
				let p = n._createAnimationTracks(r, i, u, d, f);
				if (p) for (let e = 0; e < p.length; e++) l.push(p[e]);
			}
			let u = new pe(i, void 0, l);
			return X(u, r), u;
		});
	}
	createNodeMesh(e) {
		let t = this.json, n = this, r = t.nodes[e];
		return r.mesh === void 0 ? null : n.getDependency("mesh", r.mesh).then(function(e) {
			let t = n._getNodeRef(n.meshCache, r.mesh, e);
			return r.weights !== void 0 && t.traverse(function(e) {
				if (e.isMesh) for (let t = 0, n = r.weights.length; t < n; t++) e.morphTargetInfluences[t] = r.weights[t];
			}), t;
		});
	}
	loadNode(e) {
		let t = this.json, r = this, i = t.nodes[e], a = r._loadNodeShallow(e), o = [], s = i.children || [];
		for (let e = 0, t = s.length; e < t; e++) o.push(r.getDependency("node", s[e]));
		let c = i.skin === void 0 ? Promise.resolve(null) : r.getDependency("skin", i.skin);
		return Promise.all([
			a,
			Promise.all(o),
			c
		]).then(function(e) {
			let t = e[0], r = e[1], i = e[2];
			i !== null && t.traverse(function(e) {
				e.isSkinnedMesh && e.bind(i, tr);
			});
			for (let e = 0, n = r.length; e < n; e++) t.add(r[e]);
			if (t.userData.pivot !== void 0 && r.length > 0) {
				let e = t.userData.pivot, i = r[0];
				t.pivot = new n().fromArray(e), t.position.x -= e[0], t.position.y -= e[1], t.position.z -= e[2], i.position.set(0, 0, 0), delete t.userData.pivot;
			}
			return t;
		});
	}
	_loadNodeShallow(e) {
		let t = this.json, n = this.extensions, r = this;
		if (this.nodeCache[e] !== void 0) return this.nodeCache[e];
		let i = t.nodes[e], a = i.name ? r.createUniqueName(i.name) : "", o = [], s = r._invokeOne(function(t) {
			return t.createNodeMesh && t.createNodeMesh(e);
		});
		return s && o.push(s), i.camera !== void 0 && o.push(r.getDependency("camera", i.camera).then(function(e) {
			return r._getNodeRef(r.cameraCache, i.camera, e);
		})), r._invokeAll(function(t) {
			return t.createNodeAttachment && t.createNodeAttachment(e);
		}).forEach(function(e) {
			o.push(e);
		}), this.nodeCache[e] = Promise.all(o).then(function(t) {
			let o;
			if (o = i.isBone === !0 ? new Ve() : t.length > 1 ? new b() : t.length === 1 ? t[0] : new Fe(), o !== t[0]) for (let e = 0, n = t.length; e < n; e++) o.add(t[e]);
			if (i.name && (o.userData.name = i.name, o.name = a), X(o, i), i.extensions && Y(n, o, i), i.matrix !== void 0) {
				let e = new d();
				e.fromArray(i.matrix), o.applyMatrix4(e);
			} else i.translation !== void 0 && o.position.fromArray(i.translation), i.rotation !== void 0 && o.quaternion.fromArray(i.rotation), i.scale !== void 0 && o.scale.fromArray(i.scale);
			if (!r.associations.has(o)) r.associations.set(o, {});
			else if (i.mesh !== void 0 && r.meshCache.refs[i.mesh] > 1) {
				let e = r.associations.get(o);
				r.associations.set(o, { ...e });
			}
			return r.associations.get(o).nodes = e, o;
		}), this.nodeCache[e];
	}
	loadScene(e) {
		let t = this.extensions, n = this.json.scenes[e], r = this, i = new b();
		n.name && (i.name = r.createUniqueName(n.name)), X(i, n), n.extensions && Y(t, i, n);
		let a = n.nodes || [], o = [];
		for (let e = 0, t = a.length; e < t; e++) o.push(r.getDependency("node", a[e]));
		return Promise.all(o).then(function(e) {
			for (let t = 0, n = e.length; t < n; t++) {
				let n = e[t];
				n.parent === null ? i.add(n) : i.add(cn(n));
			}
			return r.associations = ((e) => {
				let t = /* @__PURE__ */ new Map();
				for (let [e, n] of r.associations) (e instanceof se || e instanceof oe) && t.set(e, n);
				return e.traverse((e) => {
					let n = r.associations.get(e);
					n != null && t.set(e, n);
				}), t;
			})(i), i;
		});
	}
	_createAnimationTracks(e, t, n, r, i) {
		let a = [], o = e.name ? e.name : e.uuid, s = [];
		function c(e) {
			e.morphTargetInfluences && s.push(e.name ? e.name : e.uuid);
		}
		J[i.path] === J.weights ? (c(e), e.isGroup && e.children.forEach(c)) : s.push(o);
		let l;
		switch (J[i.path]) {
			case J.weights:
				l = We;
				break;
			case J.rotation:
				l = Se;
				break;
			case J.translation:
			case J.scale:
				l = Oe;
				break;
			default: switch (n.itemSize) {
				case 1:
					l = We;
					break;
				default: l = Oe;
			}
		}
		let u = r.interpolation === void 0 ? De : Kn[r.interpolation], d = this._getArrayFromAccessor(n);
		for (let e = 0, n = s.length; e < n; e++) {
			let n = new l(s[e] + "." + J[i.path], t.array, d, u);
			r.interpolation === "CUBICSPLINE" && this._createCubicSplineTrackInterpolant(n), a.push(n);
		}
		return a;
	}
	_getArrayFromAccessor(e) {
		let t = e.array;
		if (e.normalized) {
			let e = $n(t.constructor), n = new Float32Array(t.length);
			for (let r = 0, i = t.length; r < i; r++) n[r] = t[r] * e;
			t = n;
		}
		return t;
	}
	_createCubicSplineTrackInterpolant(e) {
		e.createInterpolant = function(e) {
			return new (this instanceof Se ? Bn : Rn)(this.times, this.values, this.getValueSize() / 3, e);
		}, e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline = !0;
	}
};
function rr(e, t, r) {
	let i = t.attributes, a = new ge();
	if (i.POSITION !== void 0) {
		let e = r.json.accessors[i.POSITION], t = e.min, o = e.max;
		if (t !== void 0 && o !== void 0) {
			if (a.set(new n(t[0], t[1], t[2]), new n(o[0], o[1], o[2])), e.normalized) {
				let t = $n(Vn[e.componentType]);
				a.min.multiplyScalar(t), a.max.multiplyScalar(t);
			}
		} else {
			console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");
			return;
		}
	} else return;
	let o = t.targets;
	if (o !== void 0) {
		let e = new n(), t = new n();
		for (let n = 0, i = o.length; n < i; n++) {
			let i = o[n];
			if (i.POSITION !== void 0) {
				let n = r.json.accessors[i.POSITION], a = n.min, o = n.max;
				if (a !== void 0 && o !== void 0) {
					if (t.setX(Math.max(Math.abs(a[0]), Math.abs(o[0]))), t.setY(Math.max(Math.abs(a[1]), Math.abs(o[1]))), t.setZ(Math.max(Math.abs(a[2]), Math.abs(o[2]))), n.normalized) {
						let e = $n(Vn[n.componentType]);
						t.multiplyScalar(e);
					}
					e.max(t);
				} else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");
			}
		}
		a.expandByVector(e);
	}
	e.boundingBox = a;
	let s = new $e();
	a.getCenter(s.center), s.radius = a.min.distanceTo(a.max) / 2, e.boundingSphere = s;
}
function ir(e, t, n) {
	let r = t.attributes, i = [];
	function a(t, r) {
		return n.getDependency("accessor", t).then(function(t) {
			e.setAttribute(r, t);
		});
	}
	for (let t in r) {
		let n = Gn[t] || t.toLowerCase();
		n in e.attributes || i.push(a(r[t], n));
	}
	if (t.indices !== void 0 && !e.index) {
		let r = n.getDependency("accessor", t.indices).then(function(t) {
			e.setIndex(t);
		});
		i.push(r);
	}
	return Ce.workingColorSpace !== "srgb-linear" && "COLOR_0" in r && console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${Ce.workingColorSpace}" not supported.`), X(e, t), rr(e, t, n), Promise.all(i).then(function() {
		return t.targets === void 0 ? e : Yn(e, t.targets, n);
	});
}
// skiss/vandrarnas-grafik.ts
var ar = [
	"#ffcc66",
	"#66e0ff",
	"#ff7a9a",
	"#9dff7a",
	"#c9a0ff",
	"#ff9a3c",
	"#3fd0b0",
	"#f2f2f2"
], or = [
	"legoknekt",
	"tjuv",
	"ortkvinna",
	"kartritare",
	"ormtjusare",
	"pilgrim"
], sr = 1.29, cr = {
	legoknekt: [
		"storHjälm",
		"hjälmkant",
		"näsa",
		"axelskydd",
		"sköld",
		"buckla",
		"svärd"
	],
	tjuv: [
		"storHuva",
		"säck",
		"dolk"
	],
	ortkvinna: [
		"storHuva",
		"blomma",
		"korg"
	],
	kartritare: [
		"storHuva",
		"koger",
		"ryggrulle",
		"rulle"
	],
	ormtjusare: [
		"turban",
		"turbantopp",
		"axelorm",
		"flöjt"
	],
	pilgrim: [
		"brätte0.4",
		"kulle",
		"kalebass"
	]
}, lr = {
	storHuva: 1.12,
	turban: 1.2,
	turbantopp: 1.2,
	"brätte0.4": 1.15,
	storHjälm: 1.15,
	hjälmkant: 1.15
}, ur = (e) => e instanceof h ? e.geometry.name : "", dr = new E({
	color: 788742,
	side: 1
});
dr.onBeforeCompile = (e) => {
	e.vertexShader = e.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n	transformed += normalize(normal) * 0.026;");
};
function fr(e) {
	let t = new w(e), n = {
		h: 0,
		s: 0,
		l: 0
	};
	return t.getHSL(n), new w().setHSL(n.h, Math.min(1, n.s * 1.3 + .1), n.l * .86);
}
function pr(e) {
	let t = document.createElement("canvas");
	t.width = t.height = 128;
	let n = t.getContext("2d"), r = n.createRadialGradient(64, 64, 0, 64, 64, 64);
	r.addColorStop(0, e), r.addColorStop(1, "rgba(0,0,0,0)"), n.fillStyle = r, n.fillRect(0, 0, 128, 128);
	let i = new xe(t);
	return i.colorSpace = Te, i;
}
var mr = pr("rgba(255,255,255,1)");
function Z(e, t, n = {}) {
	let r = n.synas ?? !!n.efter, i = n.silhuett ?? !!n.efter, a = N(P(e, t), t), o = a.grupp;
	o.rotation.y = n.vinkel ?? .45;
	let s = null, c = [], l = [];
	o.traverse((e) => {
		ur(e) === "ben" && l.push(e), e instanceof b && e.children.some((e) => ur(e) === "stortHuvud") && (s = e), e instanceof b && e.children.some((e) => ur(e) === "arm") && c.push(e);
	});
	let u = s, d = c.find((e) => e.position.x > 0), f = c.find((e) => e !== d), p = [], g = /* @__PURE__ */ new Map(), _ = new w(t);
	if (o.traverse((e) => {
		if (!(e instanceof h)) return;
		if (e.userData.kontur) {
			r && (e.material = dr);
			return;
		}
		if (!(e.material instanceof m)) return;
		let n = g.get(e.material);
		n || (n = At(e.material, r), r && e.material.color.equals(_) && !/sockel/.test(ur(e)) && n.color.copy(fr(t)), g.set(e.material, n), p.push(n)), e.material = n;
	}), i) {
		let t = new Set(cr[e] || []);
		u.traverse((e) => {
			let n = ur(e);
			n && (n === "stortHuvud" ? e.scale.setScalar(1.2) : n === "vandraröga" && e.position.set(e.position.x * 1.25, e.position.y, e.position.z * 1.22), e.parent === u && e.position.y > 1.23 && n !== "stortHuvud" && (e.position.y = sr + (e.position.y - sr) * 1.2), (t.has(n) || n.startsWith("stav")) && (n.startsWith("stav") ? e.scale.set(1.25, 1, 1.25) : e.scale.multiplyScalar(lr[n] || 1.4)));
		});
	}
	if (n.egen !== void 0) {
		let e = new h(new Le(3.4, 3.4), new E({
			map: mr,
			color: n.egen >= 4 ? 16730666 : 16756832,
			transparent: !0,
			opacity: .95,
			blending: 2,
			depthWrite: !1
		}));
		e.rotation.x = -Math.PI / 2, e.position.y = .015, o.add(e);
		let r = new h(new Ne(.56, .66, 40), new E({
			color: t,
			transparent: !0,
			opacity: .85
		}));
		r.rotation.x = -Math.PI / 2, r.position.y = .02, o.add(r);
	}
	return {
		rot: o,
		figur: a,
		kropp: u,
		bar: d,
		annan: f,
		ben: l,
		material: p
	};
}
var Q = (e) => document.getElementById(e);
function hr(e, t, n) {
	ar.forEach((r, i) => {
		let a = Z(or[i % 6], r, {
			efter: t,
			synas: t,
			silhuett: !1,
			egen: i === 0 && t ? n : void 0
		});
		if (a.rot.position.set((i - 3.5) * 1.2, 0, (i - 3.5) * -1.2), i === 0 && !t) {
			let e = new h(new Ne(.56, .66, 40), new E({
				color: r,
				transparent: !0,
				opacity: .85
			}));
			e.rotation.x = -Math.PI / 2, e.position.y = .02, a.rot.add(e);
		}
		e.scen.add(a.rot);
		let o = e.rita;
		e.rita = (e) => {
			o(e), a.figur.steg(e + i * 300, !1);
		};
	});
}
var gr = [];
for (let [e, t] of [["s1fore", !1], ["s1efter", !0]]) for (let r of [1, 4]) {
	let i = D(Q(e + r), 640, 170, 39, new n(0, .7, 0));
	Ue(i, r), hr(i, t, r), gr.push(i);
}
for (let [e, t, r] of [
	[
		"s2fore",
		!1,
		26
	],
	[
		"s2efter",
		!0,
		26
	],
	[
		"s2foreN",
		!1,
		54.6
	],
	[
		"s2efterN",
		!0,
		54.6
	]
]) {
	let i = r > 26, a = D(Q(e), i ? 640 : 330, i ? 240 : 110, r, new n(0, .7, 0));
	or.forEach((e, n) => {
		let r = Z(e, ar[n], {
			efter: t,
			synas: !1,
			silhuett: t,
			vinkel: .25
		});
		r.rot.position.set((n - 2.5) * 1.24, 0, (n - 2.5) * -1.24), a.scen.add(r.rot);
		let i = a.rita;
		a.rita = (e) => {
			i(e), r.figur.steg(e + n * 250, !1);
		};
	});
}
function _r(e, t, n, r) {
	let i = Math.sin(Math.PI * n);
	switch (t) {
		case "anfall":
			e.position.z += .42 * i, e.rotation.x += .35 * i;
			break;
		case "traffad":
			e.position.z -= .2 * i, e.position.x += Math.sin(r / 22) * .035 * i, e.rotation.x -= .32 * i;
			break;
		case "sok":
			e.position.y -= .2 * i, e.rotation.x += .5 * i;
			break;
		case "drick": e.rotation.x -= .28 * i;
	}
}
var vr = (e) => e * e * (3 - 2 * e), yr = (e, t, n) => e + (t - e) * n;
function br(e, t, n, r, i) {
	let a = Math.sin(Math.PI * n);
	switch (i.visible = t === "drick", t) {
		case "anfall": {
			let t = n < .42 ? vr(n / .42) : 1 - vr((n - .42) / .58), r = n < .42 ? 0 : Math.sin(Math.PI * (n - .42) / .58);
			e.bar.rotation.x = yr(0, -2.7, t) - .6 * r, e.bar.rotation.z = .22 + .35 * t, e.annan.rotation.x = .4 * a;
			break;
		}
		case "garden":
			e.bar.rotation.x = -1.25 + Math.sin(r / 400) * .05, e.bar.rotation.z = -.25, e.annan.rotation.x = -.9 + Math.sin(r / 400) * .05, e.kropp.rotation.x = .08;
			break;
		case "sok":
			e.bar.rotation.x = -.9 * a, e.annan.rotation.x = -.5 * a;
			break;
		case "drick":
			e.bar.rotation.x = -2.35 * a, e.bar.rotation.z = .22 - .75 * a;
			break;
		case "traffad":
			e.bar.rotation.x = .5 * a, e.annan.rotation.x = .6 * a, e.material.forEach((e) => e.emissive.setRGB(.55 * a, .05 * a, .03 * a));
			break;
		case "fast": {
			let t = Math.sin(r / 70);
			e.ben[0].rotation.x = .35 * t, e.ben[1].rotation.x = -.35 * t, e.ben[0].rotation.z = .1 * Math.sin(r / 53), e.kropp.rotation.z = .06 * Math.sin(r / 61), e.bar.rotation.x = .3 + .25 * Math.sin(r / 90), e.annan.rotation.x = .3 - .25 * Math.sin(r / 90);
			break;
		}
	}
}
var xr = [
	[
		"anfall",
		"legoknekt",
		"#ffcc66"
	],
	[
		"garden",
		"legoknekt",
		"#ffcc66"
	],
	[
		"sok",
		"tjuv",
		"#66e0ff"
	],
	[
		"drick",
		"ortkvinna",
		"#ff7a9a"
	],
	[
		"traffad",
		"pilgrim",
		"#9dff7a"
	],
	[
		"fast",
		"kartritare",
		"#c9a0ff"
	]
], Sr = {
	anfall: 900,
	sok: 1100,
	drick: 1100,
	traffad: 700
};
for (let e of [!1, !0]) xr.forEach(([t, r, a]) => {
	let o = D(Q("s3" + (e ? "efter" : "fore") + "-" + t), 150, 150, 26 * 1.95, new n(0, .85, 0)), s = Z(r, a, { efter: e });
	o.scen.add(s.rot);
	let c = s.rot.userData.modell, l = new h(new i(.1, 0), new m({
		color: 12068906,
		flatShading: !0
	}));
	l.position.set(0, -.5, .06), l.visible = !1, s.bar.add(l), o.rita = (n) => {
		let r = Sr[t] || 0, i = r + 900, a = r ? Math.min(1, n % i / r) : 0;
		s.figur.steg(n, !1), c.position.set(0, ut, 0), c.rotation.set(0, 0, 0), s.kropp.rotation.z = 0, s.bar.rotation.z = .22, s.material.forEach((e) => e.emissive.setRGB(0, 0, 0)), r && _r(c, t, a, n), e && br(s, t, a, n, l);
	};
});
function Cr(e, t, n) {
	let r = new Float32Array(e * 3), i = new ve();
	return i.setAttribute("position", new Ge(r, 3)), new _e(i, new je({
		color: t,
		size: n,
		map: mr,
		transparent: !0,
		depthWrite: !1,
		blending: 2
	}));
}
[
	[
		"gift",
		"tjuv",
		"#66e0ff"
	],
	[
		"morker",
		"legoknekt",
		"#ffcc66"
	],
	[
		"blick",
		"ortkvinna",
		"#ff7a9a"
	],
	[
		"guld",
		"pilgrim",
		"#9dff7a"
	],
	[
		"lagt",
		"kartritare",
		"#c9a0ff"
	]
].forEach(([e, t, r], i) => {
	let o = D(Q("s4-" + e), 150, 150, 26 * 1.95, new n(0, .85, 0)), s = Z(t, r, {
		efter: !0,
		egen: e === "morker" ? void 0 : 1
	});
	o.scen.add(s.rot);
	let c = s.rot.userData.modell, l = null;
	if (e === "gift" && (l = Cr(14, 9101146, .16), s.material.forEach((e) => {
		e.color.getHex() === 14995378 && e.color.set(11061392);
	})), e === "guld" && (l = Cr(12, 16767072, .13)), l && c.add(l), e === "morker" && (s.material.forEach((e) => e.color.multiplyScalar(.55)), o.fackla.intensity = 6), e === "blick") {
		let e = new ie(new a({
			map: mr,
			color: 16767050,
			transparent: !0,
			depthWrite: !1,
			blending: 2
		}));
		e.scale.set(.7, .4, 1), e.position.y = 2.04, c.add(e);
		let t = new h(new T(.05, .2, .02), new E({ color: 1707012 }));
		t.position.y = 2.04, c.add(t), o.rita = (n) => {
			s.figur.steg(n, !1), e.material.opacity = .7 + .3 * Math.sin(n / 300), t.lookAt(o.kam.position);
		};
	} else o.rita = (t) => {
		if (s.figur.steg(e === "lagt" ? t * .5 : t + i * 200, !1), e === "lagt" && (s.kropp.rotation.x = .28, s.kropp.rotation.z = .12 + Math.sin(t / 800) * .03), l) {
			let n = l.geometry.getAttribute("position");
			for (let r = 0; r < n.count; r++) {
				let i = (t / (e === "gift" ? 1600 : 900) + r / n.count) % 1, a = r * 2.4;
				e === "gift" ? n.setXYZ(r, Math.cos(a) * .22, 1.19 + i * .9, Math.sin(a) * .22 + .1) : n.setXYZ(r, Math.cos(a + t / 700) * .32, .6 + Math.sin(r * 7.1 + t / 200) * .12, Math.sin(a + t / 700) * .32);
			}
			n.needsUpdate = !0, l.material.opacity = e === "gift" ? .8 : .5 + .5 * Math.abs(Math.sin(t / 120));
		}
	};
}), [
	0,
	1,
	2
].forEach((e) => {
	let t = D(Q("s5-" + e), 170, 150, 26 * 1.95, new n(0, .85, 0)), r = Z("pilgrim", "#66e0ff", {
		efter: !0,
		vinkel: Math.PI * 1.25 - .35
	});
	if (t.scen.add(r.rot), e > 0) {
		let t = e === 1 ? .2 : .32, n = new h(new i(t, 0), new m({
			color: 6968372,
			flatShading: !0
		}));
		n.position.set(.05, .82 - (e === 2 ? .04 : 0), -.3 - t * .6), n.castShadow = !0, r.kropp.add(n);
		for (let n = 0; n < e * 3; n++) {
			let e = new h(new O(.05, .05, .015, 10), new m({
				color: 15251504,
				emissive: 3811328
			}));
			e.position.set(.05 + Math.cos(n * 2.1) * t * .45, .82 + t * .9, -.3 - t * .6 + Math.sin(n * 2.1) * t * .45), e.rotation.set(Math.cos(n) * .6, 0, Math.sin(n) * .6), r.kropp.add(e);
		}
	}
	t.rita = (t) => r.figur.steg(t + e * 300, !1);
});
var wr = [
	["dyker upp", 1300],
	["vilar", 1100],
	["anfaller", 950],
	["vilar", 600],
	["träffad", 750],
	["trött", 1700]
], Tr = wr.reduce((e, [, t]) => e + t, 0);
function Er(e) {
	let t = e % Tr;
	for (let [e, n] of wr) {
		if (t < n) return {
			namn: e,
			f: t / n
		};
		t -= n;
	}
	return {
		namn: "vilar",
		f: 0
	};
}
var $ = (e, t) => {
	let n = [];
	return e.traverse((e) => {
		ur(e) === t && n.push(e);
	}), n;
}, Dr = (e, t) => $(e, t)[0].parent;
function Or(e) {
	let t = N(xt(e), "#7a2418"), n = t.grupp;
	n.rotation.y = .55;
	let r = [], i = /* @__PURE__ */ new Map();
	return n.traverse((e) => {
		if (!(e instanceof h) || e.userData.kontur || !(e.material instanceof m)) return;
		let t = i.get(e.material);
		t || (t = At(e.material, !1), i.set(e.material, t), r.push(t)), e.material = t;
	}), {
		rot: n,
		modell: n.userData.modell,
		figur: t,
		material: r
	};
}
function kr(e, t) {
	let n = (e) => Math.sin(Math.PI * e), r = (e) => 1 - (1 - Math.min(1, Math.max(0, e))) ** 3, i = (e, t) => {
		e && (t.rotation.x += .18);
	};
	switch (e) {
		case "krypare": {
			let e = $(t.rot, "kryparkropp")[0], a = $(t.rot, "kryparhuvud")[0], o = $(t.rot, "kryparben"), s = o.filter((e) => e.position.z > .1);
			return (c, l, u) => {
				if (c === "dyker upp") t.figur.dor(1 - r(l)), t.modell.position.y = ut - .25 * (1 - r(l));
				else {
					if (a.rotation.y = Math.sin(u / 700) * .35, c === "anfaller") {
						let e = n(l);
						t.modell.rotation.x -= .55 * e, t.modell.position.z += .25 * Math.max(0, Math.sin(Math.PI * (l - .3) / .7)), s.forEach((t) => t.rotation.x = -1.6 * e + (l > .55 ? .9 * n((l - .55) / .45) : 0));
					}
					c === "träffad" ? (e.scale.set(.75, .38 * (1 - .35 * n(l)), 1), o.forEach((e) => e.rotation.z = Math.sign(e.position.x) * (.95 + .8 * n(l)))) : (e.scale.set(.75, .38, 1), o.forEach((e) => e.rotation.z = Math.sign(e.position.x) * .95)), i(c.startsWith("trött"), t.modell);
				}
			};
		}
		case "yngel": {
			let e = Dr(t.rot, "yngelhuvud"), i = e.parent, a = new h(new T(.025, .01, .18), new E({ color: 11545130 }));
			a.position.set(0, -.03, .27), e.add(a);
			let o = Cr(16, 12101768, .22);
			return t.modell.add(o), (s, c, l) => {
				if (a.visible = s !== "dyker upp" && Math.floor(l / 130) % 7 < 2, o.visible = s === "dyker upp", s === "dyker upp") {
					t.figur.dor(1 - r(c));
					let e = o.geometry.getAttribute("position");
					for (let t = 0; t < e.count; t++) {
						let n = .2 + c * .6 + t % 3 * .08;
						e.setXYZ(t, Math.cos(t * 2.4) * n, .05 + Math.sin(c * Math.PI) * .25 * (t % 4 / 4), Math.sin(t * 2.4) * n);
					}
					e.needsUpdate = !0, o.material.opacity = .7 * (1 - c);
				} else {
					if (t.figur.dor(0), s === "anfaller") {
						let t = c < .45 ? r(c / .45) : 1 - r((c - .45) / .25), a = c < .45 ? 0 : n(Math.min(1, (c - .45) / .55));
						e.position.set(.1, 1.1 + .1 * t - .35 * a, .2 - .3 * t + .6 * a), e.rotation.x = -.4 * t + .5 * a, i.rotation.x = -.15 * t + .25 * a;
					} else e.rotation.x = s.startsWith("trött") ? .35 : 0, i.rotation.x = 0;
					s === "träffad" && (i.rotation.y += Math.sin(l / 30) * .3 * n(c));
				}
			};
		}
		case "fjallvakt": {
			let e = Dr(t.rot, "vakttorso"), a = $(t.rot, "vaktsköld")[0], o = $(t.rot, "spjut")[0], s = $(t.rot, "udd")[0], c = $(t.rot, "fjäll"), l = $(t.rot, "vaktben"), u = new b();
			return u.position.set(.4, 1.05, .15), e.add(u), o.position.set(0, -.05, 0), s.position.set(0, 1.05, 0), u.add(o, s), (o, s, d) => {
				if (c.forEach((e, t) => e.rotation.x = Math.PI - .25 - .25 * Math.sin(d / 500 + t * .5)), u.rotation.x = 0, u.position.z = .15, e.rotation.x = 0, e.position.z = 0, o === "dyker upp") {
					let e = Math.floor(s * 2), i = s * 2 % 1;
					t.modell.position.z -= .9 * (1 - r(s)), l[e % 2].rotation.x = -.6 * n(i), t.modell.position.y += .06 * n(i);
				} else {
					if (o === "anfaller") {
						let t = s < .35 ? r(s / .35) : 1, i = s < .35 ? 0 : n((s - .35) / .65);
						u.rotation.x = 1.35 * t, u.position.z = .15 - .25 * t + .7 * i, e.position.z = .12 * i;
					}
					o === "träffad" ? (a.position.z = .42 - .12 * n(s), a.rotation.x = -.25 * n(s), t.modell.position.z -= .12 * n(s)) : a.rotation.x = 0, i(o.startsWith("trött"), e), o.startsWith("trött") ? a.position.y = .8 : a.position.y = .92;
				}
			};
		}
		case "gallgast": {
			let e = Dr(t.rot, "gastkåpa"), i = $(t.rot, "gastarm"), a = $(t.rot, "trasa"), o = t.material.find((e) => e.transparent);
			return (s, c, l) => {
				if (a.forEach((e, t) => e.rotation.x = Math.sin(l / 180 + t * 1.3) * .45), o.opacity = .72, e.scale.set(1, 1, 1), s === "dyker upp") o.opacity = .72 * r(c), e.scale.set(1, .3 + .7 * r(c), 1), e.position.y = .12 + .5 * (1 - r(c));
				else {
					if (s === "anfaller") {
						let r = n(c);
						i.forEach((e) => e.rotation.x = -.9 - .75 * r), t.modell.position.z += .55 * r, e.scale.set(1 - .15 * r, 1, 1 + .35 * r), o.opacity = .72 - .25 * r;
					}
					s === "träffad" ? (o.opacity = Math.floor(l / 60) % 2 ? .2 : .72, e.position.x = Math.sin(l / 25) * .08 * n(c)) : e.position.x = 0, s.startsWith("trött") && (e.position.y -= .08, o.opacity = .55);
				}
			};
		}
		case "benvaktare": {
			let e = Dr(t.rot, "skalle"), a = $(t.rot, "käke")[0], o = $(t.rot, "kota"), s = $(t.rot, "benarm");
			return (c, l, u) => {
				if (c === "dyker upp") t.figur.dor(1 - r(l * 1.1));
				else {
					if (t.figur.dor(0), a.position.y = 1.44 - .035 * Math.max(0, Math.sin(u / 70)) * (c === "vilar" ? 1 : .3), o.forEach((e, t) => e.position.x = Math.sin(u / 400 + t * .7) * .03), c === "anfaller") {
						let t = l < .5 ? r(l / .5) : 1 - r((l - .5) / .3);
						s.forEach((e) => e.rotation.x = -.3 - 2.6 * t + (l > .5 ? .6 * n((l - .5) / .5) : 0)), e.rotation.x = .2 * (l > .5 ? n((l - .5) / .5) : 0) - .1 * t;
					} else e.rotation.x = 0;
					c === "träffad" ? o.forEach((e, t) => {
						let r = t * 2.39;
						e.position.x += Math.cos(r) * .25 * n(l), e.position.z = -.08 + Math.sin(r) * .25 * n(l);
					}) : o.forEach((e) => e.position.z = -.08), i(c.startsWith("trött"), e);
				}
			};
		}
	}
	return () => {};
}
[
	["krypare", "Det bleka mångbenta"],
	["yngel", "Det långa väsande"],
	["fjallvakt", "Gestalten i fjällrustning"],
	["gallgast", "Den grönaktiga skepnaden"],
	["benvaktare", "Väsenet av vita ben"]
].forEach(([e]) => {
	for (let t of [!1, !0]) {
		let r = Q("s7" + (t ? "efter" : "fore") + "-" + e), i = D(r, 170, 170, 26 * 1.95, new n(0, .85, 0)), a = Or(e);
		i.scen.add(a.rot);
		let o = document.getElementById(r.id + "-fas"), s = t ? kr(e, a) : null;
		i.rita = (e) => {
			let { namn: n, f: r } = Er(e);
			o && o.textContent !== n && (o.textContent = n), a.modell.position.set(0, ut, 0), a.modell.rotation.set(0, 0, 0);
			let i = n.startsWith("trött");
			a.figur.steg(t && i ? e * .45 : e, !1), t ? s(n, r, e) : (n === "anfaller" && _r(a.modell, "anfall", r, e), n === "träffad" && _r(a.modell, "traffad", r, e));
		};
	}
});
var Ar = [
	[
		"sover djupt",
		2600,
		0
	],
	[
		"sover lätt",
		2600,
		2
	],
	[
		"någon tar en näve",
		1400,
		2
	],
	[
		"vaknar",
		3500,
		-2
	]
], jr = Ar.reduce((e, [, t]) => e + t, 0);
function Mr() {
	let e = new b(), t = new m({
		color: 15251530,
		emissive: 2759680
	}), n = 3, r = () => (n = n * 16807 % 2147483647) / 2147483647;
	for (let n = 0; n < 5; n++) {
		let i = .9 - n * .17;
		for (let a = 0; a < 12 - n * 2; a++) {
			let a = r() * Math.PI * 2, o = r() * i, s = new h(new O(.16, .16, .05, 10), t);
			s.rotation.set((r() - .5) * .6, 0, (r() - .5) * .6), s.position.set(Math.cos(a) * o, .03 + n * .08 + r() * .03, Math.sin(a) * o), e.add(s);
		}
	}
	return e;
}
for (let e of [!1, !0]) {
	let t = Q("s8" + (e ? "efter" : "fore")), r = D(t, 340, 220, 98.8, new n(0, .6, 0));
	r.scen.add(Mr());
	let i = kt();
	r.scen.add(i.grupp);
	let a = document.getElementById(t.id + "-fas"), o = Dr(i.grupp, "ormskalle"), s = Dr(i.grupp, "ormkropp"), c = $(i.grupp, "ormlock"), l = $(i.grupp, "ormöga"), u = $(i.grupp, "ormtunga")[0];
	r.rita = (t) => {
		let n = t % jr, r = "", d = 0, f = 0;
		for (let [e, t, i] of Ar) {
			if (n < t) {
				r = e, d = n / t, f = i;
				break;
			}
			n -= t;
		}
		a && a.textContent !== r && (a.textContent = r);
		let p = f === -2 ? d * 3500 : Infinity;
		if (i.steg(t, f === -2 ? 2 : f, p), e && (r === "sover lätt" && Math.sin(t / 900) > .6 ? (c[0].visible = !1, l[0].visible = !0, l[0].scale.set(1, .25, 1)) : l.forEach((e) => e.scale.set(1, .7, 1)), r === "någon tar en näve" && (u.visible = Math.floor(t / 110) % 2 == 0, o.rotation.y += Math.sin(d * Math.PI) * .35), r === "vaknar")) {
			let e = Math.sin(Math.PI * Math.min(1, d * 1.4));
			s.scale.multiplyScalar(1 - .06 * e), d > .3 && d < .75 && (o.rotation.y += Math.sin((d - .3) / .45 * Math.PI * 2) * .7);
		}
	};
}
var Nr = "modeller-prov/", Pr = new un(), Fr = /* @__PURE__ */ new Map();
function Ir(e) {
	let t = Fr.get(e);
	return t || (t = Pr.loadAsync(Nr + e), Fr.set(e, t)), t;
}
function Lr(e) {
	let t = new E({
		color: 788742,
		side: 1
	});
	return t.onBeforeCompile = (t) => {
		t.vertexShader = t.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>\n\ttransformed += normalize(objectNormal) * ${e.toFixed(4)};`);
	}, t.customProgramCacheKey = () => "skinnadKontur" + e.toFixed(4), t;
}
var Rr = {
	knight: {
		fil: "kaykit/Knight.glb",
		behall: /^(Knight_|1H_Sword$|Round_Shield)/,
		mantel: /Cape/,
		klipp: {
			vilar: "Idle",
			anfaller: "1H_Melee_Attack_Chop",
			träffad: "Hit_A",
			söker: "PickUp",
			dör: "Death_A"
		},
		jamfor: "legoknekt",
		hojd: "hojd"
	},
	rogue: {
		fil: "kaykit/Rogue_Hooded.glb",
		behall: /^(Rogue_|Knife$)/,
		mantel: /Cape/,
		klipp: {
			vilar: "Idle",
			anfaller: "1H_Melee_Attack_Stab",
			träffad: "Hit_A",
			söker: "PickUp",
			dör: "Death_A"
		},
		jamfor: "tjuv",
		hojd: "hojd"
	},
	mage: {
		fil: "kaykit/Mage.glb",
		behall: /^(Mage_|2H_Staff$)/,
		mantel: /Cape/,
		klipp: {
			vilar: "Idle",
			anfaller: "Spellcast_Shoot",
			träffad: "Hit_A",
			söker: "PickUp",
			dör: "Death_A"
		},
		jamfor: "ormtjusare",
		hojd: "hojd"
	},
	knightA: {
		fil: "anpassad/Knight_ormtornet.glb",
		behall: /./,
		mantelMaterial: "mantel",
		klipp: {
			vilar: "Idle",
			anfaller: "1H_Melee_Attack_Chop",
			träffad: "Hit_A",
			söker: "PickUp",
			dör: "Death_A"
		},
		jamfor: "legoknekt",
		hojd: "hojd"
	},
	snake: {
		fil: "quaternius/Snake.glb",
		behall: /./,
		farger: {
			DarkGreen: "#4f5e2c",
			LightGreen: "#8a9a52"
		},
		klipp: {
			vilar: "SnakeArmature|Snake_Idle",
			anfaller: "SnakeArmature|Snake_Attack",
			träffad: "SnakeArmature|Snake_Jump",
			söker: "SnakeArmature|Snake_Idle",
			dör: "SnakeArmature|Snake_Idle"
		},
		jamfor: "yngel",
		hojd: "langd"
	}
}, zr = [
	["vilar", 1500],
	["anfaller", 1100],
	["vilar", 700],
	["träffad", 800],
	["söker", 1300],
	["dör", 1900]
], Br = zr.reduce((e, [, t]) => e + t, 0);
function Vr(e) {
	let t = e % Br;
	for (let [e, n] of zr) {
		if (t < n) return {
			namn: e,
			ms: t,
			f: t / n
		};
		t -= n;
	}
	return {
		namn: "vilar",
		ms: 0,
		f: 0
	};
}
var Hr = "#c0392b";
function Ur(e) {
	let t = xt(e), r = t ? N(t, "#7a2418") : N(P(e, Hr), Hr), i = r.grupp.userData.modell, a = new ge().setFromObject(i.children[0]).getSize(new n());
	return {
		fig: r,
		storlek: Math.max(a.x, a.z),
		hojd: a.y
	};
}
async function Wr(e, t) {
	let r = Rr[e], i;
	try {
		i = await Ir(r.fil);
	} catch {
		return null;
	}
	let { clone: a } = await Promise.resolve().then(() => sn), o = a(i.scene);
	o.traverse((e) => {
		e instanceof h && (r.behall.test(e.name) || (e.visible = !1), e.castShadow = !0);
	});
	let s = Ur(r.jamfor), c = new ge();
	o.updateMatrixWorld(!0), o.traverse((e) => {
		e instanceof h && e.visible && c.expandByObject(e);
	});
	let l = c.getSize(new n()), u = r.hojd === "hojd" ? s.hojd / l.y : s.storlek * 1.15 / Math.max(l.x, l.z);
	if (o.scale.setScalar(u), t) {
		let e = /* @__PURE__ */ new Map(), t = [];
		o.traverse((n) => {
			if (!(n instanceof h) || !n.visible) return;
			let i = n.material, a = r.mantel && r.mantel.test(n.name) || !!r.mantelMaterial && i.name === r.mantelMaterial, o = a ? null : i, s = o ? e.get(o) : void 0;
			if (!s) {
				let t = new m({
					map: i.map,
					color: i.color.clone()
				});
				r.farger && r.farger[i.name] && t.color.set(r.farger[i.name]), a && t.color.copy(r.mantelMaterial ? new w(Hr) : fr(Hr).multiplyScalar(1.6)), jt(t), s = At(t, !0), o && e.set(o, s);
			}
			n.material = s, n instanceof qe && t.push(n);
		}), o.updateMatrixWorld(!0), t.forEach((e) => {
			let t = e.getWorldScale(new n()).x, r = new qe(e.geometry, Lr(.026 / t));
			r.bind(e.skeleton, e.bindMatrix), r.position.copy(e.position), r.quaternion.copy(e.quaternion), r.scale.copy(e.scale), e.parent.add(r);
		});
	}
	let d = N({
		grupp: new b(),
		steg() {}
	}, r.jamfor === "yngel" ? "#7a2418" : Hr, (r.jamfor, 1));
	d.grupp.userData.modell.add(o);
	let f = d.grupp;
	f.rotation.y = .45;
	let p = new Ie(o), g = /* @__PURE__ */ new Map();
	for (let e of i.animations) g.set(e.name, p.clipAction(e));
	return {
		rot: f,
		spela: (e, t) => {
			let n = r.klipp[e] || r.klipp.vilar;
			g.forEach((e, t) => {
				t !== n && e.stop();
			});
			let i = g.get(n);
			if (!i) return;
			i.play();
			let a = i.getClip().duration, o = t / 1e3;
			i.time = e === "dör" || e === "träffad" || e === "anfaller" ? Math.min(o, a - .001) : o % a, p.update(0);
		}
	};
}
Object.keys(Rr).forEach((e) => {
	let t = Rr[e];
	for (let [r, i] of [["mellan", !1], ["nara", !0]]) for (let a of [
		"idag",
		"orig",
		"stil"
	]) {
		let o = document.getElementById(`s9-${e}-${r}-${a}`);
		if (!o) continue;
		let s = i ? 200 : 110, c = D(o, s, s, i ? 62.4 : 26, new n(0, i ? .8 : .6, 0)), l = document.getElementById(`s9-${e}-fas`);
		if (a === "idag") {
			let { fig: e } = Ur(t.jamfor);
			e.grupp.rotation.y = .45, c.scen.add(e.grupp);
			let n = e.grupp.userData.modell;
			c.rita = (t) => {
				let { namn: r, f: a } = Vr(t);
				if (l && !i && l.textContent !== r && (l.textContent = r), n.position.set(0, ut, 0), n.rotation.set(0, 0, 0), e.steg(t, !1), r === "anfaller" && _r(n, "anfall", a, t), r === "träffad" && _r(n, "traffad", a, t), r === "söker" && _r(n, "sok", a, t), r === "dör") {
					let t = 1 - (1 - Math.min(1, a * 1.6)) ** 3;
					e.dor ? e.dor(Math.min(1, a * 1.6)) : (n.rotation.x += t * Math.PI * .48, n.position.y += t * .2);
				} else e.dor && e.dor(0);
			};
		} else Wr(e, a === "stil").then((e) => {
			e ? (c.scen.add(e.rot), c.rita = (t) => {
				let { namn: n, ms: r } = Vr(t);
				e.spela(n, r);
			}) : o.replaceWith(Object.assign(document.createElement("p"), {
				className: "saknas",
				textContent: "Modellen finns inte här (se docs/fria-modeller.md)."
			}));
		});
	}
});
for (let e of [!1, !0]) {
	let t = document.getElementById(e ? "s10efter" : "s10fore");
	if (t) {
		let r = D(t, 640, 150, 29.9, new n(0, .6, 0)), i = [];
		Vt.forEach(([t, , n], a) => {
			let o = e ? Ht(n, H[a]) : N(P(t, H[a]), H[a]);
			o.grupp.position.set((a - 2.5) * 1.25, 0, -(a - 2.5) * 1.25), o.grupp.rotation.y = .45, r.scen.add(o.grupp), i.push(o);
		}), r.rita = (e) => i.forEach((t) => t.steg(e, !1));
	}
}
Vt.forEach(([e, , t], r) => {
	for (let i of [!1, !0]) {
		let a = document.getElementById(`s10-${e}-${i ? "efter" : "fore"}`);
		if (!a) continue;
		let o = D(a, 170, 190, 65, new n(0, .85, 0)), s = i ? Ht(t, H[r]) : N(P(e, H[r]), H[r]);
		s.grupp.rotation.y = .45, o.scen.add(s.grupp), o.rita = (e) => s.steg(e, !1);
	}
});
for (let e of [!1, !0]) {
	let t = document.getElementById(e ? "s11efter" : "s11fore");
	if (!t) continue;
	let r = D(t, 560, 150, 29.9, new n(0, .6, 0)), i = [];
	Xt.forEach(([t, , n], a) => {
		let o = e ? Zt(n) : N(xt(t), "#7a2418");
		o.grupp.position.set((a - 2) * 1.35, 0, -(a - 2) * 1.35), o.grupp.rotation.y = .45, r.scen.add(o.grupp), i.push(o);
	}), r.rita = (e) => i.forEach((t) => t.steg(e, !1));
}
Xt.forEach(([e, , t]) => {
	for (let r of [!1, !0]) {
		let i = document.getElementById(`s11-${e}-${r ? "efter" : "fore"}`);
		if (!i) continue;
		let a = D(i, 170, 190, 62.4, new n(0, .75, 0)), o = r ? Zt(t) : N(xt(e), "#7a2418");
		o.grupp.rotation.y = .45, a.scen.add(o.grupp), a.rita = (e) => o.steg(e, !1);
	}
});
for (let [e, t] of [
	["s12klass-idag", 0],
	["s12klass-egna", 1],
	["s12klass-mork", 2]
]) {
	let r = document.getElementById(e);
	if (!r) continue;
	let i = D(r, 640, 150, 29.9, new n(0, .6, 0)), a = [];
	Vt.forEach(([e, , n], r) => {
		let o = t === 0 ? N(P(e, H[r]), H[r]) : t === 1 ? Ht(n, H[r]) : rn(n, H[r]);
		o.grupp.position.set((r - 2.5) * 1.25, 0, -(r - 2.5) * 1.25), o.grupp.rotation.y = .45, i.scen.add(o.grupp), a.push(o);
	}), i.rita = (e) => a.forEach((t) => t.steg(e, !1));
}
for (let [e, t] of [
	["s12var-idag", 0],
	["s12var-egna", 1],
	["s12var-mork", 2]
]) {
	let r = document.getElementById(e);
	if (!r) continue;
	let i = D(r, 640, 170, 29.9, new n(0, .7, 0)), a = [];
	Xt.forEach(([e, , n], r) => {
		let o = t === 0 ? N(xt(e), "#7a2418") : t === 1 ? Zt(n) : an(e, n);
		o.grupp.position.set((r - 2) * 1.5, 0, -(r - 2) * 1.5), o.grupp.rotation.y = .45, i.scen.add(o.grupp), a.push(o);
	}), i.rita = (e) => a.forEach((t) => t.steg(e, !1));
}
Vt.forEach(([e, , t], r) => {
	let i = document.getElementById(`s12-${e}`);
	if (!i) return;
	let a = D(i, 150, 180, 62.4, new n(0, .85, 0)), o = rn(t, H[r]);
	o.grupp.rotation.y = .45, a.scen.add(o.grupp), a.rita = (e) => o.steg(e, !1);
}), Xt.forEach(([e, , t]) => {
	let r = document.getElementById(`s12-${e}`);
	if (!r) return;
	let i = D(r, 150, 180, 52, new n(0, .95, 0)), a = an(e, t);
	a.grupp.rotation.y = .45, i.scen.add(a.grupp), i.rita = (e) => a.steg(e, !1);
});
function Gr(e) {
	e.traverse((e) => {
		e instanceof h && (e.userData.kontur ? e.material = dr : e.material instanceof m && (e.material = At(e.material, !0)));
	});
}
var Kr = {
	idag: "I dag: figurerna som de är i spelet.",
	A: "A: dagens figurer med kantljus, tjockare kontur, mättare färg och större kännetecken. Den egna vandraren (längst till vänster) har ljuspölen.",
	B: "B: egna figurer, omritade med spelets teknik.",
	C: "C: egna figurer, mörkare: längre, smalare, blekare och trasigare, och varelserna med tänder, taggar och klor.",
	D: "D: fria modeller (KayKit och Quaternius) med spelets stil. Bara Legoknekten, Tjuven, Ormtjusaren och det långa väsande finns som modeller; de andra står som i dag, gråa. Modellerna har inte vandrarens färg utom Legoknekten."
}, qr = {
	legoknekt: "knightA",
	tjuv: "rogue",
	ormtjusare: "mage",
	yngel: "snake"
}, Jr = document.getElementById("s0vag");
if (Jr) {
	let e = D(Jr, 1e3, 380, 39, new n(-.3, .7, -.3)), t = new b();
	e.scen.add(t);
	let r = [], i = 0, a = (e) => new n((e - 2.5) * 2.1 + 1.6, 0, -(e - 2.5) * 2.1 + 1.6), o = (e) => new n((e - 2) * 2.6 - 2.2, 0, -(e - 2) * 2.6 - 2.2), s = (e) => e.traverse((e) => {
		if (e instanceof h && e.material instanceof m) {
			let t = e.material.clone(), n = t.color.getHSL({
				h: 0,
				s: 0,
				l: 0
			}).l;
			t.color.setHSL(0, 0, n * .7), t.transparent = !0, t.opacity = .55, e.material = t;
		}
	}), c = (e, n) => {
		e.grupp.position.copy(n), e.grupp.rotation.y = .45, t.add(e.grupp), r.push(e);
	}, l = (e) => {
		i++;
		let n = i;
		t.clear(), r = [], document.querySelectorAll("[data-vag]").forEach((t) => t.classList.toggle("aktiv", t.dataset.vag === e));
		let l = document.getElementById("s0vagtext");
		l && (l.textContent = Kr[e]), Vt.forEach(([t, , r], o) => {
			let l = H[o], u = null;
			if (e === "idag") {
				let e = N(P(t, l), l);
				u = {
					grupp: e.grupp,
					steg: (t) => e.steg(t + o * 300, !1)
				};
			} else if (e === "A") {
				let e = Z(t, l, {
					efter: !0,
					egen: o === 0 ? 1 : void 0
				});
				u = {
					grupp: e.rot,
					steg: (t) => e.figur.steg(t + o * 300, !1)
				};
			} else if (e === "B") {
				let e = Ht(r, l);
				u = {
					grupp: e.grupp,
					steg: (t) => e.steg(t, !1)
				};
			} else if (e === "C") {
				let e = rn(r, l);
				u = {
					grupp: e.grupp,
					steg: (t) => e.steg(t, !1)
				};
			} else if (e === "D") {
				let e = qr[t];
				if (e) Wr(e, !0).then((e) => {
					e && n === i && c({
						grupp: e.rot,
						steg: (t) => e.spela("vilar", t)
					}, a(o));
				});
				else {
					let e = N(P(t, l), l);
					s(e.grupp), u = {
						grupp: e.grupp,
						steg: (t) => e.steg(t + o * 300, !1)
					};
				}
			}
			u && c(u, a(o));
		}), Xt.forEach(([t, , r], a) => {
			let l = null;
			if (e === "idag" || e === "A" || e === "D" && !qr[t]) {
				let n = N(xt(t), "#7a2418");
				e === "A" && Gr(n.grupp), e === "D" && s(n.grupp), l = {
					grupp: n.grupp,
					steg: (e) => n.steg(e + a * 400, !1)
				};
			} else if (e === "B") {
				let e = Zt(r);
				l = {
					grupp: e.grupp,
					steg: (t) => e.steg(t, !1)
				};
			} else if (e === "C") {
				let e = an(t, r);
				l = {
					grupp: e.grupp,
					steg: (t) => e.steg(t, !1)
				};
			} else e === "D" && Wr(qr[t], !0).then((e) => {
				e && n === i && c({
					grupp: e.rot,
					steg: (t) => e.spela("vilar", t)
				}, o(a));
			});
			l && c(l, o(a));
		});
	};
	e.rita = (e) => r.forEach((t) => t.steg(e)), document.querySelectorAll("[data-vag]").forEach((e) => e.addEventListener("click", (t) => {
		t.target.tagName !== "A" && (l(e.dataset.vag), e.classList.contains("vag") && document.getElementById("s0vag")?.scrollIntoView({
			behavior: "smooth",
			block: "center"
		}));
	})), l("C");
}
Pe();
