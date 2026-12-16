import { a as e, n as t, o as n, s as r, t as i } from "./rorelser.js";
import { V as a, a as o, o as s } from "./GLTFLoader.js";
// skiss/figurer.ts
var c = "#ffcc66", l = 1300, u = [
	"anfall",
	"traffad",
	"garden",
	"ta",
	"sok",
	"drick",
	"fast"
], d = 900, f = 1.9, p = 1600, m = (e) => document.getElementById(e), h = [{
	slag: "vila",
	ms: d
}, {
	slag: "ga",
	ms: p
}];
u.forEach((e) => h.push({
	slag: e,
	ms: i[e]
}, {
	slag: "vila",
	ms: d
}));
var g = h.reduce((e, t) => e + t.ms, 0);
function _(e) {
	let t = e % g;
	for (let e of h) {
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
function v(e, n, r, i) {
	let a = e.grupp;
	if (a.position.set(i * f, 0, -i * f), a.rotation.set(0, Math.PI / 4, 0), e.steg(n, r === "ga"), r === "vila" || r === "ga") return;
	let o = _(n).f;
	e.klipp?.(r) || t(a, r, o, n), e.gor?.(r, o, n), o > .97 && e.gor?.(r, 1, n);
}
var y = m("f-drag"), b = m("f-slag");
if (y) {
	let t = s(y, 960, 420, 104, new a(0, .8, 0)), i = null, o = 0, u = () => {
		i && [
			i.glb,
			i.kod,
			i.dod
		].forEach((e) => t.scen.remove(e.grupp));
		let e = n(r("legoknekt", c), c);
		i = {
			glb: r("legoknekt", c),
			dod: r("legoknekt", c),
			kod: e
		}, [
			i.glb,
			i.kod,
			i.dod
		].forEach((e) => t.scen.add(e.grupp)), o = -1;
	};
	u(), e(u, "../../web/iso/modeller/"), t.rita = (e) => {
		if (!i) return;
		let { slag: n } = _(e);
		b && (b.textContent = n), v(i.glb, e, n, -1), v(i.kod, e, n, 1);
		let a = i.dod;
		a.grupp.position.set(0, 0, 0), a.grupp.rotation.set(0, Math.PI / 4, 0), o < 0 && (o = e);
		let s = (e - o) % 3900;
		if (s < 1300) a.steg(e, !1);
		else {
			let n = Math.min(1, (s - 1300) / l);
			if (a.steg(e, !1), a.dor) a.dor(n);
			else {
				let e = 1 - (1 - n) ** 3;
				a.grupp.rotation.x += e * Math.PI * .48;
			}
			if (s > 3800) {
				let n = r("legoknekt", c);
				t.scen.remove(a.grupp), t.scen.add(n.grupp), i.dod = n, o = e;
			}
		}
	};
}
o();
