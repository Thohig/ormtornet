import { a as e, i as t, n, o as r, r as i, s as a, t as o } from "./rorelser.js";
import { At as s, n as c, r as l } from "./scen.js";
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
	let t = l(m, 900, 200, 36.4, new s(0, .7, 0)), n = u.map((n, i) => {
		let a = e(r(n, d[i]), d[i]);
		return a.grupp.position.set((i - 2.5) * 1.7, 0, -(i - 2.5) * 1.7), a.grupp.rotation.y = .45, t.scen.add(a.grupp), a;
	});
	t.rita = (e) => n.forEach((t, n) => t.steg(e + n * 180, f(e)));
}
u.forEach((t, n) => {
	let i = p(`v-${t}`);
	if (!i) return;
	let a = l(i, 220, 230, 26 * 2.6, new s(0, .8, 0)), o = [d[n], d[(n + 3) % 8]].map((n, i) => {
		let o = e(r(t, n), n);
		return o.grupp.position.set((i - .5) * 1, 0, -(i - .5) * 1), o.grupp.rotation.y = .45 + i * .9, a.scen.add(o.grupp), o;
	});
	a.rita = (e) => o.forEach((t, n) => t.steg(e + n * 400, f(e)));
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
	let i = l(g, 900, 230, 49.4, new s(0, .8, 0)), a = u.map((t, n) => {
		let a = e(r(t, d[n]), d[n]);
		return a.grupp.position.set((n - 2.5) * 1.5, 0, -(n - 2.5) * 1.5), a.grupp.rotation.y = .45, i.scen.add(a.grupp), a;
	}), c = h.reduce((e, t) => e + o[t] + 500, 0);
	i.rita = (e) => {
		let r = e % c, i = h[0];
		for (let e of h) {
			if (r < o[e] + 500) {
				i = e;
				break;
			}
			r -= o[e] + 500;
		}
		let s = Math.min(1, r / o[i]), l = document.getElementById("v-rorelser-fas");
		l && l.textContent !== i && (l.textContent = i), a.forEach((r) => {
			let a = r.grupp.userData.modell || r.grupp;
			a.position.set(0, r.grupp.userData.modell ? t : 0, 0), a.rotation.set(0, 0, 0), r.steg(e, !1), s < 1 && (n(a, i, s, e), r.gor?.(i, s, e));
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
	let t = l(v, 900, 260, 49.4, new s(0, 1.1, 0)), n = _.map((n, i) => {
		let a = u[i + 1], o = e(r(a, d[i + 1]), d[i + 1]);
		return o.grupp.position.set((i - 1.5) * 2, 0, -(i - 1.5) * 2), o.grupp.rotation.y = .45, t.scen.add(o.grupp), {
			f: o,
			vis: n,
			eff: void 0
		};
	});
	t.rita = (e) => n.forEach((t) => {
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
	let r = l(b, 900, 230, 36.4, new s(0, .8, 0)), i = y.map((e, t) => u(e, t)), c = 0;
	function u(t, n) {
		let i = e(a(t), "#7a2418");
		return i.grupp.position.set((n - 2) * 2.1, 0, -(n - 2) * 2.1), i.grupp.rotation.y = .45, r.scen.add(i.grupp), i;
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
	r.rita = (e) => {
		let a = Math.floor(e / f);
		a !== c && (c = a, i.forEach((e) => r.scen.remove(e.grupp)), i = y.map((e, t) => u(e, t)));
		let s = e % f, l = d[0][0], p = d[0][1];
		for (let [e, t] of d) {
			if (s < t) {
				l = e, p = t;
				break;
			}
			s -= t;
		}
		let m = s / p, h = document.getElementById("v-varelser-fas");
		h && h.textContent !== l && (h.textContent = l), i.forEach((r) => {
			let i = r.grupp.userData.modell || r.grupp;
			i.position.set(0, t, 0), i.rotation.set(0, 0, 0), l === "dör" ? r.dor?.(Math.min(1, m / .8)) : (r.steg(e, !1), o[l] && (n(i, l, m, e), r.gor?.(l, m, e)), l === "trött" && (i.rotation.x += .16, i.position.y -= .03));
		});
	};
}
c();
