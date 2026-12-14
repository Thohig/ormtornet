import { $ as e, A as t, At as n, B as r, C as i, Ct as a, D as o, Dt as s, E as c, Et as l, F as u, G as d, H as f, I as p, J as m, K as h, L as g, M as _, N as v, O as ee, Ot as y, P as te, Q as ne, R as re, S as b, St as ie, T as ae, Tt as oe, U as se, V as ce, W as le, X as ue, Y as de, Z as fe, _ as x, _t as pe, a as me, at as he, b as ge, bt as _e, c as S, ct as ve, d as ye, dt as be, et as xe, f as Se, ft as Ce, g as C, gt as we, h as Te, ht as Ee, i as De, it as Oe, j as ke, k as Ae, kt as w, l as je, lt as Me, m as T, mt as Ne, n as Pe, nt as Fe, o as Ie, ot as Le, p as Re, pt as ze, q as E, r as D, rt as Be, s as Ve, st as He, t as Ue, tt as We, u as Ge, ut as Ke, v as qe, vt as Je, w as Ye, wt as Xe, x as O, xt as Ze, y as Qe, yt as k, z as A } from "./scen.js";
// \0rolldown/runtime.js
var $e = Object.defineProperty, et = (e, t) => {
	let n = {};
	for (var r in e) $e(n, r, {
		get: e[r],
		enumerable: !0
	});
	return t || $e(n, Symbol.toStringTag, { value: "Module" }), n;
}, tt = /* @__PURE__ */ new Map();
function j(e, t = {}) {
	let n = new T(e), r = n.getHexString() + JSON.stringify(t), i = tt.get(r);
	return i || (i = new E({
		color: n,
		flatShading: !0,
		emissive: t.emissive ?? 0,
		transparent: t.opacity !== void 0,
		opacity: t.opacity ?? 1,
		side: t.opacity === void 0 ? 0 : 2
	}), nt(i), tt.set(r, i)), i;
}
function nt(e) {
	e.onBeforeCompile = (e) => {
		e.fragmentShader = e.fragmentShader.replace("#include <opaque_fragment>", "{\n        vec3 mV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);\n        float mKant = clamp(dot(normal, mV), 0.0, 1.0);\n        float mUpp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));\n        outgoingLight *= mix(0.3, 1.0, smoothstep(0.12, 0.6, mKant));\n        outgoingLight *= 1.0 - 0.4 * clamp(-mUpp, 0.0, 1.0);\n        outgoingLight += diffuseColor.rgb * 0.28 * smoothstep(0.45, 0.9, mUpp);\n      }\n      #include <opaque_fragment>");
	}, e.customProgramCacheKey = () => "malad";
}
var rt = new h({
	color: 1446156,
	side: 1
});
rt.onBeforeCompile = (e) => {
	e.vertexShader = e.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n	transformed += normalize(normal) * 0.016;");
};
function it(e) {
	let t = [];
	e.traverse((e) => {
		e instanceof d && e.material instanceof E && !e.material.transparent && t.push(e);
	}), t.forEach((e) => {
		let t = new d(e.geometry, rt);
		t.userData.kontur = !0, e.add(t);
	});
}
function at(e) {
	let t = "lys" + new T(e).getHexString(), n = tt.get(t);
	return n || (n = new h({ color: e }), tt.set(t, n)), n;
}
function ot(e, t) {
	return new T(e).multiplyScalar(t);
}
var st = /* @__PURE__ */ new Map();
function M(e, t) {
	let n = st.get(e);
	return n || (n = t(), n.name = e, st.set(e, n)), n;
}
function N(e, t, n, r, i = 6) {
	return M(e, () => {
		let e = new x(t, n, r, i);
		return e.translate(0, -r / 2, 0), e;
	});
}
function P(e, t, n = 0, r = 0, i = 0) {
	let a = new d(e, t);
	return a.position.set(n, r, i), a.castShadow = !0, a;
}
function F(e, t, n = 1) {
	let r = new O(), i = new O();
	i.add(P(M("sockel", () => new x(.45, .5, .09, 24)), j(3880755), 0, .045, 0)), i.add(P(M("sockelkant", () => new x(.505, .505, .035, 24)), j(t), 0, .03, 0)), i.add(P(M("sockeltopp", () => new x(.44, .44, .012, 24)), j(4866100), 0, .093, 0)), i.scale.setScalar(Math.max(.85, Math.min(1.6, n))), i.children.forEach((e) => e.receiveShadow = !0);
	let a = new O();
	return a.add(e.grupp), a.position.y = ct, r.add(i, a), r.userData.modell = a, it(r), {
		grupp: r,
		steg: e.steg,
		dor: e.dor
	};
}
var ct = .1, lt = 14995378, ut = 3025446, dt = 7032622, ft = 10132114, pt = 15326400, mt = {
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
}, ht = {
	topp: .17,
	botten: .3,
	nere: .44,
	lut: 0,
	kappa: .5,
	axel: .21
}, gt = 1.08, _t = 1.29;
function I(e, t, n = [], r) {
	let i = (e) => r || e, a = {
		...ht,
		...mt[e]
	}, o = new O(), s = j(t), c = j(ot(t, .5)), u = [-.11, .11].map((e) => {
		let t = P(N("ben", .075, .07, .46), j(ut), e, .46, 0);
		return o.add(t), t;
	}), d = new O();
	o.add(d), d.rotation.x = a.lut, d.position.z = -Math.sin(a.lut) * .46;
	let f = gt - a.nere, p = `torso${a.topp}|${a.botten}|${a.nere}`;
	d.add(P(M(p, () => new x(a.topp, a.botten, f, 8)), s, 0, a.nere + f / 2, 0)), d.add(P(M("hals", () => new x(.07, .08, .1, 6)), j(lt), 0, 1.1, 0)), d.add(P(M("stortHuvud", () => new b(.2, 1)), j(lt), 0, _t, 0)), [-1, 1].forEach((e) => d.add(P(M("vandraröga", () => new S(.045, .05, .04)), j(1709072), e * .075, 1.27, .18))), d.add(P(M("mantel" + a.topp, () => new x(.15, a.topp + .16, .17, 9)), s, 0, 1.04, 0));
	let m = null;
	if (a.kappa > 0) {
		let e = a.kappa;
		m = P(M("kappa" + e, () => {
			let t = new S(.44, e, .035);
			return t.translate(0, -e / 2, 0), t;
		}), s, 0, 1.04, -a.topp - .04), m.rotation.x = .3, d.add(m);
	}
	let [h, g] = [1, -1].map((e) => {
		let t = new O();
		return t.position.set(e * a.axel, 1.02, 0), t.rotation.z = e * .22, t.add(P(N("arm", .05, .045, .42, 5), s)), t.add(P(M("hand", () => new b(.055, 0)), j(lt), 0, -.44, 0)), d.add(t), t;
	}), _ = 0, v = (e, t) => {
		d.add(P(M("brätte" + e, () => new x(e, e, .03, 10)), j(t), 0, 1.44, 0)), d.add(P(M("kulle", () => new x(.15, .19, .2, 8)), j(t), 0, 1.55, 0));
	}, ee = (e) => {
		let t = P(M("storHuva", () => new C(.25, .44, 8)), e, 0, 1.49, -.05);
		t.rotation.x = -.28, d.add(t);
	}, y = (e, t) => {
		let n = P(M("stav" + e, () => new x(.025, .03, e, 5)), j(dt), 0, -.44 + e * .4, .05);
		h.add(n), t && (t.position.set(0, -.44 + e * .9, .05), h.add(t)), _ = -.2;
	};
	switch (e) {
		case "legoknekt": {
			let e = j(ft);
			d.add(P(M("storHjälm", () => new k(.23, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2)), e, 0, 1.3, 0)), d.add(P(M("hjälmkant", () => new x(.245, .245, .04, 9)), e, 0, 1.31, 0)), d.add(P(M("näsa", () => new S(.035, .13, .03)), e, 0, 1.26, .22)), [-1, 1].forEach((t) => {
				let n = P(M("axelskydd", () => new k(.14, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2)), e, t * .27, 1.02, 0);
				n.rotation.z = -t * .35, d.add(n);
			});
			let t = P(M("sköld", () => new x(.28, .28, .05, 8)), j(i(8018482)), -.42, .78, .06);
			t.rotation.z = Math.PI / 2, d.add(t), d.add(P(M("buckla", () => new b(.06, 0)), e, -.46, .78, .06)), h.add(P(M("svärd", () => new S(.04, .55, .06)), e, 0, -.64, .08));
			break;
		}
		case "tjuv":
			ee(j(i(2763312))), d.add(P(M("säck", () => new b(.17, 0)), j(6968372), .1, .78, -.3)), h.add(P(M("dolk", () => new S(.03, .22, .05)), j(ft), 0, -.52, .06));
			break;
		case "ortkvinna":
			ee(c), y(1.35, P(M("blomma", () => new b(.08, 0)), j(i(14708912)))), d.add(P(M("korg", () => new x(.14, .1, .15, 8)), j(9071162), -.36, .62, .1));
			break;
		case "kartritare": {
			ee(c);
			let e = j(i(pt));
			d.add(P(M("koger", () => new x(.13, .11, .42, 8)), j(8018484), 0, .86, -.27)), [
				[-.06, .02],
				[.05, .05],
				[0, -.05]
			].forEach(([t, n], r) => {
				let i = P(M("ryggrulle", () => new x(.045, .045, .5, 7)), e, t, 1.05 + r * .03, -.27 + n);
				i.rotation.z = t * 2, d.add(i);
			});
			let t = P(M("rulle", () => new x(.055, .055, .44, 8)), e, 0, -.46, .08);
			t.rotation.z = Math.PI / 2, h.add(t), _ = -.6;
			break;
		}
		case "ormtjusare": {
			let e = j(14273966), t = P(M("turban", () => new l(.17, .08, 6, 12)), e, 0, 1.42, 0);
			t.rotation.x = Math.PI / 2, d.add(t), d.add(P(M("turbantopp", () => new k(.17, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2)), e, 0, 1.44, 0));
			let n = P(M("axelorm", () => new l(.23, .05, 5, 14)), j(i(7176256)), 0, 1.1300000000000001, 0);
			n.rotation.x = Math.PI / 2, d.add(n);
			let r = P(M("flöjt", () => new x(.025, .025, .36, 6)), j(dt), 0, -.48, .1);
			r.rotation.x = Math.PI / 2, h.add(r), _ = -.9;
			break;
		}
		case "pilgrim":
			v(.4, i(3814704)), y(1.7, P(M("kalebass", () => new b(.09, 0)), j(10119738)));
			break;
		default: ee(c);
	}
	return n.forEach((e) => vt(d, e, a.topp - ht.topp)), {
		grupp: o,
		steg(e, t) {
			let n = t ? Math.sin(e / 115) : 0;
			u[0].rotation.x = n * .6, u[1].rotation.x = -n * .6, g.rotation.x = n * .5, h.rotation.x = _ + (_ ? n * .15 : -n * .5), d.position.y = t ? Math.abs(n) * .04 : Math.sin(e / 700) * .01, m && (m.rotation.x = .3 + (t ? .15 + Math.abs(n) * .12 : Math.sin(e / 900) * .02));
		}
	};
}
function vt(e, t, n = 0) {
	let r = (t, r, i, a, o = 0, s = 0, c = 0) => {
		t.position.set(r, i, a + Math.sign(a) * n), t.rotation.set(o, s, c), e.add(t);
	};
	switch (t) {
		case "rep":
			r(P(M("repring", () => new l(.1, .03, 4, 10)), j(10123850)), -.27, .6, .06, 0, Math.PI / 2, 0);
			break;
		case "amulett":
			r(P(M("amulett", () => new Fe(.06, 0)), j(6271136, { emissive: 666148 })), 0, .9, .23);
			break;
		case "veke":
			r(P(M("veke", () => new x(.02, .02, .16, 5)), j(15788760)), .16, .6, .25, 0, 0, .4);
			break;
		case "skold":
			r(P(M("ryggsköld", () => new x(.24, .24, .05, 8)), j(6967344)), 0, .86, -.3, Math.PI / 2, 0, 0);
			break;
		case "vaska":
			r(P(M("väska", () => new S(.12, .18, .2)), j(8018484)), .3, .56, 0);
			break;
		case "kompass":
			r(P(M("kompass", () => new x(.06, .06, .025, 10)), j(13214287)), 0, .62, .27, Math.PI / 2, 0, 0);
			break;
		case "rokpulver":
			r(P(M("pung", () => new b(.07, 0)), j(9079434)), -.24, .55, .14);
			break;
		case "spegel":
			r(P(M("skärva", () => new a(.07, 0)), j(14214898, { emissive: 1713712 })), .2, .66, .22);
			break;
		case "kastkniv":
			r(P(M("kniv", () => new S(.03, .2, .04)), j(ft)), -.12, .6, .27, 0, 0, .5);
			break;
		case "benlur":
			r(P(M("benlur", () => new l(.09, .025, 5, 10, Math.PI)), j(15261900)), -.22, .62, .18, 0, 0, .6);
			break;
		case "flojt":
			r(P(M("flöjt", () => new x(.025, .025, .36, 6)), j(dt)), .08, .95, -.27, 0, 0, .8);
			break;
		case "timglas": {
			let e = new O(), t = j(15261900), n = M("timglaskon", () => new C(.05, .07, 6)), i = P(n, t, 0, .035, 0);
			i.rotation.x = Math.PI, e.add(i, P(n, t, 0, -.035, 0)), r(e, -.28, .62, .06);
			break;
		}
		case "svart_parla":
			r(P(M("pärla", () => new k(.055, 10, 8)), j(1381658)), .1, .88, .23);
			break;
		case "mynt_hal":
			r(P(M("myntring", () => new l(.05, .02, 4, 10)), j(15251530)), -.1, .88, .23);
			break;
		case "rostkrona": {
			let e = new O(), t = j(10506797);
			e.add(P(M("kronring", () => new x(.15, .16, .08, 8, 1, !0)), t));
			for (let n = 0; n < 5; n++) {
				let r = n / 5 * Math.PI * 2;
				e.add(P(M("kronudd", () => new C(.03, .08, 4)), t, Math.sin(r) * .15, .08, Math.cos(r) * .15));
			}
			r(e, 0, 1.46, 0);
			break;
		}
	}
}
function L(e) {
	return 1 - (1 - Math.min(1, Math.max(0, e))) ** 3;
}
function yt(e, t) {
	switch (e) {
		case "krypare": return bt(t);
		case "yngel": return xt(t);
		case "fjallvakt": return St(t);
		case "gallgast": return Ct(t);
		case "benvaktare": return wt(t);
	}
	return null;
}
function bt(e) {
	let t = new O(), n = j(e || 14209215), r = P(M("kryparkropp", () => new k(.5, 10, 6)), n, 0, .26, 0);
	r.scale.set(.75, .38, 1), t.add(r);
	let i = P(M("kryparhuvud", () => new k(.2, 8, 6)), n, 0, .24, .5);
	i.scale.set(1, .65, 1), t.add(i);
	let a = [];
	return [-1, 1].forEach((e) => {
		for (let r = 0; r < 3; r++) {
			let i = P(N("kryparben", .035, .03, .56, 4), n, e * .3, .32, -.28 + r * .27);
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
			let t = L(e);
			r.position.y = .26 - .15 * t, i.position.y = .24 - .14 * t, a.forEach(({ b: e, s: n }) => {
				e.position.y = .32 - .15 * t, e.rotation.x = 0, e.rotation.z = n * (.95 + 1.7 * t);
			});
		}
	};
}
function xt(e) {
	let t = new O(), n = j(e || 7176256), r = new Se([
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
	].map(([e, t, n]) => new w(e, t, n))), i = new O();
	t.add(i), i.add(P(M("yngel", () => new s(r, 48, .1, 7)), n));
	let a = new O();
	a.position.set(.1, 1.1, .2);
	let o = P(M("yngelhuvud", () => new k(.16, 8, 6)), n);
	return o.scale.set(1, .72, 1.45), a.add(o), [-1, 1].forEach((e) => a.add(P(M("öga", () => new k(.035, 6, 4)), at(16763955), e * .09, .05, .14))), i.add(a), {
		grupp: t,
		steg(e) {
			i.rotation.y = Math.sin(e / 650) * .25, a.position.y = 1.1 + Math.sin(e / 400) * .04;
		},
		dor(e) {
			let t = L(e);
			i.scale.y = 1 - .8 * t, a.rotation.x = 1.1 * t;
		}
	};
}
function St(e) {
	let t = new O(), n = new T(e || 6457727), r = j(n), i = j(n.clone().multiplyScalar(.64)), a = j(ft), o = [-.14, .14].map((e) => {
		let n = P(N("vaktben", .1, .09, .55), i, e, .55, 0);
		return t.add(n), n;
	}), s = new O();
	t.add(s), s.add(P(M("vakttorso", () => new x(.26, .34, .8, 8)), r, 0, .95, 0));
	for (let e = 0; e < 3; e++) for (let t = 0; t < 4; t++) {
		let n = P(M("fjäll", () => new C(.07, .1, 4)), i, -.15 + t * .1 + e % 2 * .05, 1.18 - e * .15, .27 - e * .012);
		n.rotation.x = Math.PI, s.add(n);
	}
	s.add(P(M("vakthjälm", () => new x(.17, .2, .3, 8)), a, 0, 1.52, 0)), s.add(P(M("vaktkam", () => new S(.04, .12, .34)), r, 0, 1.72, 0)), [-1, 1].forEach((e) => s.add(new d(M("vaktöga", () => new S(.06, .03, .02)), at(16763972)).translateX(e * .07).translateY(1.53).translateZ(.2)));
	let c = P(M("vaktsköld", () => new S(.62, .86, .07)), i, -.05, .92, .42);
	s.add(c);
	let l = P(M("spjut", () => new x(.025, .025, 2, 5)), j(dt), .4, 1, .15);
	s.add(l);
	let u = P(M("udd", () => new C(.06, .22, 5)), a, .4, 2.1, .15);
	return s.add(u), {
		grupp: t,
		steg(e, t) {
			let n = t ? Math.sin(e / 140) : 0;
			o[0].rotation.x = n * .45, o[1].rotation.x = -n * .45, s.position.y = t ? Math.abs(n) * .03 : 0, c.position.z = .42 + Math.sin(e / 900) * .02;
		},
		dor(e) {
			let n = L(e);
			t.rotation.x = -n * Math.PI * .47, t.position.y = n * .25, c.position.set(-.05 - .55 * n, .92, .42 - .64 * n), c.rotation.z = .4 * n;
		}
	};
}
function Ct(e) {
	let t = new O(), n = new O();
	t.add(n);
	let r = j(e || 9095039, {
		opacity: .72,
		emissive: 1718808
	}), i = null;
	n.add(P(M("gastkåpa", () => new C(.42, 1.25, 9, 1, !0)), r, 0, .72, 0)), n.add(P(M("gasthuvud", () => new b(.18, 1)), r, 0, 1.45, 0)), [-1, 1].forEach((e) => n.add(new d(M("gastöga", () => new k(.035, 6, 4)), at(14221232)).translateX(e * .07).translateY(1.47).translateZ(.15)));
	let a = [-1, 1].map((e) => {
		let t = P(N("gastarm", .05, .03, .55, 5), r, e * .24, 1.15, .05);
		return t.rotation.x = -.9, n.add(t), t;
	});
	for (let e = 0; e < 7; e++) {
		let t = e / 7 * Math.PI * 2, i = P(M("trasa", () => new he(.16, .3)), r, Math.sin(t) * .4, .02, Math.cos(t) * .4);
		i.rotation.y = t, n.add(i);
	}
	return {
		grupp: t,
		steg(e) {
			n.position.y = .12 + Math.sin(e / 500) * .07, a.forEach((t, n) => t.rotation.x = -.9 + Math.sin(e / 420 + n) * .12);
		},
		dor(e) {
			i || (i = r.clone(), n.traverse((e) => {
				e instanceof d && e.material === r && (e.material = i);
			}));
			let t = L(e);
			n.position.y = .12 + t * .9, i.opacity = .72 * (1 - t), n.traverse((e) => {
				e instanceof d && e.material !== i && (e.visible = t < .5);
			});
		}
	};
}
function wt(e) {
	let t = new O(), n = j(e || 15261900), r = new O();
	t.add(r);
	let i = null;
	for (let e = 0; e < 8; e++) r.add(P(M("kota", () => new b(.065, 0)), n, 0, .55 + e * .12, -.08));
	for (let e = 0; e < 4; e++) {
		let t = .26 - e * .02, i = P(M("revben" + e, () => new l(t, .025, 4, 12, Math.PI * 1.3)), n, 0, .85 + e * .13, -.08);
		i.rotation.set(Math.PI / 2, 0, Math.PI * .5 - Math.PI * .65), r.add(i);
	}
	let a = P(M("skalle", () => new b(.17, 1)), n, 0, 1.58, 0);
	a.scale.set(1, 1.05, 1.2), r.add(a), r.add(P(M("käke", () => new S(.18, .06, .16)), n, 0, 1.44, .05)), [-1, 1].forEach((e) => r.add(new d(M("benöga", () => new k(.035, 6, 4)), at(16743002)).translateX(e * .07).translateY(1.6).translateZ(.17)));
	let o = [-1, 1].map((e) => {
		let t = P(N("benarm", .035, .025, .75, 5), n, e * .3, 1.28, 0);
		return t.rotation.z = e * .25, r.add(t), t;
	}), s = [-.12, .12].map((e) => {
		let r = P(N("benlår", .04, .035, .56, 5), n, e, .56, 0);
		return t.add(r), r;
	});
	return {
		grupp: t,
		steg(e, t) {
			let n = t ? Math.sin(e / 130) : 0;
			s[0].rotation.x = n * .5, s[1].rotation.x = -n * .5, r.rotation.z = Math.sin(e / 800) * .04, o.forEach((t, n) => t.rotation.x = -.3 + Math.sin(e / 600 + n * 2) * .15);
		},
		dor(e) {
			i || (i = [...r.children, ...s].map((e) => ({
				o: e,
				p: e.position.clone(),
				r: e.rotation.clone()
			}))), r.rotation.z = 0, i.forEach(({ o: t, p: n, r }, i) => {
				let a = L(e * 1.4 - n.y / 1.7 * .4), o = i * 2.39;
				t.position.set(n.x + Math.cos(o) * .22 * a, n.y + (.06 + i % 3 * .04 - n.y) * a, n.z + Math.sin(o) * .22 * a), t.rotation.set(r.x + Math.PI / 2 * a, r.y + o * a, r.z + .6 * Math.sin(o) * a);
			});
		}
	};
}
var Tt = {
	0: [4200, .018],
	1: [3e3, .03],
	2: [1700, .05],
	[-1]: [3600, .022]
}, Et = 3500;
function Dt() {
	let e = new O(), t = j(4873774), n = j(9079378), r = (e) => .03 + Math.max(0, .47 * (.92 - e)), i = (e) => {
		let t = .98 - .62 * e, n = Math.PI * .25 + e * 2 * Math.PI * 2;
		return new w(Math.sin(n) * t, r(t) + .12, Math.cos(n) * t);
	}, a = new Se(Array.from({ length: 40 }, (e, t) => i(t / 39))), o = (e) => .2 + .8 * Math.sin(Math.min(1, e * 1.6) * Math.PI * .5) - .15 * Math.max(0, e - .8) / .2, c = new O();
	e.add(c), c.add(P(M("ormkropp", () => {
		let e = new s(a, 180, .13, 8), t = e.attributes.position, n = new w();
		for (let e = 0; e <= 180; e++) {
			let r = a.getPointAt(e / 180), i = o(e / 180);
			for (let a = 0; a <= 8; a++) {
				let o = e * 9 + a;
				n.fromBufferAttribute(t, o).sub(r).multiplyScalar(i), n.y *= .8, t.setXYZ(o, r.x + n.x, r.y + n.y, r.z + n.z);
			}
		}
		return e.computeVertexNormals(), e;
	}), t));
	for (let e = 3; e < 34; e++) {
		let t = e / 38, r = a.getPointAt(t), i = P(M("ormkam", () => new C(.045, .09, 4)), n, r.x, r.y + .1 * o(t), r.z);
		i.rotation.y = t * 9, c.add(i);
	}
	let l = a.getPointAt(1), u = new w(Math.SQRT1_2, 0, Math.SQRT1_2), f = l.clone().addScaledVector(u, .12), p = new O();
	p.position.copy(f), p.rotation.y = Math.PI / 4, e.add(p);
	let m = P(M("ormhals", () => {
		let e = new x(.1, .11, 1, 8);
		return e.translate(0, .5, 0), e;
	}), t);
	m.position.copy(l), e.add(m);
	let h = new w(0, 1, 0), g = new w(), _ = P(M("ormskalle", () => new k(.2, 10, 7)), t, 0, .04, .16);
	_.scale.set(1, .55, 1.45), p.add(_);
	let v = new O();
	v.position.set(0, -.02, .02);
	let ee = P(M("ormkäke", () => {
		let e = new S(.24, .05, .36);
		return e.translate(0, 0, .18), e;
	}), n);
	v.add(ee), p.add(v);
	let y = P(M("ormtunga", () => {
		let e = new S(.03, .012, .22);
		return e.translate(0, 0, .11), e;
	}), at(11545130), 0, .01, .38);
	y.visible = !1, p.add(y);
	let te = [], ne = [];
	return [-1, 1].forEach((e) => {
		let t = e * .13, n = .24, r = P(M("ormlock", () => new S(.09, .02, .05)), j(1910292), t, .1, n);
		r.rotation.y = e * .4, te.push(r);
		let i = new d(M("ormöga", () => new k(.055, 8, 6)), at(16769354));
		i.position.set(t, .11, n), i.scale.set(1, .7, 1), i.visible = !1, ne.push(i), p.add(r, i);
	}), it(e), {
		grupp: e,
		steg(e, t, n) {
			let [r, i] = Tt[t] || Tt[-1], a = Math.sin(e / r * Math.PI * 2);
			c.scale.set(1 + a * i, 1 + a * i * 1.6, 1 + a * i);
			let o = t === 2 ? Math.sin(e / 380) * .06 : 0, s = n / Et, d = s < 1 ? L(s * 7) * (1 - L((s - .75) * 4)) : 0;
			p.position.copy(f).addScaledVector(u, d * .15), p.position.y += .03 * a + d * .85, p.rotation.set(-.35 * d + o * .5, Math.PI / 4 + o, 0), g.copy(p.position).sub(l), m.scale.set(1, g.length(), 1), m.quaternion.setFromUnitVectors(h, g.normalize()), v.rotation.x = .55 * d, y.visible = d > .5 && Math.floor(e / 140) % 2 == 0;
			let _ = d > .15;
			te.forEach((e) => e.visible = !_), ne.forEach((e) => e.visible = _);
		}
	};
}
// skiss/egna.ts
function Ot(e, t) {
	let n = e.clone(), r = e.onBeforeCompile;
	return n.onBeforeCompile = (n, i) => {
		r.call(e, n, i), t && (n.fragmentShader = n.fragmentShader.replace("#include <opaque_fragment>", "{\n        vec3 kV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);\n        vec3 kL = normalize((viewMatrix * vec4(-0.7, 0.45, -0.7, 0.0)).xyz);\n        float kKant = pow(1.0 - clamp(dot(normal, kV), 0.0, 1.0), 2.0);\n        outgoingLight += vec3(0.55, 0.68, 0.95) * 1.15 * kKant * clamp(dot(normal, kL) + 0.35, 0.0, 1.0);\n      }\n      #include <opaque_fragment>"));
	}, n.customProgramCacheKey = () => t ? "maladKant" : "malad", n;
}
function kt(e) {
	e.onBeforeCompile = (e) => {
		e.fragmentShader = e.fragmentShader.replace("#include <opaque_fragment>", "{\n        vec3 mV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);\n        float mKant = clamp(dot(normal, mV), 0.0, 1.0);\n        float mUpp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));\n        outgoingLight *= mix(0.3, 1.0, smoothstep(0.12, 0.6, mKant));\n        outgoingLight *= 1.0 - 0.4 * clamp(-mUpp, 0.0, 1.0);\n        outgoingLight += diffuseColor.rgb * 0.28 * smoothstep(0.45, 0.9, mUpp);\n      }\n      #include <opaque_fragment>");
	}, e.customProgramCacheKey = () => "malad";
}
var R = {
	hud: 15388590,
	morkt: 4866104,
	lader: 9069632,
	tra: 10121288,
	jarn: 11580598,
	linne: 15656140,
	ort: 6261310,
	guld: 13213760
};
function At(e) {
	let t = new E({
		color: e,
		flatShading: !0
	});
	return kt(t), t;
}
function z(e, t, n = 0, r = 0, i = 0) {
	let a = new d(e, t instanceof f ? t : At(t));
	return a.position.set(n, r, i), a.castShadow = !0, a;
}
function B(e, t = 10) {
	return new ke(e.map(([e, t]) => new y(e, t)), t);
}
function V(e, t, n, r = 8) {
	return new x(e, t, n, r);
}
function H(e, t = 10) {
	return new k(e, t, Math.max(6, t - 3));
}
function U(e, t, n, r = .15, i = .46) {
	let a = new O();
	a.position.set(t * .22, 1.08, 0);
	let o = z(V(.06, .05, i, 6), e, 0, -i / 2, 0);
	return a.add(o), a.add(z(H(.055, 6), R.hud, 0, -i - .02, 0)), a.rotation.set(-n, 0, t * r), a;
}
function jt() {
	let e = new O();
	return e.name = "huvud", e.position.y = 1.36, e.add(z(H(.17), R.hud)), e.add(z(H(.028, 5), R.morkt, -.06, .02, .15), z(H(.028, 5), R.morkt, .06, .02, .15)), e;
}
function Mt(e, t = .56) {
	let n = new O();
	return [-1, 1].forEach((r) => {
		n.add(z(V(.075, .065, t, 6), e, r * .1, t / 2, 0)), n.add(z(new S(.13, .07, .2), R.morkt, r * .1, .035, .03));
	}), n;
}
function Nt(e) {
	let t = new O();
	t.add(Mt(R.lader)), t.add(z(B([
		[.26, .5],
		[.2, 1],
		[.16, 1.12],
		[.1, 1.16]
	]), R.jarn)), t.add(z(B([
		[.36, .42],
		[.3, .6],
		[.22, .95],
		[.17, 1.12],
		[.1, 1.16]
	], 12), e)), t.add(z(new S(.06, .4, .02), R.linne, 0, .78, .3), z(new S(.24, .06, .02), R.linne, 0, .84, .29));
	let n = jt();
	n.add(z(H(.19, 10).scale(1, .8, 1), R.jarn, 0, .06, 0)), n.add(z(V(.33, .33, .03, 14), R.jarn, 0, .04, 0)), t.add(n);
	let r = U(R.jarn, 1, .5), i = new O();
	i.position.set(0, -.5, .02), i.rotation.x = 1.2, i.add(z(new S(.05, .62, .015), 13159632, 0, .36, 0), z(new S(.2, .035, .05), R.morkt, 0, .05, 0), z(V(.025, .025, .12, 5), R.lader, 0, -.02, 0)), r.add(i);
	let a = U(R.jarn, -1, .9, .3), o = new O();
	return o.position.set(.02, -.4, .12), o.rotation.x = Math.PI / 2 - .9, o.add(z(V(.27, .27, .05, 16), e), z(V(.29, .29, .035, 16), R.tra, 0, -.01, 0), z(H(.06, 8), R.jarn, 0, .04, 0)), a.add(o), t.add(r, a), t;
}
function Pt(e) {
	let t = new O();
	t.add(Mt(R.morkt, .52));
	let n = new O();
	n.rotation.x = .18, n.position.z = -.03, t.add(n), n.add(z(B([
		[.25, .48],
		[.2, .75],
		[.16, 1],
		[.1, 1.14]
	]), 6971480)), n.add(z(V(.245, .245, .06, 10), R.lader, 0, .62, 0), z(H(.07, 6), R.lader, .17, .56, .12)), n.add(z(B([
		[.4, .55],
		[.32, .8],
		[.22, 1.06],
		[.12, 1.18]
	], 12), e));
	let r = jt();
	return r.position.y = 1.32, r.add(z(new C(.23, .42, 10, 1, !0), e, 0, .12, -.04)), r.add(z(H(.2, 10), e, 0, .02, -.04)), r.children[0].scale.setScalar(.92), n.add(r), [-1, 1].forEach((e) => {
		let t = U(6971480, e, .8, .35, .42), r = z(new S(.035, .26, .012), 13685976, 0, -.55, .12);
		r.rotation.x = 1.4, t.add(r), n.add(t);
	}), t;
}
function Ft(e) {
	let t = new O();
	t.add(z(B([
		[.42, 0],
		[.36, .25],
		[.26, .65],
		[.18, .95],
		[.1, 1.13]
	], 12), e)), t.add(z(B([
		[.36, .74],
		[.28, .92],
		[.18, 1.08],
		[.1, 1.16]
	], 12), 13153424));
	let n = z(new C(.16, .36, 3), 13153424, 0, .66, -.22);
	n.rotation.x = Math.PI + .25, t.add(n);
	let r = jt();
	r.add(z(H(.2, 10).scale(1, 1.05, .95), e, 0, .04, -.07)), r.add(z(new C(.09, .2, 4), e, 0, -.12, -.17)), t.add(r);
	let i = U(e, -1, .35, .35), a = new O();
	a.position.set(.02, -.5, .1), a.rotation.x = .35, a.add(z(V(.16, .12, .16, 10), R.tra)), a.add(z(new l(.14, .018, 4, 10, Math.PI), R.tra, 0, .08, 0));
	for (let e = 0; e < 5; e++) a.add(z(new C(.04, .16, 4), R.ort, Math.cos(e * 1.3) * .08, .13, Math.sin(e * 1.3) * .08));
	i.add(a);
	let o = U(e, 1, .4, .1), s = new O();
	s.position.set(0, -.48, .05), s.add(z(V(.028, .032, 1.5, 5), R.tra, 0, .3, 0));
	let c = z(new l(.1, .028, 4, 8, Math.PI * 1.2), R.tra, -.1, 1.05, 0);
	s.add(c);
	let u = z(new C(.06, .2, 5), R.ort, -.19, .92, 0);
	return u.rotation.x = Math.PI, s.add(u), s.rotation.x = .4, o.add(s), t.add(i, o), t;
}
function It(e) {
	let t = new O();
	t.add(Mt(4866104)), t.add(z(B([
		[.38, .28],
		[.3, .6],
		[.2, .98],
		[.15, 1.1],
		[.1, 1.15]
	], 12), e)), t.add(z(V(.255, .27, .05, 10), R.lader, 0, .78, 0)), t.add(z(new S(.1, .36, .02), R.linne, 0, .88, .22));
	let n = z(V(.08, .08, .72, 8), R.lader, 0, .95, -.27);
	n.rotation.z = .55, t.add(n, z(V(.085, .085, .06, 8), R.guld, .2, 1.24, -.27));
	let r = jt();
	r.add(z(V(.19, .2, .09, 12), 5917244, 0, .13, 0), z(V(.27, .27, .025, 12), 5917244, 0, .09, 0));
	let i = z(new C(.04, .38, 4), 15261896, .14, .28, -.05);
	i.rotation.z = -.6, r.add(i), t.add(r);
	let a = U(e, -1, .55, .25), o = new O();
	o.position.set(.05, -.38, .08), o.rotation.z = Math.PI / 2;
	for (let e = 0; e < 3; e++) o.add(z(V(.045, .045, .4, 6), [
		R.linne,
		13154448,
		R.linne
	][e], 0, 0, e * .08 - .08));
	a.add(o);
	let s = U(e, 1, .9, .2), c = z(new C(.03, .3, 4), 15788760, 0, -.55, .1);
	return c.rotation.x = 1, s.add(c), t.add(a, s), t;
}
function Lt(e) {
	let t = new O();
	[-1, 1].forEach((e) => t.add(z(B([
		[.06, 0],
		[.13, .1],
		[.12, .4],
		[.1, .56]
	], 8), R.linne, e * .11, 0, 0))), t.add(z(B([
		[.3, .5],
		[.24, .75],
		[.17, 1.02],
		[.1, 1.14]
	], 10), e)), t.add(z(V(.275, .28, .1, 10), R.guld, 0, .62, 0));
	let n = jt();
	for (let t = 0; t < 3; t++) n.add(z(new l(.17 - t * .025, .07, 6, 12), e, 0, .1 + t * .07, 0));
	n.children.slice(-3).forEach((e) => e.rotation.x = Math.PI / 2), n.add(z(H(.13, 8), e, 0, .24, 0), z(H(.04, 6), 4178080, 0, .12, .2)), t.add(n), [-1, 1].forEach((e) => t.add(U(11563070, e, 1.45, .35, .42)));
	let r = z(V(.022, .03, .44, 6), R.tra, 0, 1.26, .32);
	r.rotation.x = 1.25, t.add(r);
	let i = new O();
	i.position.set(.3, 0, .32), i.add(z(B([
		[.1, 0],
		[.15, .08],
		[.13, .2],
		[.1, .22]
	], 10), R.tra));
	let a = new Se([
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
	].map(([e, t, n]) => new w(e, t, n)));
	return i.add(z(new s(a, 16, .035, 6), 7176256)), i.add(z(H(.05, 6).scale(1, .7, 1.4), 7176256, 0, .6, .09)), t.add(i), t;
}
function Rt(e) {
	let t = new O();
	t.add(z(B([
		[.4, 0],
		[.34, .3],
		[.24, .72],
		[.17, 1],
		[.1, 1.12]
	], 12), e)), t.add(z(B([
		[.34, .8],
		[.26, .97],
		[.16, 1.1],
		[.1, 1.15]
	], 12), 9075300)), t.add(z(new S(.16, .18, .08), R.lader, -.27, .62, .05));
	let n = z(new S(.04, .7, .02), R.lader, -.05, .9, .23);
	n.rotation.z = -.55, t.add(n);
	let r = jt();
	r.add(z(V(.16, .19, .16, 12), 6969928, 0, .17, 0));
	let i = z(V(.38, .38, .03, 16), 6969928, 0, .09, 0);
	i.rotation.x = -.25, r.add(i), r.add(z(H(.06, 6).scale(1, 1, .4), 15787728, 0, .2, .17)), t.add(r), t.add(U(9075300, -1, .2, .2));
	let a = U(9075300, 1, .55, .15), o = new O();
	return o.position.set(0, -.48, .04), o.rotation.x = .55, o.add(z(V(.03, .03, 1.9, 5), R.tra, 0, .5, 0), z(H(.07, 8).scale(1, 1.3, 1), 11569728, .07, 1.18, 0)), a.add(o), t.add(a), t;
}
var zt = [
	[
		"legoknekt",
		"Legoknekten",
		Nt
	],
	[
		"tjuv",
		"Tjuven",
		Pt
	],
	[
		"ortkvinna",
		"Örtkvinnan",
		Ft
	],
	[
		"kartritare",
		"Kartritaren",
		It
	],
	[
		"ormtjusare",
		"Ormtjusaren",
		Lt
	],
	[
		"pilgrim",
		"Pilgrimen",
		Rt
	]
], W = [
	"#c0392b",
	"#2f7fd0",
	"#3fa34d",
	"#e0a030",
	"#9b59b6",
	"#e07b39"
];
function Bt(e, t) {
	let n = e(t);
	return {
		grupp: F({
			grupp: n,
			steg: () => {}
		}, t).grupp,
		steg(e) {
			n.scale.y = 1 + Math.sin(e / 700) * .012, n.rotation.z = Math.sin(e / 1300) * .02;
		}
	};
}
function Vt(e, t = .035) {
	return new d(H(t, 6), new h({ color: e }));
}
function Ht(e, t, n, r, i) {
	let a = new O(), o = (e, t, n, r) => {
		let a = z(V(r, n, e.distanceTo(t), 5), i);
		return a.position.copy(e).add(t).multiplyScalar(.5), a.quaternion.setFromUnitVectors(new w(0, 1, 0), t.clone().sub(e).normalize()), a;
	};
	return a.add(o(e, t, r, r * .8), o(t, n, r * .8, r * .35), z(H(r * .9, 5), i, t.x, t.y, t.z)), a;
}
var G = (e, t, n) => new w(e, t, n);
function Ut() {
	let e = new O(), t = 15261643;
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
	].forEach(([n, r, i]) => e.add(z(H(n, 10).scale(1, .62, 1.1), t, 0, r, i))), [-.18, .12].forEach((t) => e.add(z(new l(.22, .03, 4, 10, Math.PI), 13616300, 0, .32, t))), e.children.slice(-2).forEach((e) => e.rotation.y = Math.PI / 2), [-1, 1].forEach((t) => {
		let n = z(new C(.035, .2, 4), 12101768, t * .07, .24, .48);
		n.rotation.set(Math.PI / 2, 0, -t * .5), e.add(n);
	});
	for (let n = 0; n < 4; n++) {
		let r = -.3 + n * .2;
		[-1, 1].forEach((i) => {
			let a = (n - 1.5) * .35;
			e.add(Ht(G(i * .18, .34, r), G(i * .48, .62, r + a * .3), G(i * .72, 0, r + a * .6), .04, t));
		});
	}
	return e;
}
function Wt() {
	let e = new O(), t = 9085008;
	e.add(z(B([
		[.62, 0],
		[.5, .08],
		[.25, .14],
		[0, .16]
	], 12), 11049080));
	let n = z(new l(.34, .11, 6, 16, Math.PI * 1.7), t, 0, .16, 0);
	n.rotation.x = Math.PI / 2, e.add(n);
	let r = new Se([
		G(.34, .16, 0),
		G(.3, .45, .18),
		G(.05, .75, .1),
		G(0, 1, -.05),
		G(.05, 1.22, .05)
	]);
	e.add(z(new s(r, 24, .1, 8), t));
	let i = new Se([
		G(.36, .3, .12),
		G(.2, .62, .22),
		G(.06, .95, .07),
		G(.07, 1.15, .12)
	]);
	e.add(z(new s(i, 16, .05, 6), 14209168));
	let a = new O();
	a.name = "huvud", a.position.set(.05, 1.28, .1), a.rotation.x = .35;
	let o = z(H(.24, 10).scale(1, 1.15, .25), t, 0, -.08, -.08);
	a.add(o), a.add(z(H(.14, 8).scale(1, .6, 1.5), t, 0, 0, .08)), [-1, 1].forEach((e) => a.add(Vt(16763955, .035).translateX(e * .08).translateY(.05).translateZ(.17)));
	let c = z(new S(.02, .01, .16), 11545130, 0, -.03, .3);
	return a.add(c), e.add(a), e;
}
function Gt() {
	let e = new O(), t = 8367772, n = 5208684, r = 12633280;
	e.add(Mt(n, .5));
	for (let r = 0; r < 5; r++) {
		let i = .5 + r * .13, a = .34 - r * .035;
		e.add(z(new C(a, .2, 10, 1, !0), r % 2 ? t : n, 0, i + .1, 0));
	}
	e.add(z(H(.2, 8).scale(1.2, .6, 1), t, 0, 1.12, 0));
	let i = new O();
	i.position.y = 1.36, i.add(z(H(.17, 10).scale(1, .9, 1.45), r, 0, 0, .05)), i.add(z(new S(.04, .16, .42), t, 0, .16, -.02)), [-1, 1].forEach((e) => i.add(Vt(16763972, .03).translateX(e * .08).translateY(0).translateZ(.2))), e.add(i);
	let a = U(n, -1, .8, .25), o = new O();
	o.position.set(0, -.4, .16), o.rotation.x = -.15;
	let s = new Ee();
	s.moveTo(0, .45), s.lineTo(.24, .3), s.lineTo(.2, -.2), s.lineTo(0, -.42), s.lineTo(-.2, -.2), s.lineTo(-.24, .3), s.closePath(), o.add(z(new Qe(s, {
		depth: .05,
		bevelEnabled: !1
	}), n));
	for (let e = 0; e < 3; e++) for (let n = 0; n < 3; n++) {
		let r = z(new C(.06, .1, 4), t, -.11 + n * .11, .22 - e * .2, .07);
		r.rotation.x = Math.PI, o.add(r);
	}
	a.add(o);
	let c = U(n, 1, .3, .15), l = new O();
	return l.position.set(0, -.48, .02), l.add(z(V(.025, .025, 2, 5), R.tra, 0, .5, 0)), l.add(z(H(.07, 6).scale(.6, 2.2, .25), r, 0, 1.58, 0)), c.add(l), e.add(a, c), e;
}
function Kt() {
	let e = new O(), t = new E({
		color: 11067546,
		emissive: 2379818,
		transparent: !0,
		opacity: .72,
		flatShading: !0
	});
	kt(t);
	let n = new C(.42, 1.25, 14, 3, !0), r = n.attributes.position;
	for (let e = 0; e < r.count; e++) if (r.getY(e) < -.6) {
		let t = Math.atan2(r.getX(e), r.getZ(e));
		r.setY(e, r.getY(e) + (Math.floor((t + Math.PI) * 14 / (Math.PI * 2)) % 2 ? .16 : 0));
	}
	n.computeVertexNormals();
	let i = new O();
	i.position.y = .16, i.add(z(n, t, 0, .62, 0)), i.add(z(new C(.22, .4, 10, 1, !0), t, 0, 1.38, -.02)), i.add(z(H(.13, 8), new h({ color: 793102 }), 0, 1.28, .04)), [-1, 1].forEach((e) => i.add(Vt(14745536, .035).translateX(e * .06).translateY(1.3).translateZ(.15))), [-1, 1].forEach((e) => {
		let n = z(new C(.09, .6, 6, 1, !0), t, e * .24, 1, .25);
		n.rotation.x = Math.PI / 2 + .3, i.add(n);
	}), i.add(z(V(.3, .31, .05, 12), 6967344, 0, .75, 0), z(new S(.08, .08, .02), 13213760, 0, .75, .31));
	let a = z(new S(.04, .3, .012), 10528928, .28, .58, .12);
	return a.rotation.z = .25, i.add(a, z(new S(.16, .03, .04), 5917240, .25, .73, .12)), e.add(i), e;
}
function qt() {
	let e = new O(), t = 15919830;
	[-1, 1].forEach((n) => e.add(Ht(G(n * .12, .62, 0), G(n * .16, .34, .1), G(n * .14, .02, .02), .045, t))), e.add(z(H(.14, 6).scale(1.4, .6, 1), t, 0, .62, 0));
	for (let n = 0; n < 9; n++) e.add(z(H(.06, 5), t, 0, .7 + n * .09, -.14 + Math.sin(n / 3) * .04));
	for (let n = 0; n < 5; n++) {
		let r = .3 - Math.abs(n - 1.5) * .03, i = z(new l(r, .028, 4, 14, Math.PI * 1.45), t, 0, .82 + n * .1, -.1);
		i.rotation.set(Math.PI / 2 - .25, 0, Math.PI * .5 - Math.PI * .725), e.add(i);
	}
	let n = new O();
	return n.position.set(0, 1.42, .02), n.rotation.x = .25, n.add(z(H(.15, 8).scale(1, .9, 1.5), t, 0, 0, .04)), n.add(z(new S(.16, .05, .28), t, 0, -.1, .12)), [-1, 1].forEach((e) => n.add(Vt(16738890, .035).translateX(e * .07).translateY(.03).translateZ(.18))), e.add(n), [-1, 1].forEach((n) => {
		e.add(Ht(G(n * .3, 1.22, -.05), G(n * .42, .88, .18), G(n * .34, .6, .4), .035, t));
		for (let r = -1; r <= 1; r++) {
			let i = z(new C(.018, .14, 4), t, n * .34 + r * .04, .55, .44);
			i.rotation.x = 2.4, e.add(i);
		}
	}), e;
}
var Jt = [
	[
		"krypare",
		"Det bleka mångbenta",
		Ut
	],
	[
		"yngel",
		"Det långa väsande",
		Wt
	],
	[
		"fjallvakt",
		"Gestalten i fjällrustning",
		Gt
	],
	[
		"gallgast",
		"Den grönaktiga skepnaden",
		Kt
	],
	[
		"benvaktare",
		"Väsenet av vita ben",
		qt
	]
];
function Yt(e) {
	let t = e();
	return {
		grupp: F({
			grupp: t,
			steg: () => {}
		}, "#7a2418").grupp,
		steg(n) {
			t.scale.y = 1 + Math.sin(n / 650) * .015, t.position.y = t.children.length && e === Kt ? Math.sin(n / 500) * .05 : 0;
		}
	};
}
function Xt(e, t, n) {
	let r = {
		h: 0,
		s: 0,
		l: 0
	};
	e.getHSL(r), e.setHSL(r.h, r.s * n, r.l * t);
}
var Zt = new T(16726554);
function Qt(e, t) {
	let n = t ? new T(t) : null, r = new T(R.hud), i = [];
	if (e.traverse((e) => {
		if (!(e instanceof d)) return;
		if (e.material instanceof h) {
			i.push(e);
			return;
		}
		let a = e.material, o = a.color;
		if (n && o.equals(n) ? Xt(o, .72, .8) : o.equals(r) ? o.set(11840924) : Xt(o, t ? .62 : .45, .5), n && o.getHex() !== 0 && e.geometry instanceof ke && a.color.getHSL({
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
		e.material = Ot(a, !0);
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
		}).l < .3 || (t.color.lerp(Zt, .35), e.material = t, e.scale.multiplyScalar(1.3));
	});
}
var $t = 15261896;
function K(e, t, n, r, i, a = .16, o = .035, s = 2761760) {
	let c = z(new C(o, a, 4), s, e, t, n);
	return c.rotation.set(r, 0, i), c;
}
var en = {
	krypare(e) {
		e.add(z(H(.09, 8).scale(1, .6, .6), 2755080, 0, .24, .47));
		for (let t = -2; t <= 2; t++) e.add(K(t * .035, .27, .5, Math.PI, 0, .07, .014, $t));
		for (let t = 0; t < 6; t++) e.add(K(0, .5, -.38 + t * .13, -.3, 0, .12, .02, 9076848));
	},
	yngel(e) {
		let t = e.getObjectByName("huvud");
		t && (t.add(z(new S(.16, .03, .2), 3803656, 0, -.06, .14)), [-1, 1].forEach((e) => t.add(K(e * .05, -.08, .2, Math.PI, 0, .1, .018, $t))));
	},
	fjallvakt(e) {
		[-1, 1].forEach((t) => {
			for (let n = 0; n < 3; n++) e.add(K(t * (.22 + n * .06), 1.2 - n * .03, -.02, 0, -t * (.5 + n * .25)));
		});
		for (let t = 0; t < 4; t++) e.add(K(0, 1.56, -.15 + t * .1, -.2, 0, .12, .025));
	},
	gallgast(e) {
		[-1, 1].forEach((t) => {
			for (let n = -1; n <= 1; n++) e.add(K(t * .24 + n * .04, 1.1, .56, Math.PI / 2 + .5, 0, .18, .016, 13164728));
		});
	},
	benvaktare(e) {
		for (let t = 0; t < 7; t++) e.add(K(0, .78 + t * .1, -.24, -1.2, 0, .16, .025, 14734520));
		for (let t = -2; t <= 2; t++) e.add(K(t * .035, 1.3, .2, Math.PI + .25, 0, .07, .013, $t));
	}
};
function tn(e, t) {
	let n = e(t);
	return Qt(n, t), {
		grupp: F({
			grupp: n,
			steg: () => {}
		}, t).grupp,
		steg(e) {
			n.scale.y = 1.1 * (1 + Math.sin(e / 800) * .01);
		}
	};
}
function nn(e, t) {
	let n = t();
	return en[e]?.(n), Qt(n, null), {
		grupp: F({
			grupp: n,
			steg: () => {}
		}, "#7a2418", 1.2).grupp,
		steg(t) {
			n.scale.y = 1.22 * (1 + Math.sin(t / 600) * .02), e === "gallgast" && (n.position.y = Math.sin(t / 500) * .05);
		}
	};
}
// node_modules/three/examples/jsm/utils/BufferGeometryUtils.js
function rn(e, t) {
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
var an = /* @__PURE__ */ et({ clone: () => on });
function on(e) {
	let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), r = e.clone();
	return sn(e, r, function(e, r) {
		t.set(r, e), n.set(e, r);
	}), r.traverse(function(e) {
		if (!e.isSkinnedMesh) return;
		let r = e, i = t.get(e), a = i.skeleton.bones;
		r.skeleton = i.skeleton.clone(), r.bindMatrix.copy(i.bindMatrix), r.skeleton.bones = a.map(function(e) {
			return n.get(e);
		}), r.bind(r.skeleton, r.bindMatrix);
	}), r;
}
function sn(e, t, n) {
	n(e, t);
	for (let r = 0; r < e.children.length; r++) sn(e.children[r], t.children[r], n);
}
// node_modules/three/examples/jsm/loaders/GLTFLoader.js
var cn = class extends r {
	constructor(e) {
		super(e), this.dracoLoader = null, this.ktx2Loader = null, this.meshoptDecoder = null, this.pluginCallbacks = [], this.register(function(e) {
			return new pn(e);
		}), this.register(function(e) {
			return new mn(e);
		}), this.register(function(e) {
			return new hn(e);
		}), this.register(function(e) {
			return new wn(e);
		}), this.register(function(e) {
			return new Tn(e);
		}), this.register(function(e) {
			return new En(e);
		}), this.register(function(e) {
			return new _n(e);
		}), this.register(function(e) {
			return new vn(e);
		}), this.register(function(e) {
			return new yn(e);
		}), this.register(function(e) {
			return new bn(e);
		}), this.register(function(e) {
			return new fn(e);
		}), this.register(function(e) {
			return new xn(e);
		}), this.register(function(e) {
			return new gn(e);
		}), this.register(function(e) {
			return new Cn(e);
		}), this.register(function(e) {
			return new Sn(e);
		}), this.register(function(e) {
			return new un(e);
		}), this.register(function(e) {
			return new Dn(e, J.EXT_MESHOPT_COMPRESSION);
		}), this.register(function(e) {
			return new Dn(e, J.KHR_MESHOPT_COMPRESSION);
		}), this.register(function(e) {
			return new On(e);
		});
	}
	load(e, t, n, r) {
		let i = this, a;
		if (this.resourcePath !== "") a = this.resourcePath;
		else if (this.path !== "") {
			let t = ce.extractUrlBase(e);
			a = ce.resolveURL(t, this.path);
		} else a = ce.extractUrlBase(e);
		this.manager.itemStart(e);
		let o = function(t) {
			r ? r(t) : console.error(t), i.manager.itemError(e), i.manager.itemEnd(e);
		}, s = new ge(this.manager);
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
			if (s.decode(new Uint8Array(e, 0, 4)) === kn) {
				try {
					a[J.KHR_BINARY_GLTF] = new Mn(e);
				} catch (e) {
					r && r(e);
					return;
				}
				i = JSON.parse(a[J.KHR_BINARY_GLTF].content);
			} else i = JSON.parse(s.decode(e));
		} else i = e;
		if (i.asset === void 0 || i.asset.version[0] < 2) {
			r && r(/* @__PURE__ */ Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));
			return;
		}
		let c = new er(i, {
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
				case J.KHR_MATERIALS_UNLIT:
					a[t] = new dn();
					break;
				case J.KHR_DRACO_MESH_COMPRESSION:
					a[t] = new Nn(i, this.dracoLoader);
					break;
				case J.KHR_TEXTURE_TRANSFORM:
					a[t] = new Pn();
					break;
				case J.KHR_MESH_QUANTIZATION:
					a[t] = new Fn();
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
function ln() {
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
function q(e, t, n) {
	let r = e.json.materials[t];
	return r.extensions && r.extensions[n] ? r.extensions[n] : null;
}
var J = {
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
}, un = class {
	constructor(e) {
		this.parser = e, this.name = J.KHR_LIGHTS_PUNCTUAL, this.cache = {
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
		let t = this.parser, n = "light:" + e, r = t.cache.get(n);
		if (r) return r;
		let i = t.json, a = ((i.extensions && i.extensions[this.name] || {}).lights || [])[e], o, s = new T(16777215);
		a.color !== void 0 && s.setRGB(a.color[0], a.color[1], a.color[2], A);
		let c = a.range === void 0 ? 0 : a.range;
		switch (a.type) {
			case "directional":
				o = new qe(s), o.target.position.set(0, 0, -1), o.add(o.target);
				break;
			case "point":
				o = new Le(s), o.distance = c;
				break;
			case "spot":
				o = new _e(s), o.distance = c, a.spot = a.spot || {}, a.spot.innerConeAngle = a.spot.innerConeAngle === void 0 ? 0 : a.spot.innerConeAngle, a.spot.outerConeAngle = a.spot.outerConeAngle === void 0 ? Math.PI / 4 : a.spot.outerConeAngle, o.angle = a.spot.outerConeAngle, o.penumbra = 1 - a.spot.innerConeAngle / a.spot.outerConeAngle, o.target.position.set(0, 0, -1), o.add(o.target);
				break;
			default: throw Error("THREE.GLTFLoader: Unexpected light type: " + a.type);
		}
		return o.position.set(0, 0, 0), Q(o, a), a.intensity !== void 0 && (o.intensity = a.intensity), o.name = t.createUniqueName(a.name || "light_" + e), r = Promise.resolve(o), t.cache.add(n, r), r;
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
}, dn = class {
	constructor() {
		this.name = J.KHR_MATERIALS_UNLIT;
	}
	getMaterialType() {
		return h;
	}
	extendParams(e, t, n) {
		let r = [];
		e.color = new T(1, 1, 1), e.opacity = 1;
		let i = t.pbrMetallicRoughness;
		if (i) {
			if (Array.isArray(i.baseColorFactor)) {
				let t = i.baseColorFactor;
				e.color.setRGB(t[0], t[1], t[2], A), e.opacity = t[3];
			}
			i.baseColorTexture !== void 0 && r.push(n.assignTexture(e, "map", i.baseColorTexture, Ne));
		}
		return Promise.all(r);
	}
}, fn = class {
	constructor(e) {
		this.parser = e, this.name = J.KHR_MATERIALS_EMISSIVE_STRENGTH;
	}
	extendMaterialParams(e, t) {
		let n = q(this.parser, e, this.name);
		return n === null || n.emissiveStrength !== void 0 && (t.emissiveIntensity = n.emissiveStrength), Promise.resolve();
	}
}, pn = class {
	constructor(e) {
		this.parser = e, this.name = J.KHR_MATERIALS_CLEARCOAT;
	}
	getMaterialType(e) {
		return q(this.parser, e, this.name) === null ? null : m;
	}
	extendMaterialParams(e, t) {
		let n = q(this.parser, e, this.name);
		if (n === null) return Promise.resolve();
		let r = [];
		if (n.clearcoatFactor !== void 0 && (t.clearcoat = n.clearcoatFactor), n.clearcoatTexture !== void 0 && r.push(this.parser.assignTexture(t, "clearcoatMap", n.clearcoatTexture)), n.clearcoatRoughnessFactor !== void 0 && (t.clearcoatRoughness = n.clearcoatRoughnessFactor), n.clearcoatRoughnessTexture !== void 0 && r.push(this.parser.assignTexture(t, "clearcoatRoughnessMap", n.clearcoatRoughnessTexture)), n.clearcoatNormalTexture !== void 0 && (r.push(this.parser.assignTexture(t, "clearcoatNormalMap", n.clearcoatNormalTexture)), n.clearcoatNormalTexture.scale !== void 0)) {
			let e = n.clearcoatNormalTexture.scale;
			t.clearcoatNormalScale = new y(e, e);
		}
		return Promise.all(r);
	}
}, mn = class {
	constructor(e) {
		this.parser = e, this.name = J.KHR_MATERIALS_DIFFUSE_ROUGHNESS;
	}
	getMaterialType(e) {
		return q(this.parser, e, this.name) === null ? null : m;
	}
	extendMaterialParams(e, t) {
		let n = q(this.parser, e, this.name);
		if (n === null) return Promise.resolve();
		let r = [];
		return t.diffuseRoughness = n.diffuseRoughnessFactor === void 0 ? 0 : n.diffuseRoughnessFactor, n.diffuseRoughnessTexture !== void 0 && r.push(this.parser.assignTexture(t, "diffuseRoughnessMap", n.diffuseRoughnessTexture)), Promise.all(r);
	}
}, hn = class {
	constructor(e) {
		this.parser = e, this.name = J.KHR_MATERIALS_DISPERSION;
	}
	getMaterialType(e) {
		return q(this.parser, e, this.name) === null ? null : m;
	}
	extendMaterialParams(e, t) {
		let n = q(this.parser, e, this.name);
		return n === null || (t.dispersion = n.dispersion === void 0 ? 0 : n.dispersion), Promise.resolve();
	}
}, gn = class {
	constructor(e) {
		this.parser = e, this.name = J.KHR_MATERIALS_IRIDESCENCE;
	}
	getMaterialType(e) {
		return q(this.parser, e, this.name) === null ? null : m;
	}
	extendMaterialParams(e, t) {
		let n = q(this.parser, e, this.name);
		if (n === null) return Promise.resolve();
		let r = [];
		return n.iridescenceFactor !== void 0 && (t.iridescence = n.iridescenceFactor), n.iridescenceTexture !== void 0 && r.push(this.parser.assignTexture(t, "iridescenceMap", n.iridescenceTexture)), n.iridescenceIor !== void 0 && (t.iridescenceIOR = n.iridescenceIor), n.iridescenceThicknessMinimum !== void 0 && (t.iridescenceThicknessMinimum = n.iridescenceThicknessMinimum), n.iridescenceThicknessMaximum !== void 0 && (t.iridescenceThicknessMaximum = n.iridescenceThicknessMaximum), n.iridescenceThicknessTexture !== void 0 && r.push(this.parser.assignTexture(t, "iridescenceThicknessMap", n.iridescenceThicknessTexture)), Promise.all(r);
	}
}, _n = class {
	constructor(e) {
		this.parser = e, this.name = J.KHR_MATERIALS_SHEEN;
	}
	getMaterialType(e) {
		return q(this.parser, e, this.name) === null ? null : m;
	}
	extendMaterialParams(e, t) {
		let n = q(this.parser, e, this.name);
		if (n === null) return Promise.resolve();
		let r = [];
		if (t.sheenColor = new T(0, 0, 0), t.sheenRoughness = 0, t.sheen = 1, n.sheenColorFactor !== void 0) {
			let e = n.sheenColorFactor;
			t.sheenColor.setRGB(e[0], e[1], e[2], A);
		}
		return n.sheenRoughnessFactor !== void 0 && (t.sheenRoughness = n.sheenRoughnessFactor), n.sheenColorTexture !== void 0 && r.push(this.parser.assignTexture(t, "sheenColorMap", n.sheenColorTexture, Ne)), n.sheenRoughnessTexture !== void 0 && r.push(this.parser.assignTexture(t, "sheenRoughnessMap", n.sheenRoughnessTexture)), Promise.all(r);
	}
}, vn = class {
	constructor(e) {
		this.parser = e, this.name = J.KHR_MATERIALS_TRANSMISSION;
	}
	getMaterialType(e) {
		return q(this.parser, e, this.name) === null ? null : m;
	}
	extendMaterialParams(e, t) {
		let n = q(this.parser, e, this.name);
		if (n === null) return Promise.resolve();
		let r = [];
		return n.transmissionFactor !== void 0 && (t.transmission = n.transmissionFactor), n.transmissionTexture !== void 0 && r.push(this.parser.assignTexture(t, "transmissionMap", n.transmissionTexture)), Promise.all(r);
	}
}, yn = class {
	constructor(e) {
		this.parser = e, this.name = J.KHR_MATERIALS_VOLUME;
	}
	getMaterialType(e) {
		return q(this.parser, e, this.name) === null ? null : m;
	}
	extendMaterialParams(e, t) {
		let n = q(this.parser, e, this.name);
		if (n === null) return Promise.resolve();
		let r = [];
		t.thickness = n.thicknessFactor === void 0 ? 0 : n.thicknessFactor, n.thicknessTexture !== void 0 && r.push(this.parser.assignTexture(t, "thicknessMap", n.thicknessTexture)), t.attenuationDistance = n.attenuationDistance || Infinity;
		let i = n.attenuationColor || [
			1,
			1,
			1
		];
		return t.attenuationColor = new T().setRGB(i[0], i[1], i[2], A), Promise.all(r);
	}
}, bn = class {
	constructor(e) {
		this.parser = e, this.name = J.KHR_MATERIALS_IOR;
	}
	getMaterialType(e) {
		return q(this.parser, e, this.name) === null ? null : m;
	}
	extendMaterialParams(e, t) {
		let n = q(this.parser, e, this.name);
		return n === null || (t.ior = n.ior === void 0 ? 1.5 : n.ior, t.ior === 0 && (t.ior = 1e3)), Promise.resolve();
	}
}, xn = class {
	constructor(e) {
		this.parser = e, this.name = J.KHR_MATERIALS_SPECULAR;
	}
	getMaterialType(e) {
		return q(this.parser, e, this.name) === null ? null : m;
	}
	extendMaterialParams(e, t) {
		let n = q(this.parser, e, this.name);
		if (n === null) return Promise.resolve();
		let r = [];
		t.specularIntensity = n.specularFactor === void 0 ? 1 : n.specularFactor, n.specularTexture !== void 0 && r.push(this.parser.assignTexture(t, "specularIntensityMap", n.specularTexture));
		let i = n.specularColorFactor || [
			1,
			1,
			1
		];
		return t.specularColor = new T().setRGB(i[0], i[1], i[2], A), n.specularColorTexture !== void 0 && r.push(this.parser.assignTexture(t, "specularColorMap", n.specularColorTexture, Ne)), Promise.all(r);
	}
}, Sn = class {
	constructor(e) {
		this.parser = e, this.name = J.EXT_MATERIALS_BUMP;
	}
	getMaterialType(e) {
		return q(this.parser, e, this.name) === null ? null : m;
	}
	extendMaterialParams(e, t) {
		let n = q(this.parser, e, this.name);
		if (n === null) return Promise.resolve();
		let r = [];
		return t.bumpScale = n.bumpFactor === void 0 ? 1 : n.bumpFactor, n.bumpTexture !== void 0 && r.push(this.parser.assignTexture(t, "bumpMap", n.bumpTexture)), Promise.all(r);
	}
}, Cn = class {
	constructor(e) {
		this.parser = e, this.name = J.KHR_MATERIALS_ANISOTROPY;
	}
	getMaterialType(e) {
		return q(this.parser, e, this.name) === null ? null : m;
	}
	extendMaterialParams(e, t) {
		let n = q(this.parser, e, this.name);
		if (n === null) return Promise.resolve();
		let r = [];
		return n.anisotropyStrength !== void 0 && (t.anisotropy = n.anisotropyStrength), n.anisotropyRotation !== void 0 && (t.anisotropyRotation = n.anisotropyRotation), n.anisotropyTexture !== void 0 && r.push(this.parser.assignTexture(t, "anisotropyMap", n.anisotropyTexture)), Promise.all(r);
	}
}, wn = class {
	constructor(e) {
		this.parser = e, this.name = J.KHR_TEXTURE_BASISU;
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
}, Tn = class {
	constructor(e) {
		this.parser = e, this.name = J.EXT_TEXTURE_WEBP;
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
}, En = class {
	constructor(e) {
		this.parser = e, this.name = J.EXT_TEXTURE_AVIF;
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
}, Dn = class {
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
}, On = class {
	constructor(e) {
		this.name = J.EXT_MESH_GPU_INSTANCING, this.parser = e;
	}
	createNodeMesh(e) {
		let t = this.parser.json, n = t.nodes[e];
		if (!n.extensions || !n.extensions[this.name] || n.mesh === void 0) return null;
		let r = t.meshes[n.mesh];
		for (let e of r.primitives) if (e.mode !== Y.TRIANGLES && e.mode !== Y.TRIANGLE_STRIP && e.mode !== Y.TRIANGLE_FAN && e.mode !== void 0) return null;
		let i = n.extensions[this.name].attributes, a = [], o = {};
		for (let e in i) a.push(this.parser.getDependency("accessor", i[e]).then((t) => (o[e] = t, o[e])));
		return a.length < 1 ? null : (a.push(this.parser.createNodeMesh(e)), Promise.all(a).then((e) => {
			let t = e.pop(), n = t.isGroup ? t.children : [t], r = e[0].count, i = [];
			for (let e of n) {
				let t = new le(), n = new w(), a = new Ke(), s = new w(1, 1, 1), c = new ae(e.geometry, e.material, r);
				for (let e = 0; e < r; e++) o.TRANSLATION && n.fromBufferAttribute(o.TRANSLATION, e), o.ROTATION && a.fromBufferAttribute(o.ROTATION, e), o.SCALE && s.fromBufferAttribute(o.SCALE, e), c.setMatrixAt(e, t.compose(n, a, s));
				let l = null;
				for (let e in o) if (e === "_COLOR_0") {
					let t = o[e];
					c.instanceColor = new Ye(t.array, t.itemSize, t.normalized);
				} else if (e !== "TRANSLATION" && e !== "ROTATION" && e !== "SCALE") {
					if (l === null) {
						let e = c.geometry;
						l = new Ge(), l.name = e.name;
						for (let t in e.attributes) l.setAttribute(t, e.attributes[t]);
						for (let t in e.morphAttributes) l.morphAttributes[t] = e.morphAttributes[t];
						e.index !== null && l.setIndex(e.index), l.morphTargetsRelative = e.morphTargetsRelative;
						for (let t of e.groups) l.addGroup(t.start, t.count, t.materialIndex);
						e.boundingBox !== null && (l.boundingBox = e.boundingBox.clone()), e.boundingSphere !== null && (l.boundingSphere = e.boundingSphere.clone()), l.drawRange.start = e.drawRange.start, l.drawRange.count = e.drawRange.count, l.userData = Object.assign({}, e.userData), c.geometry = l;
					}
					let t = o[e];
					l.setAttribute(e, new Ye(t.array, t.itemSize, t.normalized));
				}
				We.prototype.copy.call(c, e), this.parser.assignFinalMaterial(c), i.push(c);
			}
			return t.isGroup ? (t.clear(), t.add(...i), t) : i[0];
		}));
	}
}, kn = "glTF", An = 12, jn = {
	JSON: 1313821514,
	BIN: 5130562
}, Mn = class {
	constructor(e) {
		this.name = J.KHR_BINARY_GLTF, this.content = null, this.body = null;
		let t = new DataView(e, 0, An), n = new TextDecoder();
		if (this.header = {
			magic: n.decode(new Uint8Array(e.slice(0, 4))),
			version: t.getUint32(4, !0),
			length: t.getUint32(8, !0)
		}, this.header.magic !== kn) throw Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");
		if (this.header.version < 2) throw Error("THREE.GLTFLoader: Legacy binary file detected.");
		let r = this.header.length - An, i = new DataView(e, An), a = 0;
		for (; a < r;) {
			let t = i.getUint32(a, !0);
			a += 4;
			let r = i.getUint32(a, !0);
			if (a += 4, r === jn.JSON) {
				let r = new Uint8Array(e, An + a, t);
				this.content = n.decode(r);
			} else if (r === jn.BIN) {
				let n = An + a;
				this.body = e.slice(n, n + t);
			}
			a += t;
		}
		if (this.content === null) throw Error("THREE.GLTFLoader: JSON content not found.");
	}
}, Nn = class {
	constructor(e, t) {
		if (!t) throw Error("THREE.GLTFLoader: No DRACOLoader instance provided.");
		this.name = J.KHR_DRACO_MESH_COMPRESSION, this.json = e, this.dracoLoader = t, this.dracoLoader.preload();
	}
	decodePrimitive(e, t) {
		let n = this.json, r = this.dracoLoader, i = e.extensions[this.name].bufferView, a = e.extensions[this.name].attributes, o = {}, s = {}, c = {};
		for (let e in a) {
			let t = Un[e] || e.toLowerCase();
			o[t] = a[e];
		}
		for (let t in e.attributes) {
			let r = Un[t] || t.toLowerCase();
			if (a[t] !== void 0) {
				let i = n.accessors[e.attributes[t]];
				c[r] = zn[i.componentType].name, s[r] = i.normalized === !0;
			}
		}
		return t.getDependency("bufferView", i).then(function(e) {
			return new Promise(function(t, n) {
				r.decodeDracoFile(e, function(e) {
					for (let t in e.attributes) {
						let n = e.attributes[t], r = s[t];
						r !== void 0 && (n.normalized = r);
					}
					t(e);
				}, o, c, A, n);
			});
		});
	}
}, Pn = class {
	constructor() {
		this.name = J.KHR_TEXTURE_TRANSFORM;
	}
	extendTexture(e, t) {
		if ((t.texCoord === void 0 || t.texCoord === e.channel) && t.offset === void 0 && t.rotation === void 0 && t.scale === void 0) return e;
		if (e = e.clone(), t.texCoord !== void 0 && (e.channel = t.texCoord), t.offset !== void 0 && e.offset.fromArray(t.offset), t.rotation !== void 0 && (e.rotation = t.rotation), t.scale !== void 0 && e.repeat.fromArray(t.scale), t.rotation !== void 0) {
			let t = Math.cos(e.rotation), n = Math.sin(e.rotation);
			e.matrix.set(e.repeat.x * t, e.repeat.y * n, e.offset.x, -e.repeat.x * n, e.repeat.y * t, e.offset.y, 0, 0, 1), e.matrixAutoUpdate = !1;
		}
		return e.needsUpdate = !0, e;
	}
}, Fn = class {
	constructor() {
		this.name = J.KHR_MESH_QUANTIZATION;
	}
}, In = class extends ee {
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
}, Ln = new Ke(), Rn = class extends In {
	interpolate_(e, t, n, r) {
		let i = super.interpolate_(e, t, n, r);
		return Ln.fromArray(i).normalize().toArray(i), i;
	}
}, Y = {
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
}, zn = {
	5120: Int8Array,
	5121: Uint8Array,
	5122: Int16Array,
	5123: Uint16Array,
	5125: Uint32Array,
	5126: Float32Array
}, Bn = {
	9728: fe,
	9729: p,
	9984: e,
	9985: re,
	9986: ne,
	9987: g
}, Vn = {
	33071: Re,
	33648: ue,
	10497: Ce
}, Hn = {
	SCALAR: 1,
	VEC2: 2,
	VEC3: 3,
	VEC4: 4,
	MAT2: 4,
	MAT3: 9,
	MAT4: 16
}, Un = {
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
}, X = {
	scale: "scale",
	translation: "position",
	rotation: "quaternion",
	weights: "morphTargetInfluences"
}, Wn = {
	CUBICSPLINE: void 0,
	LINEAR: t,
	STEP: Ae
}, Gn = {
	OPAQUE: "OPAQUE",
	MASK: "MASK",
	BLEND: "BLEND"
};
function Kn(e) {
	return e.DefaultMaterial === void 0 && (e.DefaultMaterial = new de({
		color: 16777215,
		emissive: 0,
		metalness: 1,
		roughness: 1,
		transparent: !1,
		depthTest: !0,
		side: 0
	})), e.DefaultMaterial;
}
function Z(e, t, n) {
	for (let r in n.extensions) e[r] === void 0 && (t.userData.gltfExtensions = t.userData.gltfExtensions || {}, t.userData.gltfExtensions[r] = n.extensions[r]);
}
function Q(e, t) {
	t.extras !== void 0 && (typeof t.extras == "object" ? Object.assign(e.userData, t.extras) : console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, " + t.extras));
}
function qn(e, t, n) {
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
function Jn(e, t) {
	if (e.updateMorphTargets(), t.weights !== void 0) for (let n = 0, r = t.weights.length; n < r; n++) e.morphTargetInfluences[n] = t.weights[n];
	if (t.extras && Array.isArray(t.extras.targetNames)) {
		let n = t.extras.targetNames;
		if (e.morphTargetInfluences.length === n.length) {
			e.morphTargetDictionary = {};
			for (let t = 0, r = n.length; t < r; t++) e.morphTargetDictionary[n[t]] = t;
		} else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.");
	}
}
function Yn(e) {
	let t, n = e.extensions && e.extensions[J.KHR_DRACO_MESH_COMPRESSION];
	if (t = n ? "draco:" + n.bufferView + ":" + n.indices + ":" + Xn(n.attributes) : e.indices + ":" + Xn(e.attributes) + ":" + e.mode, e.targets !== void 0) for (let n = 0, r = e.targets.length; n < r; n++) t += ":" + Xn(e.targets[n]);
	return t;
}
function Xn(e) {
	let t = "", n = Object.keys(e).sort();
	for (let r = 0, i = n.length; r < i; r++) t += n[r] + ":" + e[n[r]] + ";";
	return t;
}
function Zn(e) {
	switch (e) {
		case Int8Array: return 1 / 127;
		case Uint8Array: return 1 / 255;
		case Int16Array: return 1 / 32767;
		case Uint16Array: return 1 / 65535;
		default: throw Error("THREE.GLTFLoader: Unsupported normalized accessor component type.");
	}
}
function Qn(e) {
	return e.search(/\.jpe?g($|\?)/i) > 0 || e.search(/^data\:image\/jpeg/) === 0 ? "image/jpeg" : e.search(/\.webp($|\?)/i) > 0 || e.search(/^data\:image\/webp/) === 0 ? "image/webp" : e.search(/\.ktx2($|\?)/i) > 0 || e.search(/^data\:image\/ktx2/) === 0 ? "image/ktx2" : "image/png";
}
var $n = new le(), er = class {
	constructor(e = {}, t = {}) {
		this.json = e, this.extensions = {}, this.plugins = {}, this.options = t, this.cache = new ln(), this.associations = /* @__PURE__ */ new Map(), this.primitiveCache = {}, this.nodeCache = {}, this.meshCache = {
			refs: {},
			uses: {}
		}, this.cameraCache = {
			refs: {},
			uses: {}
		}, this.lightCache = {
			refs: {},
			uses: {}
		}, this.sourceCache = {}, this.textureCache = {}, this.nodeNamesUsed = {};
		let n = !1, r = -1, a = !1, o = -1;
		if (typeof navigator < "u" && navigator.userAgent !== void 0) {
			let e = navigator.userAgent;
			n = /^((?!chrome|android).)*safari/i.test(e) === !0;
			let t = e.match(/Version\/(\d+)/);
			r = n && t ? parseInt(t[1], 10) : -1, a = e.indexOf("Firefox") > -1, o = a ? e.match(/Firefox\/([0-9]+)\./)[1] : -1;
		}
		typeof createImageBitmap > "u" || n && r < 17 || a && o < 98 ? (this.textureLoader = new oe(this.options.manager), this.textureLoader.setPriority(this.options.priority), this.textureLoader.setCache(this.options.cache)) : (this.textureLoader = new i(this.options.manager), this.textureLoader.setPriority(this.options.priority), this.textureLoader.setCache(this.options.cache)), this.textureLoader.setCrossOrigin(this.options.crossOrigin), this.textureLoader.setWithCredentials(this.options.withCredentials), this.textureLoader.setRequestHeader(this.options.requestHeader), this.fileLoader = new ge(this.options.manager), this.fileLoader.setPriority(this.options.priority), this.fileLoader.setCache(this.options.cache), this.fileLoader.setResponseType("arraybuffer"), (this.options.withCredentials || this.options.crossOrigin === "use-credentials") && this.fileLoader.setWithCredentials(!0);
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
			return Z(i, a, r), Q(a, r), Promise.all(n._invokeAll(function(e) {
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
		if (t.uri === void 0 && e === 0) return Promise.resolve(this.extensions[J.KHR_BINARY_GLTF].body);
		let r = this.options;
		return new Promise(function(e, i) {
			n.load(ce.resolveURL(t.uri, r.path), e, void 0, function() {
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
			let e = Hn[r.type], t = zn[r.componentType], n = r.normalized === !0, i = new t(r.count * e);
			return Promise.resolve(new je(i, e, n));
		}
		let i = [];
		return r.bufferView === void 0 ? i.push(null) : i.push(this.getDependency("bufferView", r.bufferView)), r.sparse !== void 0 && (i.push(this.getDependency("bufferView", r.sparse.indices.bufferView)), i.push(this.getDependency("bufferView", r.sparse.values.bufferView))), Promise.all(i).then(function(e) {
			let i = e[0], a = Hn[r.type], s = zn[r.componentType], l = s.BYTES_PER_ELEMENT, u = l * a, d = r.byteOffset || 0, f = r.bufferView === void 0 ? void 0 : n.bufferViews[r.bufferView].byteStride, p = r.normalized === !0, m, h;
			if (f && f !== u) {
				let e = Math.floor(d / f), n = "InterleavedBuffer:" + r.bufferView + ":" + r.componentType + ":" + e + ":" + r.count, u = t.cache.get(n);
				u || (m = new s(i, e * f, r.count * f / l), u = new c(m, f / l), t.cache.add(n, u)), h = new o(u, a, d % f / l, p);
			} else m = i === null ? new s(r.count * a) : new s(i, d, r.count * a), h = new je(m, a, p);
			if (r.sparse !== void 0) {
				let t = Hn.SCALAR, n = zn[r.sparse.indices.componentType], o = r.sparse.indices.byteOffset || 0, c = r.sparse.values.byteOffset || 0, l = new n(e[1], o, r.sparse.count * t), u = new s(e[2], c, r.sparse.count * a);
				i !== null && (h = new je(h.array.slice(), h.itemSize, h.normalized)), h.normalized = !1;
				for (let e = 0, t = l.length; e < t; e++) {
					let t = l[e];
					if (h.setX(t, u[e * a]), a >= 2 && h.setY(t, u[e * a + 1]), a >= 3 && h.setZ(t, u[e * a + 2]), a >= 4 && h.setW(t, u[e * a + 3]), a >= 5) throw Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.");
				}
				h.normalized = p;
			}
			return h;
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
			return t.magFilter = Bn[n.magFilter] || 1006, t.minFilter = Bn[n.minFilter] || 1008, t.wrapS = Vn[n.wrapS] || 1e3, t.wrapT = Vn[n.wrapT] || 1e3, t.generateMipmaps = !t.isCompressedTexture && t.minFilter !== 1003 && t.minFilter !== 1006, r.associations.set(t, { textures: e }), t;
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
						let t = new Xe(e);
						t.needsUpdate = !0, n(t);
					}), t.load(ce.resolveURL(e, i.path), a, void 0, r);
				});
			});
		}
		let u = l.then(function(e) {
			return c === !0 && o.revokeObjectURL(s), Q(e, a), e.userData.mimeType = a.mimeType || Qn(a.uri), e;
		}).catch(function(e) {
			throw console.error("THREE.GLTFLoader: Couldn't load texture", s), e;
		});
		return this.sourceCache[e] = u, u;
	}
	assignTexture(e, t, n, r) {
		let i = this;
		return this.getDependency("texture", n.index).then(function(a) {
			if (!a) return null;
			if (n.texCoord !== void 0 && n.texCoord > 0 && (a = a.clone(), a.channel = n.texCoord), i.extensions[J.KHR_TEXTURE_TRANSFORM]) {
				let e = n.extensions === void 0 ? void 0 : n.extensions[J.KHR_TEXTURE_TRANSFORM];
				if (e) {
					let t = i.associations.get(a);
					a = i.extensions[J.KHR_TEXTURE_TRANSFORM].extendTexture(a, e), i.associations.set(a, t);
				}
			}
			return r !== void 0 && (a.colorSpace = r), e[t] = a, a;
		});
	}
	assignFinalMaterial(e) {
		let t = e.geometry, n = e.material, r = t.attributes.tangent === void 0, i = t.attributes.color !== void 0, a = t.attributes.normal === void 0;
		if (e.isPoints) {
			let e = "PointsMaterial:" + n.uuid, t = this.cache.get(e);
			t || (t = new ve(), f.prototype.copy.call(t, n), t.color.copy(n.color), t.map = n.map, t.sizeAttenuation = !1, this.cache.add(e, t)), n = t;
		} else if (e.isLine) {
			let e = "LineBasicMaterial:" + n.uuid, t = this.cache.get(e);
			t || (t = new v(), f.prototype.copy.call(t, n), t.color.copy(n.color), t.map = n.map, this.cache.add(e, t)), n = t;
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
		return de;
	}
	loadMaterial(e) {
		let t = this, n = this.json, r = this.extensions, i = n.materials[e], a, o = {}, s = i.extensions || {}, c = [];
		if (s[J.KHR_MATERIALS_UNLIT]) {
			let e = r[J.KHR_MATERIALS_UNLIT];
			a = e.getMaterialType(), c.push(e.extendParams(o, i, t));
		} else {
			let n = i.pbrMetallicRoughness || {};
			if (o.color = new T(1, 1, 1), o.opacity = 1, Array.isArray(n.baseColorFactor)) {
				let e = n.baseColorFactor;
				o.color.setRGB(e[0], e[1], e[2], A), o.opacity = e[3];
			}
			n.baseColorTexture !== void 0 && c.push(t.assignTexture(o, "map", n.baseColorTexture, Ne)), o.metalness = n.metallicFactor === void 0 ? 1 : n.metallicFactor, o.roughness = n.roughnessFactor === void 0 ? 1 : n.roughnessFactor, n.metallicRoughnessTexture !== void 0 && (c.push(t.assignTexture(o, "metalnessMap", n.metallicRoughnessTexture)), c.push(t.assignTexture(o, "roughnessMap", n.metallicRoughnessTexture))), a = this._invokeOne(function(t) {
				return t.getMaterialType && t.getMaterialType(e);
			}), c.push(Promise.all(this._invokeAll(function(t) {
				return t.extendMaterialParams && t.extendMaterialParams(e, o);
			})));
		}
		i.doubleSided === !0 && (o.side = 2);
		let l = i.alphaMode || Gn.OPAQUE;
		if (l === Gn.BLEND ? (o.transparent = !0, o.depthWrite = !1) : (o.transparent = !1, l === Gn.MASK && (o.alphaTest = i.alphaCutoff === void 0 ? .5 : i.alphaCutoff)), i.normalTexture !== void 0 && a !== h && (c.push(t.assignTexture(o, "normalMap", i.normalTexture)), o.normalScale = new y(1, 1), i.normalTexture.scale !== void 0)) {
			let e = i.normalTexture.scale;
			o.normalScale.set(e, e);
		}
		if (i.occlusionTexture !== void 0 && a !== h && (c.push(t.assignTexture(o, "aoMap", i.occlusionTexture)), i.occlusionTexture.strength !== void 0 && (o.aoMapIntensity = i.occlusionTexture.strength)), i.emissiveFactor !== void 0 && a !== h) {
			let e = i.emissiveFactor;
			o.emissive = new T().setRGB(e[0], e[1], e[2], A);
		}
		return i.emissiveTexture !== void 0 && a !== h && c.push(t.assignTexture(o, "emissiveMap", i.emissiveTexture, Ne)), Promise.all(c).then(function() {
			let n = new a(o);
			return i.name && (n.name = i.name), Q(n, i), t.associations.set(n, { materials: e }), i.extensions && Z(r, n, i), n;
		});
	}
	createUniqueName(e) {
		let t = Me.sanitizeNodeName(e || "");
		return t in this.nodeNamesUsed ? t + "_" + ++this.nodeNamesUsed[t] : (this.nodeNamesUsed[t] = 0, t);
	}
	loadGeometries(e) {
		let t = this, n = this.extensions, r = this.primitiveCache;
		function i(e) {
			return n[J.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(e, t).then(function(n) {
				return nr(n, e, t);
			});
		}
		let a = [];
		for (let n = 0, o = e.length; n < o; n++) {
			let o = e[n], s = Yn(o), c = r[s];
			if (c) a.push(c.promise);
			else {
				let e;
				e = o.extensions && o.extensions[J.KHR_DRACO_MESH_COMPRESSION] ? i(o) : nr(new Ge(), o, t), o.mode === Y.TRIANGLE_STRIP ? e = e.then((e) => rn(e, 1)) : o.mode === Y.TRIANGLE_FAN && (e = e.then((e) => rn(e, 2))), r[s] = {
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
			let t = a[e].material === void 0 ? Kn(this.cache) : this.getDependency("material", a[e].material);
			o.push(t);
		}
		return o.push(t.loadGeometries(a)), Promise.all(o).then(async function(n) {
			let o = n.slice(0, n.length - 1), s = n[n.length - 1], c = [];
			for (let n = 0, l = s.length; n < l; n++) {
				let l = s[n], f = a[n], p, m = o[n];
				if (f.mode === Y.TRIANGLES || f.mode === Y.TRIANGLE_STRIP || f.mode === Y.TRIANGLE_FAN || f.mode === void 0) {
					let e = i.isSkinnedMesh === !0, t = l.hasAttribute("skinIndex") && l.hasAttribute("skinWeight");
					e && t === !1 && console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."), p = e && t ? new pe(l, m) : new d(l, m), p.isSkinnedMesh === !0 && p.normalizeSkinWeights();
				} else if (f.mode === Y.LINES) p = new u(l, m);
				else if (f.mode === Y.LINE_STRIP) p = new _(l, m);
				else if (f.mode === Y.LINE_LOOP) p = new te(l, m);
				else if (f.mode === Y.POINTS) p = new He(l, m);
				else throw Error("THREE.GLTFLoader: Primitive mode unsupported: " + f.mode);
				Object.keys(p.geometry.morphAttributes).length > 0 && Jn(p, i), p.name = t.createUniqueName(i.name || "mesh_" + e), Q(p, i), f.extensions && Z(r, p, f), t.assignFinalMaterial(p), c.push(p);
			}
			for (let n = 0, r = c.length; n < r; n++) t.associations.set(c[n], {
				meshes: e,
				primitives: n
			});
			if (c.length === 1) return i.extensions && Z(r, c[0], i), c[0];
			let l = new O();
			i.extensions && Z(r, l, i), t.associations.set(l, { meshes: e });
			for (let e = 0, t = c.length; e < t; e++) l.add(c[e]);
			return l;
		});
	}
	loadCamera(e) {
		let t, n = this.json.cameras[e], r = n[n.type];
		if (!r) console.warn("THREE.GLTFLoader: Missing camera parameters.");
		else return n.type === "perspective" ? t = new Oe(se.radToDeg(r.yfov), r.aspectRatio || 1, r.znear || 1, r.zfar || 2e6) : n.type === "orthographic" && (t = new Be(-r.xmag, r.xmag, r.ymag, -r.ymag, r.znear, r.zfar)), n.name && (t.name = this.createUniqueName(n.name)), Q(t, n), Promise.resolve(t);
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
					let t = new le();
					n !== null && t.fromArray(n.array, e * 16), a.push(t);
				} else console.warn("THREE.GLTFLoader: Joint \"%s\" could not be found.", t.joints[e]);
			}
			return new we(i, a);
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
			let u = new De(i, void 0, l);
			return Q(u, r), u;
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
		let t = this.json, n = this, r = t.nodes[e], i = n._loadNodeShallow(e), a = [], o = r.children || [];
		for (let e = 0, t = o.length; e < t; e++) a.push(n.getDependency("node", o[e]));
		let s = r.skin === void 0 ? Promise.resolve(null) : n.getDependency("skin", r.skin);
		return Promise.all([
			i,
			Promise.all(a),
			s
		]).then(function(e) {
			let t = e[0], n = e[1], r = e[2];
			r !== null && t.traverse(function(e) {
				e.isSkinnedMesh && e.bind(r, $n);
			});
			for (let e = 0, r = n.length; e < r; e++) t.add(n[e]);
			if (t.userData.pivot !== void 0 && n.length > 0) {
				let e = t.userData.pivot, r = n[0];
				t.pivot = new w().fromArray(e), t.position.x -= e[0], t.position.y -= e[1], t.position.z -= e[2], r.position.set(0, 0, 0), delete t.userData.pivot;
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
			if (o = i.isBone === !0 ? new Ie() : t.length > 1 ? new O() : t.length === 1 ? t[0] : new We(), o !== t[0]) for (let e = 0, n = t.length; e < n; e++) o.add(t[e]);
			if (i.name && (o.userData.name = i.name, o.name = a), Q(o, i), i.extensions && Z(n, o, i), i.matrix !== void 0) {
				let e = new le();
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
		let t = this.extensions, n = this.json.scenes[e], r = this, i = new O();
		n.name && (i.name = r.createUniqueName(n.name)), Q(i, n), n.extensions && Z(t, i, n);
		let a = n.nodes || [], o = [];
		for (let e = 0, t = a.length; e < t; e++) o.push(r.getDependency("node", a[e]));
		return Promise.all(o).then(function(e) {
			for (let t = 0, n = e.length; t < n; t++) {
				let n = e[t];
				n.parent === null ? i.add(n) : i.add(on(n));
			}
			return r.associations = ((e) => {
				let t = /* @__PURE__ */ new Map();
				for (let [e, n] of r.associations) (e instanceof f || e instanceof Xe) && t.set(e, n);
				return e.traverse((e) => {
					let n = r.associations.get(e);
					n != null && t.set(e, n);
				}), t;
			})(i), i;
		});
	}
	_createAnimationTracks(e, r, i, a, o) {
		let s = [], c = e.name ? e.name : e.uuid, l = [];
		function u(e) {
			e.morphTargetInfluences && l.push(e.name ? e.name : e.uuid);
		}
		X[o.path] === X.weights ? (u(e), e.isGroup && e.children.forEach(u)) : l.push(c);
		let d;
		switch (X[o.path]) {
			case X.weights:
				d = xe;
				break;
			case X.rotation:
				d = be;
				break;
			case X.translation:
			case X.scale:
				d = n;
				break;
			default: switch (i.itemSize) {
				case 1:
					d = xe;
					break;
				default: d = n;
			}
		}
		let f = a.interpolation === void 0 ? t : Wn[a.interpolation], p = this._getArrayFromAccessor(i);
		for (let e = 0, t = l.length; e < t; e++) {
			let t = new d(l[e] + "." + X[o.path], r.array, p, f);
			a.interpolation === "CUBICSPLINE" && this._createCubicSplineTrackInterpolant(t), s.push(t);
		}
		return s;
	}
	_getArrayFromAccessor(e) {
		let t = e.array;
		if (e.normalized) {
			let e = Zn(t.constructor), n = new Float32Array(t.length);
			for (let r = 0, i = t.length; r < i; r++) n[r] = t[r] * e;
			t = n;
		}
		return t;
	}
	_createCubicSplineTrackInterpolant(e) {
		e.createInterpolant = function(e) {
			return new (this instanceof be ? Rn : In)(this.times, this.values, this.getValueSize() / 3, e);
		}, e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline = !0;
	}
};
function tr(e, t, n) {
	let r = t.attributes, i = new Ve();
	if (r.POSITION !== void 0) {
		let e = n.json.accessors[r.POSITION], t = e.min, a = e.max;
		if (t !== void 0 && a !== void 0) {
			if (i.set(new w(t[0], t[1], t[2]), new w(a[0], a[1], a[2])), e.normalized) {
				let t = Zn(zn[e.componentType]);
				i.min.multiplyScalar(t), i.max.multiplyScalar(t);
			}
		} else {
			console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");
			return;
		}
	} else return;
	let a = t.targets;
	if (a !== void 0) {
		let e = new w(), t = new w();
		for (let r = 0, i = a.length; r < i; r++) {
			let i = a[r];
			if (i.POSITION !== void 0) {
				let r = n.json.accessors[i.POSITION], a = r.min, o = r.max;
				if (a !== void 0 && o !== void 0) {
					if (t.setX(Math.max(Math.abs(a[0]), Math.abs(o[0]))), t.setY(Math.max(Math.abs(a[1]), Math.abs(o[1]))), t.setZ(Math.max(Math.abs(a[2]), Math.abs(o[2]))), r.normalized) {
						let e = Zn(zn[r.componentType]);
						t.multiplyScalar(e);
					}
					e.max(t);
				} else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");
			}
		}
		i.expandByVector(e);
	}
	e.boundingBox = i;
	let o = new Je();
	i.getCenter(o.center), o.radius = i.min.distanceTo(i.max) / 2, e.boundingSphere = o;
}
function nr(e, t, n) {
	let r = t.attributes, i = [];
	function a(t, r) {
		return n.getDependency("accessor", t).then(function(t) {
			e.setAttribute(r, t);
		});
	}
	for (let t in r) {
		let n = Un[t] || t.toLowerCase();
		n in e.attributes || i.push(a(r[t], n));
	}
	if (t.indices !== void 0 && !e.index) {
		let r = n.getDependency("accessor", t.indices).then(function(t) {
			e.setIndex(t);
		});
		i.push(r);
	}
	return Te.workingColorSpace !== "srgb-linear" && "COLOR_0" in r && console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${Te.workingColorSpace}" not supported.`), Q(e, t), tr(e, t, n), Promise.all(i).then(function() {
		return t.targets === void 0 ? e : qn(e, t.targets, n);
	});
}
// skiss/vandrarnas-grafik.ts
var rr = [
	"#ffcc66",
	"#66e0ff",
	"#ff7a9a",
	"#9dff7a",
	"#c9a0ff",
	"#ff9a3c",
	"#3fd0b0",
	"#f2f2f2"
], ir = [
	"legoknekt",
	"tjuv",
	"ortkvinna",
	"kartritare",
	"ormtjusare",
	"pilgrim"
], ar = 1.29, or = {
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
}, sr = {
	storHuva: 1.12,
	turban: 1.2,
	turbantopp: 1.2,
	"brätte0.4": 1.15,
	storHjälm: 1.15,
	hjälmkant: 1.15
}, cr = (e) => e instanceof d ? e.geometry.name : "", lr = new h({
	color: 788742,
	side: 1
});
lr.onBeforeCompile = (e) => {
	e.vertexShader = e.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n	transformed += normalize(normal) * 0.026;");
};
function ur(e) {
	let t = new T(e), n = {
		h: 0,
		s: 0,
		l: 0
	};
	return t.getHSL(n), new T().setHSL(n.h, Math.min(1, n.s * 1.3 + .1), n.l * .86);
}
function dr(e) {
	let t = document.createElement("canvas");
	t.width = t.height = 128;
	let n = t.getContext("2d"), r = n.createRadialGradient(64, 64, 0, 64, 64, 64);
	r.addColorStop(0, e), r.addColorStop(1, "rgba(0,0,0,0)"), n.fillStyle = r, n.fillRect(0, 0, 128, 128);
	let i = new ye(t);
	return i.colorSpace = Ne, i;
}
var fr = dr("rgba(255,255,255,1)");
function pr(e, t, n = {}) {
	let r = n.synas ?? !!n.efter, i = n.silhuett ?? !!n.efter, a = F(I(e, t), t), o = a.grupp;
	o.rotation.y = n.vinkel ?? .45;
	let s = null, c = [], l = [];
	o.traverse((e) => {
		cr(e) === "ben" && l.push(e), e instanceof O && e.children.some((e) => cr(e) === "stortHuvud") && (s = e), e instanceof O && e.children.some((e) => cr(e) === "arm") && c.push(e);
	});
	let u = s, f = c.find((e) => e.position.x > 0), p = c.find((e) => e !== f), m = [], g = /* @__PURE__ */ new Map(), _ = new T(t);
	if (o.traverse((e) => {
		if (!(e instanceof d)) return;
		if (e.userData.kontur) {
			r && (e.material = lr);
			return;
		}
		if (!(e.material instanceof E)) return;
		let n = g.get(e.material);
		n || (n = Ot(e.material, r), r && e.material.color.equals(_) && !/sockel/.test(cr(e)) && n.color.copy(ur(t)), g.set(e.material, n), m.push(n)), e.material = n;
	}), i) {
		let t = new Set(or[e] || []);
		u.traverse((e) => {
			let n = cr(e);
			n && (n === "stortHuvud" ? e.scale.setScalar(1.2) : n === "vandraröga" && e.position.set(e.position.x * 1.25, e.position.y, e.position.z * 1.22), e.parent === u && e.position.y > 1.23 && n !== "stortHuvud" && (e.position.y = ar + (e.position.y - ar) * 1.2), (t.has(n) || n.startsWith("stav")) && (n.startsWith("stav") ? e.scale.set(1.25, 1, 1.25) : e.scale.multiplyScalar(sr[n] || 1.4)));
		});
	}
	if (n.egen !== void 0) {
		let e = new d(new he(3.4, 3.4), new h({
			map: fr,
			color: n.egen >= 4 ? 16730666 : 16756832,
			transparent: !0,
			opacity: .95,
			blending: 2,
			depthWrite: !1
		}));
		e.rotation.x = -Math.PI / 2, e.position.y = .015, o.add(e);
		let r = new d(new ze(.56, .66, 40), new h({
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
		bar: f,
		annan: p,
		ben: l,
		material: m
	};
}
var mr = (e) => document.getElementById(e);
function hr(e, t, n) {
	rr.forEach((r, i) => {
		let a = pr(ir[i % 6], r, {
			efter: t,
			synas: t,
			silhuett: !1,
			egen: i === 0 && t ? n : void 0
		});
		if (a.rot.position.set((i - 3.5) * 1.2, 0, (i - 3.5) * -1.2), i === 0 && !t) {
			let e = new d(new ze(.56, .66, 40), new h({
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
for (let [e, t] of [["s1fore", !1], ["s1efter", !0]]) for (let n of [1, 4]) {
	let r = D(mr(e + n), 640, 170, 39, new w(0, .7, 0));
	Ue(r, n), hr(r, t, n), gr.push(r);
}
for (let [e, t, n] of [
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
	let r = n > 26, i = D(mr(e), r ? 640 : 330, r ? 240 : 110, n, new w(0, .7, 0));
	ir.forEach((e, n) => {
		let r = pr(e, rr[n], {
			efter: t,
			synas: !1,
			silhuett: t,
			vinkel: .25
		});
		r.rot.position.set((n - 2.5) * 1.24, 0, (n - 2.5) * -1.24), i.scen.add(r.rot);
		let a = i.rita;
		i.rita = (e) => {
			a(e), r.figur.steg(e + n * 250, !1);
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
for (let e of [!1, !0]) xr.forEach(([t, n, r]) => {
	let i = D(mr("s3" + (e ? "efter" : "fore") + "-" + t), 150, 150, 26 * 1.95, new w(0, .85, 0)), a = pr(n, r, { efter: e });
	i.scen.add(a.rot);
	let o = a.rot.userData.modell, s = new d(new b(.1, 0), new E({
		color: 12068906,
		flatShading: !0
	}));
	s.position.set(0, -.5, .06), s.visible = !1, a.bar.add(s), i.rita = (n) => {
		let r = Sr[t] || 0, i = r + 900, c = r ? Math.min(1, n % i / r) : 0;
		a.figur.steg(n, !1), o.position.set(0, ct, 0), o.rotation.set(0, 0, 0), a.kropp.rotation.z = 0, a.bar.rotation.z = .22, a.material.forEach((e) => e.emissive.setRGB(0, 0, 0)), r && _r(o, t, c, n), e && br(a, t, c, n, s);
	};
});
function Cr(e, t, n) {
	let r = new Float32Array(e * 3), i = new Ge();
	return i.setAttribute("position", new je(r, 3)), new He(i, new ve({
		color: t,
		size: n,
		map: fr,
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
].forEach(([e, t, n], r) => {
	let i = D(mr("s4-" + e), 150, 150, 26 * 1.95, new w(0, .85, 0)), a = pr(t, n, {
		efter: !0,
		egen: e === "morker" ? void 0 : 1
	});
	i.scen.add(a.rot);
	let o = a.rot.userData.modell, s = null;
	if (e === "gift" && (s = Cr(14, 9101146, .16), a.material.forEach((e) => {
		e.color.getHex() === 14995378 && e.color.set(11061392);
	})), e === "guld" && (s = Cr(12, 16767072, .13)), s && o.add(s), e === "morker" && (a.material.forEach((e) => e.color.multiplyScalar(.55)), i.fackla.intensity = 6), e === "blick") {
		let e = new Ze(new ie({
			map: fr,
			color: 16767050,
			transparent: !0,
			depthWrite: !1,
			blending: 2
		}));
		e.scale.set(.7, .4, 1), e.position.y = 2.04, o.add(e);
		let t = new d(new S(.05, .2, .02), new h({ color: 1707012 }));
		t.position.y = 2.04, o.add(t), i.rita = (n) => {
			a.figur.steg(n, !1), e.material.opacity = .7 + .3 * Math.sin(n / 300), t.lookAt(i.kam.position);
		};
	} else i.rita = (t) => {
		if (a.figur.steg(e === "lagt" ? t * .5 : t + r * 200, !1), e === "lagt" && (a.kropp.rotation.x = .28, a.kropp.rotation.z = .12 + Math.sin(t / 800) * .03), s) {
			let n = s.geometry.getAttribute("position");
			for (let r = 0; r < n.count; r++) {
				let i = (t / (e === "gift" ? 1600 : 900) + r / n.count) % 1, a = r * 2.4;
				e === "gift" ? n.setXYZ(r, Math.cos(a) * .22, 1.19 + i * .9, Math.sin(a) * .22 + .1) : n.setXYZ(r, Math.cos(a + t / 700) * .32, .6 + Math.sin(r * 7.1 + t / 200) * .12, Math.sin(a + t / 700) * .32);
			}
			n.needsUpdate = !0, s.material.opacity = e === "gift" ? .8 : .5 + .5 * Math.abs(Math.sin(t / 120));
		}
	};
}), [
	0,
	1,
	2
].forEach((e) => {
	let t = D(mr("s5-" + e), 170, 150, 26 * 1.95, new w(0, .85, 0)), n = pr("pilgrim", "#66e0ff", {
		efter: !0,
		vinkel: Math.PI * 1.25 - .35
	});
	if (t.scen.add(n.rot), e > 0) {
		let t = e === 1 ? .2 : .32, r = new d(new b(t, 0), new E({
			color: 6968372,
			flatShading: !0
		}));
		r.position.set(.05, .82 - (e === 2 ? .04 : 0), -.3 - t * .6), r.castShadow = !0, n.kropp.add(r);
		for (let r = 0; r < e * 3; r++) {
			let e = new d(new x(.05, .05, .015, 10), new E({
				color: 15251504,
				emissive: 3811328
			}));
			e.position.set(.05 + Math.cos(r * 2.1) * t * .45, .82 + t * .9, -.3 - t * .6 + Math.sin(r * 2.1) * t * .45), e.rotation.set(Math.cos(r) * .6, 0, Math.sin(r) * .6), n.kropp.add(e);
		}
	}
	t.rita = (t) => n.figur.steg(t + e * 300, !1);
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
		cr(e) === t && n.push(e);
	}), n;
}, Dr = (e, t) => $(e, t)[0].parent;
function Or(e) {
	let t = F(yt(e), "#7a2418"), n = t.grupp;
	n.rotation.y = .55;
	let r = [], i = /* @__PURE__ */ new Map();
	return n.traverse((e) => {
		if (!(e instanceof d) || e.userData.kontur || !(e.material instanceof E)) return;
		let t = i.get(e.material);
		t || (t = Ot(e.material, !1), i.set(e.material, t), r.push(t)), e.material = t;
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
				if (c === "dyker upp") t.figur.dor(1 - r(l)), t.modell.position.y = ct - .25 * (1 - r(l));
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
			let e = Dr(t.rot, "yngelhuvud"), i = e.parent, a = new d(new S(.025, .01, .18), new h({ color: 11545130 }));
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
			let e = Dr(t.rot, "vakttorso"), a = $(t.rot, "vaktsköld")[0], o = $(t.rot, "spjut")[0], s = $(t.rot, "udd")[0], c = $(t.rot, "fjäll"), l = $(t.rot, "vaktben"), u = new O();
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
		let n = mr("s7" + (t ? "efter" : "fore") + "-" + e), r = D(n, 170, 170, 26 * 1.95, new w(0, .85, 0)), i = Or(e);
		r.scen.add(i.rot);
		let a = document.getElementById(n.id + "-fas"), o = t ? kr(e, i) : null;
		r.rita = (e) => {
			let { namn: n, f: r } = Er(e);
			a && a.textContent !== n && (a.textContent = n), i.modell.position.set(0, ct, 0), i.modell.rotation.set(0, 0, 0);
			let s = n.startsWith("trött");
			i.figur.steg(t && s ? e * .45 : e, !1), t ? o(n, r, e) : (n === "anfaller" && _r(i.modell, "anfall", r, e), n === "träffad" && _r(i.modell, "traffad", r, e));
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
	let e = new O(), t = new E({
		color: 15251530,
		emissive: 2759680
	}), n = 3, r = () => (n = n * 16807 % 2147483647) / 2147483647;
	for (let n = 0; n < 5; n++) {
		let i = .9 - n * .17;
		for (let a = 0; a < 12 - n * 2; a++) {
			let a = r() * Math.PI * 2, o = r() * i, s = new d(new x(.16, .16, .05, 10), t);
			s.rotation.set((r() - .5) * .6, 0, (r() - .5) * .6), s.position.set(Math.cos(a) * o, .03 + n * .08 + r() * .03, Math.sin(a) * o), e.add(s);
		}
	}
	return e;
}
for (let e of [!1, !0]) {
	let t = mr("s8" + (e ? "efter" : "fore")), n = D(t, 340, 220, 98.8, new w(0, .6, 0));
	n.scen.add(Mr());
	let r = Dt();
	n.scen.add(r.grupp);
	let i = document.getElementById(t.id + "-fas"), a = Dr(r.grupp, "ormskalle"), o = Dr(r.grupp, "ormkropp"), s = $(r.grupp, "ormlock"), c = $(r.grupp, "ormöga"), l = $(r.grupp, "ormtunga")[0];
	n.rita = (t) => {
		let n = t % jr, u = "", d = 0, f = 0;
		for (let [e, t, r] of Ar) {
			if (n < t) {
				u = e, d = n / t, f = r;
				break;
			}
			n -= t;
		}
		i && i.textContent !== u && (i.textContent = u);
		let p = f === -2 ? d * 3500 : Infinity;
		if (r.steg(t, f === -2 ? 2 : f, p), e && (u === "sover lätt" && Math.sin(t / 900) > .6 ? (s[0].visible = !1, c[0].visible = !0, c[0].scale.set(1, .25, 1)) : c.forEach((e) => e.scale.set(1, .7, 1)), u === "någon tar en näve" && (l.visible = Math.floor(t / 110) % 2 == 0, a.rotation.y += Math.sin(d * Math.PI) * .35), u === "vaknar")) {
			let e = Math.sin(Math.PI * Math.min(1, d * 1.4));
			o.scale.multiplyScalar(1 - .06 * e), d > .3 && d < .75 && (a.rotation.y += Math.sin((d - .3) / .45 * Math.PI * 2) * .7);
		}
	};
}
var Nr = "modeller-prov/", Pr = new cn(), Fr = /* @__PURE__ */ new Map();
function Ir(e) {
	let t = Fr.get(e);
	return t || (t = Pr.loadAsync(Nr + e), Fr.set(e, t)), t;
}
function Lr(e) {
	let t = new h({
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
	let t = yt(e), n = t ? F(t, "#7a2418") : F(I(e, Hr), Hr), r = n.grupp.userData.modell, i = new Ve().setFromObject(r.children[0]).getSize(new w());
	return {
		fig: n,
		storlek: Math.max(i.x, i.z),
		hojd: i.y
	};
}
async function Wr(e, t) {
	let n = Rr[e], r;
	try {
		r = await Ir(n.fil);
	} catch {
		return null;
	}
	let { clone: i } = await Promise.resolve().then(() => an), a = i(r.scene);
	a.traverse((e) => {
		e instanceof d && (n.behall.test(e.name) || (e.visible = !1), e.castShadow = !0);
	});
	let o = Ur(n.jamfor), s = new Ve();
	a.updateMatrixWorld(!0), a.traverse((e) => {
		e instanceof d && e.visible && s.expandByObject(e);
	});
	let c = s.getSize(new w()), l = n.hojd === "hojd" ? o.hojd / c.y : o.storlek * 1.15 / Math.max(c.x, c.z);
	if (a.scale.setScalar(l), t) {
		let e = /* @__PURE__ */ new Map(), t = [];
		a.traverse((r) => {
			if (!(r instanceof d) || !r.visible) return;
			let i = r.material, a = n.mantel && n.mantel.test(r.name) || !!n.mantelMaterial && i.name === n.mantelMaterial, o = a ? null : i, s = o ? e.get(o) : void 0;
			if (!s) {
				let t = new E({
					map: i.map,
					color: i.color.clone()
				});
				n.farger && n.farger[i.name] && t.color.set(n.farger[i.name]), a && t.color.copy(n.mantelMaterial ? new T(Hr) : ur(Hr).multiplyScalar(1.6)), kt(t), s = Ot(t, !0), o && e.set(o, s);
			}
			r.material = s, r instanceof pe && t.push(r);
		}), a.updateMatrixWorld(!0), t.forEach((e) => {
			let t = e.getWorldScale(new w()).x, n = new pe(e.geometry, Lr(.026 / t));
			n.bind(e.skeleton, e.bindMatrix), n.position.copy(e.position), n.quaternion.copy(e.quaternion), n.scale.copy(e.scale), e.parent.add(n);
		});
	}
	let u = F({
		grupp: new O(),
		steg() {}
	}, n.jamfor === "yngel" ? "#7a2418" : Hr, (n.jamfor, 1));
	u.grupp.userData.modell.add(a);
	let f = u.grupp;
	f.rotation.y = .45;
	let p = new me(a), m = /* @__PURE__ */ new Map();
	for (let e of r.animations) m.set(e.name, p.clipAction(e));
	return {
		rot: f,
		spela: (e, t) => {
			let r = n.klipp[e] || n.klipp.vilar;
			m.forEach((e, t) => {
				t !== r && e.stop();
			});
			let i = m.get(r);
			if (!i) return;
			i.play();
			let a = i.getClip().duration, o = t / 1e3;
			i.time = e === "dör" || e === "träffad" || e === "anfaller" ? Math.min(o, a - .001) : o % a, p.update(0);
		}
	};
}
Object.keys(Rr).forEach((e) => {
	let t = Rr[e];
	for (let [n, r] of [["mellan", !1], ["nara", !0]]) for (let i of [
		"idag",
		"orig",
		"stil"
	]) {
		let a = document.getElementById(`s9-${e}-${n}-${i}`);
		if (!a) continue;
		let o = r ? 200 : 110, s = D(a, o, o, r ? 62.4 : 26, new w(0, r ? .8 : .6, 0)), c = document.getElementById(`s9-${e}-fas`);
		if (i === "idag") {
			let { fig: e } = Ur(t.jamfor);
			e.grupp.rotation.y = .45, s.scen.add(e.grupp);
			let n = e.grupp.userData.modell;
			s.rita = (t) => {
				let { namn: i, f: a } = Vr(t);
				if (c && !r && c.textContent !== i && (c.textContent = i), n.position.set(0, ct, 0), n.rotation.set(0, 0, 0), e.steg(t, !1), i === "anfaller" && _r(n, "anfall", a, t), i === "träffad" && _r(n, "traffad", a, t), i === "söker" && _r(n, "sok", a, t), i === "dör") {
					let t = 1 - (1 - Math.min(1, a * 1.6)) ** 3;
					e.dor ? e.dor(Math.min(1, a * 1.6)) : (n.rotation.x += t * Math.PI * .48, n.position.y += t * .2);
				} else e.dor && e.dor(0);
			};
		} else Wr(e, i === "stil").then((e) => {
			e ? (s.scen.add(e.rot), s.rita = (t) => {
				let { namn: n, ms: r } = Vr(t);
				e.spela(n, r);
			}) : a.replaceWith(Object.assign(document.createElement("p"), {
				className: "saknas",
				textContent: "Modellen finns inte här (se docs/fria-modeller.md)."
			}));
		});
	}
});
for (let e of [!1, !0]) {
	let t = document.getElementById(e ? "s10efter" : "s10fore");
	if (t) {
		let n = D(t, 640, 150, 29.9, new w(0, .6, 0)), r = [];
		zt.forEach(([t, , i], a) => {
			let o = e ? Bt(i, W[a]) : F(I(t, W[a]), W[a]);
			o.grupp.position.set((a - 2.5) * 1.25, 0, -(a - 2.5) * 1.25), o.grupp.rotation.y = .45, n.scen.add(o.grupp), r.push(o);
		}), n.rita = (e) => r.forEach((t) => t.steg(e, !1));
	}
}
zt.forEach(([e, , t], n) => {
	for (let r of [!1, !0]) {
		let i = document.getElementById(`s10-${e}-${r ? "efter" : "fore"}`);
		if (!i) continue;
		let a = D(i, 170, 190, 65, new w(0, .85, 0)), o = r ? Bt(t, W[n]) : F(I(e, W[n]), W[n]);
		o.grupp.rotation.y = .45, a.scen.add(o.grupp), a.rita = (e) => o.steg(e, !1);
	}
});
for (let e of [!1, !0]) {
	let t = document.getElementById(e ? "s11efter" : "s11fore");
	if (!t) continue;
	let n = D(t, 560, 150, 29.9, new w(0, .6, 0)), r = [];
	Jt.forEach(([t, , i], a) => {
		let o = e ? Yt(i) : F(yt(t), "#7a2418");
		o.grupp.position.set((a - 2) * 1.35, 0, -(a - 2) * 1.35), o.grupp.rotation.y = .45, n.scen.add(o.grupp), r.push(o);
	}), n.rita = (e) => r.forEach((t) => t.steg(e, !1));
}
Jt.forEach(([e, , t]) => {
	for (let n of [!1, !0]) {
		let r = document.getElementById(`s11-${e}-${n ? "efter" : "fore"}`);
		if (!r) continue;
		let i = D(r, 170, 190, 62.4, new w(0, .75, 0)), a = n ? Yt(t) : F(yt(e), "#7a2418");
		a.grupp.rotation.y = .45, i.scen.add(a.grupp), i.rita = (e) => a.steg(e, !1);
	}
});
for (let [e, t] of [
	["s12klass-idag", 0],
	["s12klass-egna", 1],
	["s12klass-mork", 2]
]) {
	let n = document.getElementById(e);
	if (!n) continue;
	let r = D(n, 640, 150, 29.9, new w(0, .6, 0)), i = [];
	zt.forEach(([e, , n], a) => {
		let o = t === 0 ? F(I(e, W[a]), W[a]) : t === 1 ? Bt(n, W[a]) : tn(n, W[a]);
		o.grupp.position.set((a - 2.5) * 1.25, 0, -(a - 2.5) * 1.25), o.grupp.rotation.y = .45, r.scen.add(o.grupp), i.push(o);
	}), r.rita = (e) => i.forEach((t) => t.steg(e, !1));
}
for (let [e, t] of [
	["s12var-idag", 0],
	["s12var-egna", 1],
	["s12var-mork", 2]
]) {
	let n = document.getElementById(e);
	if (!n) continue;
	let r = D(n, 640, 170, 29.9, new w(0, .7, 0)), i = [];
	Jt.forEach(([e, , n], a) => {
		let o = t === 0 ? F(yt(e), "#7a2418") : t === 1 ? Yt(n) : nn(e, n);
		o.grupp.position.set((a - 2) * 1.5, 0, -(a - 2) * 1.5), o.grupp.rotation.y = .45, r.scen.add(o.grupp), i.push(o);
	}), r.rita = (e) => i.forEach((t) => t.steg(e, !1));
}
zt.forEach(([e, , t], n) => {
	let r = document.getElementById(`s12-${e}`);
	if (!r) return;
	let i = D(r, 150, 180, 62.4, new w(0, .85, 0)), a = tn(t, W[n]);
	a.grupp.rotation.y = .45, i.scen.add(a.grupp), i.rita = (e) => a.steg(e, !1);
}), Jt.forEach(([e, , t]) => {
	let n = document.getElementById(`s12-${e}`);
	if (!n) return;
	let r = D(n, 150, 180, 52, new w(0, .95, 0)), i = nn(e, t);
	i.grupp.rotation.y = .45, r.scen.add(i.grupp), r.rita = (e) => i.steg(e, !1);
});
function Gr(e) {
	e.traverse((e) => {
		e instanceof d && (e.userData.kontur ? e.material = lr : e.material instanceof E && (e.material = Ot(e.material, !0)));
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
	let e = D(Jr, 1e3, 380, 39, new w(-.3, .7, -.3)), t = new O();
	e.scen.add(t);
	let n = [], r = 0, i = (e) => new w((e - 2.5) * 2.1 + 1.6, 0, -(e - 2.5) * 2.1 + 1.6), a = (e) => new w((e - 2) * 2.6 - 2.2, 0, -(e - 2) * 2.6 - 2.2), o = (e) => e.traverse((e) => {
		if (e instanceof d && e.material instanceof E) {
			let t = e.material.clone(), n = t.color.getHSL({
				h: 0,
				s: 0,
				l: 0
			}).l;
			t.color.setHSL(0, 0, n * .7), t.transparent = !0, t.opacity = .55, e.material = t;
		}
	}), s = (e, r) => {
		e.grupp.position.copy(r), e.grupp.rotation.y = .45, t.add(e.grupp), n.push(e);
	}, c = (e) => {
		r++;
		let c = r;
		t.clear(), n = [], document.querySelectorAll("[data-vag]").forEach((t) => t.classList.toggle("aktiv", t.dataset.vag === e));
		let l = document.getElementById("s0vagtext");
		l && (l.textContent = Kr[e]), zt.forEach(([t, , n], a) => {
			let l = W[a], u = null;
			if (e === "idag") {
				let e = F(I(t, l), l);
				u = {
					grupp: e.grupp,
					steg: (t) => e.steg(t + a * 300, !1)
				};
			} else if (e === "A") {
				let e = pr(t, l, {
					efter: !0,
					egen: a === 0 ? 1 : void 0
				});
				u = {
					grupp: e.rot,
					steg: (t) => e.figur.steg(t + a * 300, !1)
				};
			} else if (e === "B") {
				let e = Bt(n, l);
				u = {
					grupp: e.grupp,
					steg: (t) => e.steg(t, !1)
				};
			} else if (e === "C") {
				let e = tn(n, l);
				u = {
					grupp: e.grupp,
					steg: (t) => e.steg(t, !1)
				};
			} else if (e === "D") {
				let e = qr[t];
				if (e) Wr(e, !0).then((e) => {
					e && c === r && s({
						grupp: e.rot,
						steg: (t) => e.spela("vilar", t)
					}, i(a));
				});
				else {
					let e = F(I(t, l), l);
					o(e.grupp), u = {
						grupp: e.grupp,
						steg: (t) => e.steg(t + a * 300, !1)
					};
				}
			}
			u && s(u, i(a));
		}), Jt.forEach(([t, , n], i) => {
			let l = null;
			if (e === "idag" || e === "A" || e === "D" && !qr[t]) {
				let n = F(yt(t), "#7a2418");
				e === "A" && Gr(n.grupp), e === "D" && o(n.grupp), l = {
					grupp: n.grupp,
					steg: (e) => n.steg(e + i * 400, !1)
				};
			} else if (e === "B") {
				let e = Yt(n);
				l = {
					grupp: e.grupp,
					steg: (t) => e.steg(t, !1)
				};
			} else if (e === "C") {
				let e = nn(t, n);
				l = {
					grupp: e.grupp,
					steg: (t) => e.steg(t, !1)
				};
			} else e === "D" && Wr(qr[t], !0).then((e) => {
				e && c === r && s({
					grupp: e.rot,
					steg: (t) => e.spela("vilar", t)
				}, a(i));
			});
			l && s(l, a(i));
		});
	};
	e.rita = (e) => n.forEach((t) => t.steg(e)), document.querySelectorAll("[data-vag]").forEach((e) => e.addEventListener("click", (t) => {
		t.target.tagName !== "A" && (c(e.dataset.vag), e.classList.contains("vag") && document.getElementById("s0vag")?.scrollIntoView({
			behavior: "smooth",
			block: "center"
		}));
	})), c("C");
}
Pe();
