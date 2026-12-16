import { c as e, i as t, n, o as r, r as i, s as a, t as o } from "./rorelser.js";
import { V as s, a as c, o as l } from "./GLTFLoader.js";
// skiss/valt.ts
var u = [
	"legoknekt",
	"tjuv",
	"ortkvinna",
	"kartritare",
	"ormtjusare",
	"pilgrim"
], d = [
	"#ffcc66",
	"#66e0ff",
	"#ff7a9a",
	"#9dff7a",
	"#c9a0ff",
	"#ff9a3c",
	"#3fd0b0",
	"#f2f2f2"
], f = (e) => Math.floor(e / 2600) % 2 == 1, p = (e) => document.getElementById(e), m = p("v-klasser");
if (m) {
	let e = l(m, 900, 200, 36.4, new s(0, .7, 0)), t = u.map((t, n) => {
		let i = r(a(t, d[n]), d[n]);
		return i.grupp.position.set((n - 2.5) * 1.7, 0, -(n - 2.5) * 1.7), i.grupp.rotation.y = .45, e.scen.add(i.grupp), i;
	});
	e.rita = (e) => t.forEach((t, n) => t.steg(e + n * 180, f(e)));
}
u.forEach((e, t) => {
	let n = p(`v-${e}`);
	if (!n) return;
	let i = l(n, 220, 230, 26 * 2.6, new s(0, .8, 0)), o = [d[t], d[(t + 3) % 8]].map((t, n) => {
		let o = r(a(e, t), t);
		return o.grupp.position.set((n - .5) * 1, 0, -(n - .5) * 1), o.grupp.rotation.y = .45 + n * .9, i.scen.add(o.grupp), o;
	});
	i.rita = (e) => o.forEach((t, n) => t.steg(e + n * 400, f(e)));
});
var h = [
	"anfall",
	"garden",
	"sok",
	"drick",
	"traffad",
	"fast"
], g = p("v-rorelser");
if (g) {
	let e = l(g, 900, 230, 49.4, new s(0, .8, 0)), i = u.map((t, n) => {
		let i = r(a(t, d[n]), d[n]);
		return i.grupp.position.set((n - 2.5) * 1.5, 0, -(n - 2.5) * 1.5), i.grupp.rotation.y = .45, e.scen.add(i.grupp), i;
	}), c = h.reduce((e, t) => e + o[t] + 500, 0);
	e.rita = (e) => {
		let r = e % c, a = h[0];
		for (let e of h) {
			if (r < o[e] + 500) {
				a = e;
				break;
			}
			r -= o[e] + 500;
		}
		let s = Math.min(1, r / o[a]), l = document.getElementById("v-rorelser-fas");
		l && l.textContent !== a && (l.textContent = a), i.forEach((r) => {
			let i = r.grupp.userData.modell || r.grupp;
			i.position.set(0, r.grupp.userData.modell ? t : 0, 0), i.rotation.set(0, 0, 0), r.steg(e, !1), s < 1 && (n(i, a, s, e), r.gor?.(a, s, e));
		});
	};
}
var _ = [
	["gift"],
	["blick"],
	["guld"],
	[
		"gift",
		"blick",
		"guld"
	]
], v = p("v-tillstand");
if (v) {
	let e = l(v, 900, 260, 49.4, new s(0, 1.1, 0)), t = _.map((t, n) => {
		let i = u[n + 1], o = r(a(i, d[n + 1]), d[n + 1]);
		return o.grupp.position.set((n - 1.5) * 2, 0, -(n - 1.5) * 2), o.grupp.rotation.y = .45, e.scen.add(o.grupp), {
			f: o,
			vis: t,
			eff: void 0
		};
	});
	e.rita = (e) => t.forEach((t) => {
		t.f.steg(e, !1), t.eff = i(t.f.grupp, t.eff, t.vis, e);
	});
}
var y = [
	"krypare",
	"yngel",
	"fjallvakt",
	"gallgast",
	"benvaktare"
], b = p("v-varelser");
if (b) {
	let i = l(b, 900, 230, 36.4, new s(0, .8, 0)), a = y.map((e, t) => u(e, t)), c = 0;
	function u(t, n) {
		let a = r(e(t), "#7a2418");
		return a.grupp.position.set((n - 2) * 2.1, 0, -(n - 2) * 2.1), a.grupp.rotation.y = .45, i.scen.add(a.grupp), a;
	}
	let d = [
		["upp", 1300],
		["står", 1200],
		["anfall", 650],
		["paus", 500],
		["traffad", 520],
		["trött", 1800],
		["dör", 1700]
	], f = d.reduce((e, [, t]) => e + t, 0);
	i.rita = (e) => {
		let r = Math.floor(e / f);
		r !== c && (c = r, a.forEach((e) => i.scen.remove(e.grupp)), a = y.map((e, t) => u(e, t)));
		let s = e % f, l = d[0][0], p = d[0][1];
		for (let [e, t] of d) {
			if (s < t) {
				l = e, p = t;
				break;
			}
			s -= t;
		}
		let m = s / p, h = document.getElementById("v-varelser-fas");
		h && h.textContent !== l && (h.textContent = l), a.forEach((r) => {
			let i = r.grupp.userData.modell || r.grupp;
			i.position.set(0, t, 0), i.rotation.set(0, 0, 0), l === "dör" ? r.dor?.(Math.min(1, m / .8)) : (r.steg(e, !1), o[l] && (n(i, l, m, e), r.gor?.(l, m, e)), l === "trött" && (i.rotation.x += .16, i.position.y -= .03));
		});
	};
}
c();
