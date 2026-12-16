import { a as e, n as t, o as n, s as r, t as i } from "./rorelser.js";
import { V as a, a as o, o as s } from "./GLTFLoader.js";
// skiss/figurer.ts
var c = "#ffcc66", l = 1300, u = [
	"rostkrona",
	"skold",
	"amulett",
	"kompass",
	"vaska",
	"rep"
], d = [
	"anfall",
	"traffad",
	"garden",
	"ta",
	"sok",
	"drick",
	"fast"
], f = 900, p = 1.9, m = 1600, h = (e) => document.getElementById(e), g = [{
	slag: "vila",
	ms: f
}, {
	slag: "ga",
	ms: m
}];
d.forEach((e) => g.push({
	slag: e,
	ms: i[e]
}, {
	slag: "vila",
	ms: f
}));
var _ = g.reduce((e, t) => e + t.ms, 0);
function v(e) {
	let t = e % _;
	for (let e of g) {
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
function y(e, n, r, i) {
	let a = e.grupp;
	if (a.position.set(i * p, 0, -i * p), a.rotation.set(0, Math.PI / 4, 0), e.steg(n, r === "ga"), r === "vila" || r === "ga") return;
	let o = v(n).f;
	e.klipp?.(r) || t(a, r, o, n), e.gor?.(r, o, n), o > .97 && e.gor?.(r, 1, n);
}
var b = h("f-drag"), x = h("f-slag");
if (b) {
	let t = s(b, 960, 420, 104, new a(0, .8, 0)), i = null, o = 0, d = () => {
		i && [
			i.glb,
			i.kod,
			i.dod
		].forEach((e) => t.scen.remove(e.grupp));
		let e = n(r("legoknekt", c, u), c);
		i = {
			glb: r("legoknekt", c, u),
			dod: r("legoknekt", c, u),
			kod: e
		}, [
			i.glb,
			i.kod,
			i.dod
		].forEach((e) => t.scen.add(e.grupp)), o = -1;
	};
	d(), e(d, "../../web/iso/modeller/"), t.rita = (e) => {
		if (!i) return;
		let { slag: n } = v(e);
		x && (x.textContent = n), y(i.glb, e, n, -1), y(i.kod, e, n, 1);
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
				let n = r("legoknekt", c, u);
				t.scen.remove(a.grupp), t.scen.add(n.grupp), i.dod = n, o = e;
			}
		}
	};
}
o();
