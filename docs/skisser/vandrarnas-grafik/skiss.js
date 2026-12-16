import { A as e, B as t, C as n, D as r, E as i, F as a, I as o, L as s, M as c, N as l, O as u, P as d, R as f, S as p, T as m, V as h, _ as g, a as _, b as v, c as ee, d as y, f as te, g as b, h as x, i as S, j as ne, k as re, l as ie, m as ae, o as C, p as oe, t as se, u as w, v as ce, w as T, x as le, y as E, z as ue } from "./GLTFLoader.js";
// skiss/modeller-forr.ts
var de = /* @__PURE__ */ new Map();
function D(e, t = {}) {
	let n = new x(e), r = n.getHexString() + JSON.stringify(t), i = de.get(r);
	return i || (i = new m({
		color: n,
		flatShading: !0,
		emissive: t.emissive ?? 0,
		transparent: t.opacity !== void 0,
		opacity: t.opacity ?? 1,
		side: t.opacity === void 0 ? 0 : 2
	}), fe(i), de.set(r, i)), i;
}
function fe(e) {
	e.onBeforeCompile = (e) => {
		e.fragmentShader = e.fragmentShader.replace("#include <opaque_fragment>", "{\n        vec3 mV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);\n        float mKant = clamp(dot(normal, mV), 0.0, 1.0);\n        float mUpp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));\n        outgoingLight *= mix(0.3, 1.0, smoothstep(0.12, 0.6, mKant));\n        outgoingLight *= 1.0 - 0.4 * clamp(-mUpp, 0.0, 1.0);\n        outgoingLight += diffuseColor.rgb * 0.28 * smoothstep(0.45, 0.9, mUpp);\n      }\n      #include <opaque_fragment>");
	}, e.customProgramCacheKey = () => "malad";
}
var pe = new T({
	color: 1446156,
	side: 1
});
pe.onBeforeCompile = (e) => {
	e.vertexShader = e.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n	transformed += normalize(normal) * 0.016;");
};
function me(e) {
	let t = [];
	e.traverse((e) => {
		e instanceof n && e.material instanceof m && !e.material.transparent && t.push(e);
	}), t.forEach((e) => {
		let t = new n(e.geometry, pe);
		t.userData.kontur = !0, e.add(t);
	});
}
function O(e) {
	let t = "lys" + new x(e).getHexString(), n = de.get(t);
	return n || (n = new T({ color: e }), de.set(t, n)), n;
}
function he(e, t) {
	return new x(e).multiplyScalar(t);
}
var ge = /* @__PURE__ */ new Map();
function k(e, t) {
	let n = ge.get(e);
	return n || (n = t(), n.name = e, ge.set(e, n)), n;
}
function A(e, t, n, r, i = 6) {
	return k(e, () => {
		let e = new g(t, n, r, i);
		return e.translate(0, -r / 2, 0), e;
	});
}
function j(e, t, r = 0, i = 0, a = 0) {
	let o = new n(e, t);
	return o.position.set(r, i, a), o.castShadow = !0, o;
}
function M(e, t, n = 1) {
	let r = new E(), i = new E();
	i.add(j(k("sockel", () => new g(.45, .5, .09, 24)), D(3880755), 0, .045, 0)), i.add(j(k("sockelkant", () => new g(.505, .505, .035, 24)), D(t), 0, .03, 0)), i.add(j(k("sockeltopp", () => new g(.44, .44, .012, 24)), D(4866100), 0, .093, 0)), i.scale.setScalar(Math.max(.85, Math.min(1.6, n))), i.children.forEach((e) => e.receiveShadow = !0);
	let a = new E();
	return a.add(e.grupp), a.position.y = _e, r.add(i, a), r.userData.modell = a, me(r), {
		grupp: r,
		steg: e.steg,
		dor: e.dor
	};
}
var _e = .1, ve = 14995378, ye = 3025446, be = 7032622, xe = 10132114, Se = 15326400, Ce = {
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
}, we = {
	topp: .17,
	botten: .3,
	nere: .44,
	lut: 0,
	kappa: .5,
	axel: .21
}, Te = 1.08, Ee = 1.29;
function N(e, t, n = [], r) {
	let i = (e) => r || e, a = {
		...we,
		...Ce[e]
	}, o = new E(), s = D(t), c = D(he(t, .5)), l = [-.11, .11].map((e) => {
		let t = j(A("ben", .075, .07, .46), D(ye), e, .46, 0);
		return o.add(t), t;
	}), u = new E();
	o.add(u), u.rotation.x = a.lut, u.position.z = -Math.sin(a.lut) * .46;
	let p = Te - a.nere, m = `torso${a.topp}|${a.botten}|${a.nere}`;
	u.add(j(k(m, () => new g(a.topp, a.botten, p, 8)), s, 0, a.nere + p / 2, 0)), u.add(j(k("hals", () => new g(.07, .08, .1, 6)), D(ve), 0, 1.1, 0)), u.add(j(k("stortHuvud", () => new v(.2, 1)), D(ve), 0, Ee, 0)), [-1, 1].forEach((e) => u.add(j(k("vandraröga", () => new w(.045, .05, .04)), D(1709072), e * .075, 1.27, .18))), u.add(j(k("mantel" + a.topp, () => new g(.15, a.topp + .16, .17, 9)), s, 0, 1.04, 0));
	let h = null;
	if (a.kappa > 0) {
		let e = a.kappa;
		h = j(k("kappa" + e, () => {
			let t = new w(.44, e, .035);
			return t.translate(0, -e / 2, 0), t;
		}), s, 0, 1.04, -a.topp - .04), h.rotation.x = .3, u.add(h);
	}
	let [_, ee] = [1, -1].map((e) => {
		let t = new E();
		return t.position.set(e * a.axel, 1.02, 0), t.rotation.z = e * .22, t.add(j(A("arm", .05, .045, .42, 5), s)), t.add(j(k("hand", () => new v(.055, 0)), D(ve), 0, -.44, 0)), u.add(t), t;
	}), y = 0, te = (e, t) => {
		u.add(j(k("brätte" + e, () => new g(e, e, .03, 10)), D(t), 0, 1.44, 0)), u.add(j(k("kulle", () => new g(.15, .19, .2, 8)), D(t), 0, 1.55, 0));
	}, x = (e) => {
		let t = j(k("storHuva", () => new b(.25, .44, 8)), e, 0, 1.49, -.05);
		t.rotation.x = -.28, u.add(t);
	}, S = (e, t) => {
		let n = j(k("stav" + e, () => new g(.025, .03, e, 5)), D(be), 0, -.44 + e * .4, .05);
		_.add(n), t && (t.position.set(0, -.44 + e * .9, .05), _.add(t)), y = -.2;
	};
	switch (e) {
		case "legoknekt": {
			let e = D(xe);
			u.add(j(k("storHjälm", () => new d(.23, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2)), e, 0, 1.3, 0)), u.add(j(k("hjälmkant", () => new g(.245, .245, .04, 9)), e, 0, 1.31, 0)), u.add(j(k("näsa", () => new w(.035, .13, .03)), e, 0, 1.26, .22)), [-1, 1].forEach((t) => {
				let n = j(k("axelskydd", () => new d(.14, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2)), e, t * .27, 1.02, 0);
				n.rotation.z = -t * .35, u.add(n);
			});
			let t = j(k("sköld", () => new g(.28, .28, .05, 8)), D(i(8018482)), -.42, .78, .06);
			t.rotation.z = Math.PI / 2, u.add(t), u.add(j(k("buckla", () => new v(.06, 0)), e, -.46, .78, .06)), _.add(j(k("svärd", () => new w(.04, .55, .06)), e, 0, -.64, .08));
			break;
		}
		case "tjuv":
			x(D(i(2763312))), u.add(j(k("säck", () => new v(.17, 0)), D(6968372), .1, .78, -.3)), _.add(j(k("dolk", () => new w(.03, .22, .05)), D(xe), 0, -.52, .06));
			break;
		case "ortkvinna":
			x(c), S(1.35, j(k("blomma", () => new v(.08, 0)), D(i(14708912)))), u.add(j(k("korg", () => new g(.14, .1, .15, 8)), D(9071162), -.36, .62, .1));
			break;
		case "kartritare": {
			x(c);
			let e = D(i(Se));
			u.add(j(k("koger", () => new g(.13, .11, .42, 8)), D(8018484), 0, .86, -.27)), [
				[-.06, .02],
				[.05, .05],
				[0, -.05]
			].forEach(([t, n], r) => {
				let i = j(k("ryggrulle", () => new g(.045, .045, .5, 7)), e, t, 1.05 + r * .03, -.27 + n);
				i.rotation.z = t * 2, u.add(i);
			});
			let t = j(k("rulle", () => new g(.055, .055, .44, 8)), e, 0, -.46, .08);
			t.rotation.z = Math.PI / 2, _.add(t), y = -.6;
			break;
		}
		case "ormtjusare": {
			let e = D(14273966), t = j(k("turban", () => new f(.17, .08, 6, 12)), e, 0, 1.42, 0);
			t.rotation.x = Math.PI / 2, u.add(t), u.add(j(k("turbantopp", () => new d(.17, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2)), e, 0, 1.44, 0));
			let n = j(k("axelorm", () => new f(.23, .05, 5, 14)), D(i(7176256)), 0, 1.1300000000000001, 0);
			n.rotation.x = Math.PI / 2, u.add(n);
			let r = j(k("flöjt", () => new g(.025, .025, .36, 6)), D(be), 0, -.48, .1);
			r.rotation.x = Math.PI / 2, _.add(r), y = -.9;
			break;
		}
		case "pilgrim":
			te(.4, i(3814704)), S(1.7, j(k("kalebass", () => new v(.09, 0)), D(10119738)));
			break;
		default: x(c);
	}
	return n.forEach((e) => De(u, e, a.topp - we.topp)), {
		grupp: o,
		steg(e, t) {
			let n = t ? Math.sin(e / 115) : 0;
			l[0].rotation.x = n * .6, l[1].rotation.x = -n * .6, ee.rotation.x = n * .5, _.rotation.x = y + (y ? n * .15 : -n * .5), u.position.y = t ? Math.abs(n) * .04 : Math.sin(e / 700) * .01, h && (h.rotation.x = .3 + (t ? .15 + Math.abs(n) * .12 : Math.sin(e / 900) * .02));
		}
	};
}
function De(e, t, n = 0) {
	let r = (t, r, i, a, o = 0, s = 0, c = 0) => {
		t.position.set(r, i, a + Math.sign(a) * n), t.rotation.set(o, s, c), e.add(t);
	};
	switch (t) {
		case "rep":
			r(j(k("repring", () => new f(.1, .03, 4, 10)), D(10123850)), -.27, .6, .06, 0, Math.PI / 2, 0);
			break;
		case "amulett":
			r(j(k("amulett", () => new i(.06, 0)), D(6271136, { emissive: 666148 })), 0, .9, .23);
			break;
		case "veke":
			r(j(k("veke", () => new g(.02, .02, .16, 5)), D(15788760)), .16, .6, .25, 0, 0, .4);
			break;
		case "skold":
			r(j(k("ryggsköld", () => new g(.24, .24, .05, 8)), D(6967344)), 0, .86, -.3, Math.PI / 2, 0, 0);
			break;
		case "vaska":
			r(j(k("väska", () => new w(.12, .18, .2)), D(8018484)), .3, .56, 0);
			break;
		case "kompass":
			r(j(k("kompass", () => new g(.06, .06, .025, 10)), D(13214287)), 0, .62, .27, Math.PI / 2, 0, 0);
			break;
		case "rokpulver":
			r(j(k("pung", () => new v(.07, 0)), D(9079434)), -.24, .55, .14);
			break;
		case "spegel":
			r(j(k("skärva", () => new s(.07, 0)), D(14214898, { emissive: 1713712 })), .2, .66, .22);
			break;
		case "kastkniv":
			r(j(k("kniv", () => new w(.03, .2, .04)), D(xe)), -.12, .6, .27, 0, 0, .5);
			break;
		case "benlur":
			r(j(k("benlur", () => new f(.09, .025, 5, 10, Math.PI)), D(15261900)), -.22, .62, .18, 0, 0, .6);
			break;
		case "flojt":
			r(j(k("flöjt", () => new g(.025, .025, .36, 6)), D(be)), .08, .95, -.27, 0, 0, .8);
			break;
		case "timglas": {
			let e = new E(), t = D(15261900), n = k("timglaskon", () => new b(.05, .07, 6)), i = j(n, t, 0, .035, 0);
			i.rotation.x = Math.PI, e.add(i, j(n, t, 0, -.035, 0)), r(e, -.28, .62, .06);
			break;
		}
		case "svart_parla":
			r(j(k("pärla", () => new d(.055, 10, 8)), D(1381658)), .1, .88, .23);
			break;
		case "mynt_hal":
			r(j(k("myntring", () => new f(.05, .02, 4, 10)), D(15251530)), -.1, .88, .23);
			break;
		case "rostkrona": {
			let e = new E(), t = D(10506797);
			e.add(j(k("kronring", () => new g(.15, .16, .08, 8, 1, !0)), t));
			for (let n = 0; n < 5; n++) {
				let r = n / 5 * Math.PI * 2;
				e.add(j(k("kronudd", () => new b(.03, .08, 4)), t, Math.sin(r) * .15, .08, Math.cos(r) * .15));
			}
			r(e, 0, 1.46, 0);
			break;
		}
	}
}
function P(e) {
	return 1 - (1 - Math.min(1, Math.max(0, e))) ** 3;
}
function F(e, t) {
	switch (e) {
		case "krypare": return Oe(t);
		case "yngel": return ke(t);
		case "fjallvakt": return Ae(t);
		case "gallgast": return je(t);
		case "benvaktare": return Me(t);
	}
	return null;
}
function Oe(e) {
	let t = new E(), n = D(e || 14209215), r = j(k("kryparkropp", () => new d(.5, 10, 6)), n, 0, .26, 0);
	r.scale.set(.75, .38, 1), t.add(r);
	let i = j(k("kryparhuvud", () => new d(.2, 8, 6)), n, 0, .24, .5);
	i.scale.set(1, .65, 1), t.add(i);
	let a = [];
	return [-1, 1].forEach((e) => {
		for (let r = 0; r < 3; r++) {
			let i = j(A("kryparben", .035, .03, .56, 4), n, e * .3, .32, -.28 + r * .27);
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
			let t = P(e);
			r.position.y = .26 - .15 * t, i.position.y = .24 - .14 * t, a.forEach(({ b: e, s: n }) => {
				e.position.y = .32 - .15 * t, e.rotation.x = 0, e.rotation.z = n * (.95 + 1.7 * t);
			});
		}
	};
}
function ke(e) {
	let t = new E(), n = D(e || 7176256), r = new ae([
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
	].map(([e, t, n]) => new h(e, t, n))), i = new E();
	t.add(i), i.add(j(k("yngel", () => new ue(r, 48, .1, 7)), n));
	let a = new E();
	a.position.set(.1, 1.1, .2);
	let o = j(k("yngelhuvud", () => new d(.16, 8, 6)), n);
	return o.scale.set(1, .72, 1.45), a.add(o), [-1, 1].forEach((e) => a.add(j(k("öga", () => new d(.035, 6, 4)), O(16763955), e * .09, .05, .14))), i.add(a), {
		grupp: t,
		steg(e) {
			i.rotation.y = Math.sin(e / 650) * .25, a.position.y = 1.1 + Math.sin(e / 400) * .04;
		},
		dor(e) {
			let t = P(e);
			i.scale.y = 1 - .8 * t, a.rotation.x = 1.1 * t;
		}
	};
}
function Ae(e) {
	let t = new E(), r = new x(e || 6457727), i = D(r), a = D(r.clone().multiplyScalar(.64)), o = D(xe), s = [-.14, .14].map((e) => {
		let n = j(A("vaktben", .1, .09, .55), a, e, .55, 0);
		return t.add(n), n;
	}), c = new E();
	t.add(c), c.add(j(k("vakttorso", () => new g(.26, .34, .8, 8)), i, 0, .95, 0));
	for (let e = 0; e < 3; e++) for (let t = 0; t < 4; t++) {
		let n = j(k("fjäll", () => new b(.07, .1, 4)), a, -.15 + t * .1 + e % 2 * .05, 1.18 - e * .15, .27 - e * .012);
		n.rotation.x = Math.PI, c.add(n);
	}
	c.add(j(k("vakthjälm", () => new g(.17, .2, .3, 8)), o, 0, 1.52, 0)), c.add(j(k("vaktkam", () => new w(.04, .12, .34)), i, 0, 1.72, 0)), [-1, 1].forEach((e) => c.add(new n(k("vaktöga", () => new w(.06, .03, .02)), O(16763972)).translateX(e * .07).translateY(1.53).translateZ(.2)));
	let l = j(k("vaktsköld", () => new w(.62, .86, .07)), a, -.05, .92, .42);
	c.add(l);
	let u = j(k("spjut", () => new g(.025, .025, 2, 5)), D(be), .4, 1, .15);
	c.add(u);
	let d = j(k("udd", () => new b(.06, .22, 5)), o, .4, 2.1, .15);
	return c.add(d), {
		grupp: t,
		steg(e, t) {
			let n = t ? Math.sin(e / 140) : 0;
			s[0].rotation.x = n * .45, s[1].rotation.x = -n * .45, c.position.y = t ? Math.abs(n) * .03 : 0, l.position.z = .42 + Math.sin(e / 900) * .02;
		},
		dor(e) {
			let n = P(e);
			t.rotation.x = -n * Math.PI * .47, t.position.y = n * .25, l.position.set(-.05 - .55 * n, .92, .42 - .64 * n), l.rotation.z = .4 * n;
		}
	};
}
function je(e) {
	let t = new E(), i = new E();
	t.add(i);
	let a = D(e || 9095039, {
		opacity: .72,
		emissive: 1718808
	}), o = null;
	i.add(j(k("gastkåpa", () => new b(.42, 1.25, 9, 1, !0)), a, 0, .72, 0)), i.add(j(k("gasthuvud", () => new v(.18, 1)), a, 0, 1.45, 0)), [-1, 1].forEach((e) => i.add(new n(k("gastöga", () => new d(.035, 6, 4)), O(14221232)).translateX(e * .07).translateY(1.47).translateZ(.15)));
	let s = [-1, 1].map((e) => {
		let t = j(A("gastarm", .05, .03, .55, 5), a, e * .24, 1.15, .05);
		return t.rotation.x = -.9, i.add(t), t;
	});
	for (let e = 0; e < 7; e++) {
		let t = e / 7 * Math.PI * 2, n = j(k("trasa", () => new r(.16, .3)), a, Math.sin(t) * .4, .02, Math.cos(t) * .4);
		n.rotation.y = t, i.add(n);
	}
	return {
		grupp: t,
		steg(e) {
			i.position.y = .12 + Math.sin(e / 500) * .07, s.forEach((t, n) => t.rotation.x = -.9 + Math.sin(e / 420 + n) * .12);
		},
		dor(e) {
			o || (o = a.clone(), i.traverse((e) => {
				e instanceof n && e.material === a && (e.material = o);
			}));
			let t = P(e);
			i.position.y = .12 + t * .9, o.opacity = .72 * (1 - t), i.traverse((e) => {
				e instanceof n && e.material !== o && (e.visible = t < .5);
			});
		}
	};
}
function Me(e) {
	let t = new E(), r = D(e || 15261900), i = new E();
	t.add(i);
	let a = null;
	for (let e = 0; e < 8; e++) i.add(j(k("kota", () => new v(.065, 0)), r, 0, .55 + e * .12, -.08));
	for (let e = 0; e < 4; e++) {
		let t = .26 - e * .02, n = j(k("revben" + e, () => new f(t, .025, 4, 12, Math.PI * 1.3)), r, 0, .85 + e * .13, -.08);
		n.rotation.set(Math.PI / 2, 0, Math.PI * .5 - Math.PI * .65), i.add(n);
	}
	let o = j(k("skalle", () => new v(.17, 1)), r, 0, 1.58, 0);
	o.scale.set(1, 1.05, 1.2), i.add(o), i.add(j(k("käke", () => new w(.18, .06, .16)), r, 0, 1.44, .05)), [-1, 1].forEach((e) => i.add(new n(k("benöga", () => new d(.035, 6, 4)), O(16743002)).translateX(e * .07).translateY(1.6).translateZ(.17)));
	let s = [-1, 1].map((e) => {
		let t = j(A("benarm", .035, .025, .75, 5), r, e * .3, 1.28, 0);
		return t.rotation.z = e * .25, i.add(t), t;
	}), c = [-.12, .12].map((e) => {
		let n = j(A("benlår", .04, .035, .56, 5), r, e, .56, 0);
		return t.add(n), n;
	});
	return {
		grupp: t,
		steg(e, t) {
			let n = t ? Math.sin(e / 130) : 0;
			c[0].rotation.x = n * .5, c[1].rotation.x = -n * .5, i.rotation.z = Math.sin(e / 800) * .04, s.forEach((t, n) => t.rotation.x = -.3 + Math.sin(e / 600 + n * 2) * .15);
		},
		dor(e) {
			a || (a = [...i.children, ...c].map((e) => ({
				o: e,
				p: e.position.clone(),
				r: e.rotation.clone()
			}))), i.rotation.z = 0, a.forEach(({ o: t, p: n, r }, i) => {
				let a = P(e * 1.4 - n.y / 1.7 * .4), o = i * 2.39;
				t.position.set(n.x + Math.cos(o) * .22 * a, n.y + (.06 + i % 3 * .04 - n.y) * a, n.z + Math.sin(o) * .22 * a), t.rotation.set(r.x + Math.PI / 2 * a, r.y + o * a, r.z + .6 * Math.sin(o) * a);
			});
		}
	};
}
var Ne = {
	0: [4200, .018],
	1: [3e3, .03],
	2: [1700, .05],
	[-1]: [3600, .022]
}, Pe = 3500;
function Fe() {
	let e = new E(), t = D(4873774), r = D(9079378), i = (e) => .03 + Math.max(0, .47 * (.92 - e)), a = (e) => {
		let t = .98 - .62 * e, n = Math.PI * .25 + e * 2 * Math.PI * 2;
		return new h(Math.sin(n) * t, i(t) + .12, Math.cos(n) * t);
	}, o = new ae(Array.from({ length: 40 }, (e, t) => a(t / 39))), s = (e) => .2 + .8 * Math.sin(Math.min(1, e * 1.6) * Math.PI * .5) - .15 * Math.max(0, e - .8) / .2, c = new E();
	e.add(c), c.add(j(k("ormkropp", () => {
		let e = new ue(o, 180, .13, 8), t = e.attributes.position, n = new h();
		for (let e = 0; e <= 180; e++) {
			let r = o.getPointAt(e / 180), i = s(e / 180);
			for (let a = 0; a <= 8; a++) {
				let o = e * 9 + a;
				n.fromBufferAttribute(t, o).sub(r).multiplyScalar(i), n.y *= .8, t.setXYZ(o, r.x + n.x, r.y + n.y, r.z + n.z);
			}
		}
		return e.computeVertexNormals(), e;
	}), t));
	for (let e = 3; e < 34; e++) {
		let t = e / 38, n = o.getPointAt(t), i = j(k("ormkam", () => new b(.045, .09, 4)), r, n.x, n.y + .1 * s(t), n.z);
		i.rotation.y = t * 9, c.add(i);
	}
	let l = o.getPointAt(1), u = new h(Math.SQRT1_2, 0, Math.SQRT1_2), f = l.clone().addScaledVector(u, .12), p = new E();
	p.position.copy(f), p.rotation.y = Math.PI / 4, e.add(p);
	let m = j(k("ormhals", () => {
		let e = new g(.1, .11, 1, 8);
		return e.translate(0, .5, 0), e;
	}), t);
	m.position.copy(l), e.add(m);
	let _ = new h(0, 1, 0), v = new h(), ee = j(k("ormskalle", () => new d(.2, 10, 7)), t, 0, .04, .16);
	ee.scale.set(1, .55, 1.45), p.add(ee);
	let y = new E();
	y.position.set(0, -.02, .02);
	let te = j(k("ormkäke", () => {
		let e = new w(.24, .05, .36);
		return e.translate(0, 0, .18), e;
	}), r);
	y.add(te), p.add(y);
	let x = j(k("ormtunga", () => {
		let e = new w(.03, .012, .22);
		return e.translate(0, 0, .11), e;
	}), O(11545130), 0, .01, .38);
	x.visible = !1, p.add(x);
	let S = [], ne = [];
	return [-1, 1].forEach((e) => {
		let t = e * .13, r = .24, i = j(k("ormlock", () => new w(.09, .02, .05)), D(1910292), t, .1, r);
		i.rotation.y = e * .4, S.push(i);
		let a = new n(k("ormöga", () => new d(.055, 8, 6)), O(16769354));
		a.position.set(t, .11, r), a.scale.set(1, .7, 1), a.visible = !1, ne.push(a), p.add(i, a);
	}), me(e), {
		grupp: e,
		steg(e, t, n) {
			let [r, i] = Ne[t] || Ne[-1], a = Math.sin(e / r * Math.PI * 2);
			c.scale.set(1 + a * i, 1 + a * i * 1.6, 1 + a * i);
			let o = t === 2 ? Math.sin(e / 380) * .06 : 0, s = n / Pe, d = s < 1 ? P(s * 7) * (1 - P((s - .75) * 4)) : 0;
			p.position.copy(f).addScaledVector(u, d * .15), p.position.y += .03 * a + d * .85, p.rotation.set(-.35 * d + o * .5, Math.PI / 4 + o, 0), v.copy(p.position).sub(l), m.scale.set(1, v.length(), 1), m.quaternion.setFromUnitVectors(_, v.normalize()), y.rotation.x = .55 * d, x.visible = d > .5 && Math.floor(e / 140) % 2 == 0;
			let h = d > .15;
			S.forEach((e) => e.visible = !h), ne.forEach((e) => e.visible = h);
		}
	};
}
// skiss/egna.ts
function Ie(e, t) {
	let n = e.clone(), r = e.onBeforeCompile;
	return n.onBeforeCompile = (n, i) => {
		r.call(e, n, i), t && (n.fragmentShader = n.fragmentShader.replace("#include <opaque_fragment>", "{\n        vec3 kV = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);\n        vec3 kL = normalize((viewMatrix * vec4(-0.7, 0.45, -0.7, 0.0)).xyz);\n        float kKant = pow(1.0 - clamp(dot(normal, kV), 0.0, 1.0), 2.0);\n        outgoingLight += vec3(0.55, 0.68, 0.95) * 1.15 * kKant * clamp(dot(normal, kL) + 0.35, 0.0, 1.0);\n      }\n      #include <opaque_fragment>"));
	}, n.customProgramCacheKey = () => t ? "maladKant" : "malad", n;
}
function Le(e) {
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
function Re(e) {
	let t = new m({
		color: e,
		flatShading: !0
	});
	return Le(t), t;
}
function L(e, t, r = 0, i = 0, a = 0) {
	let o = new n(e, t instanceof p ? t : Re(t));
	return o.position.set(r, i, a), o.castShadow = !0, o;
}
function R(e, n = 10) {
	return new le(e.map(([e, n]) => new t(e, n)), n);
}
function z(e, t, n, r = 8) {
	return new g(e, t, n, r);
}
function B(e, t = 10) {
	return new d(e, t, Math.max(6, t - 3));
}
function V(e, t, n, r = .15, i = .46) {
	let a = new E();
	a.position.set(t * .22, 1.08, 0);
	let o = L(z(.06, .05, i, 6), e, 0, -i / 2, 0);
	return a.add(o), a.add(L(B(.055, 6), I.hud, 0, -i - .02, 0)), a.rotation.set(-n, 0, t * r), a;
}
function H() {
	let e = new E();
	return e.name = "huvud", e.position.y = 1.36, e.add(L(B(.17), I.hud)), e.add(L(B(.028, 5), I.morkt, -.06, .02, .15), L(B(.028, 5), I.morkt, .06, .02, .15)), e;
}
function ze(e, t = .56) {
	let n = new E();
	return [-1, 1].forEach((r) => {
		n.add(L(z(.075, .065, t, 6), e, r * .1, t / 2, 0)), n.add(L(new w(.13, .07, .2), I.morkt, r * .1, .035, .03));
	}), n;
}
function Be(e) {
	let t = new E();
	t.add(ze(I.lader)), t.add(L(R([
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
	], 12), e)), t.add(L(new w(.06, .4, .02), I.linne, 0, .78, .3), L(new w(.24, .06, .02), I.linne, 0, .84, .29));
	let n = H();
	n.add(L(B(.19, 10).scale(1, .8, 1), I.jarn, 0, .06, 0)), n.add(L(z(.33, .33, .03, 14), I.jarn, 0, .04, 0)), t.add(n);
	let r = V(I.jarn, 1, .5), i = new E();
	i.position.set(0, -.5, .02), i.rotation.x = 1.2, i.add(L(new w(.05, .62, .015), 13159632, 0, .36, 0), L(new w(.2, .035, .05), I.morkt, 0, .05, 0), L(z(.025, .025, .12, 5), I.lader, 0, -.02, 0)), r.add(i);
	let a = V(I.jarn, -1, .9, .3), o = new E();
	return o.position.set(.02, -.4, .12), o.rotation.x = Math.PI / 2 - .9, o.add(L(z(.27, .27, .05, 16), e), L(z(.29, .29, .035, 16), I.tra, 0, -.01, 0), L(B(.06, 8), I.jarn, 0, .04, 0)), a.add(o), t.add(r, a), t;
}
function Ve(e) {
	let t = new E();
	t.add(ze(I.morkt, .52));
	let n = new E();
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
	let r = H();
	return r.position.y = 1.32, r.add(L(new b(.23, .42, 10, 1, !0), e, 0, .12, -.04)), r.add(L(B(.2, 10), e, 0, .02, -.04)), r.children[0].scale.setScalar(.92), n.add(r), [-1, 1].forEach((e) => {
		let t = V(6971480, e, .8, .35, .42), r = L(new w(.035, .26, .012), 13685976, 0, -.55, .12);
		r.rotation.x = 1.4, t.add(r), n.add(t);
	}), t;
}
function He(e) {
	let t = new E();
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
	let n = L(new b(.16, .36, 3), 13153424, 0, .66, -.22);
	n.rotation.x = Math.PI + .25, t.add(n);
	let r = H();
	r.add(L(B(.2, 10).scale(1, 1.05, .95), e, 0, .04, -.07)), r.add(L(new b(.09, .2, 4), e, 0, -.12, -.17)), t.add(r);
	let i = V(e, -1, .35, .35), a = new E();
	a.position.set(.02, -.5, .1), a.rotation.x = .35, a.add(L(z(.16, .12, .16, 10), I.tra)), a.add(L(new f(.14, .018, 4, 10, Math.PI), I.tra, 0, .08, 0));
	for (let e = 0; e < 5; e++) a.add(L(new b(.04, .16, 4), I.ort, Math.cos(e * 1.3) * .08, .13, Math.sin(e * 1.3) * .08));
	i.add(a);
	let o = V(e, 1, .4, .1), s = new E();
	s.position.set(0, -.48, .05), s.add(L(z(.028, .032, 1.5, 5), I.tra, 0, .3, 0));
	let c = L(new f(.1, .028, 4, 8, Math.PI * 1.2), I.tra, -.1, 1.05, 0);
	s.add(c);
	let l = L(new b(.06, .2, 5), I.ort, -.19, .92, 0);
	return l.rotation.x = Math.PI, s.add(l), s.rotation.x = .4, o.add(s), t.add(i, o), t;
}
function Ue(e) {
	let t = new E();
	t.add(ze(4866104)), t.add(L(R([
		[.38, .28],
		[.3, .6],
		[.2, .98],
		[.15, 1.1],
		[.1, 1.15]
	], 12), e)), t.add(L(z(.255, .27, .05, 10), I.lader, 0, .78, 0)), t.add(L(new w(.1, .36, .02), I.linne, 0, .88, .22));
	let n = L(z(.08, .08, .72, 8), I.lader, 0, .95, -.27);
	n.rotation.z = .55, t.add(n, L(z(.085, .085, .06, 8), I.guld, .2, 1.24, -.27));
	let r = H();
	r.add(L(z(.19, .2, .09, 12), 5917244, 0, .13, 0), L(z(.27, .27, .025, 12), 5917244, 0, .09, 0));
	let i = L(new b(.04, .38, 4), 15261896, .14, .28, -.05);
	i.rotation.z = -.6, r.add(i), t.add(r);
	let a = V(e, -1, .55, .25), o = new E();
	o.position.set(.05, -.38, .08), o.rotation.z = Math.PI / 2;
	for (let e = 0; e < 3; e++) o.add(L(z(.045, .045, .4, 6), [
		I.linne,
		13154448,
		I.linne
	][e], 0, 0, e * .08 - .08));
	a.add(o);
	let s = V(e, 1, .9, .2), c = L(new b(.03, .3, 4), 15788760, 0, -.55, .1);
	return c.rotation.x = 1, s.add(c), t.add(a, s), t;
}
function We(e) {
	let t = new E();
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
	let n = H();
	for (let t = 0; t < 3; t++) n.add(L(new f(.17 - t * .025, .07, 6, 12), e, 0, .1 + t * .07, 0));
	n.children.slice(-3).forEach((e) => e.rotation.x = Math.PI / 2), n.add(L(B(.13, 8), e, 0, .24, 0), L(B(.04, 6), 4178080, 0, .12, .2)), t.add(n), [-1, 1].forEach((e) => t.add(V(11563070, e, 1.45, .35, .42)));
	let r = L(z(.022, .03, .44, 6), I.tra, 0, 1.26, .32);
	r.rotation.x = 1.25, t.add(r);
	let i = new E();
	i.position.set(.3, 0, .32), i.add(L(R([
		[.1, 0],
		[.15, .08],
		[.13, .2],
		[.1, .22]
	], 10), I.tra));
	let a = new ae([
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
	].map(([e, t, n]) => new h(e, t, n)));
	return i.add(L(new ue(a, 16, .035, 6), 7176256)), i.add(L(B(.05, 6).scale(1, .7, 1.4), 7176256, 0, .6, .09)), t.add(i), t;
}
function Ge(e) {
	let t = new E();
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
	], 12), 9075300)), t.add(L(new w(.16, .18, .08), I.lader, -.27, .62, .05));
	let n = L(new w(.04, .7, .02), I.lader, -.05, .9, .23);
	n.rotation.z = -.55, t.add(n);
	let r = H();
	r.add(L(z(.16, .19, .16, 12), 6969928, 0, .17, 0));
	let i = L(z(.38, .38, .03, 16), 6969928, 0, .09, 0);
	i.rotation.x = -.25, r.add(i), r.add(L(B(.06, 6).scale(1, 1, .4), 15787728, 0, .2, .17)), t.add(r), t.add(V(9075300, -1, .2, .2));
	let a = V(9075300, 1, .55, .15), o = new E();
	return o.position.set(0, -.48, .04), o.rotation.x = .55, o.add(L(z(.03, .03, 1.9, 5), I.tra, 0, .5, 0), L(B(.07, 8).scale(1, 1.3, 1), 11569728, .07, 1.18, 0)), a.add(o), t.add(a), t;
}
var U = [
	[
		"legoknekt",
		"Legoknekten",
		Be
	],
	[
		"tjuv",
		"Tjuven",
		Ve
	],
	[
		"ortkvinna",
		"Örtkvinnan",
		He
	],
	[
		"kartritare",
		"Kartritaren",
		Ue
	],
	[
		"ormtjusare",
		"Ormtjusaren",
		We
	],
	[
		"pilgrim",
		"Pilgrimen",
		Ge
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
		grupp: M({
			grupp: n,
			steg: () => {}
		}, t).grupp,
		steg(e) {
			n.scale.y = 1 + Math.sin(e / 700) * .012, n.rotation.z = Math.sin(e / 1300) * .02;
		}
	};
}
function qe(e, t = .035) {
	return new n(B(t, 6), new T({ color: e }));
}
function Je(e, t, n, r, i) {
	let a = new E(), o = (e, t, n, r) => {
		let a = L(z(r, n, e.distanceTo(t), 5), i);
		return a.position.copy(e).add(t).multiplyScalar(.5), a.quaternion.setFromUnitVectors(new h(0, 1, 0), t.clone().sub(e).normalize()), a;
	};
	return a.add(o(e, t, r, r * .8), o(t, n, r * .8, r * .35), L(B(r * .9, 5), i, t.x, t.y, t.z)), a;
}
var G = (e, t, n) => new h(e, t, n);
function Ye() {
	let e = new E(), t = 15261643;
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
	].forEach(([n, r, i]) => e.add(L(B(n, 10).scale(1, .62, 1.1), t, 0, r, i))), [-.18, .12].forEach((t) => e.add(L(new f(.22, .03, 4, 10, Math.PI), 13616300, 0, .32, t))), e.children.slice(-2).forEach((e) => e.rotation.y = Math.PI / 2), [-1, 1].forEach((t) => {
		let n = L(new b(.035, .2, 4), 12101768, t * .07, .24, .48);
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
	let e = new E(), t = 9085008;
	e.add(L(R([
		[.62, 0],
		[.5, .08],
		[.25, .14],
		[0, .16]
	], 12), 11049080));
	let n = L(new f(.34, .11, 6, 16, Math.PI * 1.7), t, 0, .16, 0);
	n.rotation.x = Math.PI / 2, e.add(n);
	let r = new ae([
		G(.34, .16, 0),
		G(.3, .45, .18),
		G(.05, .75, .1),
		G(0, 1, -.05),
		G(.05, 1.22, .05)
	]);
	e.add(L(new ue(r, 24, .1, 8), t));
	let i = new ae([
		G(.36, .3, .12),
		G(.2, .62, .22),
		G(.06, .95, .07),
		G(.07, 1.15, .12)
	]);
	e.add(L(new ue(i, 16, .05, 6), 14209168));
	let a = new E();
	a.name = "huvud", a.position.set(.05, 1.28, .1), a.rotation.x = .35;
	let o = L(B(.24, 10).scale(1, 1.15, .25), t, 0, -.08, -.08);
	a.add(o), a.add(L(B(.14, 8).scale(1, .6, 1.5), t, 0, 0, .08)), [-1, 1].forEach((e) => a.add(qe(16763955, .035).translateX(e * .08).translateY(.05).translateZ(.17)));
	let s = L(new w(.02, .01, .16), 11545130, 0, -.03, .3);
	return a.add(s), e.add(a), e;
}
function Ze() {
	let e = new E(), t = 8367772, n = 5208684, r = 12633280;
	e.add(ze(n, .5));
	for (let r = 0; r < 5; r++) {
		let i = .5 + r * .13, a = .34 - r * .035;
		e.add(L(new b(a, .2, 10, 1, !0), r % 2 ? t : n, 0, i + .1, 0));
	}
	e.add(L(B(.2, 8).scale(1.2, .6, 1), t, 0, 1.12, 0));
	let i = new E();
	i.position.y = 1.36, i.add(L(B(.17, 10).scale(1, .9, 1.45), r, 0, 0, .05)), i.add(L(new w(.04, .16, .42), t, 0, .16, -.02)), [-1, 1].forEach((e) => i.add(qe(16763972, .03).translateX(e * .08).translateY(0).translateZ(.2))), e.add(i);
	let a = V(n, -1, .8, .25), o = new E();
	o.position.set(0, -.4, .16), o.rotation.x = -.15;
	let s = new c();
	s.moveTo(0, .45), s.lineTo(.24, .3), s.lineTo(.2, -.2), s.lineTo(0, -.42), s.lineTo(-.2, -.2), s.lineTo(-.24, .3), s.closePath(), o.add(L(new ce(s, {
		depth: .05,
		bevelEnabled: !1
	}), n));
	for (let e = 0; e < 3; e++) for (let n = 0; n < 3; n++) {
		let r = L(new b(.06, .1, 4), t, -.11 + n * .11, .22 - e * .2, .07);
		r.rotation.x = Math.PI, o.add(r);
	}
	a.add(o);
	let l = V(n, 1, .3, .15), u = new E();
	return u.position.set(0, -.48, .02), u.add(L(z(.025, .025, 2, 5), I.tra, 0, .5, 0)), u.add(L(B(.07, 6).scale(.6, 2.2, .25), r, 0, 1.58, 0)), l.add(u), e.add(a, l), e;
}
function Qe() {
	let e = new E(), t = new m({
		color: 11067546,
		emissive: 2379818,
		transparent: !0,
		opacity: .72,
		flatShading: !0
	});
	Le(t);
	let n = new b(.42, 1.25, 14, 3, !0), r = n.attributes.position;
	for (let e = 0; e < r.count; e++) if (r.getY(e) < -.6) {
		let t = Math.atan2(r.getX(e), r.getZ(e));
		r.setY(e, r.getY(e) + (Math.floor((t + Math.PI) * 14 / (Math.PI * 2)) % 2 ? .16 : 0));
	}
	n.computeVertexNormals();
	let i = new E();
	i.position.y = .16, i.add(L(n, t, 0, .62, 0)), i.add(L(new b(.22, .4, 10, 1, !0), t, 0, 1.38, -.02)), i.add(L(B(.13, 8), new T({ color: 793102 }), 0, 1.28, .04)), [-1, 1].forEach((e) => i.add(qe(14745536, .035).translateX(e * .06).translateY(1.3).translateZ(.15))), [-1, 1].forEach((e) => {
		let n = L(new b(.09, .6, 6, 1, !0), t, e * .24, 1, .25);
		n.rotation.x = Math.PI / 2 + .3, i.add(n);
	}), i.add(L(z(.3, .31, .05, 12), 6967344, 0, .75, 0), L(new w(.08, .08, .02), 13213760, 0, .75, .31));
	let a = L(new w(.04, .3, .012), 10528928, .28, .58, .12);
	return a.rotation.z = .25, i.add(a, L(new w(.16, .03, .04), 5917240, .25, .73, .12)), e.add(i), e;
}
function $e() {
	let e = new E(), t = 15919830;
	[-1, 1].forEach((n) => e.add(Je(G(n * .12, .62, 0), G(n * .16, .34, .1), G(n * .14, .02, .02), .045, t))), e.add(L(B(.14, 6).scale(1.4, .6, 1), t, 0, .62, 0));
	for (let n = 0; n < 9; n++) e.add(L(B(.06, 5), t, 0, .7 + n * .09, -.14 + Math.sin(n / 3) * .04));
	for (let n = 0; n < 5; n++) {
		let r = .3 - Math.abs(n - 1.5) * .03, i = L(new f(r, .028, 4, 14, Math.PI * 1.45), t, 0, .82 + n * .1, -.1);
		i.rotation.set(Math.PI / 2 - .25, 0, Math.PI * .5 - Math.PI * .725), e.add(i);
	}
	let n = new E();
	return n.position.set(0, 1.42, .02), n.rotation.x = .25, n.add(L(B(.15, 8).scale(1, .9, 1.5), t, 0, 0, .04)), n.add(L(new w(.16, .05, .28), t, 0, -.1, .12)), [-1, 1].forEach((e) => n.add(qe(16738890, .035).translateX(e * .07).translateY(.03).translateZ(.18))), e.add(n), [-1, 1].forEach((n) => {
		e.add(Je(G(n * .3, 1.22, -.05), G(n * .42, .88, .18), G(n * .34, .6, .4), .035, t));
		for (let r = -1; r <= 1; r++) {
			let i = L(new b(.018, .14, 4), t, n * .34 + r * .04, .55, .44);
			i.rotation.x = 2.4, e.add(i);
		}
	}), e;
}
var K = [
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
function et(e) {
	let t = e();
	return {
		grupp: M({
			grupp: t,
			steg: () => {}
		}, "#7a2418").grupp,
		steg(n) {
			t.scale.y = 1 + Math.sin(n / 650) * .015, t.position.y = t.children.length && e === Qe ? Math.sin(n / 500) * .05 : 0;
		}
	};
}
function tt(e, t, n) {
	let r = {
		h: 0,
		s: 0,
		l: 0
	};
	e.getHSL(r), e.setHSL(r.h, r.s * n, r.l * t);
}
var nt = new x(16726554);
function rt(e, t) {
	let r = t ? new x(t) : null, i = new x(I.hud), a = [];
	if (e.traverse((e) => {
		if (!(e instanceof n)) return;
		if (e.material instanceof T) {
			a.push(e);
			return;
		}
		let o = e.material, s = o.color;
		if (r && s.equals(r) ? tt(s, .72, .8) : s.equals(i) ? s.set(11840924) : tt(s, t ? .62 : .45, .5), r && s.getHex() !== 0 && e.geometry instanceof le && o.color.getHSL({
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
		e.material = Ie(o, !0);
	}), t) {
		e.scale.set(.9, 1.1, .9), e.rotation.x = .07;
		let t = e.getObjectByName("huvud");
		t && t.scale.setScalar(.82);
	} else e.scale.setScalar(1.22), e.rotation.x = .1, a.forEach((e) => {
		let t = e.material.clone();
		t.color.getHSL({
			h: 0,
			s: 0,
			l: 0
		}).l < .3 || (t.color.lerp(nt, .35), e.material = t, e.scale.multiplyScalar(1.3));
	});
}
var it = 15261896;
function q(e, t, n, r, i, a = .16, o = .035, s = 2761760) {
	let c = L(new b(o, a, 4), s, e, t, n);
	return c.rotation.set(r, 0, i), c;
}
var at = {
	krypare(e) {
		e.add(L(B(.09, 8).scale(1, .6, .6), 2755080, 0, .24, .47));
		for (let t = -2; t <= 2; t++) e.add(q(t * .035, .27, .5, Math.PI, 0, .07, .014, it));
		for (let t = 0; t < 6; t++) e.add(q(0, .5, -.38 + t * .13, -.3, 0, .12, .02, 9076848));
	},
	yngel(e) {
		let t = e.getObjectByName("huvud");
		t && (t.add(L(new w(.16, .03, .2), 3803656, 0, -.06, .14)), [-1, 1].forEach((e) => t.add(q(e * .05, -.08, .2, Math.PI, 0, .1, .018, it))));
	},
	fjallvakt(e) {
		[-1, 1].forEach((t) => {
			for (let n = 0; n < 3; n++) e.add(q(t * (.22 + n * .06), 1.2 - n * .03, -.02, 0, -t * (.5 + n * .25)));
		});
		for (let t = 0; t < 4; t++) e.add(q(0, 1.56, -.15 + t * .1, -.2, 0, .12, .025));
	},
	gallgast(e) {
		[-1, 1].forEach((t) => {
			for (let n = -1; n <= 1; n++) e.add(q(t * .24 + n * .04, 1.1, .56, Math.PI / 2 + .5, 0, .18, .016, 13164728));
		});
	},
	benvaktare(e) {
		for (let t = 0; t < 7; t++) e.add(q(0, .78 + t * .1, -.24, -1.2, 0, .16, .025, 14734520));
		for (let t = -2; t <= 2; t++) e.add(q(t * .035, 1.3, .2, Math.PI + .25, 0, .07, .013, it));
	}
};
function ot(e, t) {
	let n = e(t);
	return rt(n, t), {
		grupp: M({
			grupp: n,
			steg: () => {}
		}, t).grupp,
		steg(e) {
			n.scale.y = 1.1 * (1 + Math.sin(e / 800) * .01);
		}
	};
}
function st(e, t) {
	let n = t();
	return at[e]?.(n), rt(n, null), {
		grupp: M({
			grupp: n,
			steg: () => {}
		}, "#7a2418", 1.2).grupp,
		steg(t) {
			n.scale.y = 1.22 * (1 + Math.sin(t / 600) * .02), e === "gallgast" && (n.position.y = Math.sin(t / 500) * .05);
		}
	};
}
// skiss/vandrarnas-grafik.ts
var ct = [
	"#ffcc66",
	"#66e0ff",
	"#ff7a9a",
	"#9dff7a",
	"#c9a0ff",
	"#ff9a3c",
	"#3fd0b0",
	"#f2f2f2"
], lt = [
	"legoknekt",
	"tjuv",
	"ortkvinna",
	"kartritare",
	"ormtjusare",
	"pilgrim"
], ut = 1.29, dt = {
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
}, ft = {
	storHuva: 1.12,
	turban: 1.2,
	turbantopp: 1.2,
	"brätte0.4": 1.15,
	storHjälm: 1.15,
	hjälmkant: 1.15
}, J = (e) => e instanceof n ? e.geometry.name : "", pt = new T({
	color: 788742,
	side: 1
});
pt.onBeforeCompile = (e) => {
	e.vertexShader = e.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n	transformed += normalize(normal) * 0.026;");
};
function mt(e) {
	let t = new x(e), n = {
		h: 0,
		s: 0,
		l: 0
	};
	return t.getHSL(n), new x().setHSL(n.h, Math.min(1, n.s * 1.3 + .1), n.l * .86);
}
function ht(e) {
	let t = document.createElement("canvas");
	t.width = t.height = 128;
	let n = t.getContext("2d"), r = n.createRadialGradient(64, 64, 0, 64, 64, 64);
	r.addColorStop(0, e), r.addColorStop(1, "rgba(0,0,0,0)"), n.fillStyle = r, n.fillRect(0, 0, 128, 128);
	let i = new oe(t);
	return i.colorSpace = ne, i;
}
var gt = ht("rgba(255,255,255,1)");
function Y(t, i, a = {}) {
	let o = a.synas ?? !!a.efter, s = a.silhuett ?? !!a.efter, c = M(N(t, i), i), l = c.grupp;
	l.rotation.y = a.vinkel ?? .45;
	let u = null, d = [], f = [];
	l.traverse((e) => {
		J(e) === "ben" && f.push(e), e instanceof E && e.children.some((e) => J(e) === "stortHuvud") && (u = e), e instanceof E && e.children.some((e) => J(e) === "arm") && d.push(e);
	});
	let p = u, h = d.find((e) => e.position.x > 0), g = d.find((e) => e !== h), _ = [], v = /* @__PURE__ */ new Map(), ee = new x(i);
	if (l.traverse((e) => {
		if (!(e instanceof n)) return;
		if (e.userData.kontur) {
			o && (e.material = pt);
			return;
		}
		if (!(e.material instanceof m)) return;
		let t = v.get(e.material);
		t || (t = Ie(e.material, o), o && e.material.color.equals(ee) && !/sockel/.test(J(e)) && t.color.copy(mt(i)), v.set(e.material, t), _.push(t)), e.material = t;
	}), s) {
		let e = new Set(dt[t] || []);
		p.traverse((t) => {
			let n = J(t);
			n && (n === "stortHuvud" ? t.scale.setScalar(1.2) : n === "vandraröga" && t.position.set(t.position.x * 1.25, t.position.y, t.position.z * 1.22), t.parent === p && t.position.y > 1.23 && n !== "stortHuvud" && (t.position.y = ut + (t.position.y - ut) * 1.2), (e.has(n) || n.startsWith("stav")) && (n.startsWith("stav") ? t.scale.set(1.25, 1, 1.25) : t.scale.multiplyScalar(ft[n] || 1.4)));
		});
	}
	if (a.egen !== void 0) {
		let t = new n(new r(3.4, 3.4), new T({
			map: gt,
			color: a.egen >= 4 ? 16730666 : 16756832,
			transparent: !0,
			opacity: .95,
			blending: 2,
			depthWrite: !1
		}));
		t.rotation.x = -Math.PI / 2, t.position.y = .015, l.add(t);
		let o = new n(new e(.56, .66, 40), new T({
			color: i,
			transparent: !0,
			opacity: .85
		}));
		o.rotation.x = -Math.PI / 2, o.position.y = .02, l.add(o);
	}
	return {
		rot: l,
		figur: c,
		kropp: p,
		bar: h,
		annan: g,
		ben: f,
		material: _
	};
}
var X = (e) => document.getElementById(e);
function _t(t, r, i) {
	ct.forEach((a, o) => {
		let s = Y(lt[o % 6], a, {
			efter: r,
			synas: r,
			silhuett: !1,
			egen: o === 0 && r ? i : void 0
		});
		if (s.rot.position.set((o - 3.5) * 1.2, 0, (o - 3.5) * -1.2), o === 0 && !r) {
			let t = new n(new e(.56, .66, 40), new T({
				color: a,
				transparent: !0,
				opacity: .85
			}));
			t.rotation.x = -Math.PI / 2, t.position.y = .02, s.rot.add(t);
		}
		t.scen.add(s.rot);
		let c = t.rita;
		t.rita = (e) => {
			c(e), s.figur.steg(e + o * 300, !1);
		};
	});
}
var vt = [];
for (let [e, t] of [["s1fore", !1], ["s1efter", !0]]) for (let n of [1, 4]) {
	let r = C(X(e + n), 640, 170, 39, new h(0, .7, 0));
	S(r, n), _t(r, t, n), vt.push(r);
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
	let r = n > 26, i = C(X(e), r ? 640 : 330, r ? 240 : 110, n, new h(0, .7, 0));
	lt.forEach((e, n) => {
		let r = Y(e, ct[n], {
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
function Z(e, t, n, r) {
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
var yt = (e) => e * e * (3 - 2 * e), bt = (e, t, n) => e + (t - e) * n;
function xt(e, t, n, r, i) {
	let a = Math.sin(Math.PI * n);
	switch (i.visible = t === "drick", t) {
		case "anfall": {
			let t = n < .42 ? yt(n / .42) : 1 - yt((n - .42) / .58), r = n < .42 ? 0 : Math.sin(Math.PI * (n - .42) / .58);
			e.bar.rotation.x = bt(0, -2.7, t) - .6 * r, e.bar.rotation.z = .22 + .35 * t, e.annan.rotation.x = .4 * a;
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
var St = [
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
], Ct = {
	anfall: 900,
	sok: 1100,
	drick: 1100,
	traffad: 700
};
for (let e of [!1, !0]) St.forEach(([t, r, i]) => {
	let a = C(X("s3" + (e ? "efter" : "fore") + "-" + t), 150, 150, 26 * 1.95, new h(0, .85, 0)), o = Y(r, i, { efter: e });
	a.scen.add(o.rot);
	let s = o.rot.userData.modell, c = new n(new v(.1, 0), new m({
		color: 12068906,
		flatShading: !0
	}));
	c.position.set(0, -.5, .06), c.visible = !1, o.bar.add(c), a.rita = (n) => {
		let r = Ct[t] || 0, i = r + 900, a = r ? Math.min(1, n % i / r) : 0;
		o.figur.steg(n, !1), s.position.set(0, _e, 0), s.rotation.set(0, 0, 0), o.kropp.rotation.z = 0, o.bar.rotation.z = .22, o.material.forEach((e) => e.emissive.setRGB(0, 0, 0)), r && Z(s, t, a, n), e && xt(o, t, a, n, c);
	};
});
function wt(e, t, n) {
	let r = new Float32Array(e * 3), i = new te();
	return i.setAttribute("position", new y(r, 3)), new u(i, new re({
		color: t,
		size: n,
		map: gt,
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
	let s = C(X("s4-" + e), 150, 150, 26 * 1.95, new h(0, .85, 0)), c = Y(t, r, {
		efter: !0,
		egen: e === "morker" ? void 0 : 1
	});
	s.scen.add(c.rot);
	let l = c.rot.userData.modell, u = null;
	if (e === "gift" && (u = wt(14, 9101146, .16), c.material.forEach((e) => {
		e.color.getHex() === 14995378 && e.color.set(11061392);
	})), e === "guld" && (u = wt(12, 16767072, .13)), u && l.add(u), e === "morker" && (c.material.forEach((e) => e.color.multiplyScalar(.55)), s.fackla.intensity = 6), e === "blick") {
		let e = new a(new o({
			map: gt,
			color: 16767050,
			transparent: !0,
			depthWrite: !1,
			blending: 2
		}));
		e.scale.set(.7, .4, 1), e.position.y = 2.04, l.add(e);
		let t = new n(new w(.05, .2, .02), new T({ color: 1707012 }));
		t.position.y = 2.04, l.add(t), s.rita = (n) => {
			c.figur.steg(n, !1), e.material.opacity = .7 + .3 * Math.sin(n / 300), t.lookAt(s.kam.position);
		};
	} else s.rita = (t) => {
		if (c.figur.steg(e === "lagt" ? t * .5 : t + i * 200, !1), e === "lagt" && (c.kropp.rotation.x = .28, c.kropp.rotation.z = .12 + Math.sin(t / 800) * .03), u) {
			let n = u.geometry.getAttribute("position");
			for (let r = 0; r < n.count; r++) {
				let i = (t / (e === "gift" ? 1600 : 900) + r / n.count) % 1, a = r * 2.4;
				e === "gift" ? n.setXYZ(r, Math.cos(a) * .22, 1.19 + i * .9, Math.sin(a) * .22 + .1) : n.setXYZ(r, Math.cos(a + t / 700) * .32, .6 + Math.sin(r * 7.1 + t / 200) * .12, Math.sin(a + t / 700) * .32);
			}
			n.needsUpdate = !0, u.material.opacity = e === "gift" ? .8 : .5 + .5 * Math.abs(Math.sin(t / 120));
		}
	};
}), [
	0,
	1,
	2
].forEach((e) => {
	let t = C(X("s5-" + e), 170, 150, 26 * 1.95, new h(0, .85, 0)), r = Y("pilgrim", "#66e0ff", {
		efter: !0,
		vinkel: Math.PI * 1.25 - .35
	});
	if (t.scen.add(r.rot), e > 0) {
		let t = e === 1 ? .2 : .32, i = new n(new v(t, 0), new m({
			color: 6968372,
			flatShading: !0
		}));
		i.position.set(.05, .82 - (e === 2 ? .04 : 0), -.3 - t * .6), i.castShadow = !0, r.kropp.add(i);
		for (let i = 0; i < e * 3; i++) {
			let e = new n(new g(.05, .05, .015, 10), new m({
				color: 15251504,
				emissive: 3811328
			}));
			e.position.set(.05 + Math.cos(i * 2.1) * t * .45, .82 + t * .9, -.3 - t * .6 + Math.sin(i * 2.1) * t * .45), e.rotation.set(Math.cos(i) * .6, 0, Math.sin(i) * .6), r.kropp.add(e);
		}
	}
	t.rita = (t) => r.figur.steg(t + e * 300, !1);
});
var Tt = [
	["dyker upp", 1300],
	["vilar", 1100],
	["anfaller", 950],
	["vilar", 600],
	["träffad", 750],
	["trött", 1700]
], Et = Tt.reduce((e, [, t]) => e + t, 0);
function Dt(e) {
	let t = e % Et;
	for (let [e, n] of Tt) {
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
var Q = (e, t) => {
	let n = [];
	return e.traverse((e) => {
		J(e) === t && n.push(e);
	}), n;
}, $ = (e, t) => Q(e, t)[0].parent;
function Ot(e) {
	let t = M(F(e), "#7a2418"), r = t.grupp;
	r.rotation.y = .55;
	let i = [], a = /* @__PURE__ */ new Map();
	return r.traverse((e) => {
		if (!(e instanceof n) || e.userData.kontur || !(e.material instanceof m)) return;
		let t = a.get(e.material);
		t || (t = Ie(e.material, !1), a.set(e.material, t), i.push(t)), e.material = t;
	}), {
		rot: r,
		modell: r.userData.modell,
		figur: t,
		material: i
	};
}
function kt(e, t) {
	let r = (e) => Math.sin(Math.PI * e), i = (e) => 1 - (1 - Math.min(1, Math.max(0, e))) ** 3, a = (e, t) => {
		e && (t.rotation.x += .18);
	};
	switch (e) {
		case "krypare": {
			let e = Q(t.rot, "kryparkropp")[0], n = Q(t.rot, "kryparhuvud")[0], o = Q(t.rot, "kryparben"), s = o.filter((e) => e.position.z > .1);
			return (c, l, u) => {
				if (c === "dyker upp") t.figur.dor(1 - i(l)), t.modell.position.y = _e - .25 * (1 - i(l));
				else {
					if (n.rotation.y = Math.sin(u / 700) * .35, c === "anfaller") {
						let e = r(l);
						t.modell.rotation.x -= .55 * e, t.modell.position.z += .25 * Math.max(0, Math.sin(Math.PI * (l - .3) / .7)), s.forEach((t) => t.rotation.x = -1.6 * e + (l > .55 ? .9 * r((l - .55) / .45) : 0));
					}
					c === "träffad" ? (e.scale.set(.75, .38 * (1 - .35 * r(l)), 1), o.forEach((e) => e.rotation.z = Math.sign(e.position.x) * (.95 + .8 * r(l)))) : (e.scale.set(.75, .38, 1), o.forEach((e) => e.rotation.z = Math.sign(e.position.x) * .95)), a(c.startsWith("trött"), t.modell);
				}
			};
		}
		case "yngel": {
			let e = $(t.rot, "yngelhuvud"), a = e.parent, o = new n(new w(.025, .01, .18), new T({ color: 11545130 }));
			o.position.set(0, -.03, .27), e.add(o);
			let s = wt(16, 12101768, .22);
			return t.modell.add(s), (n, c, l) => {
				if (o.visible = n !== "dyker upp" && Math.floor(l / 130) % 7 < 2, s.visible = n === "dyker upp", n === "dyker upp") {
					t.figur.dor(1 - i(c));
					let e = s.geometry.getAttribute("position");
					for (let t = 0; t < e.count; t++) {
						let n = .2 + c * .6 + t % 3 * .08;
						e.setXYZ(t, Math.cos(t * 2.4) * n, .05 + Math.sin(c * Math.PI) * .25 * (t % 4 / 4), Math.sin(t * 2.4) * n);
					}
					e.needsUpdate = !0, s.material.opacity = .7 * (1 - c);
				} else {
					if (t.figur.dor(0), n === "anfaller") {
						let t = c < .45 ? i(c / .45) : 1 - i((c - .45) / .25), n = c < .45 ? 0 : r(Math.min(1, (c - .45) / .55));
						e.position.set(.1, 1.1 + .1 * t - .35 * n, .2 - .3 * t + .6 * n), e.rotation.x = -.4 * t + .5 * n, a.rotation.x = -.15 * t + .25 * n;
					} else e.rotation.x = n.startsWith("trött") ? .35 : 0, a.rotation.x = 0;
					n === "träffad" && (a.rotation.y += Math.sin(l / 30) * .3 * r(c));
				}
			};
		}
		case "fjallvakt": {
			let e = $(t.rot, "vakttorso"), n = Q(t.rot, "vaktsköld")[0], o = Q(t.rot, "spjut")[0], s = Q(t.rot, "udd")[0], c = Q(t.rot, "fjäll"), l = Q(t.rot, "vaktben"), u = new E();
			return u.position.set(.4, 1.05, .15), e.add(u), o.position.set(0, -.05, 0), s.position.set(0, 1.05, 0), u.add(o, s), (o, s, d) => {
				if (c.forEach((e, t) => e.rotation.x = Math.PI - .25 - .25 * Math.sin(d / 500 + t * .5)), u.rotation.x = 0, u.position.z = .15, e.rotation.x = 0, e.position.z = 0, o === "dyker upp") {
					let e = Math.floor(s * 2), n = s * 2 % 1;
					t.modell.position.z -= .9 * (1 - i(s)), l[e % 2].rotation.x = -.6 * r(n), t.modell.position.y += .06 * r(n);
				} else {
					if (o === "anfaller") {
						let t = s < .35 ? i(s / .35) : 1, n = s < .35 ? 0 : r((s - .35) / .65);
						u.rotation.x = 1.35 * t, u.position.z = .15 - .25 * t + .7 * n, e.position.z = .12 * n;
					}
					o === "träffad" ? (n.position.z = .42 - .12 * r(s), n.rotation.x = -.25 * r(s), t.modell.position.z -= .12 * r(s)) : n.rotation.x = 0, a(o.startsWith("trött"), e), o.startsWith("trött") ? n.position.y = .8 : n.position.y = .92;
				}
			};
		}
		case "gallgast": {
			let e = $(t.rot, "gastkåpa"), n = Q(t.rot, "gastarm"), a = Q(t.rot, "trasa"), o = t.material.find((e) => e.transparent);
			return (s, c, l) => {
				if (a.forEach((e, t) => e.rotation.x = Math.sin(l / 180 + t * 1.3) * .45), o.opacity = .72, e.scale.set(1, 1, 1), s === "dyker upp") o.opacity = .72 * i(c), e.scale.set(1, .3 + .7 * i(c), 1), e.position.y = .12 + .5 * (1 - i(c));
				else {
					if (s === "anfaller") {
						let i = r(c);
						n.forEach((e) => e.rotation.x = -.9 - .75 * i), t.modell.position.z += .55 * i, e.scale.set(1 - .15 * i, 1, 1 + .35 * i), o.opacity = .72 - .25 * i;
					}
					s === "träffad" ? (o.opacity = Math.floor(l / 60) % 2 ? .2 : .72, e.position.x = Math.sin(l / 25) * .08 * r(c)) : e.position.x = 0, s.startsWith("trött") && (e.position.y -= .08, o.opacity = .55);
				}
			};
		}
		case "benvaktare": {
			let e = $(t.rot, "skalle"), n = Q(t.rot, "käke")[0], o = Q(t.rot, "kota"), s = Q(t.rot, "benarm");
			return (c, l, u) => {
				if (c === "dyker upp") t.figur.dor(1 - i(l * 1.1));
				else {
					if (t.figur.dor(0), n.position.y = 1.44 - .035 * Math.max(0, Math.sin(u / 70)) * (c === "vilar" ? 1 : .3), o.forEach((e, t) => e.position.x = Math.sin(u / 400 + t * .7) * .03), c === "anfaller") {
						let t = l < .5 ? i(l / .5) : 1 - i((l - .5) / .3);
						s.forEach((e) => e.rotation.x = -.3 - 2.6 * t + (l > .5 ? .6 * r((l - .5) / .5) : 0)), e.rotation.x = .2 * (l > .5 ? r((l - .5) / .5) : 0) - .1 * t;
					} else e.rotation.x = 0;
					c === "träffad" ? o.forEach((e, t) => {
						let n = t * 2.39;
						e.position.x += Math.cos(n) * .25 * r(l), e.position.z = -.08 + Math.sin(n) * .25 * r(l);
					}) : o.forEach((e) => e.position.z = -.08), a(c.startsWith("trött"), e);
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
		let n = X("s7" + (t ? "efter" : "fore") + "-" + e), r = C(n, 170, 170, 26 * 1.95, new h(0, .85, 0)), i = Ot(e);
		r.scen.add(i.rot);
		let a = document.getElementById(n.id + "-fas"), o = t ? kt(e, i) : null;
		r.rita = (e) => {
			let { namn: n, f: r } = Dt(e);
			a && a.textContent !== n && (a.textContent = n), i.modell.position.set(0, _e, 0), i.modell.rotation.set(0, 0, 0);
			let s = n.startsWith("trött");
			i.figur.steg(t && s ? e * .45 : e, !1), t ? o(n, r, e) : (n === "anfaller" && Z(i.modell, "anfall", r, e), n === "träffad" && Z(i.modell, "traffad", r, e));
		};
	}
});
var At = [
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
], jt = At.reduce((e, [, t]) => e + t, 0);
function Mt() {
	let e = new E(), t = new m({
		color: 15251530,
		emissive: 2759680
	}), r = 3, i = () => (r = r * 16807 % 2147483647) / 2147483647;
	for (let r = 0; r < 5; r++) {
		let a = .9 - r * .17;
		for (let o = 0; o < 12 - r * 2; o++) {
			let o = i() * Math.PI * 2, s = i() * a, c = new n(new g(.16, .16, .05, 10), t);
			c.rotation.set((i() - .5) * .6, 0, (i() - .5) * .6), c.position.set(Math.cos(o) * s, .03 + r * .08 + i() * .03, Math.sin(o) * s), e.add(c);
		}
	}
	return e;
}
for (let e of [!1, !0]) {
	let t = X("s8" + (e ? "efter" : "fore")), n = C(t, 340, 220, 98.8, new h(0, .6, 0));
	n.scen.add(Mt());
	let r = Fe();
	n.scen.add(r.grupp);
	let i = document.getElementById(t.id + "-fas"), a = $(r.grupp, "ormskalle"), o = $(r.grupp, "ormkropp"), s = Q(r.grupp, "ormlock"), c = Q(r.grupp, "ormöga"), l = Q(r.grupp, "ormtunga")[0];
	n.rita = (t) => {
		let n = t % jt, u = "", d = 0, f = 0;
		for (let [e, t, r] of At) {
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
var Nt = "modeller-prov/", Pt = new se(), Ft = /* @__PURE__ */ new Map();
function It(e) {
	let t = Ft.get(e);
	return t || (t = Pt.loadAsync(Nt + e), Ft.set(e, t)), t;
}
function Lt(e) {
	let t = new T({
		color: 788742,
		side: 1
	});
	return t.onBeforeCompile = (t) => {
		t.vertexShader = t.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>\n\ttransformed += normalize(objectNormal) * ${e.toFixed(4)};`);
	}, t.customProgramCacheKey = () => "skinnadKontur" + e.toFixed(4), t;
}
var Rt = {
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
}, zt = [
	["vilar", 1500],
	["anfaller", 1100],
	["vilar", 700],
	["träffad", 800],
	["söker", 1300],
	["dör", 1900]
], Bt = zt.reduce((e, [, t]) => e + t, 0);
function Vt(e) {
	let t = e % Bt;
	for (let [e, n] of zt) {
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
var Ht = "#c0392b";
function Ut(e) {
	let t = F(e), n = t ? M(t, "#7a2418") : M(N(e, Ht), Ht), r = n.grupp.userData.modell, i = new ie().setFromObject(r.children[0]).getSize(new h());
	return {
		fig: n,
		storlek: Math.max(i.x, i.z),
		hojd: i.y
	};
}
async function Wt(e, t) {
	let r = Rt[e], i;
	try {
		i = await It(r.fil);
	} catch {
		return null;
	}
	let { clone: a } = await import("./GLTFLoader.js").then((e) => e.n), o = a(i.scene);
	o.traverse((e) => {
		e instanceof n && (r.behall.test(e.name) || (e.visible = !1), e.castShadow = !0);
	});
	let s = Ut(r.jamfor), c = new ie();
	o.updateMatrixWorld(!0), o.traverse((e) => {
		e instanceof n && e.visible && c.expandByObject(e);
	});
	let u = c.getSize(new h()), d = r.hojd === "hojd" ? s.hojd / u.y : s.storlek * 1.15 / Math.max(u.x, u.z);
	if (o.scale.setScalar(d), t) {
		let e = /* @__PURE__ */ new Map(), t = [];
		o.traverse((i) => {
			if (!(i instanceof n) || !i.visible) return;
			let a = i.material, o = r.mantel && r.mantel.test(i.name) || !!r.mantelMaterial && a.name === r.mantelMaterial, s = o ? null : a, c = s ? e.get(s) : void 0;
			if (!c) {
				let t = new m({
					map: a.map,
					color: a.color.clone()
				});
				r.farger && r.farger[a.name] && t.color.set(r.farger[a.name]), o && t.color.copy(r.mantelMaterial ? new x(Ht) : mt(Ht).multiplyScalar(1.6)), Le(t), c = Ie(t, !0), s && e.set(s, c);
			}
			i.material = c, i instanceof l && t.push(i);
		}), o.updateMatrixWorld(!0), t.forEach((e) => {
			let t = e.getWorldScale(new h()).x, n = new l(e.geometry, Lt(.026 / t));
			n.bind(e.skeleton, e.bindMatrix), n.position.copy(e.position), n.quaternion.copy(e.quaternion), n.scale.copy(e.scale), e.parent.add(n);
		});
	}
	let f = M({
		grupp: new E(),
		steg() {}
	}, r.jamfor === "yngel" ? "#7a2418" : Ht, (r.jamfor, 1));
	f.grupp.userData.modell.add(o);
	let p = f.grupp;
	p.rotation.y = .45;
	let g = new ee(o), _ = /* @__PURE__ */ new Map();
	for (let e of i.animations) _.set(e.name, g.clipAction(e));
	return {
		rot: p,
		spela: (e, t) => {
			let n = r.klipp[e] || r.klipp.vilar;
			_.forEach((e, t) => {
				t !== n && e.stop();
			});
			let i = _.get(n);
			if (!i) return;
			i.play();
			let a = i.getClip().duration, o = t / 1e3;
			i.time = e === "dör" || e === "träffad" || e === "anfaller" ? Math.min(o, a - .001) : o % a, g.update(0);
		}
	};
}
Object.keys(Rt).forEach((e) => {
	let t = Rt[e];
	for (let [n, r] of [["mellan", !1], ["nara", !0]]) for (let i of [
		"idag",
		"orig",
		"stil"
	]) {
		let a = document.getElementById(`s9-${e}-${n}-${i}`);
		if (!a) continue;
		let o = r ? 200 : 110, s = C(a, o, o, r ? 62.4 : 26, new h(0, r ? .8 : .6, 0)), c = document.getElementById(`s9-${e}-fas`);
		if (i === "idag") {
			let { fig: e } = Ut(t.jamfor);
			e.grupp.rotation.y = .45, s.scen.add(e.grupp);
			let n = e.grupp.userData.modell;
			s.rita = (t) => {
				let { namn: i, f: a } = Vt(t);
				if (c && !r && c.textContent !== i && (c.textContent = i), n.position.set(0, _e, 0), n.rotation.set(0, 0, 0), e.steg(t, !1), i === "anfaller" && Z(n, "anfall", a, t), i === "träffad" && Z(n, "traffad", a, t), i === "söker" && Z(n, "sok", a, t), i === "dör") {
					let t = 1 - (1 - Math.min(1, a * 1.6)) ** 3;
					e.dor ? e.dor(Math.min(1, a * 1.6)) : (n.rotation.x += t * Math.PI * .48, n.position.y += t * .2);
				} else e.dor && e.dor(0);
			};
		} else Wt(e, i === "stil").then((e) => {
			e ? (s.scen.add(e.rot), s.rita = (t) => {
				let { namn: n, ms: r } = Vt(t);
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
		let n = C(t, 640, 150, 29.9, new h(0, .6, 0)), r = [];
		U.forEach(([t, , i], a) => {
			let o = e ? Ke(i, W[a]) : M(N(t, W[a]), W[a]);
			o.grupp.position.set((a - 2.5) * 1.25, 0, -(a - 2.5) * 1.25), o.grupp.rotation.y = .45, n.scen.add(o.grupp), r.push(o);
		}), n.rita = (e) => r.forEach((t) => t.steg(e, !1));
	}
}
U.forEach(([e, , t], n) => {
	for (let r of [!1, !0]) {
		let i = document.getElementById(`s10-${e}-${r ? "efter" : "fore"}`);
		if (!i) continue;
		let a = C(i, 170, 190, 65, new h(0, .85, 0)), o = r ? Ke(t, W[n]) : M(N(e, W[n]), W[n]);
		o.grupp.rotation.y = .45, a.scen.add(o.grupp), a.rita = (e) => o.steg(e, !1);
	}
});
for (let e of [!1, !0]) {
	let t = document.getElementById(e ? "s11efter" : "s11fore");
	if (!t) continue;
	let n = C(t, 560, 150, 29.9, new h(0, .6, 0)), r = [];
	K.forEach(([t, , i], a) => {
		let o = e ? et(i) : M(F(t), "#7a2418");
		o.grupp.position.set((a - 2) * 1.35, 0, -(a - 2) * 1.35), o.grupp.rotation.y = .45, n.scen.add(o.grupp), r.push(o);
	}), n.rita = (e) => r.forEach((t) => t.steg(e, !1));
}
K.forEach(([e, , t]) => {
	for (let n of [!1, !0]) {
		let r = document.getElementById(`s11-${e}-${n ? "efter" : "fore"}`);
		if (!r) continue;
		let i = C(r, 170, 190, 62.4, new h(0, .75, 0)), a = n ? et(t) : M(F(e), "#7a2418");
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
	let r = C(n, 640, 150, 29.9, new h(0, .6, 0)), i = [];
	U.forEach(([e, , n], a) => {
		let o = t === 0 ? M(N(e, W[a]), W[a]) : t === 1 ? Ke(n, W[a]) : ot(n, W[a]);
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
	let r = C(n, 640, 170, 29.9, new h(0, .7, 0)), i = [];
	K.forEach(([e, , n], a) => {
		let o = t === 0 ? M(F(e), "#7a2418") : t === 1 ? et(n) : st(e, n);
		o.grupp.position.set((a - 2) * 1.5, 0, -(a - 2) * 1.5), o.grupp.rotation.y = .45, r.scen.add(o.grupp), i.push(o);
	}), r.rita = (e) => i.forEach((t) => t.steg(e, !1));
}
U.forEach(([e, , t], n) => {
	let r = document.getElementById(`s12-${e}`);
	if (!r) return;
	let i = C(r, 150, 180, 62.4, new h(0, .85, 0)), a = ot(t, W[n]);
	a.grupp.rotation.y = .45, i.scen.add(a.grupp), i.rita = (e) => a.steg(e, !1);
}), K.forEach(([e, , t]) => {
	let n = document.getElementById(`s12-${e}`);
	if (!n) return;
	let r = C(n, 150, 180, 52, new h(0, .95, 0)), i = st(e, t);
	i.grupp.rotation.y = .45, r.scen.add(i.grupp), r.rita = (e) => i.steg(e, !1);
});
function Gt(e) {
	e.traverse((e) => {
		e instanceof n && (e.userData.kontur ? e.material = pt : e.material instanceof m && (e.material = Ie(e.material, !0)));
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
	let e = C(Jt, 1e3, 380, 39, new h(-.3, .7, -.3)), t = new E();
	e.scen.add(t);
	let r = [], i = 0, a = (e) => new h((e - 2.5) * 2.1 + 1.6, 0, -(e - 2.5) * 2.1 + 1.6), o = (e) => new h((e - 2) * 2.6 - 2.2, 0, -(e - 2) * 2.6 - 2.2), s = (e) => e.traverse((e) => {
		if (e instanceof n && e.material instanceof m) {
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
		l && (l.textContent = Kt[e]), U.forEach(([t, , r], o) => {
			let l = W[o], u = null;
			if (e === "idag") {
				let e = M(N(t, l), l);
				u = {
					grupp: e.grupp,
					steg: (t) => e.steg(t + o * 300, !1)
				};
			} else if (e === "A") {
				let e = Y(t, l, {
					efter: !0,
					egen: o === 0 ? 1 : void 0
				});
				u = {
					grupp: e.rot,
					steg: (t) => e.figur.steg(t + o * 300, !1)
				};
			} else if (e === "B") {
				let e = Ke(r, l);
				u = {
					grupp: e.grupp,
					steg: (t) => e.steg(t, !1)
				};
			} else if (e === "C") {
				let e = ot(r, l);
				u = {
					grupp: e.grupp,
					steg: (t) => e.steg(t, !1)
				};
			} else if (e === "D") {
				let e = qt[t];
				if (e) Wt(e, !0).then((e) => {
					e && n === i && c({
						grupp: e.rot,
						steg: (t) => e.spela("vilar", t)
					}, a(o));
				});
				else {
					let e = M(N(t, l), l);
					s(e.grupp), u = {
						grupp: e.grupp,
						steg: (t) => e.steg(t + o * 300, !1)
					};
				}
			}
			u && c(u, a(o));
		}), K.forEach(([t, , r], a) => {
			let l = null;
			if (e === "idag" || e === "A" || e === "D" && !qt[t]) {
				let n = M(F(t), "#7a2418");
				e === "A" && Gt(n.grupp), e === "D" && s(n.grupp), l = {
					grupp: n.grupp,
					steg: (e) => n.steg(e + a * 400, !1)
				};
			} else if (e === "B") {
				let e = et(r);
				l = {
					grupp: e.grupp,
					steg: (t) => e.steg(t, !1)
				};
			} else if (e === "C") {
				let e = st(t, r);
				l = {
					grupp: e.grupp,
					steg: (t) => e.steg(t, !1)
				};
			} else e === "D" && Wt(qt[t], !0).then((e) => {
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
_();
