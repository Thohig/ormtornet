import { At as e, C as t, Ct as n, Dt as r, J as i, K as a, M as o, Ot as s, S as c, St as l, U as u, _ as d, b as f, bt as p, c as m, ct as h, d as g, f as _, gt as v, h as y, ht as ee, kt as b, l as x, lt as S, mt as C, n as w, o as te, ot as ne, p as re, q as T, r as E, rt as ie, t as ae, u as oe, v as D, vt as se, wt as ce } from "./scen.js";
import { t as le } from "./GLTFLoader.js";
// skiss/modeller-forr.ts
var ue = /* @__PURE__ */ new Map();
function O(e, t = {}) {
	let n = new y(e), r = n.getHexString() + JSON.stringify(t), a = ue.get(r);
	return a || (a = new i({
		color: n,
		flatShading: !0,
		emissive: t.emissive ?? 0,
		transparent: t.opacity !== void 0,
		opacity: t.opacity ?? 1,
		side: t.opacity === void 0 ? 0 : 2
	}), de(a), ue.set(r, a)), a;
}
function de(e) {
	e.onBeforeCompile = (e) => {
		e.fragmentShader = e.fragmentShader.replace("#include <opaque_fragment>", "{\n        vec3 mV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);\n        float mKant = clamp(dot(normal, mV), 0.0, 1.0);\n        float mUpp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));\n        outgoingLight *= mix(0.3, 1.0, smoothstep(0.12, 0.6, mKant));\n        outgoingLight *= 1.0 - 0.4 * clamp(-mUpp, 0.0, 1.0);\n        outgoingLight += diffuseColor.rgb * 0.28 * smoothstep(0.45, 0.9, mUpp);\n      }\n      #include <opaque_fragment>");
	}, e.customProgramCacheKey = () => "malad";
}
var fe = new T({
	color: 1446156,
	side: 1
});
fe.onBeforeCompile = (e) => {
	e.vertexShader = e.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n	transformed += normalize(normal) * 0.016;");
};
function pe(e) {
	let t = [];
	e.traverse((e) => {
		e instanceof a && e.material instanceof i && !e.material.transparent && t.push(e);
	}), t.forEach((e) => {
		let t = new a(e.geometry, fe);
		t.userData.kontur = !0, e.add(t);
	});
}
function k(e) {
	let t = "lys" + new y(e).getHexString(), n = ue.get(t);
	return n || (n = new T({ color: e }), ue.set(t, n)), n;
}
function me(e, t) {
	return new y(e).multiplyScalar(t);
}
var he = /* @__PURE__ */ new Map();
function A(e, t) {
	let n = he.get(e);
	return n || (n = t(), n.name = e, he.set(e, n)), n;
}
function j(e, t, n, r, i = 6) {
	return A(e, () => {
		let e = new D(t, n, r, i);
		return e.translate(0, -r / 2, 0), e;
	});
}
function M(e, t, n = 0, r = 0, i = 0) {
	let o = new a(e, t);
	return o.position.set(n, r, i), o.castShadow = !0, o;
}
function N(e, t, n = 1) {
	let r = new c(), i = new c();
	i.add(M(A("sockel", () => new D(.45, .5, .09, 24)), O(3880755), 0, .045, 0)), i.add(M(A("sockelkant", () => new D(.505, .505, .035, 24)), O(t), 0, .03, 0)), i.add(M(A("sockeltopp", () => new D(.44, .44, .012, 24)), O(4866100), 0, .093, 0)), i.scale.setScalar(Math.max(.85, Math.min(1.6, n))), i.children.forEach((e) => e.receiveShadow = !0);
	let a = new c();
	return a.add(e.grupp), a.position.y = ge, r.add(i, a), r.userData.modell = a, pe(r), {
		grupp: r,
		steg: e.steg,
		dor: e.dor
	};
}
var ge = .1, _e = 14995378, ve = 3025446, ye = 7032622, be = 10132114, xe = 15326400, Se = {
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
}, Ce = {
	topp: .17,
	botten: .3,
	nere: .44,
	lut: 0,
	kappa: .5,
	axel: .21
}, we = 1.08, Te = 1.29;
function P(e, n, i = [], a) {
	let o = (e) => a || e, s = {
		...Ce,
		...Se[e]
	}, l = new c(), u = O(n), f = O(me(n, .5)), m = [-.11, .11].map((e) => {
		let t = M(j("ben", .075, .07, .46), O(ve), e, .46, 0);
		return l.add(t), t;
	}), h = new c();
	l.add(h), h.rotation.x = s.lut, h.position.z = -Math.sin(s.lut) * .46;
	let g = we - s.nere, _ = `torso${s.topp}|${s.botten}|${s.nere}`;
	h.add(M(A(_, () => new D(s.topp, s.botten, g, 8)), u, 0, s.nere + g / 2, 0)), h.add(M(A("hals", () => new D(.07, .08, .1, 6)), O(_e), 0, 1.1, 0)), h.add(M(A("stortHuvud", () => new t(.2, 1)), O(_e), 0, Te, 0)), [-1, 1].forEach((e) => h.add(M(A("vandraröga", () => new x(.045, .05, .04)), O(1709072), e * .075, 1.27, .18))), h.add(M(A("mantel" + s.topp, () => new D(.15, s.topp + .16, .17, 9)), u, 0, 1.04, 0));
	let v = null;
	if (s.kappa > 0) {
		let e = s.kappa;
		v = M(A("kappa" + e, () => {
			let t = new x(.44, e, .035);
			return t.translate(0, -e / 2, 0), t;
		}), u, 0, 1.04, -s.topp - .04), v.rotation.x = .3, h.add(v);
	}
	let [y, ee] = [1, -1].map((e) => {
		let n = new c();
		return n.position.set(e * s.axel, 1.02, 0), n.rotation.z = e * .22, n.add(M(j("arm", .05, .045, .42, 5), u)), n.add(M(A("hand", () => new t(.055, 0)), O(_e), 0, -.44, 0)), h.add(n), n;
	}), b = 0, S = (e, t) => {
		h.add(M(A("brätte" + e, () => new D(e, e, .03, 10)), O(t), 0, 1.44, 0)), h.add(M(A("kulle", () => new D(.15, .19, .2, 8)), O(t), 0, 1.55, 0));
	}, C = (e) => {
		let t = M(A("storHuva", () => new d(.25, .44, 8)), e, 0, 1.49, -.05);
		t.rotation.x = -.28, h.add(t);
	}, w = (e, t) => {
		let n = M(A("stav" + e, () => new D(.025, .03, e, 5)), O(ye), 0, -.44 + e * .4, .05);
		y.add(n), t && (t.position.set(0, -.44 + e * .9, .05), y.add(t)), b = -.2;
	};
	switch (e) {
		case "legoknekt": {
			let e = O(be);
			h.add(M(A("storHjälm", () => new p(.23, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2)), e, 0, 1.3, 0)), h.add(M(A("hjälmkant", () => new D(.245, .245, .04, 9)), e, 0, 1.31, 0)), h.add(M(A("näsa", () => new x(.035, .13, .03)), e, 0, 1.26, .22)), [-1, 1].forEach((t) => {
				let n = M(A("axelskydd", () => new p(.14, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2)), e, t * .27, 1.02, 0);
				n.rotation.z = -t * .35, h.add(n);
			});
			let n = M(A("sköld", () => new D(.28, .28, .05, 8)), O(o(8018482)), -.42, .78, .06);
			n.rotation.z = Math.PI / 2, h.add(n), h.add(M(A("buckla", () => new t(.06, 0)), e, -.46, .78, .06)), y.add(M(A("svärd", () => new x(.04, .55, .06)), e, 0, -.64, .08));
			break;
		}
		case "tjuv":
			C(O(o(2763312))), h.add(M(A("säck", () => new t(.17, 0)), O(6968372), .1, .78, -.3)), y.add(M(A("dolk", () => new x(.03, .22, .05)), O(be), 0, -.52, .06));
			break;
		case "ortkvinna":
			C(f), w(1.35, M(A("blomma", () => new t(.08, 0)), O(o(14708912)))), h.add(M(A("korg", () => new D(.14, .1, .15, 8)), O(9071162), -.36, .62, .1));
			break;
		case "kartritare": {
			C(f);
			let e = O(o(xe));
			h.add(M(A("koger", () => new D(.13, .11, .42, 8)), O(8018484), 0, .86, -.27)), [
				[-.06, .02],
				[.05, .05],
				[0, -.05]
			].forEach(([t, n], r) => {
				let i = M(A("ryggrulle", () => new D(.045, .045, .5, 7)), e, t, 1.05 + r * .03, -.27 + n);
				i.rotation.z = t * 2, h.add(i);
			});
			let t = M(A("rulle", () => new D(.055, .055, .44, 8)), e, 0, -.46, .08);
			t.rotation.z = Math.PI / 2, y.add(t), b = -.6;
			break;
		}
		case "ormtjusare": {
			let e = O(14273966), t = M(A("turban", () => new r(.17, .08, 6, 12)), e, 0, 1.42, 0);
			t.rotation.x = Math.PI / 2, h.add(t), h.add(M(A("turbantopp", () => new p(.17, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2)), e, 0, 1.44, 0));
			let n = M(A("axelorm", () => new r(.23, .05, 5, 14)), O(o(7176256)), 0, 1.1300000000000001, 0);
			n.rotation.x = Math.PI / 2, h.add(n);
			let i = M(A("flöjt", () => new D(.025, .025, .36, 6)), O(ye), 0, -.48, .1);
			i.rotation.x = Math.PI / 2, y.add(i), b = -.9;
			break;
		}
		case "pilgrim":
			S(.4, o(3814704)), w(1.7, M(A("kalebass", () => new t(.09, 0)), O(10119738)));
			break;
		default: C(f);
	}
	return i.forEach((e) => Ee(h, e, s.topp - Ce.topp)), {
		grupp: l,
		steg(e, t) {
			let n = t ? Math.sin(e / 115) : 0;
			m[0].rotation.x = n * .6, m[1].rotation.x = -n * .6, ee.rotation.x = n * .5, y.rotation.x = b + (b ? n * .15 : -n * .5), h.position.y = t ? Math.abs(n) * .04 : Math.sin(e / 700) * .01, v && (v.rotation.x = .3 + (t ? .15 + Math.abs(n) * .12 : Math.sin(e / 900) * .02));
		}
	};
}
function Ee(e, n, i = 0) {
	let a = (t, n, r, a, o = 0, s = 0, c = 0) => {
		t.position.set(n, r, a + Math.sign(a) * i), t.rotation.set(o, s, c), e.add(t);
	};
	switch (n) {
		case "rep":
			a(M(A("repring", () => new r(.1, .03, 4, 10)), O(10123850)), -.27, .6, .06, 0, Math.PI / 2, 0);
			break;
		case "amulett":
			a(M(A("amulett", () => new ie(.06, 0)), O(6271136, { emissive: 666148 })), 0, .9, .23);
			break;
		case "veke":
			a(M(A("veke", () => new D(.02, .02, .16, 5)), O(15788760)), .16, .6, .25, 0, 0, .4);
			break;
		case "skold":
			a(M(A("ryggsköld", () => new D(.24, .24, .05, 8)), O(6967344)), 0, .86, -.3, Math.PI / 2, 0, 0);
			break;
		case "vaska":
			a(M(A("väska", () => new x(.12, .18, .2)), O(8018484)), .3, .56, 0);
			break;
		case "kompass":
			a(M(A("kompass", () => new D(.06, .06, .025, 10)), O(13214287)), 0, .62, .27, Math.PI / 2, 0, 0);
			break;
		case "rokpulver":
			a(M(A("pung", () => new t(.07, 0)), O(9079434)), -.24, .55, .14);
			break;
		case "spegel":
			a(M(A("skärva", () => new ce(.07, 0)), O(14214898, { emissive: 1713712 })), .2, .66, .22);
			break;
		case "kastkniv":
			a(M(A("kniv", () => new x(.03, .2, .04)), O(be)), -.12, .6, .27, 0, 0, .5);
			break;
		case "benlur":
			a(M(A("benlur", () => new r(.09, .025, 5, 10, Math.PI)), O(15261900)), -.22, .62, .18, 0, 0, .6);
			break;
		case "flojt":
			a(M(A("flöjt", () => new D(.025, .025, .36, 6)), O(ye)), .08, .95, -.27, 0, 0, .8);
			break;
		case "timglas": {
			let e = new c(), t = O(15261900), n = A("timglaskon", () => new d(.05, .07, 6)), r = M(n, t, 0, .035, 0);
			r.rotation.x = Math.PI, e.add(r, M(n, t, 0, -.035, 0)), a(e, -.28, .62, .06);
			break;
		}
		case "svart_parla":
			a(M(A("pärla", () => new p(.055, 10, 8)), O(1381658)), .1, .88, .23);
			break;
		case "mynt_hal":
			a(M(A("myntring", () => new r(.05, .02, 4, 10)), O(15251530)), -.1, .88, .23);
			break;
		case "rostkrona": {
			let e = new c(), t = O(10506797);
			e.add(M(A("kronring", () => new D(.15, .16, .08, 8, 1, !0)), t));
			for (let n = 0; n < 5; n++) {
				let r = n / 5 * Math.PI * 2;
				e.add(M(A("kronudd", () => new d(.03, .08, 4)), t, Math.sin(r) * .15, .08, Math.cos(r) * .15));
			}
			a(e, 0, 1.46, 0);
			break;
		}
	}
}
function F(e) {
	return 1 - (1 - Math.min(1, Math.max(0, e))) ** 3;
}
function I(e, t) {
	switch (e) {
		case "krypare": return De(t);
		case "yngel": return Oe(t);
		case "fjallvakt": return ke(t);
		case "gallgast": return Ae(t);
		case "benvaktare": return je(t);
	}
	return null;
}
function De(e) {
	let t = new c(), n = O(e || 14209215), r = M(A("kryparkropp", () => new p(.5, 10, 6)), n, 0, .26, 0);
	r.scale.set(.75, .38, 1), t.add(r);
	let i = M(A("kryparhuvud", () => new p(.2, 8, 6)), n, 0, .24, .5);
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
function Oe(t) {
	let n = new c(), r = O(t || 7176256), i = new re([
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
	].map(([t, n, r]) => new e(t, n, r))), a = new c();
	n.add(a), a.add(M(A("yngel", () => new s(i, 48, .1, 7)), r));
	let o = new c();
	o.position.set(.1, 1.1, .2);
	let l = M(A("yngelhuvud", () => new p(.16, 8, 6)), r);
	return l.scale.set(1, .72, 1.45), o.add(l), [-1, 1].forEach((e) => o.add(M(A("öga", () => new p(.035, 6, 4)), k(16763955), e * .09, .05, .14))), a.add(o), {
		grupp: n,
		steg(e) {
			a.rotation.y = Math.sin(e / 650) * .25, o.position.y = 1.1 + Math.sin(e / 400) * .04;
		},
		dor(e) {
			let t = F(e);
			a.scale.y = 1 - .8 * t, o.rotation.x = 1.1 * t;
		}
	};
}
function ke(e) {
	let t = new c(), n = new y(e || 6457727), r = O(n), i = O(n.clone().multiplyScalar(.64)), o = O(be), s = [-.14, .14].map((e) => {
		let n = M(j("vaktben", .1, .09, .55), i, e, .55, 0);
		return t.add(n), n;
	}), l = new c();
	t.add(l), l.add(M(A("vakttorso", () => new D(.26, .34, .8, 8)), r, 0, .95, 0));
	for (let e = 0; e < 3; e++) for (let t = 0; t < 4; t++) {
		let n = M(A("fjäll", () => new d(.07, .1, 4)), i, -.15 + t * .1 + e % 2 * .05, 1.18 - e * .15, .27 - e * .012);
		n.rotation.x = Math.PI, l.add(n);
	}
	l.add(M(A("vakthjälm", () => new D(.17, .2, .3, 8)), o, 0, 1.52, 0)), l.add(M(A("vaktkam", () => new x(.04, .12, .34)), r, 0, 1.72, 0)), [-1, 1].forEach((e) => l.add(new a(A("vaktöga", () => new x(.06, .03, .02)), k(16763972)).translateX(e * .07).translateY(1.53).translateZ(.2)));
	let u = M(A("vaktsköld", () => new x(.62, .86, .07)), i, -.05, .92, .42);
	l.add(u);
	let f = M(A("spjut", () => new D(.025, .025, 2, 5)), O(ye), .4, 1, .15);
	l.add(f);
	let p = M(A("udd", () => new d(.06, .22, 5)), o, .4, 2.1, .15);
	return l.add(p), {
		grupp: t,
		steg(e, t) {
			let n = t ? Math.sin(e / 140) : 0;
			s[0].rotation.x = n * .45, s[1].rotation.x = -n * .45, l.position.y = t ? Math.abs(n) * .03 : 0, u.position.z = .42 + Math.sin(e / 900) * .02;
		},
		dor(e) {
			let n = F(e);
			t.rotation.x = -n * Math.PI * .47, t.position.y = n * .25, u.position.set(-.05 - .55 * n, .92, .42 - .64 * n), u.rotation.z = .4 * n;
		}
	};
}
function Ae(e) {
	let n = new c(), r = new c();
	n.add(r);
	let i = O(e || 9095039, {
		opacity: .72,
		emissive: 1718808
	}), o = null;
	r.add(M(A("gastkåpa", () => new d(.42, 1.25, 9, 1, !0)), i, 0, .72, 0)), r.add(M(A("gasthuvud", () => new t(.18, 1)), i, 0, 1.45, 0)), [-1, 1].forEach((e) => r.add(new a(A("gastöga", () => new p(.035, 6, 4)), k(14221232)).translateX(e * .07).translateY(1.47).translateZ(.15)));
	let s = [-1, 1].map((e) => {
		let t = M(j("gastarm", .05, .03, .55, 5), i, e * .24, 1.15, .05);
		return t.rotation.x = -.9, r.add(t), t;
	});
	for (let e = 0; e < 7; e++) {
		let t = e / 7 * Math.PI * 2, n = M(A("trasa", () => new ne(.16, .3)), i, Math.sin(t) * .4, .02, Math.cos(t) * .4);
		n.rotation.y = t, r.add(n);
	}
	return {
		grupp: n,
		steg(e) {
			r.position.y = .12 + Math.sin(e / 500) * .07, s.forEach((t, n) => t.rotation.x = -.9 + Math.sin(e / 420 + n) * .12);
		},
		dor(e) {
			o || (o = i.clone(), r.traverse((e) => {
				e instanceof a && e.material === i && (e.material = o);
			}));
			let t = F(e);
			r.position.y = .12 + t * .9, o.opacity = .72 * (1 - t), r.traverse((e) => {
				e instanceof a && e.material !== o && (e.visible = t < .5);
			});
		}
	};
}
function je(e) {
	let n = new c(), i = O(e || 15261900), o = new c();
	n.add(o);
	let s = null;
	for (let e = 0; e < 8; e++) o.add(M(A("kota", () => new t(.065, 0)), i, 0, .55 + e * .12, -.08));
	for (let e = 0; e < 4; e++) {
		let t = .26 - e * .02, n = M(A("revben" + e, () => new r(t, .025, 4, 12, Math.PI * 1.3)), i, 0, .85 + e * .13, -.08);
		n.rotation.set(Math.PI / 2, 0, Math.PI * .5 - Math.PI * .65), o.add(n);
	}
	let l = M(A("skalle", () => new t(.17, 1)), i, 0, 1.58, 0);
	l.scale.set(1, 1.05, 1.2), o.add(l), o.add(M(A("käke", () => new x(.18, .06, .16)), i, 0, 1.44, .05)), [-1, 1].forEach((e) => o.add(new a(A("benöga", () => new p(.035, 6, 4)), k(16743002)).translateX(e * .07).translateY(1.6).translateZ(.17)));
	let u = [-1, 1].map((e) => {
		let t = M(j("benarm", .035, .025, .75, 5), i, e * .3, 1.28, 0);
		return t.rotation.z = e * .25, o.add(t), t;
	}), d = [-.12, .12].map((e) => {
		let t = M(j("benlår", .04, .035, .56, 5), i, e, .56, 0);
		return n.add(t), t;
	});
	return {
		grupp: n,
		steg(e, t) {
			let n = t ? Math.sin(e / 130) : 0;
			d[0].rotation.x = n * .5, d[1].rotation.x = -n * .5, o.rotation.z = Math.sin(e / 800) * .04, u.forEach((t, n) => t.rotation.x = -.3 + Math.sin(e / 600 + n * 2) * .15);
		},
		dor(e) {
			s || (s = [...o.children, ...d].map((e) => ({
				o: e,
				p: e.position.clone(),
				r: e.rotation.clone()
			}))), o.rotation.z = 0, s.forEach(({ o: t, p: n, r }, i) => {
				let a = F(e * 1.4 - n.y / 1.7 * .4), o = i * 2.39;
				t.position.set(n.x + Math.cos(o) * .22 * a, n.y + (.06 + i % 3 * .04 - n.y) * a, n.z + Math.sin(o) * .22 * a), t.rotation.set(r.x + Math.PI / 2 * a, r.y + o * a, r.z + .6 * Math.sin(o) * a);
			});
		}
	};
}
var Me = {
	0: [4200, .018],
	1: [3e3, .03],
	2: [1700, .05],
	[-1]: [3600, .022]
}, Ne = 3500;
function Pe() {
	let t = new c(), n = O(4873774), r = O(9079378), i = (e) => .03 + Math.max(0, .47 * (.92 - e)), o = (t) => {
		let n = .98 - .62 * t, r = Math.PI * .25 + t * 2 * Math.PI * 2;
		return new e(Math.sin(r) * n, i(n) + .12, Math.cos(r) * n);
	}, l = new re(Array.from({ length: 40 }, (e, t) => o(t / 39))), u = (e) => .2 + .8 * Math.sin(Math.min(1, e * 1.6) * Math.PI * .5) - .15 * Math.max(0, e - .8) / .2, f = new c();
	t.add(f), f.add(M(A("ormkropp", () => {
		let t = new s(l, 180, .13, 8), n = t.attributes.position, r = new e();
		for (let e = 0; e <= 180; e++) {
			let t = l.getPointAt(e / 180), i = u(e / 180);
			for (let a = 0; a <= 8; a++) {
				let o = e * 9 + a;
				r.fromBufferAttribute(n, o).sub(t).multiplyScalar(i), r.y *= .8, n.setXYZ(o, t.x + r.x, t.y + r.y, t.z + r.z);
			}
		}
		return t.computeVertexNormals(), t;
	}), n));
	for (let e = 3; e < 34; e++) {
		let t = e / 38, n = l.getPointAt(t), i = M(A("ormkam", () => new d(.045, .09, 4)), r, n.x, n.y + .1 * u(t), n.z);
		i.rotation.y = t * 9, f.add(i);
	}
	let m = l.getPointAt(1), h = new e(Math.SQRT1_2, 0, Math.SQRT1_2), g = m.clone().addScaledVector(h, .12), _ = new c();
	_.position.copy(g), _.rotation.y = Math.PI / 4, t.add(_);
	let v = M(A("ormhals", () => {
		let e = new D(.1, .11, 1, 8);
		return e.translate(0, .5, 0), e;
	}), n);
	v.position.copy(m), t.add(v);
	let y = new e(0, 1, 0), ee = new e(), b = M(A("ormskalle", () => new p(.2, 10, 7)), n, 0, .04, .16);
	b.scale.set(1, .55, 1.45), _.add(b);
	let S = new c();
	S.position.set(0, -.02, .02);
	let C = M(A("ormkäke", () => {
		let e = new x(.24, .05, .36);
		return e.translate(0, 0, .18), e;
	}), r);
	S.add(C), _.add(S);
	let w = M(A("ormtunga", () => {
		let e = new x(.03, .012, .22);
		return e.translate(0, 0, .11), e;
	}), k(11545130), 0, .01, .38);
	w.visible = !1, _.add(w);
	let te = [], ne = [];
	return [-1, 1].forEach((e) => {
		let t = e * .13, n = .24, r = M(A("ormlock", () => new x(.09, .02, .05)), O(1910292), t, .1, n);
		r.rotation.y = e * .4, te.push(r);
		let i = new a(A("ormöga", () => new p(.055, 8, 6)), k(16769354));
		i.position.set(t, .11, n), i.scale.set(1, .7, 1), i.visible = !1, ne.push(i), _.add(r, i);
	}), pe(t), {
		grupp: t,
		steg(e, t, n) {
			let [r, i] = Me[t] || Me[-1], a = Math.sin(e / r * Math.PI * 2);
			f.scale.set(1 + a * i, 1 + a * i * 1.6, 1 + a * i);
			let o = t === 2 ? Math.sin(e / 380) * .06 : 0, s = n / Ne, c = s < 1 ? F(s * 7) * (1 - F((s - .75) * 4)) : 0;
			_.position.copy(g).addScaledVector(h, c * .15), _.position.y += .03 * a + c * .85, _.rotation.set(-.35 * c + o * .5, Math.PI / 4 + o, 0), ee.copy(_.position).sub(m), v.scale.set(1, ee.length(), 1), v.quaternion.setFromUnitVectors(y, ee.normalize()), S.rotation.x = .55 * c, w.visible = c > .5 && Math.floor(e / 140) % 2 == 0;
			let l = c > .15;
			te.forEach((e) => e.visible = !l), ne.forEach((e) => e.visible = l);
		}
	};
}
// skiss/egna.ts
function Fe(e, t) {
	let n = e.clone(), r = e.onBeforeCompile;
	return n.onBeforeCompile = (n, i) => {
		r.call(e, n, i), t && (n.fragmentShader = n.fragmentShader.replace("#include <opaque_fragment>", "{\n        vec3 kV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);\n        vec3 kL = normalize((viewMatrix * vec4(-0.7, 0.45, -0.7, 0.0)).xyz);\n        float kKant = pow(1.0 - clamp(dot(normal, kV), 0.0, 1.0), 2.0);\n        outgoingLight += vec3(0.55, 0.68, 0.95) * 1.15 * kKant * clamp(dot(normal, kL) + 0.35, 0.0, 1.0);\n      }\n      #include <opaque_fragment>"));
	}, n.customProgramCacheKey = () => t ? "maladKant" : "malad", n;
}
function Ie(e) {
	e.onBeforeCompile = (e) => {
		e.fragmentShader = e.fragmentShader.replace("#include <opaque_fragment>", "{\n        vec3 mV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);\n        float mKant = clamp(dot(normal, mV), 0.0, 1.0);\n        float mUpp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));\n        outgoingLight *= mix(0.3, 1.0, smoothstep(0.12, 0.6, mKant));\n        outgoingLight *= 1.0 - 0.4 * clamp(-mUpp, 0.0, 1.0);\n        outgoingLight += diffuseColor.rgb * 0.28 * smoothstep(0.45, 0.9, mUpp);\n      }\n      #include <opaque_fragment>");
	}, e.customProgramCacheKey = () => "malad";
}
var L = {
	hud: 15388590,
	morkt: 4866104,
	lader: 9069632,
	tra: 10121288,
	jarn: 11580598,
	linne: 15656140,
	ort: 6261310,
	guld: 13213760
};
function Le(e) {
	let t = new i({
		color: e,
		flatShading: !0
	});
	return Ie(t), t;
}
function R(e, t, n = 0, r = 0, i = 0) {
	let o = new a(e, t instanceof u ? t : Le(t));
	return o.position.set(n, r, i), o.castShadow = !0, o;
}
function z(e, t = 10) {
	return new o(e.map(([e, t]) => new b(e, t)), t);
}
function B(e, t, n, r = 8) {
	return new D(e, t, n, r);
}
function V(e, t = 10) {
	return new p(e, t, Math.max(6, t - 3));
}
function H(e, t, n, r = .15, i = .46) {
	let a = new c();
	a.position.set(t * .22, 1.08, 0);
	let o = R(B(.06, .05, i, 6), e, 0, -i / 2, 0);
	return a.add(o), a.add(R(V(.055, 6), L.hud, 0, -i - .02, 0)), a.rotation.set(-n, 0, t * r), a;
}
function U() {
	let e = new c();
	return e.name = "huvud", e.position.y = 1.36, e.add(R(V(.17), L.hud)), e.add(R(V(.028, 5), L.morkt, -.06, .02, .15), R(V(.028, 5), L.morkt, .06, .02, .15)), e;
}
function Re(e, t = .56) {
	let n = new c();
	return [-1, 1].forEach((r) => {
		n.add(R(B(.075, .065, t, 6), e, r * .1, t / 2, 0)), n.add(R(new x(.13, .07, .2), L.morkt, r * .1, .035, .03));
	}), n;
}
function ze(e) {
	let t = new c();
	t.add(Re(L.lader)), t.add(R(z([
		[.26, .5],
		[.2, 1],
		[.16, 1.12],
		[.1, 1.16]
	]), L.jarn)), t.add(R(z([
		[.36, .42],
		[.3, .6],
		[.22, .95],
		[.17, 1.12],
		[.1, 1.16]
	], 12), e)), t.add(R(new x(.06, .4, .02), L.linne, 0, .78, .3), R(new x(.24, .06, .02), L.linne, 0, .84, .29));
	let n = U();
	n.add(R(V(.19, 10).scale(1, .8, 1), L.jarn, 0, .06, 0)), n.add(R(B(.33, .33, .03, 14), L.jarn, 0, .04, 0)), t.add(n);
	let r = H(L.jarn, 1, .5), i = new c();
	i.position.set(0, -.5, .02), i.rotation.x = 1.2, i.add(R(new x(.05, .62, .015), 13159632, 0, .36, 0), R(new x(.2, .035, .05), L.morkt, 0, .05, 0), R(B(.025, .025, .12, 5), L.lader, 0, -.02, 0)), r.add(i);
	let a = H(L.jarn, -1, .9, .3), o = new c();
	return o.position.set(.02, -.4, .12), o.rotation.x = Math.PI / 2 - .9, o.add(R(B(.27, .27, .05, 16), e), R(B(.29, .29, .035, 16), L.tra, 0, -.01, 0), R(V(.06, 8), L.jarn, 0, .04, 0)), a.add(o), t.add(r, a), t;
}
function Be(e) {
	let t = new c();
	t.add(Re(L.morkt, .52));
	let n = new c();
	n.rotation.x = .18, n.position.z = -.03, t.add(n), n.add(R(z([
		[.25, .48],
		[.2, .75],
		[.16, 1],
		[.1, 1.14]
	]), 6971480)), n.add(R(B(.245, .245, .06, 10), L.lader, 0, .62, 0), R(V(.07, 6), L.lader, .17, .56, .12)), n.add(R(z([
		[.4, .55],
		[.32, .8],
		[.22, 1.06],
		[.12, 1.18]
	], 12), e));
	let r = U();
	return r.position.y = 1.32, r.add(R(new d(.23, .42, 10, 1, !0), e, 0, .12, -.04)), r.add(R(V(.2, 10), e, 0, .02, -.04)), r.children[0].scale.setScalar(.92), n.add(r), [-1, 1].forEach((e) => {
		let t = H(6971480, e, .8, .35, .42), r = R(new x(.035, .26, .012), 13685976, 0, -.55, .12);
		r.rotation.x = 1.4, t.add(r), n.add(t);
	}), t;
}
function Ve(e) {
	let t = new c();
	t.add(R(z([
		[.42, 0],
		[.36, .25],
		[.26, .65],
		[.18, .95],
		[.1, 1.13]
	], 12), e)), t.add(R(z([
		[.36, .74],
		[.28, .92],
		[.18, 1.08],
		[.1, 1.16]
	], 12), 13153424));
	let n = R(new d(.16, .36, 3), 13153424, 0, .66, -.22);
	n.rotation.x = Math.PI + .25, t.add(n);
	let i = U();
	i.add(R(V(.2, 10).scale(1, 1.05, .95), e, 0, .04, -.07)), i.add(R(new d(.09, .2, 4), e, 0, -.12, -.17)), t.add(i);
	let a = H(e, -1, .35, .35), o = new c();
	o.position.set(.02, -.5, .1), o.rotation.x = .35, o.add(R(B(.16, .12, .16, 10), L.tra)), o.add(R(new r(.14, .018, 4, 10, Math.PI), L.tra, 0, .08, 0));
	for (let e = 0; e < 5; e++) o.add(R(new d(.04, .16, 4), L.ort, Math.cos(e * 1.3) * .08, .13, Math.sin(e * 1.3) * .08));
	a.add(o);
	let s = H(e, 1, .4, .1), l = new c();
	l.position.set(0, -.48, .05), l.add(R(B(.028, .032, 1.5, 5), L.tra, 0, .3, 0));
	let u = R(new r(.1, .028, 4, 8, Math.PI * 1.2), L.tra, -.1, 1.05, 0);
	l.add(u);
	let f = R(new d(.06, .2, 5), L.ort, -.19, .92, 0);
	return f.rotation.x = Math.PI, l.add(f), l.rotation.x = .4, s.add(l), t.add(a, s), t;
}
function He(e) {
	let t = new c();
	t.add(Re(4866104)), t.add(R(z([
		[.38, .28],
		[.3, .6],
		[.2, .98],
		[.15, 1.1],
		[.1, 1.15]
	], 12), e)), t.add(R(B(.255, .27, .05, 10), L.lader, 0, .78, 0)), t.add(R(new x(.1, .36, .02), L.linne, 0, .88, .22));
	let n = R(B(.08, .08, .72, 8), L.lader, 0, .95, -.27);
	n.rotation.z = .55, t.add(n, R(B(.085, .085, .06, 8), L.guld, .2, 1.24, -.27));
	let r = U();
	r.add(R(B(.19, .2, .09, 12), 5917244, 0, .13, 0), R(B(.27, .27, .025, 12), 5917244, 0, .09, 0));
	let i = R(new d(.04, .38, 4), 15261896, .14, .28, -.05);
	i.rotation.z = -.6, r.add(i), t.add(r);
	let a = H(e, -1, .55, .25), o = new c();
	o.position.set(.05, -.38, .08), o.rotation.z = Math.PI / 2;
	for (let e = 0; e < 3; e++) o.add(R(B(.045, .045, .4, 6), [
		L.linne,
		13154448,
		L.linne
	][e], 0, 0, e * .08 - .08));
	a.add(o);
	let s = H(e, 1, .9, .2), l = R(new d(.03, .3, 4), 15788760, 0, -.55, .1);
	return l.rotation.x = 1, s.add(l), t.add(a, s), t;
}
function Ue(t) {
	let n = new c();
	[-1, 1].forEach((e) => n.add(R(z([
		[.06, 0],
		[.13, .1],
		[.12, .4],
		[.1, .56]
	], 8), L.linne, e * .11, 0, 0))), n.add(R(z([
		[.3, .5],
		[.24, .75],
		[.17, 1.02],
		[.1, 1.14]
	], 10), t)), n.add(R(B(.275, .28, .1, 10), L.guld, 0, .62, 0));
	let i = U();
	for (let e = 0; e < 3; e++) i.add(R(new r(.17 - e * .025, .07, 6, 12), t, 0, .1 + e * .07, 0));
	i.children.slice(-3).forEach((e) => e.rotation.x = Math.PI / 2), i.add(R(V(.13, 8), t, 0, .24, 0), R(V(.04, 6), 4178080, 0, .12, .2)), n.add(i), [-1, 1].forEach((e) => n.add(H(11563070, e, 1.45, .35, .42)));
	let a = R(B(.022, .03, .44, 6), L.tra, 0, 1.26, .32);
	a.rotation.x = 1.25, n.add(a);
	let o = new c();
	o.position.set(.3, 0, .32), o.add(R(z([
		[.1, 0],
		[.15, .08],
		[.13, .2],
		[.1, .22]
	], 10), L.tra));
	let l = new re([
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
	].map(([t, n, r]) => new e(t, n, r)));
	return o.add(R(new s(l, 16, .035, 6), 7176256)), o.add(R(V(.05, 6).scale(1, .7, 1.4), 7176256, 0, .6, .09)), n.add(o), n;
}
function We(e) {
	let t = new c();
	t.add(R(z([
		[.4, 0],
		[.34, .3],
		[.24, .72],
		[.17, 1],
		[.1, 1.12]
	], 12), e)), t.add(R(z([
		[.34, .8],
		[.26, .97],
		[.16, 1.1],
		[.1, 1.15]
	], 12), 9075300)), t.add(R(new x(.16, .18, .08), L.lader, -.27, .62, .05));
	let n = R(new x(.04, .7, .02), L.lader, -.05, .9, .23);
	n.rotation.z = -.55, t.add(n);
	let r = U();
	r.add(R(B(.16, .19, .16, 12), 6969928, 0, .17, 0));
	let i = R(B(.38, .38, .03, 16), 6969928, 0, .09, 0);
	i.rotation.x = -.25, r.add(i), r.add(R(V(.06, 6).scale(1, 1, .4), 15787728, 0, .2, .17)), t.add(r), t.add(H(9075300, -1, .2, .2));
	let a = H(9075300, 1, .55, .15), o = new c();
	return o.position.set(0, -.48, .04), o.rotation.x = .55, o.add(R(B(.03, .03, 1.9, 5), L.tra, 0, .5, 0), R(V(.07, 8).scale(1, 1.3, 1), 11569728, .07, 1.18, 0)), a.add(o), t.add(a), t;
}
var Ge = [
	[
		"legoknekt",
		"Legoknekten",
		ze
	],
	[
		"tjuv",
		"Tjuven",
		Be
	],
	[
		"ortkvinna",
		"Örtkvinnan",
		Ve
	],
	[
		"kartritare",
		"Kartritaren",
		He
	],
	[
		"ormtjusare",
		"Ormtjusaren",
		Ue
	],
	[
		"pilgrim",
		"Pilgrimen",
		We
	]
], W = [
	"#c0392b",
	"#2f7fd0",
	"#3fa34d",
	"#e0a030",
	"#9b59b6",
	"#e07b39"
];
function Ke(e, t) {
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
function qe(e, t = .035) {
	return new a(V(t, 6), new T({ color: e }));
}
function Je(t, n, r, i, a) {
	let o = new c(), s = (t, n, r, i) => {
		let o = R(B(i, r, t.distanceTo(n), 5), a);
		return o.position.copy(t).add(n).multiplyScalar(.5), o.quaternion.setFromUnitVectors(new e(0, 1, 0), n.clone().sub(t).normalize()), o;
	};
	return o.add(s(t, n, i, i * .8), s(n, r, i * .8, i * .35), R(V(i * .9, 5), a, n.x, n.y, n.z)), o;
}
var G = (t, n, r) => new e(t, n, r);
function Ye() {
	let e = new c(), t = 15261643;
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
	].forEach(([n, r, i]) => e.add(R(V(n, 10).scale(1, .62, 1.1), t, 0, r, i))), [-.18, .12].forEach((t) => e.add(R(new r(.22, .03, 4, 10, Math.PI), 13616300, 0, .32, t))), e.children.slice(-2).forEach((e) => e.rotation.y = Math.PI / 2), [-1, 1].forEach((t) => {
		let n = R(new d(.035, .2, 4), 12101768, t * .07, .24, .48);
		n.rotation.set(Math.PI / 2, 0, -t * .5), e.add(n);
	});
	for (let n = 0; n < 4; n++) {
		let r = -.3 + n * .2;
		[-1, 1].forEach((i) => {
			let a = (n - 1.5) * .35;
			e.add(Je(G(i * .18, .34, r), G(i * .48, .62, r + a * .3), G(i * .72, 0, r + a * .6), .04, t));
		});
	}
	return e;
}
function Xe() {
	let e = new c(), t = 9085008;
	e.add(R(z([
		[.62, 0],
		[.5, .08],
		[.25, .14],
		[0, .16]
	], 12), 11049080));
	let n = R(new r(.34, .11, 6, 16, Math.PI * 1.7), t, 0, .16, 0);
	n.rotation.x = Math.PI / 2, e.add(n);
	let i = new re([
		G(.34, .16, 0),
		G(.3, .45, .18),
		G(.05, .75, .1),
		G(0, 1, -.05),
		G(.05, 1.22, .05)
	]);
	e.add(R(new s(i, 24, .1, 8), t));
	let a = new re([
		G(.36, .3, .12),
		G(.2, .62, .22),
		G(.06, .95, .07),
		G(.07, 1.15, .12)
	]);
	e.add(R(new s(a, 16, .05, 6), 14209168));
	let o = new c();
	o.name = "huvud", o.position.set(.05, 1.28, .1), o.rotation.x = .35;
	let l = R(V(.24, 10).scale(1, 1.15, .25), t, 0, -.08, -.08);
	o.add(l), o.add(R(V(.14, 8).scale(1, .6, 1.5), t, 0, 0, .08)), [-1, 1].forEach((e) => o.add(qe(16763955, .035).translateX(e * .08).translateY(.05).translateZ(.17)));
	let u = R(new x(.02, .01, .16), 11545130, 0, -.03, .3);
	return o.add(u), e.add(o), e;
}
function Ze() {
	let e = new c(), t = 8367772, n = 5208684, r = 12633280;
	e.add(Re(n, .5));
	for (let r = 0; r < 5; r++) {
		let i = .5 + r * .13, a = .34 - r * .035;
		e.add(R(new d(a, .2, 10, 1, !0), r % 2 ? t : n, 0, i + .1, 0));
	}
	e.add(R(V(.2, 8).scale(1.2, .6, 1), t, 0, 1.12, 0));
	let i = new c();
	i.position.y = 1.36, i.add(R(V(.17, 10).scale(1, .9, 1.45), r, 0, 0, .05)), i.add(R(new x(.04, .16, .42), t, 0, .16, -.02)), [-1, 1].forEach((e) => i.add(qe(16763972, .03).translateX(e * .08).translateY(0).translateZ(.2))), e.add(i);
	let a = H(n, -1, .8, .25), o = new c();
	o.position.set(0, -.4, .16), o.rotation.x = -.15;
	let s = new v();
	s.moveTo(0, .45), s.lineTo(.24, .3), s.lineTo(.2, -.2), s.lineTo(0, -.42), s.lineTo(-.2, -.2), s.lineTo(-.24, .3), s.closePath(), o.add(R(new f(s, {
		depth: .05,
		bevelEnabled: !1
	}), n));
	for (let e = 0; e < 3; e++) for (let n = 0; n < 3; n++) {
		let r = R(new d(.06, .1, 4), t, -.11 + n * .11, .22 - e * .2, .07);
		r.rotation.x = Math.PI, o.add(r);
	}
	a.add(o);
	let l = H(n, 1, .3, .15), u = new c();
	return u.position.set(0, -.48, .02), u.add(R(B(.025, .025, 2, 5), L.tra, 0, .5, 0)), u.add(R(V(.07, 6).scale(.6, 2.2, .25), r, 0, 1.58, 0)), l.add(u), e.add(a, l), e;
}
function Qe() {
	let e = new c(), t = new i({
		color: 11067546,
		emissive: 2379818,
		transparent: !0,
		opacity: .72,
		flatShading: !0
	});
	Ie(t);
	let n = new d(.42, 1.25, 14, 3, !0), r = n.attributes.position;
	for (let e = 0; e < r.count; e++) if (r.getY(e) < -.6) {
		let t = Math.atan2(r.getX(e), r.getZ(e));
		r.setY(e, r.getY(e) + (Math.floor((t + Math.PI) * 14 / (Math.PI * 2)) % 2 ? .16 : 0));
	}
	n.computeVertexNormals();
	let a = new c();
	a.position.y = .16, a.add(R(n, t, 0, .62, 0)), a.add(R(new d(.22, .4, 10, 1, !0), t, 0, 1.38, -.02)), a.add(R(V(.13, 8), new T({ color: 793102 }), 0, 1.28, .04)), [-1, 1].forEach((e) => a.add(qe(14745536, .035).translateX(e * .06).translateY(1.3).translateZ(.15))), [-1, 1].forEach((e) => {
		let n = R(new d(.09, .6, 6, 1, !0), t, e * .24, 1, .25);
		n.rotation.x = Math.PI / 2 + .3, a.add(n);
	}), a.add(R(B(.3, .31, .05, 12), 6967344, 0, .75, 0), R(new x(.08, .08, .02), 13213760, 0, .75, .31));
	let o = R(new x(.04, .3, .012), 10528928, .28, .58, .12);
	return o.rotation.z = .25, a.add(o, R(new x(.16, .03, .04), 5917240, .25, .73, .12)), e.add(a), e;
}
function $e() {
	let e = new c(), t = 15919830;
	[-1, 1].forEach((n) => e.add(Je(G(n * .12, .62, 0), G(n * .16, .34, .1), G(n * .14, .02, .02), .045, t))), e.add(R(V(.14, 6).scale(1.4, .6, 1), t, 0, .62, 0));
	for (let n = 0; n < 9; n++) e.add(R(V(.06, 5), t, 0, .7 + n * .09, -.14 + Math.sin(n / 3) * .04));
	for (let n = 0; n < 5; n++) {
		let i = .3 - Math.abs(n - 1.5) * .03, a = R(new r(i, .028, 4, 14, Math.PI * 1.45), t, 0, .82 + n * .1, -.1);
		a.rotation.set(Math.PI / 2 - .25, 0, Math.PI * .5 - Math.PI * .725), e.add(a);
	}
	let n = new c();
	return n.position.set(0, 1.42, .02), n.rotation.x = .25, n.add(R(V(.15, 8).scale(1, .9, 1.5), t, 0, 0, .04)), n.add(R(new x(.16, .05, .28), t, 0, -.1, .12)), [-1, 1].forEach((e) => n.add(qe(16738890, .035).translateX(e * .07).translateY(.03).translateZ(.18))), e.add(n), [-1, 1].forEach((n) => {
		e.add(Je(G(n * .3, 1.22, -.05), G(n * .42, .88, .18), G(n * .34, .6, .4), .035, t));
		for (let r = -1; r <= 1; r++) {
			let i = R(new d(.018, .14, 4), t, n * .34 + r * .04, .55, .44);
			i.rotation.x = 2.4, e.add(i);
		}
	}), e;
}
var et = [
	[
		"krypare",
		"Det bleka mångbenta",
		Ye
	],
	[
		"yngel",
		"Det långa väsande",
		Xe
	],
	[
		"fjallvakt",
		"Gestalten i fjällrustning",
		Ze
	],
	[
		"gallgast",
		"Den grönaktiga skepnaden",
		Qe
	],
	[
		"benvaktare",
		"Väsenet av vita ben",
		$e
	]
];
function tt(e) {
	let t = e();
	return {
		grupp: N({
			grupp: t,
			steg: () => {}
		}, "#7a2418").grupp,
		steg(n) {
			t.scale.y = 1 + Math.sin(n / 650) * .015, t.position.y = t.children.length && e === Qe ? Math.sin(n / 500) * .05 : 0;
		}
	};
}
function nt(e, t, n) {
	let r = {
		h: 0,
		s: 0,
		l: 0
	};
	e.getHSL(r), e.setHSL(r.h, r.s * n, r.l * t);
}
var rt = new y(16726554);
function it(e, t) {
	let n = t ? new y(t) : null, r = new y(L.hud), i = [];
	if (e.traverse((e) => {
		if (!(e instanceof a)) return;
		if (e.material instanceof T) {
			i.push(e);
			return;
		}
		let s = e.material, c = s.color;
		if (n && c.equals(n) ? nt(c, .72, .8) : c.equals(r) ? c.set(11840924) : nt(c, t ? .62 : .45, .5), n && c.getHex() !== 0 && e.geometry instanceof o && s.color.getHSL({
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
		e.material = Fe(s, !0);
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
		}).l < .3 || (t.color.lerp(rt, .35), e.material = t, e.scale.multiplyScalar(1.3));
	});
}
var at = 15261896;
function K(e, t, n, r, i, a = .16, o = .035, s = 2761760) {
	let c = R(new d(o, a, 4), s, e, t, n);
	return c.rotation.set(r, 0, i), c;
}
var ot = {
	krypare(e) {
		e.add(R(V(.09, 8).scale(1, .6, .6), 2755080, 0, .24, .47));
		for (let t = -2; t <= 2; t++) e.add(K(t * .035, .27, .5, Math.PI, 0, .07, .014, at));
		for (let t = 0; t < 6; t++) e.add(K(0, .5, -.38 + t * .13, -.3, 0, .12, .02, 9076848));
	},
	yngel(e) {
		let t = e.getObjectByName("huvud");
		t && (t.add(R(new x(.16, .03, .2), 3803656, 0, -.06, .14)), [-1, 1].forEach((e) => t.add(K(e * .05, -.08, .2, Math.PI, 0, .1, .018, at))));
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
		for (let t = -2; t <= 2; t++) e.add(K(t * .035, 1.3, .2, Math.PI + .25, 0, .07, .013, at));
	}
};
function st(e, t) {
	let n = e(t);
	return it(n, t), {
		grupp: N({
			grupp: n,
			steg: () => {}
		}, t).grupp,
		steg(e) {
			n.scale.y = 1.1 * (1 + Math.sin(e / 800) * .01);
		}
	};
}
function ct(e, t) {
	let n = t();
	return ot[e]?.(n), it(n, null), {
		grupp: N({
			grupp: n,
			steg: () => {}
		}, "#7a2418", 1.2).grupp,
		steg(t) {
			n.scale.y = 1.22 * (1 + Math.sin(t / 600) * .02), e === "gallgast" && (n.position.y = Math.sin(t / 500) * .05);
		}
	};
}
// skiss/vandrarnas-grafik.ts
var lt = [
	"#ffcc66",
	"#66e0ff",
	"#ff7a9a",
	"#9dff7a",
	"#c9a0ff",
	"#ff9a3c",
	"#3fd0b0",
	"#f2f2f2"
], ut = [
	"legoknekt",
	"tjuv",
	"ortkvinna",
	"kartritare",
	"ormtjusare",
	"pilgrim"
], dt = 1.29, ft = {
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
}, pt = {
	storHuva: 1.12,
	turban: 1.2,
	turbantopp: 1.2,
	"brätte0.4": 1.15,
	storHjälm: 1.15,
	hjälmkant: 1.15
}, q = (e) => e instanceof a ? e.geometry.name : "", mt = new T({
	color: 788742,
	side: 1
});
mt.onBeforeCompile = (e) => {
	e.vertexShader = e.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n	transformed += normalize(normal) * 0.026;");
};
function ht(e) {
	let t = new y(e), n = {
		h: 0,
		s: 0,
		l: 0
	};
	return t.getHSL(n), new y().setHSL(n.h, Math.min(1, n.s * 1.3 + .1), n.l * .86);
}
function gt(e) {
	let t = document.createElement("canvas");
	t.width = t.height = 128;
	let n = t.getContext("2d"), r = n.createRadialGradient(64, 64, 0, 64, 64, 64);
	r.addColorStop(0, e), r.addColorStop(1, "rgba(0,0,0,0)"), n.fillStyle = r, n.fillRect(0, 0, 128, 128);
	let i = new _(t);
	return i.colorSpace = ee, i;
}
var _t = gt("rgba(255,255,255,1)");
function J(e, t, n = {}) {
	let r = n.synas ?? !!n.efter, o = n.silhuett ?? !!n.efter, s = N(P(e, t), t), l = s.grupp;
	l.rotation.y = n.vinkel ?? .45;
	let u = null, d = [], f = [];
	l.traverse((e) => {
		q(e) === "ben" && f.push(e), e instanceof c && e.children.some((e) => q(e) === "stortHuvud") && (u = e), e instanceof c && e.children.some((e) => q(e) === "arm") && d.push(e);
	});
	let p = u, m = d.find((e) => e.position.x > 0), h = d.find((e) => e !== m), g = [], _ = /* @__PURE__ */ new Map(), v = new y(t);
	if (l.traverse((e) => {
		if (!(e instanceof a)) return;
		if (e.userData.kontur) {
			r && (e.material = mt);
			return;
		}
		if (!(e.material instanceof i)) return;
		let n = _.get(e.material);
		n || (n = Fe(e.material, r), r && e.material.color.equals(v) && !/sockel/.test(q(e)) && n.color.copy(ht(t)), _.set(e.material, n), g.push(n)), e.material = n;
	}), o) {
		let t = new Set(ft[e] || []);
		p.traverse((e) => {
			let n = q(e);
			n && (n === "stortHuvud" ? e.scale.setScalar(1.2) : n === "vandraröga" && e.position.set(e.position.x * 1.25, e.position.y, e.position.z * 1.22), e.parent === p && e.position.y > 1.23 && n !== "stortHuvud" && (e.position.y = dt + (e.position.y - dt) * 1.2), (t.has(n) || n.startsWith("stav")) && (n.startsWith("stav") ? e.scale.set(1.25, 1, 1.25) : e.scale.multiplyScalar(pt[n] || 1.4)));
		});
	}
	if (n.egen !== void 0) {
		let e = new a(new ne(3.4, 3.4), new T({
			map: _t,
			color: n.egen >= 4 ? 16730666 : 16756832,
			transparent: !0,
			opacity: .95,
			blending: 2,
			depthWrite: !1
		}));
		e.rotation.x = -Math.PI / 2, e.position.y = .015, l.add(e);
		let r = new a(new C(.56, .66, 40), new T({
			color: t,
			transparent: !0,
			opacity: .85
		}));
		r.rotation.x = -Math.PI / 2, r.position.y = .02, l.add(r);
	}
	return {
		rot: l,
		figur: s,
		kropp: p,
		bar: m,
		annan: h,
		ben: f,
		material: g
	};
}
var Y = (e) => document.getElementById(e);
function vt(e, t, n) {
	lt.forEach((r, i) => {
		let o = J(ut[i % 6], r, {
			efter: t,
			synas: t,
			silhuett: !1,
			egen: i === 0 && t ? n : void 0
		});
		if (o.rot.position.set((i - 3.5) * 1.2, 0, (i - 3.5) * -1.2), i === 0 && !t) {
			let e = new a(new C(.56, .66, 40), new T({
				color: r,
				transparent: !0,
				opacity: .85
			}));
			e.rotation.x = -Math.PI / 2, e.position.y = .02, o.rot.add(e);
		}
		e.scen.add(o.rot);
		let s = e.rita;
		e.rita = (e) => {
			s(e), o.figur.steg(e + i * 300, !1);
		};
	});
}
var yt = [];
for (let [t, n] of [["s1fore", !1], ["s1efter", !0]]) for (let r of [1, 4]) {
	let i = E(Y(t + r), 640, 170, 39, new e(0, .7, 0));
	ae(i, r), vt(i, n, r), yt.push(i);
}
for (let [t, n, r] of [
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
	let i = r > 26, a = E(Y(t), i ? 640 : 330, i ? 240 : 110, r, new e(0, .7, 0));
	ut.forEach((e, t) => {
		let r = J(e, lt[t], {
			efter: n,
			synas: !1,
			silhuett: n,
			vinkel: .25
		});
		r.rot.position.set((t - 2.5) * 1.24, 0, (t - 2.5) * -1.24), a.scen.add(r.rot);
		let i = a.rita;
		a.rita = (e) => {
			i(e), r.figur.steg(e + t * 250, !1);
		};
	});
}
function X(e, t, n, r) {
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
var bt = (e) => e * e * (3 - 2 * e), xt = (e, t, n) => e + (t - e) * n;
function St(e, t, n, r, i) {
	let a = Math.sin(Math.PI * n);
	switch (i.visible = t === "drick", t) {
		case "anfall": {
			let t = n < .42 ? bt(n / .42) : 1 - bt((n - .42) / .58), r = n < .42 ? 0 : Math.sin(Math.PI * (n - .42) / .58);
			e.bar.rotation.x = xt(0, -2.7, t) - .6 * r, e.bar.rotation.z = .22 + .35 * t, e.annan.rotation.x = .4 * a;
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
var Ct = [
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
], wt = {
	anfall: 900,
	sok: 1100,
	drick: 1100,
	traffad: 700
};
for (let n of [!1, !0]) Ct.forEach(([r, o, s]) => {
	let c = E(Y("s3" + (n ? "efter" : "fore") + "-" + r), 150, 150, 26 * 1.95, new e(0, .85, 0)), l = J(o, s, { efter: n });
	c.scen.add(l.rot);
	let u = l.rot.userData.modell, d = new a(new t(.1, 0), new i({
		color: 12068906,
		flatShading: !0
	}));
	d.position.set(0, -.5, .06), d.visible = !1, l.bar.add(d), c.rita = (e) => {
		let t = wt[r] || 0, i = t + 900, a = t ? Math.min(1, e % i / t) : 0;
		l.figur.steg(e, !1), u.position.set(0, ge, 0), u.rotation.set(0, 0, 0), l.kropp.rotation.z = 0, l.bar.rotation.z = .22, l.material.forEach((e) => e.emissive.setRGB(0, 0, 0)), t && X(u, r, a, e), n && St(l, r, a, e, d);
	};
});
function Tt(e, t, n) {
	let r = new Float32Array(e * 3), i = new g();
	return i.setAttribute("position", new oe(r, 3)), new h(i, new S({
		color: t,
		size: n,
		map: _t,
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
].forEach(([t, r, i], o) => {
	let s = E(Y("s4-" + t), 150, 150, 26 * 1.95, new e(0, .85, 0)), c = J(r, i, {
		efter: !0,
		egen: t === "morker" ? void 0 : 1
	});
	s.scen.add(c.rot);
	let u = c.rot.userData.modell, d = null;
	if (t === "gift" && (d = Tt(14, 9101146, .16), c.material.forEach((e) => {
		e.color.getHex() === 14995378 && e.color.set(11061392);
	})), t === "guld" && (d = Tt(12, 16767072, .13)), d && u.add(d), t === "morker" && (c.material.forEach((e) => e.color.multiplyScalar(.55)), s.fackla.intensity = 6), t === "blick") {
		let e = new l(new n({
			map: _t,
			color: 16767050,
			transparent: !0,
			depthWrite: !1,
			blending: 2
		}));
		e.scale.set(.7, .4, 1), e.position.y = 2.04, u.add(e);
		let t = new a(new x(.05, .2, .02), new T({ color: 1707012 }));
		t.position.y = 2.04, u.add(t), s.rita = (n) => {
			c.figur.steg(n, !1), e.material.opacity = .7 + .3 * Math.sin(n / 300), t.lookAt(s.kam.position);
		};
	} else s.rita = (e) => {
		if (c.figur.steg(t === "lagt" ? e * .5 : e + o * 200, !1), t === "lagt" && (c.kropp.rotation.x = .28, c.kropp.rotation.z = .12 + Math.sin(e / 800) * .03), d) {
			let n = d.geometry.getAttribute("position");
			for (let r = 0; r < n.count; r++) {
				let i = (e / (t === "gift" ? 1600 : 900) + r / n.count) % 1, a = r * 2.4;
				t === "gift" ? n.setXYZ(r, Math.cos(a) * .22, 1.19 + i * .9, Math.sin(a) * .22 + .1) : n.setXYZ(r, Math.cos(a + e / 700) * .32, .6 + Math.sin(r * 7.1 + e / 200) * .12, Math.sin(a + e / 700) * .32);
			}
			n.needsUpdate = !0, d.material.opacity = t === "gift" ? .8 : .5 + .5 * Math.abs(Math.sin(e / 120));
		}
	};
}), [
	0,
	1,
	2
].forEach((n) => {
	let r = E(Y("s5-" + n), 170, 150, 26 * 1.95, new e(0, .85, 0)), o = J("pilgrim", "#66e0ff", {
		efter: !0,
		vinkel: Math.PI * 1.25 - .35
	});
	if (r.scen.add(o.rot), n > 0) {
		let e = n === 1 ? .2 : .32, r = new a(new t(e, 0), new i({
			color: 6968372,
			flatShading: !0
		}));
		r.position.set(.05, .82 - (n === 2 ? .04 : 0), -.3 - e * .6), r.castShadow = !0, o.kropp.add(r);
		for (let t = 0; t < n * 3; t++) {
			let n = new a(new D(.05, .05, .015, 10), new i({
				color: 15251504,
				emissive: 3811328
			}));
			n.position.set(.05 + Math.cos(t * 2.1) * e * .45, .82 + e * .9, -.3 - e * .6 + Math.sin(t * 2.1) * e * .45), n.rotation.set(Math.cos(t) * .6, 0, Math.sin(t) * .6), o.kropp.add(n);
		}
	}
	r.rita = (e) => o.figur.steg(e + n * 300, !1);
});
var Et = [
	["dyker upp", 1300],
	["vilar", 1100],
	["anfaller", 950],
	["vilar", 600],
	["träffad", 750],
	["trött", 1700]
], Dt = Et.reduce((e, [, t]) => e + t, 0);
function Ot(e) {
	let t = e % Dt;
	for (let [e, n] of Et) {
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
var Z = (e, t) => {
	let n = [];
	return e.traverse((e) => {
		q(e) === t && n.push(e);
	}), n;
}, Q = (e, t) => Z(e, t)[0].parent;
function kt(e) {
	let t = N(I(e), "#7a2418"), n = t.grupp;
	n.rotation.y = .55;
	let r = [], o = /* @__PURE__ */ new Map();
	return n.traverse((e) => {
		if (!(e instanceof a) || e.userData.kontur || !(e.material instanceof i)) return;
		let t = o.get(e.material);
		t || (t = Fe(e.material, !1), o.set(e.material, t), r.push(t)), e.material = t;
	}), {
		rot: n,
		modell: n.userData.modell,
		figur: t,
		material: r
	};
}
function At(e, t) {
	let n = (e) => Math.sin(Math.PI * e), r = (e) => 1 - (1 - Math.min(1, Math.max(0, e))) ** 3, i = (e, t) => {
		e && (t.rotation.x += .18);
	};
	switch (e) {
		case "krypare": {
			let e = Z(t.rot, "kryparkropp")[0], a = Z(t.rot, "kryparhuvud")[0], o = Z(t.rot, "kryparben"), s = o.filter((e) => e.position.z > .1);
			return (c, l, u) => {
				if (c === "dyker upp") t.figur.dor(1 - r(l)), t.modell.position.y = ge - .25 * (1 - r(l));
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
			let e = Q(t.rot, "yngelhuvud"), i = e.parent, o = new a(new x(.025, .01, .18), new T({ color: 11545130 }));
			o.position.set(0, -.03, .27), e.add(o);
			let s = Tt(16, 12101768, .22);
			return t.modell.add(s), (a, c, l) => {
				if (o.visible = a !== "dyker upp" && Math.floor(l / 130) % 7 < 2, s.visible = a === "dyker upp", a === "dyker upp") {
					t.figur.dor(1 - r(c));
					let e = s.geometry.getAttribute("position");
					for (let t = 0; t < e.count; t++) {
						let n = .2 + c * .6 + t % 3 * .08;
						e.setXYZ(t, Math.cos(t * 2.4) * n, .05 + Math.sin(c * Math.PI) * .25 * (t % 4 / 4), Math.sin(t * 2.4) * n);
					}
					e.needsUpdate = !0, s.material.opacity = .7 * (1 - c);
				} else {
					if (t.figur.dor(0), a === "anfaller") {
						let t = c < .45 ? r(c / .45) : 1 - r((c - .45) / .25), a = c < .45 ? 0 : n(Math.min(1, (c - .45) / .55));
						e.position.set(.1, 1.1 + .1 * t - .35 * a, .2 - .3 * t + .6 * a), e.rotation.x = -.4 * t + .5 * a, i.rotation.x = -.15 * t + .25 * a;
					} else e.rotation.x = a.startsWith("trött") ? .35 : 0, i.rotation.x = 0;
					a === "träffad" && (i.rotation.y += Math.sin(l / 30) * .3 * n(c));
				}
			};
		}
		case "fjallvakt": {
			let e = Q(t.rot, "vakttorso"), a = Z(t.rot, "vaktsköld")[0], o = Z(t.rot, "spjut")[0], s = Z(t.rot, "udd")[0], l = Z(t.rot, "fjäll"), u = Z(t.rot, "vaktben"), d = new c();
			return d.position.set(.4, 1.05, .15), e.add(d), o.position.set(0, -.05, 0), s.position.set(0, 1.05, 0), d.add(o, s), (o, s, c) => {
				if (l.forEach((e, t) => e.rotation.x = Math.PI - .25 - .25 * Math.sin(c / 500 + t * .5)), d.rotation.x = 0, d.position.z = .15, e.rotation.x = 0, e.position.z = 0, o === "dyker upp") {
					let e = Math.floor(s * 2), i = s * 2 % 1;
					t.modell.position.z -= .9 * (1 - r(s)), u[e % 2].rotation.x = -.6 * n(i), t.modell.position.y += .06 * n(i);
				} else {
					if (o === "anfaller") {
						let t = s < .35 ? r(s / .35) : 1, i = s < .35 ? 0 : n((s - .35) / .65);
						d.rotation.x = 1.35 * t, d.position.z = .15 - .25 * t + .7 * i, e.position.z = .12 * i;
					}
					o === "träffad" ? (a.position.z = .42 - .12 * n(s), a.rotation.x = -.25 * n(s), t.modell.position.z -= .12 * n(s)) : a.rotation.x = 0, i(o.startsWith("trött"), e), o.startsWith("trött") ? a.position.y = .8 : a.position.y = .92;
				}
			};
		}
		case "gallgast": {
			let e = Q(t.rot, "gastkåpa"), i = Z(t.rot, "gastarm"), a = Z(t.rot, "trasa"), o = t.material.find((e) => e.transparent);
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
			let e = Q(t.rot, "skalle"), a = Z(t.rot, "käke")[0], o = Z(t.rot, "kota"), s = Z(t.rot, "benarm");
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
].forEach(([t]) => {
	for (let n of [!1, !0]) {
		let r = Y("s7" + (n ? "efter" : "fore") + "-" + t), i = E(r, 170, 170, 26 * 1.95, new e(0, .85, 0)), a = kt(t);
		i.scen.add(a.rot);
		let o = document.getElementById(r.id + "-fas"), s = n ? At(t, a) : null;
		i.rita = (e) => {
			let { namn: t, f: r } = Ot(e);
			o && o.textContent !== t && (o.textContent = t), a.modell.position.set(0, ge, 0), a.modell.rotation.set(0, 0, 0);
			let i = t.startsWith("trött");
			a.figur.steg(n && i ? e * .45 : e, !1), n ? s(t, r, e) : (t === "anfaller" && X(a.modell, "anfall", r, e), t === "träffad" && X(a.modell, "traffad", r, e));
		};
	}
});
var jt = [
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
], Mt = jt.reduce((e, [, t]) => e + t, 0);
function Nt() {
	let e = new c(), t = new i({
		color: 15251530,
		emissive: 2759680
	}), n = 3, r = () => (n = n * 16807 % 2147483647) / 2147483647;
	for (let n = 0; n < 5; n++) {
		let i = .9 - n * .17;
		for (let o = 0; o < 12 - n * 2; o++) {
			let o = r() * Math.PI * 2, s = r() * i, c = new a(new D(.16, .16, .05, 10), t);
			c.rotation.set((r() - .5) * .6, 0, (r() - .5) * .6), c.position.set(Math.cos(o) * s, .03 + n * .08 + r() * .03, Math.sin(o) * s), e.add(c);
		}
	}
	return e;
}
for (let t of [!1, !0]) {
	let n = Y("s8" + (t ? "efter" : "fore")), r = E(n, 340, 220, 98.8, new e(0, .6, 0));
	r.scen.add(Nt());
	let i = Pe();
	r.scen.add(i.grupp);
	let a = document.getElementById(n.id + "-fas"), o = Q(i.grupp, "ormskalle"), s = Q(i.grupp, "ormkropp"), c = Z(i.grupp, "ormlock"), l = Z(i.grupp, "ormöga"), u = Z(i.grupp, "ormtunga")[0];
	r.rita = (e) => {
		let n = e % Mt, r = "", d = 0, f = 0;
		for (let [e, t, i] of jt) {
			if (n < t) {
				r = e, d = n / t, f = i;
				break;
			}
			n -= t;
		}
		a && a.textContent !== r && (a.textContent = r);
		let p = f === -2 ? d * 3500 : Infinity;
		if (i.steg(e, f === -2 ? 2 : f, p), t && (r === "sover lätt" && Math.sin(e / 900) > .6 ? (c[0].visible = !1, l[0].visible = !0, l[0].scale.set(1, .25, 1)) : l.forEach((e) => e.scale.set(1, .7, 1)), r === "någon tar en näve" && (u.visible = Math.floor(e / 110) % 2 == 0, o.rotation.y += Math.sin(d * Math.PI) * .35), r === "vaknar")) {
			let e = Math.sin(Math.PI * Math.min(1, d * 1.4));
			s.scale.multiplyScalar(1 - .06 * e), d > .3 && d < .75 && (o.rotation.y += Math.sin((d - .3) / .45 * Math.PI * 2) * .7);
		}
	};
}
var Pt = "modeller-prov/", Ft = new le(), It = /* @__PURE__ */ new Map();
function Lt(e) {
	let t = It.get(e);
	return t || (t = Ft.loadAsync(Pt + e), It.set(e, t)), t;
}
function Rt(e) {
	let t = new T({
		color: 788742,
		side: 1
	});
	return t.onBeforeCompile = (t) => {
		t.vertexShader = t.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>\n\ttransformed += normalize(objectNormal) * ${e.toFixed(4)};`);
	}, t.customProgramCacheKey = () => "skinnadKontur" + e.toFixed(4), t;
}
var zt = {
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
}, Bt = [
	["vilar", 1500],
	["anfaller", 1100],
	["vilar", 700],
	["träffad", 800],
	["söker", 1300],
	["dör", 1900]
], Vt = Bt.reduce((e, [, t]) => e + t, 0);
function Ht(e) {
	let t = e % Vt;
	for (let [e, n] of Bt) {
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
var $ = "#c0392b";
function Ut(t) {
	let n = I(t), r = n ? N(n, "#7a2418") : N(P(t, $), $), i = r.grupp.userData.modell, a = new m().setFromObject(i.children[0]).getSize(new e());
	return {
		fig: r,
		storlek: Math.max(a.x, a.z),
		hojd: a.y
	};
}
async function Wt(t, n) {
	let r = zt[t], o;
	try {
		o = await Lt(r.fil);
	} catch {
		return null;
	}
	let { clone: s } = await import("./GLTFLoader.js").then((e) => e.n), l = s(o.scene);
	l.traverse((e) => {
		e instanceof a && (r.behall.test(e.name) || (e.visible = !1), e.castShadow = !0);
	});
	let u = Ut(r.jamfor), d = new m();
	l.updateMatrixWorld(!0), l.traverse((e) => {
		e instanceof a && e.visible && d.expandByObject(e);
	});
	let f = d.getSize(new e()), p = r.hojd === "hojd" ? u.hojd / f.y : u.storlek * 1.15 / Math.max(f.x, f.z);
	if (l.scale.setScalar(p), n) {
		let t = /* @__PURE__ */ new Map(), n = [];
		l.traverse((e) => {
			if (!(e instanceof a) || !e.visible) return;
			let o = e.material, s = r.mantel && r.mantel.test(e.name) || !!r.mantelMaterial && o.name === r.mantelMaterial, c = s ? null : o, l = c ? t.get(c) : void 0;
			if (!l) {
				let e = new i({
					map: o.map,
					color: o.color.clone()
				});
				r.farger && r.farger[o.name] && e.color.set(r.farger[o.name]), s && e.color.copy(r.mantelMaterial ? new y($) : ht($).multiplyScalar(1.6)), Ie(e), l = Fe(e, !0), c && t.set(c, l);
			}
			e.material = l, e instanceof se && n.push(e);
		}), l.updateMatrixWorld(!0), n.forEach((t) => {
			let n = t.getWorldScale(new e()).x, r = new se(t.geometry, Rt(.026 / n));
			r.bind(t.skeleton, t.bindMatrix), r.position.copy(t.position), r.quaternion.copy(t.quaternion), r.scale.copy(t.scale), t.parent.add(r);
		});
	}
	let h = N({
		grupp: new c(),
		steg() {}
	}, r.jamfor === "yngel" ? "#7a2418" : $, (r.jamfor, 1));
	h.grupp.userData.modell.add(l);
	let g = h.grupp;
	g.rotation.y = .45;
	let _ = new te(l), v = /* @__PURE__ */ new Map();
	for (let e of o.animations) v.set(e.name, _.clipAction(e));
	return {
		rot: g,
		spela: (e, t) => {
			let n = r.klipp[e] || r.klipp.vilar;
			v.forEach((e, t) => {
				t !== n && e.stop();
			});
			let i = v.get(n);
			if (!i) return;
			i.play();
			let a = i.getClip().duration, o = t / 1e3;
			i.time = e === "dör" || e === "träffad" || e === "anfaller" ? Math.min(o, a - .001) : o % a, _.update(0);
		}
	};
}
Object.keys(zt).forEach((t) => {
	let n = zt[t];
	for (let [r, i] of [["mellan", !1], ["nara", !0]]) for (let a of [
		"idag",
		"orig",
		"stil"
	]) {
		let o = document.getElementById(`s9-${t}-${r}-${a}`);
		if (!o) continue;
		let s = i ? 200 : 110, c = E(o, s, s, i ? 62.4 : 26, new e(0, i ? .8 : .6, 0)), l = document.getElementById(`s9-${t}-fas`);
		if (a === "idag") {
			let { fig: e } = Ut(n.jamfor);
			e.grupp.rotation.y = .45, c.scen.add(e.grupp);
			let t = e.grupp.userData.modell;
			c.rita = (n) => {
				let { namn: r, f: a } = Ht(n);
				if (l && !i && l.textContent !== r && (l.textContent = r), t.position.set(0, ge, 0), t.rotation.set(0, 0, 0), e.steg(n, !1), r === "anfaller" && X(t, "anfall", a, n), r === "träffad" && X(t, "traffad", a, n), r === "söker" && X(t, "sok", a, n), r === "dör") {
					let n = 1 - (1 - Math.min(1, a * 1.6)) ** 3;
					e.dor ? e.dor(Math.min(1, a * 1.6)) : (t.rotation.x += n * Math.PI * .48, t.position.y += n * .2);
				} else e.dor && e.dor(0);
			};
		} else Wt(t, a === "stil").then((e) => {
			e ? (c.scen.add(e.rot), c.rita = (t) => {
				let { namn: n, ms: r } = Ht(t);
				e.spela(n, r);
			}) : o.replaceWith(Object.assign(document.createElement("p"), {
				className: "saknas",
				textContent: "Modellen finns inte här (se docs/fria-modeller.md)."
			}));
		});
	}
});
for (let t of [!1, !0]) {
	let n = document.getElementById(t ? "s10efter" : "s10fore");
	if (n) {
		let r = E(n, 640, 150, 29.9, new e(0, .6, 0)), i = [];
		Ge.forEach(([e, , n], a) => {
			let o = t ? Ke(n, W[a]) : N(P(e, W[a]), W[a]);
			o.grupp.position.set((a - 2.5) * 1.25, 0, -(a - 2.5) * 1.25), o.grupp.rotation.y = .45, r.scen.add(o.grupp), i.push(o);
		}), r.rita = (e) => i.forEach((t) => t.steg(e, !1));
	}
}
Ge.forEach(([t, , n], r) => {
	for (let i of [!1, !0]) {
		let a = document.getElementById(`s10-${t}-${i ? "efter" : "fore"}`);
		if (!a) continue;
		let o = E(a, 170, 190, 65, new e(0, .85, 0)), s = i ? Ke(n, W[r]) : N(P(t, W[r]), W[r]);
		s.grupp.rotation.y = .45, o.scen.add(s.grupp), o.rita = (e) => s.steg(e, !1);
	}
});
for (let t of [!1, !0]) {
	let n = document.getElementById(t ? "s11efter" : "s11fore");
	if (!n) continue;
	let r = E(n, 560, 150, 29.9, new e(0, .6, 0)), i = [];
	et.forEach(([e, , n], a) => {
		let o = t ? tt(n) : N(I(e), "#7a2418");
		o.grupp.position.set((a - 2) * 1.35, 0, -(a - 2) * 1.35), o.grupp.rotation.y = .45, r.scen.add(o.grupp), i.push(o);
	}), r.rita = (e) => i.forEach((t) => t.steg(e, !1));
}
et.forEach(([t, , n]) => {
	for (let r of [!1, !0]) {
		let i = document.getElementById(`s11-${t}-${r ? "efter" : "fore"}`);
		if (!i) continue;
		let a = E(i, 170, 190, 62.4, new e(0, .75, 0)), o = r ? tt(n) : N(I(t), "#7a2418");
		o.grupp.rotation.y = .45, a.scen.add(o.grupp), a.rita = (e) => o.steg(e, !1);
	}
});
for (let [t, n] of [
	["s12klass-idag", 0],
	["s12klass-egna", 1],
	["s12klass-mork", 2]
]) {
	let r = document.getElementById(t);
	if (!r) continue;
	let i = E(r, 640, 150, 29.9, new e(0, .6, 0)), a = [];
	Ge.forEach(([e, , t], r) => {
		let o = n === 0 ? N(P(e, W[r]), W[r]) : n === 1 ? Ke(t, W[r]) : st(t, W[r]);
		o.grupp.position.set((r - 2.5) * 1.25, 0, -(r - 2.5) * 1.25), o.grupp.rotation.y = .45, i.scen.add(o.grupp), a.push(o);
	}), i.rita = (e) => a.forEach((t) => t.steg(e, !1));
}
for (let [t, n] of [
	["s12var-idag", 0],
	["s12var-egna", 1],
	["s12var-mork", 2]
]) {
	let r = document.getElementById(t);
	if (!r) continue;
	let i = E(r, 640, 170, 29.9, new e(0, .7, 0)), a = [];
	et.forEach(([e, , t], r) => {
		let o = n === 0 ? N(I(e), "#7a2418") : n === 1 ? tt(t) : ct(e, t);
		o.grupp.position.set((r - 2) * 1.5, 0, -(r - 2) * 1.5), o.grupp.rotation.y = .45, i.scen.add(o.grupp), a.push(o);
	}), i.rita = (e) => a.forEach((t) => t.steg(e, !1));
}
Ge.forEach(([t, , n], r) => {
	let i = document.getElementById(`s12-${t}`);
	if (!i) return;
	let a = E(i, 150, 180, 62.4, new e(0, .85, 0)), o = st(n, W[r]);
	o.grupp.rotation.y = .45, a.scen.add(o.grupp), a.rita = (e) => o.steg(e, !1);
}), et.forEach(([t, , n]) => {
	let r = document.getElementById(`s12-${t}`);
	if (!r) return;
	let i = E(r, 150, 180, 52, new e(0, .95, 0)), a = ct(t, n);
	a.grupp.rotation.y = .45, i.scen.add(a.grupp), i.rita = (e) => a.steg(e, !1);
});
function Gt(e) {
	e.traverse((e) => {
		e instanceof a && (e.userData.kontur ? e.material = mt : e.material instanceof i && (e.material = Fe(e.material, !0)));
	});
}
var Kt = {
	idag: "I dag: figurerna som de är i spelet.",
	A: "A: dagens figurer med kantljus, tjockare kontur, mättare färg och större kännetecken. Den egna vandraren (längst till vänster) har ljuspölen.",
	B: "B: egna figurer, omritade med spelets teknik.",
	C: "C: egna figurer, mörkare: längre, smalare, blekare och trasigare, och varelserna med tänder, taggar och klor.",
	D: "D: fria modeller (KayKit och Quaternius) med spelets stil. Bara Legoknekten, Tjuven, Ormtjusaren och det långa väsande finns som modeller; de andra står som i dag, gråa. Modellerna har inte vandrarens färg utom Legoknekten."
}, qt = {
	legoknekt: "knightA",
	tjuv: "rogue",
	ormtjusare: "mage",
	yngel: "snake"
}, Jt = document.getElementById("s0vag");
if (Jt) {
	let t = E(Jt, 1e3, 380, 39, new e(-.3, .7, -.3)), n = new c();
	t.scen.add(n);
	let r = [], o = 0, s = (t) => new e((t - 2.5) * 2.1 + 1.6, 0, -(t - 2.5) * 2.1 + 1.6), l = (t) => new e((t - 2) * 2.6 - 2.2, 0, -(t - 2) * 2.6 - 2.2), u = (e) => e.traverse((e) => {
		if (e instanceof a && e.material instanceof i) {
			let t = e.material.clone(), n = t.color.getHSL({
				h: 0,
				s: 0,
				l: 0
			}).l;
			t.color.setHSL(0, 0, n * .7), t.transparent = !0, t.opacity = .55, e.material = t;
		}
	}), d = (e, t) => {
		e.grupp.position.copy(t), e.grupp.rotation.y = .45, n.add(e.grupp), r.push(e);
	}, f = (e) => {
		o++;
		let t = o;
		n.clear(), r = [], document.querySelectorAll("[data-vag]").forEach((t) => t.classList.toggle("aktiv", t.dataset.vag === e));
		let i = document.getElementById("s0vagtext");
		i && (i.textContent = Kt[e]), Ge.forEach(([n, , r], i) => {
			let a = W[i], c = null;
			if (e === "idag") {
				let e = N(P(n, a), a);
				c = {
					grupp: e.grupp,
					steg: (t) => e.steg(t + i * 300, !1)
				};
			} else if (e === "A") {
				let e = J(n, a, {
					efter: !0,
					egen: i === 0 ? 1 : void 0
				});
				c = {
					grupp: e.rot,
					steg: (t) => e.figur.steg(t + i * 300, !1)
				};
			} else if (e === "B") {
				let e = Ke(r, a);
				c = {
					grupp: e.grupp,
					steg: (t) => e.steg(t, !1)
				};
			} else if (e === "C") {
				let e = st(r, a);
				c = {
					grupp: e.grupp,
					steg: (t) => e.steg(t, !1)
				};
			} else if (e === "D") {
				let e = qt[n];
				if (e) Wt(e, !0).then((e) => {
					e && t === o && d({
						grupp: e.rot,
						steg: (t) => e.spela("vilar", t)
					}, s(i));
				});
				else {
					let e = N(P(n, a), a);
					u(e.grupp), c = {
						grupp: e.grupp,
						steg: (t) => e.steg(t + i * 300, !1)
					};
				}
			}
			c && d(c, s(i));
		}), et.forEach(([n, , r], i) => {
			let a = null;
			if (e === "idag" || e === "A" || e === "D" && !qt[n]) {
				let t = N(I(n), "#7a2418");
				e === "A" && Gt(t.grupp), e === "D" && u(t.grupp), a = {
					grupp: t.grupp,
					steg: (e) => t.steg(e + i * 400, !1)
				};
			} else if (e === "B") {
				let e = tt(r);
				a = {
					grupp: e.grupp,
					steg: (t) => e.steg(t, !1)
				};
			} else if (e === "C") {
				let e = ct(n, r);
				a = {
					grupp: e.grupp,
					steg: (t) => e.steg(t, !1)
				};
			} else e === "D" && Wt(qt[n], !0).then((e) => {
				e && t === o && d({
					grupp: e.rot,
					steg: (t) => e.spela("vilar", t)
				}, l(i));
			});
			a && d(a, l(i));
		});
	};
	t.rita = (e) => r.forEach((t) => t.steg(e)), document.querySelectorAll("[data-vag]").forEach((e) => e.addEventListener("click", (t) => {
		t.target.tagName !== "A" && (f(e.dataset.vag), e.classList.contains("vag") && document.getElementById("s0vag")?.scrollIntoView({
			behavior: "smooth",
			block: "center"
		}));
	})), f("C");
}
w();
