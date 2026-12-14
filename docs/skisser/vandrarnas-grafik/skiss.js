import { $ as e, At as t, B as n, Bt as r, C as i, Ct as a, D as o, Dt as s, Et as c, F as l, G as u, H as d, Ht as f, I as p, It as m, J as h, K as g, L as ee, Lt as te, M as ne, Mt as re, N as ie, Nt as ae, O as _, Ot as oe, P as v, Pt as se, Q as y, R as ce, S as le, St as ue, T as de, Tt as fe, U as pe, V as me, Vt as b, X as he, Y as ge, Z as _e, _ as x, _t as ve, a as S, at as C, b as ye, bt as be, c as w, ct as xe, d as T, dt as Se, et as E, f as D, ft as Ce, g as O, gt as we, h as Te, i as k, it as A, j as Ee, k as De, kt as Oe, l as ke, lt as Ae, m as j, mt as je, n as Me, nt as Ne, o as M, ot as N, p as P, pt as Pe, q as Fe, r as F, rt as I, s as Ie, st as L, t as Le, tt as Re, u as ze, ut as Be, v as Ve, vt as He, w as Ue, wt as We, x as Ge, xt as Ke, y as qe, yt as Je, z as Ye } from "./scen.js";
// \0rolldown/runtime.js
var Xe = Object.defineProperty, Ze = (e, t) => {
	let n = {};
	for (var r in e) Xe(n, r, {
		get: e[r],
		enumerable: !0
	});
	return t || Xe(n, Symbol.toStringTag, { value: "Module" }), n;
};
// node_modules/three/examples/jsm/utils/BufferGeometryUtils.js
function Qe(e, t) {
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
var $e = /* @__PURE__ */ Ze({ clone: () => et });
function et(e) {
	let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), r = e.clone();
	return tt(e, r, function(e, r) {
		t.set(r, e), n.set(e, r);
	}), r.traverse(function(e) {
		if (!e.isSkinnedMesh) return;
		let r = e, i = t.get(e), a = i.skeleton.bones;
		r.skeleton = i.skeleton.clone(), r.bindMatrix.copy(i.bindMatrix), r.skeleton.bones = a.map(function(e) {
			return n.get(e);
		}), r.bind(r.skeleton, r.bindMatrix);
	}), r;
}
function tt(e, t, n) {
	n(e, t);
	for (let r = 0; r < e.children.length; r++) tt(e.children[r], t.children[r], n);
}
// node_modules/three/examples/jsm/loaders/GLTFLoader.js
var nt = class extends e {
	constructor(e) {
		super(e), this.dracoLoader = null, this.ktx2Loader = null, this.meshoptDecoder = null, this.pluginCallbacks = [], this.register(function(e) {
			return new st(e);
		}), this.register(function(e) {
			return new ct(e);
		}), this.register(function(e) {
			return new lt(e);
		}), this.register(function(e) {
			return new vt(e);
		}), this.register(function(e) {
			return new yt(e);
		}), this.register(function(e) {
			return new bt(e);
		}), this.register(function(e) {
			return new dt(e);
		}), this.register(function(e) {
			return new ft(e);
		}), this.register(function(e) {
			return new pt(e);
		}), this.register(function(e) {
			return new mt(e);
		}), this.register(function(e) {
			return new ot(e);
		}), this.register(function(e) {
			return new ht(e);
		}), this.register(function(e) {
			return new ut(e);
		}), this.register(function(e) {
			return new _t(e);
		}), this.register(function(e) {
			return new gt(e);
		}), this.register(function(e) {
			return new it(e);
		}), this.register(function(e) {
			return new xt(e, z.EXT_MESHOPT_COMPRESSION);
		}), this.register(function(e) {
			return new xt(e, z.KHR_MESHOPT_COMPRESSION);
		}), this.register(function(e) {
			return new St(e);
		});
	}
	load(e, t, n, r) {
		let i = this, a;
		if (this.resourcePath !== "") a = this.resourcePath;
		else if (this.path !== "") {
			let t = E.extractUrlBase(e);
			a = E.resolveURL(t, this.path);
		} else a = E.extractUrlBase(e);
		this.manager.itemStart(e);
		let o = function(t) {
			r ? r(t) : console.error(t), i.manager.itemError(e), i.manager.itemEnd(e);
		}, s = new ie(this.manager);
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
			if (s.decode(new Uint8Array(e, 0, 4)) === Ct) {
				try {
					a[z.KHR_BINARY_GLTF] = new Tt(e);
				} catch (e) {
					r && r(e);
					return;
				}
				i = JSON.parse(a[z.KHR_BINARY_GLTF].content);
			} else i = JSON.parse(s.decode(e));
		} else i = e;
		if (i.asset === void 0 || i.asset.version[0] < 2) {
			r && r(/* @__PURE__ */ Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));
			return;
		}
		let c = new Gt(i, {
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
				case z.KHR_MATERIALS_UNLIT:
					a[t] = new at();
					break;
				case z.KHR_DRACO_MESH_COMPRESSION:
					a[t] = new Et(i, this.dracoLoader);
					break;
				case z.KHR_TEXTURE_TRANSFORM:
					a[t] = new Dt();
					break;
				case z.KHR_MESH_QUANTIZATION:
					a[t] = new Ot();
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
function rt() {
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
function R(e, t, n) {
	let r = e.json.materials[t];
	return r.extensions && r.extensions[n] ? r.extensions[n] : null;
}
var z = {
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
}, it = class {
	constructor(e) {
		this.parser = e, this.name = z.KHR_LIGHTS_PUNCTUAL, this.cache = {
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
		let i = t.json, a = ((i.extensions && i.extensions[this.name] || {}).lights || [])[e], o, s = new _(16777215);
		a.color !== void 0 && s.setRGB(a.color[0], a.color[1], a.color[2], y);
		let c = a.range === void 0 ? 0 : a.range;
		switch (a.type) {
			case "directional":
				o = new ne(s), o.target.position.set(0, 0, -1), o.add(o.target);
				break;
			case "point":
				o = new Je(s), o.distance = c;
				break;
			case "spot":
				o = new re(s), o.distance = c, a.spot = a.spot || {}, a.spot.innerConeAngle = a.spot.innerConeAngle === void 0 ? 0 : a.spot.innerConeAngle, a.spot.outerConeAngle = a.spot.outerConeAngle === void 0 ? Math.PI / 4 : a.spot.outerConeAngle, o.angle = a.spot.outerConeAngle, o.penumbra = 1 - a.spot.innerConeAngle / a.spot.outerConeAngle, o.target.position.set(0, 0, -1), o.add(o.target);
				break;
			default: throw Error("THREE.GLTFLoader: Unexpected light type: " + a.type);
		}
		return o.position.set(0, 0, 0), K(o, a), a.intensity !== void 0 && (o.intensity = a.intensity), o.name = t.createUniqueName(a.name || "light_" + e), r = Promise.resolve(o), t.cache.add(n, r), r;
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
}, at = class {
	constructor() {
		this.name = z.KHR_MATERIALS_UNLIT;
	}
	getMaterialType() {
		return C;
	}
	extendParams(e, t, n) {
		let r = [];
		e.color = new _(1, 1, 1), e.opacity = 1;
		let i = t.pbrMetallicRoughness;
		if (i) {
			if (Array.isArray(i.baseColorFactor)) {
				let t = i.baseColorFactor;
				e.color.setRGB(t[0], t[1], t[2], y), e.opacity = t[3];
			}
			i.baseColorTexture !== void 0 && r.push(n.assignTexture(e, "map", i.baseColorTexture, s));
		}
		return Promise.all(r);
	}
}, ot = class {
	constructor(e) {
		this.parser = e, this.name = z.KHR_MATERIALS_EMISSIVE_STRENGTH;
	}
	extendMaterialParams(e, t) {
		let n = R(this.parser, e, this.name);
		return n === null || n.emissiveStrength !== void 0 && (t.emissiveIntensity = n.emissiveStrength), Promise.resolve();
	}
}, st = class {
	constructor(e) {
		this.parser = e, this.name = z.KHR_MATERIALS_CLEARCOAT;
	}
	getMaterialType(e) {
		return R(this.parser, e, this.name) === null ? null : L;
	}
	extendMaterialParams(e, t) {
		let n = R(this.parser, e, this.name);
		if (n === null) return Promise.resolve();
		let i = [];
		if (n.clearcoatFactor !== void 0 && (t.clearcoat = n.clearcoatFactor), n.clearcoatTexture !== void 0 && i.push(this.parser.assignTexture(t, "clearcoatMap", n.clearcoatTexture)), n.clearcoatRoughnessFactor !== void 0 && (t.clearcoatRoughness = n.clearcoatRoughnessFactor), n.clearcoatRoughnessTexture !== void 0 && i.push(this.parser.assignTexture(t, "clearcoatRoughnessMap", n.clearcoatRoughnessTexture)), n.clearcoatNormalTexture !== void 0 && (i.push(this.parser.assignTexture(t, "clearcoatNormalMap", n.clearcoatNormalTexture)), n.clearcoatNormalTexture.scale !== void 0)) {
			let e = n.clearcoatNormalTexture.scale;
			t.clearcoatNormalScale = new r(e, e);
		}
		return Promise.all(i);
	}
}, ct = class {
	constructor(e) {
		this.parser = e, this.name = z.KHR_MATERIALS_DIFFUSE_ROUGHNESS;
	}
	getMaterialType(e) {
		return R(this.parser, e, this.name) === null ? null : L;
	}
	extendMaterialParams(e, t) {
		let n = R(this.parser, e, this.name);
		if (n === null) return Promise.resolve();
		let r = [];
		return t.diffuseRoughness = n.diffuseRoughnessFactor === void 0 ? 0 : n.diffuseRoughnessFactor, n.diffuseRoughnessTexture !== void 0 && r.push(this.parser.assignTexture(t, "diffuseRoughnessMap", n.diffuseRoughnessTexture)), Promise.all(r);
	}
}, lt = class {
	constructor(e) {
		this.parser = e, this.name = z.KHR_MATERIALS_DISPERSION;
	}
	getMaterialType(e) {
		return R(this.parser, e, this.name) === null ? null : L;
	}
	extendMaterialParams(e, t) {
		let n = R(this.parser, e, this.name);
		return n === null || (t.dispersion = n.dispersion === void 0 ? 0 : n.dispersion), Promise.resolve();
	}
}, ut = class {
	constructor(e) {
		this.parser = e, this.name = z.KHR_MATERIALS_IRIDESCENCE;
	}
	getMaterialType(e) {
		return R(this.parser, e, this.name) === null ? null : L;
	}
	extendMaterialParams(e, t) {
		let n = R(this.parser, e, this.name);
		if (n === null) return Promise.resolve();
		let r = [];
		return n.iridescenceFactor !== void 0 && (t.iridescence = n.iridescenceFactor), n.iridescenceTexture !== void 0 && r.push(this.parser.assignTexture(t, "iridescenceMap", n.iridescenceTexture)), n.iridescenceIor !== void 0 && (t.iridescenceIOR = n.iridescenceIor), n.iridescenceThicknessMinimum !== void 0 && (t.iridescenceThicknessMinimum = n.iridescenceThicknessMinimum), n.iridescenceThicknessMaximum !== void 0 && (t.iridescenceThicknessMaximum = n.iridescenceThicknessMaximum), n.iridescenceThicknessTexture !== void 0 && r.push(this.parser.assignTexture(t, "iridescenceThicknessMap", n.iridescenceThicknessTexture)), Promise.all(r);
	}
}, dt = class {
	constructor(e) {
		this.parser = e, this.name = z.KHR_MATERIALS_SHEEN;
	}
	getMaterialType(e) {
		return R(this.parser, e, this.name) === null ? null : L;
	}
	extendMaterialParams(e, t) {
		let n = R(this.parser, e, this.name);
		if (n === null) return Promise.resolve();
		let r = [];
		if (t.sheenColor = new _(0, 0, 0), t.sheenRoughness = 0, t.sheen = 1, n.sheenColorFactor !== void 0) {
			let e = n.sheenColorFactor;
			t.sheenColor.setRGB(e[0], e[1], e[2], y);
		}
		return n.sheenRoughnessFactor !== void 0 && (t.sheenRoughness = n.sheenRoughnessFactor), n.sheenColorTexture !== void 0 && r.push(this.parser.assignTexture(t, "sheenColorMap", n.sheenColorTexture, s)), n.sheenRoughnessTexture !== void 0 && r.push(this.parser.assignTexture(t, "sheenRoughnessMap", n.sheenRoughnessTexture)), Promise.all(r);
	}
}, ft = class {
	constructor(e) {
		this.parser = e, this.name = z.KHR_MATERIALS_TRANSMISSION;
	}
	getMaterialType(e) {
		return R(this.parser, e, this.name) === null ? null : L;
	}
	extendMaterialParams(e, t) {
		let n = R(this.parser, e, this.name);
		if (n === null) return Promise.resolve();
		let r = [];
		return n.transmissionFactor !== void 0 && (t.transmission = n.transmissionFactor), n.transmissionTexture !== void 0 && r.push(this.parser.assignTexture(t, "transmissionMap", n.transmissionTexture)), Promise.all(r);
	}
}, pt = class {
	constructor(e) {
		this.parser = e, this.name = z.KHR_MATERIALS_VOLUME;
	}
	getMaterialType(e) {
		return R(this.parser, e, this.name) === null ? null : L;
	}
	extendMaterialParams(e, t) {
		let n = R(this.parser, e, this.name);
		if (n === null) return Promise.resolve();
		let r = [];
		t.thickness = n.thicknessFactor === void 0 ? 0 : n.thicknessFactor, n.thicknessTexture !== void 0 && r.push(this.parser.assignTexture(t, "thicknessMap", n.thicknessTexture)), t.attenuationDistance = n.attenuationDistance || Infinity;
		let i = n.attenuationColor || [
			1,
			1,
			1
		];
		return t.attenuationColor = new _().setRGB(i[0], i[1], i[2], y), Promise.all(r);
	}
}, mt = class {
	constructor(e) {
		this.parser = e, this.name = z.KHR_MATERIALS_IOR;
	}
	getMaterialType(e) {
		return R(this.parser, e, this.name) === null ? null : L;
	}
	extendMaterialParams(e, t) {
		let n = R(this.parser, e, this.name);
		return n === null || (t.ior = n.ior === void 0 ? 1.5 : n.ior, t.ior === 0 && (t.ior = 1e3)), Promise.resolve();
	}
}, ht = class {
	constructor(e) {
		this.parser = e, this.name = z.KHR_MATERIALS_SPECULAR;
	}
	getMaterialType(e) {
		return R(this.parser, e, this.name) === null ? null : L;
	}
	extendMaterialParams(e, t) {
		let n = R(this.parser, e, this.name);
		if (n === null) return Promise.resolve();
		let r = [];
		t.specularIntensity = n.specularFactor === void 0 ? 1 : n.specularFactor, n.specularTexture !== void 0 && r.push(this.parser.assignTexture(t, "specularIntensityMap", n.specularTexture));
		let i = n.specularColorFactor || [
			1,
			1,
			1
		];
		return t.specularColor = new _().setRGB(i[0], i[1], i[2], y), n.specularColorTexture !== void 0 && r.push(this.parser.assignTexture(t, "specularColorMap", n.specularColorTexture, s)), Promise.all(r);
	}
}, gt = class {
	constructor(e) {
		this.parser = e, this.name = z.EXT_MATERIALS_BUMP;
	}
	getMaterialType(e) {
		return R(this.parser, e, this.name) === null ? null : L;
	}
	extendMaterialParams(e, t) {
		let n = R(this.parser, e, this.name);
		if (n === null) return Promise.resolve();
		let r = [];
		return t.bumpScale = n.bumpFactor === void 0 ? 1 : n.bumpFactor, n.bumpTexture !== void 0 && r.push(this.parser.assignTexture(t, "bumpMap", n.bumpTexture)), Promise.all(r);
	}
}, _t = class {
	constructor(e) {
		this.parser = e, this.name = z.KHR_MATERIALS_ANISOTROPY;
	}
	getMaterialType(e) {
		return R(this.parser, e, this.name) === null ? null : L;
	}
	extendMaterialParams(e, t) {
		let n = R(this.parser, e, this.name);
		if (n === null) return Promise.resolve();
		let r = [];
		return n.anisotropyStrength !== void 0 && (t.anisotropy = n.anisotropyStrength), n.anisotropyRotation !== void 0 && (t.anisotropyRotation = n.anisotropyRotation), n.anisotropyTexture !== void 0 && r.push(this.parser.assignTexture(t, "anisotropyMap", n.anisotropyTexture)), Promise.all(r);
	}
}, vt = class {
	constructor(e) {
		this.parser = e, this.name = z.KHR_TEXTURE_BASISU;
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
}, yt = class {
	constructor(e) {
		this.parser = e, this.name = z.EXT_TEXTURE_WEBP;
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
}, bt = class {
	constructor(e) {
		this.parser = e, this.name = z.EXT_TEXTURE_AVIF;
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
}, xt = class {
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
}, St = class {
	constructor(e) {
		this.name = z.EXT_MESH_GPU_INSTANCING, this.parser = e;
	}
	createNodeMesh(e) {
		let t = this.parser.json, n = t.nodes[e];
		if (!n.extensions || !n.extensions[this.name] || n.mesh === void 0) return null;
		let r = t.meshes[n.mesh];
		for (let e of r.primitives) if (e.mode !== V.TRIANGLES && e.mode !== V.TRIANGLE_STRIP && e.mode !== V.TRIANGLE_FAN && e.mode !== void 0) return null;
		let i = n.extensions[this.name].attributes, o = [], s = {};
		for (let e in i) o.push(this.parser.getDependency("accessor", i[e]).then((t) => (s[e] = t, s[e])));
		return o.length < 1 ? null : (o.push(this.parser.createNodeMesh(e)), Promise.all(o).then((e) => {
			let t = e.pop(), n = t.isGroup ? t.children : [t], r = e[0].count, i = [];
			for (let e of n) {
				let t = new I(), n = new b(), o = new a(), c = new b(1, 1, 1), l = new ce(e.geometry, e.material, r);
				for (let e = 0; e < r; e++) s.TRANSLATION && n.fromBufferAttribute(s.TRANSLATION, e), s.ROTATION && o.fromBufferAttribute(s.ROTATION, e), s.SCALE && c.fromBufferAttribute(s.SCALE, e), l.setMatrixAt(e, t.compose(n, o, c));
				let u = null;
				for (let e in s) if (e === "_COLOR_0") {
					let t = s[e];
					l.instanceColor = new ee(t.array, t.itemSize, t.normalized);
				} else if (e !== "TRANSLATION" && e !== "ROTATION" && e !== "SCALE") {
					if (u === null) {
						let e = l.geometry;
						u = new Ue(), u.name = e.name;
						for (let t in e.attributes) u.setAttribute(t, e.attributes[t]);
						for (let t in e.morphAttributes) u.morphAttributes[t] = e.morphAttributes[t];
						e.index !== null && u.setIndex(e.index), u.morphTargetsRelative = e.morphTargetsRelative;
						for (let t of e.groups) u.addGroup(t.start, t.count, t.materialIndex);
						e.boundingBox !== null && (u.boundingBox = e.boundingBox.clone()), e.boundingSphere !== null && (u.boundingSphere = e.boundingSphere.clone()), u.drawRange.start = e.drawRange.start, u.drawRange.count = e.drawRange.count, u.userData = Object.assign({}, e.userData), l.geometry = u;
					}
					let t = s[e];
					u.setAttribute(e, new ee(t.array, t.itemSize, t.normalized));
				}
				je.prototype.copy.call(l, e), this.parser.assignFinalMaterial(l), i.push(l);
			}
			return t.isGroup ? (t.clear(), t.add(...i), t) : i[0];
		}));
	}
}, Ct = "glTF", B = 12, wt = {
	JSON: 1313821514,
	BIN: 5130562
}, Tt = class {
	constructor(e) {
		this.name = z.KHR_BINARY_GLTF, this.content = null, this.body = null;
		let t = new DataView(e, 0, B), n = new TextDecoder();
		if (this.header = {
			magic: n.decode(new Uint8Array(e.slice(0, 4))),
			version: t.getUint32(4, !0),
			length: t.getUint32(8, !0)
		}, this.header.magic !== Ct) throw Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");
		if (this.header.version < 2) throw Error("THREE.GLTFLoader: Legacy binary file detected.");
		let r = this.header.length - B, i = new DataView(e, B), a = 0;
		for (; a < r;) {
			let t = i.getUint32(a, !0);
			a += 4;
			let r = i.getUint32(a, !0);
			if (a += 4, r === wt.JSON) {
				let r = new Uint8Array(e, B + a, t);
				this.content = n.decode(r);
			} else if (r === wt.BIN) {
				let n = B + a;
				this.body = e.slice(n, n + t);
			}
			a += t;
		}
		if (this.content === null) throw Error("THREE.GLTFLoader: JSON content not found.");
	}
}, Et = class {
	constructor(e, t) {
		if (!t) throw Error("THREE.GLTFLoader: No DRACOLoader instance provided.");
		this.name = z.KHR_DRACO_MESH_COMPRESSION, this.json = e, this.dracoLoader = t, this.dracoLoader.preload();
	}
	decodePrimitive(e, t) {
		let n = this.json, r = this.dracoLoader, i = e.extensions[this.name].bufferView, a = e.extensions[this.name].attributes, o = {}, s = {}, c = {};
		for (let e in a) {
			let t = Pt[e] || e.toLowerCase();
			o[t] = a[e];
		}
		for (let t in e.attributes) {
			let r = Pt[t] || t.toLowerCase();
			if (a[t] !== void 0) {
				let i = n.accessors[e.attributes[t]];
				c[r] = H[i.componentType].name, s[r] = i.normalized === !0;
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
				}, o, c, y, n);
			});
		});
	}
}, Dt = class {
	constructor() {
		this.name = z.KHR_TEXTURE_TRANSFORM;
	}
	extendTexture(e, t) {
		if ((t.texCoord === void 0 || t.texCoord === e.channel) && t.offset === void 0 && t.rotation === void 0 && t.scale === void 0) return e;
		if (e = e.clone(), t.texCoord !== void 0 && (e.channel = t.texCoord), t.offset !== void 0 && e.offset.fromArray(t.offset), t.rotation !== void 0 && (e.rotation = t.rotation), t.scale !== void 0 && e.repeat.fromArray(t.scale), t.rotation !== void 0) {
			let t = Math.cos(e.rotation), n = Math.sin(e.rotation);
			e.matrix.set(e.repeat.x * t, e.repeat.y * n, e.offset.x, -e.repeat.x * n, e.repeat.y * t, e.offset.y, 0, 0, 1), e.matrixAutoUpdate = !1;
		}
		return e.needsUpdate = !0, e;
	}
}, Ot = class {
	constructor() {
		this.name = z.KHR_MESH_QUANTIZATION;
	}
}, kt = class extends me {
	constructor(e, t, n, r) {
		super(e, t, n, r);
	}
	copySampleValue_(e) {
		let t = this.resultBuffer, n = this.sampleValues, r = this.valueSize, i = e * r * 3 + r;
		for (let e = 0; e !== r; e++) t[e] = n[i + e];
		return t;
	}
	interpolate_(e, t, n, r) {
		let i = this.resultBuffer, a = this.sampleValues, o = this.valueSize, s = o * 2, c = o * 3, l = r - t, u = (n - t) / l, d = u * u, f = d * u, p = e * c, m = p - c, h = -2 * f + 3 * d, g = f - d, ee = 1 - h, te = g - d + u;
		for (let e = 0; e !== o; e++) {
			let t = a[m + e + o], n = a[m + e + s] * l, r = a[p + e + o], c = a[p + e] * l;
			i[e] = ee * t + te * n + h * r + g * c;
		}
		return i;
	}
}, At = new a(), jt = class extends kt {
	interpolate_(e, t, n, r) {
		let i = super.interpolate_(e, t, n, r);
		return At.fromArray(i).normalize().toArray(i), i;
	}
}, V = {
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
}, H = {
	5120: Int8Array,
	5121: Uint8Array,
	5122: Int16Array,
	5123: Uint16Array,
	5125: Uint32Array,
	5126: Float32Array
}, Mt = {
	9728: Be,
	9729: ge,
	9984: Ce,
	9985: _e,
	9986: Se,
	9987: he
}, Nt = {
	33071: o,
	33648: Ae,
	10497: fe
}, U = {
	SCALAR: 1,
	VEC2: 2,
	VEC3: 3,
	VEC4: 4,
	MAT2: 4,
	MAT3: 9,
	MAT4: 16
}, Pt = {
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
}, W = {
	scale: "scale",
	translation: "position",
	rotation: "quaternion",
	weights: "morphTargetInfluences"
}, Ft = {
	CUBICSPLINE: void 0,
	LINEAR: pe,
	STEP: d
}, It = {
	OPAQUE: "OPAQUE",
	MASK: "MASK",
	BLEND: "BLEND"
};
function Lt(e) {
	return e.DefaultMaterial === void 0 && (e.DefaultMaterial = new xe({
		color: 16777215,
		emissive: 0,
		metalness: 1,
		roughness: 1,
		transparent: !1,
		depthTest: !0,
		side: 0
	})), e.DefaultMaterial;
}
function G(e, t, n) {
	for (let r in n.extensions) e[r] === void 0 && (t.userData.gltfExtensions = t.userData.gltfExtensions || {}, t.userData.gltfExtensions[r] = n.extensions[r]);
}
function K(e, t) {
	t.extras !== void 0 && (typeof t.extras == "object" ? Object.assign(e.userData, t.extras) : console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, " + t.extras));
}
function Rt(e, t, n) {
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
function zt(e, t) {
	if (e.updateMorphTargets(), t.weights !== void 0) for (let n = 0, r = t.weights.length; n < r; n++) e.morphTargetInfluences[n] = t.weights[n];
	if (t.extras && Array.isArray(t.extras.targetNames)) {
		let n = t.extras.targetNames;
		if (e.morphTargetInfluences.length === n.length) {
			e.morphTargetDictionary = {};
			for (let t = 0, r = n.length; t < r; t++) e.morphTargetDictionary[n[t]] = t;
		} else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.");
	}
}
function Bt(e) {
	let t, n = e.extensions && e.extensions[z.KHR_DRACO_MESH_COMPRESSION];
	if (t = n ? "draco:" + n.bufferView + ":" + n.indices + ":" + Vt(n.attributes) : e.indices + ":" + Vt(e.attributes) + ":" + e.mode, e.targets !== void 0) for (let n = 0, r = e.targets.length; n < r; n++) t += ":" + Vt(e.targets[n]);
	return t;
}
function Vt(e) {
	let t = "", n = Object.keys(e).sort();
	for (let r = 0, i = n.length; r < i; r++) t += n[r] + ":" + e[n[r]] + ";";
	return t;
}
function Ht(e) {
	switch (e) {
		case Int8Array: return 1 / 127;
		case Uint8Array: return 1 / 255;
		case Int16Array: return 1 / 32767;
		case Uint16Array: return 1 / 65535;
		default: throw Error("THREE.GLTFLoader: Unsupported normalized accessor component type.");
	}
}
function Ut(e) {
	return e.search(/\.jpe?g($|\?)/i) > 0 || e.search(/^data\:image\/jpeg/) === 0 ? "image/jpeg" : e.search(/\.webp($|\?)/i) > 0 || e.search(/^data\:image\/webp/) === 0 ? "image/webp" : e.search(/\.ktx2($|\?)/i) > 0 || e.search(/^data\:image\/ktx2/) === 0 ? "image/ktx2" : "image/png";
}
var Wt = new I(), Gt = class {
	constructor(e = {}, t = {}) {
		this.json = e, this.extensions = {}, this.plugins = {}, this.options = t, this.cache = new rt(), this.associations = /* @__PURE__ */ new Map(), this.primitiveCache = {}, this.nodeCache = {}, this.meshCache = {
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
		typeof createImageBitmap > "u" || n && r < 17 || i && a < 98 ? (this.textureLoader = new te(this.options.manager), this.textureLoader.setPriority(this.options.priority), this.textureLoader.setCache(this.options.cache)) : (this.textureLoader = new p(this.options.manager), this.textureLoader.setPriority(this.options.priority), this.textureLoader.setCache(this.options.cache)), this.textureLoader.setCrossOrigin(this.options.crossOrigin), this.textureLoader.setWithCredentials(this.options.withCredentials), this.textureLoader.setRequestHeader(this.options.requestHeader), this.fileLoader = new ie(this.options.manager), this.fileLoader.setPriority(this.options.priority), this.fileLoader.setCache(this.options.cache), this.fileLoader.setResponseType("arraybuffer"), (this.options.withCredentials || this.options.crossOrigin === "use-credentials") && this.fileLoader.setWithCredentials(!0);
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
			return G(i, a, r), K(a, r), Promise.all(n._invokeAll(function(e) {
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
		if (t.uri === void 0 && e === 0) return Promise.resolve(this.extensions[z.KHR_BINARY_GLTF].body);
		let r = this.options;
		return new Promise(function(e, i) {
			n.load(E.resolveURL(t.uri, r.path), e, void 0, function() {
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
		let t = this, r = this.json, a = this.json.accessors[e];
		if (a.bufferView === void 0 && a.sparse === void 0) {
			let e = U[a.type], t = H[a.componentType], n = a.normalized === !0, r = new t(a.count * e);
			return Promise.resolve(new i(r, e, n));
		}
		let o = [];
		return a.bufferView === void 0 ? o.push(null) : o.push(this.getDependency("bufferView", a.bufferView)), a.sparse !== void 0 && (o.push(this.getDependency("bufferView", a.sparse.indices.bufferView)), o.push(this.getDependency("bufferView", a.sparse.values.bufferView))), Promise.all(o).then(function(e) {
			let o = e[0], s = U[a.type], c = H[a.componentType], l = c.BYTES_PER_ELEMENT, u = l * s, d = a.byteOffset || 0, f = a.bufferView === void 0 ? void 0 : r.bufferViews[a.bufferView].byteStride, p = a.normalized === !0, m, h;
			if (f && f !== u) {
				let e = Math.floor(d / f), r = "InterleavedBuffer:" + a.bufferView + ":" + a.componentType + ":" + e + ":" + a.count, i = t.cache.get(r);
				i || (m = new c(o, e * f, a.count * f / l), i = new Ye(m, f / l), t.cache.add(r, i)), h = new n(i, s, d % f / l, p);
			} else m = o === null ? new c(a.count * s) : new c(o, d, a.count * s), h = new i(m, s, p);
			if (a.sparse !== void 0) {
				let t = U.SCALAR, n = H[a.sparse.indices.componentType], r = a.sparse.indices.byteOffset || 0, l = a.sparse.values.byteOffset || 0, u = new n(e[1], r, a.sparse.count * t), d = new c(e[2], l, a.sparse.count * s);
				o !== null && (h = new i(h.array.slice(), h.itemSize, h.normalized)), h.normalized = !1;
				for (let e = 0, t = u.length; e < t; e++) {
					let t = u[e];
					if (h.setX(t, d[e * s]), s >= 2 && h.setY(t, d[e * s + 1]), s >= 3 && h.setZ(t, d[e * s + 2]), s >= 4 && h.setW(t, d[e * s + 3]), s >= 5) throw Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.");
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
			return t.magFilter = Mt[n.magFilter] || 1006, t.minFilter = Mt[n.minFilter] || 1008, t.wrapS = Nt[n.wrapS] || 1e3, t.wrapT = Nt[n.wrapT] || 1e3, t.generateMipmaps = !t.isCompressedTexture && t.minFilter !== 1003 && t.minFilter !== 1006, r.associations.set(t, { textures: e }), t;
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
						let t = new m(e);
						t.needsUpdate = !0, n(t);
					}), t.load(E.resolveURL(e, i.path), a, void 0, r);
				});
			});
		}
		let u = l.then(function(e) {
			return c === !0 && o.revokeObjectURL(s), K(e, a), e.userData.mimeType = a.mimeType || Ut(a.uri), e;
		}).catch(function(e) {
			throw console.error("THREE.GLTFLoader: Couldn't load texture", s), e;
		});
		return this.sourceCache[e] = u, u;
	}
	assignTexture(e, t, n, r) {
		let i = this;
		return this.getDependency("texture", n.index).then(function(a) {
			if (!a) return null;
			if (n.texCoord !== void 0 && n.texCoord > 0 && (a = a.clone(), a.channel = n.texCoord), i.extensions[z.KHR_TEXTURE_TRANSFORM]) {
				let e = n.extensions === void 0 ? void 0 : n.extensions[z.KHR_TEXTURE_TRANSFORM];
				if (e) {
					let t = i.associations.get(a);
					a = i.extensions[z.KHR_TEXTURE_TRANSFORM].extendTexture(a, e), i.associations.set(a, t);
				}
			}
			return r !== void 0 && (a.colorSpace = r), e[t] = a, a;
		});
	}
	assignFinalMaterial(e) {
		let t = e.geometry, n = e.material, r = t.attributes.tangent === void 0, i = t.attributes.color !== void 0, a = t.attributes.normal === void 0;
		if (e.isPoints) {
			let e = "PointsMaterial:" + n.uuid, t = this.cache.get(e);
			t || (t = new Ke(), Re.prototype.copy.call(t, n), t.color.copy(n.color), t.map = n.map, t.sizeAttenuation = !1, this.cache.add(e, t)), n = t;
		} else if (e.isLine) {
			let e = "LineBasicMaterial:" + n.uuid, t = this.cache.get(e);
			t || (t = new g(), Re.prototype.copy.call(t, n), t.color.copy(n.color), t.map = n.map, this.cache.add(e, t)), n = t;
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
		return xe;
	}
	loadMaterial(e) {
		let t = this, n = this.json, i = this.extensions, a = n.materials[e], o, c = {}, l = a.extensions || {}, u = [];
		if (l[z.KHR_MATERIALS_UNLIT]) {
			let e = i[z.KHR_MATERIALS_UNLIT];
			o = e.getMaterialType(), u.push(e.extendParams(c, a, t));
		} else {
			let n = a.pbrMetallicRoughness || {};
			if (c.color = new _(1, 1, 1), c.opacity = 1, Array.isArray(n.baseColorFactor)) {
				let e = n.baseColorFactor;
				c.color.setRGB(e[0], e[1], e[2], y), c.opacity = e[3];
			}
			n.baseColorTexture !== void 0 && u.push(t.assignTexture(c, "map", n.baseColorTexture, s)), c.metalness = n.metallicFactor === void 0 ? 1 : n.metallicFactor, c.roughness = n.roughnessFactor === void 0 ? 1 : n.roughnessFactor, n.metallicRoughnessTexture !== void 0 && (u.push(t.assignTexture(c, "metalnessMap", n.metallicRoughnessTexture)), u.push(t.assignTexture(c, "roughnessMap", n.metallicRoughnessTexture))), o = this._invokeOne(function(t) {
				return t.getMaterialType && t.getMaterialType(e);
			}), u.push(Promise.all(this._invokeAll(function(t) {
				return t.extendMaterialParams && t.extendMaterialParams(e, c);
			})));
		}
		a.doubleSided === !0 && (c.side = 2);
		let d = a.alphaMode || It.OPAQUE;
		if (d === It.BLEND ? (c.transparent = !0, c.depthWrite = !1) : (c.transparent = !1, d === It.MASK && (c.alphaTest = a.alphaCutoff === void 0 ? .5 : a.alphaCutoff)), a.normalTexture !== void 0 && o !== C && (u.push(t.assignTexture(c, "normalMap", a.normalTexture)), c.normalScale = new r(1, 1), a.normalTexture.scale !== void 0)) {
			let e = a.normalTexture.scale;
			c.normalScale.set(e, e);
		}
		if (a.occlusionTexture !== void 0 && o !== C && (u.push(t.assignTexture(c, "aoMap", a.occlusionTexture)), a.occlusionTexture.strength !== void 0 && (c.aoMapIntensity = a.occlusionTexture.strength)), a.emissiveFactor !== void 0 && o !== C) {
			let e = a.emissiveFactor;
			c.emissive = new _().setRGB(e[0], e[1], e[2], y);
		}
		return a.emissiveTexture !== void 0 && o !== C && u.push(t.assignTexture(c, "emissiveMap", a.emissiveTexture, s)), Promise.all(u).then(function() {
			let n = new o(c);
			return a.name && (n.name = a.name), K(n, a), t.associations.set(n, { materials: e }), a.extensions && G(i, n, a), n;
		});
	}
	createUniqueName(e) {
		let t = ue.sanitizeNodeName(e || "");
		return t in this.nodeNamesUsed ? t + "_" + ++this.nodeNamesUsed[t] : (this.nodeNamesUsed[t] = 0, t);
	}
	loadGeometries(e) {
		let t = this, n = this.extensions, r = this.primitiveCache;
		function i(e) {
			return n[z.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(e, t).then(function(n) {
				return qt(n, e, t);
			});
		}
		let a = [];
		for (let n = 0, o = e.length; n < o; n++) {
			let o = e[n], s = Bt(o), c = r[s];
			if (c) a.push(c.promise);
			else {
				let e;
				e = o.extensions && o.extensions[z.KHR_DRACO_MESH_COMPRESSION] ? i(o) : qt(new Ue(), o, t), o.mode === V.TRIANGLE_STRIP ? e = e.then((e) => Qe(e, 1)) : o.mode === V.TRIANGLE_FAN && (e = e.then((e) => Qe(e, 2))), r[s] = {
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
			let t = a[e].material === void 0 ? Lt(this.cache) : this.getDependency("material", a[e].material);
			o.push(t);
		}
		return o.push(t.loadGeometries(a)), Promise.all(o).then(async function(n) {
			let o = n.slice(0, n.length - 1), s = n[n.length - 1], c = [];
			for (let n = 0, l = s.length; n < l; n++) {
				let l = s[n], d = a[n], f, p = o[n];
				if (d.mode === V.TRIANGLES || d.mode === V.TRIANGLE_STRIP || d.mode === V.TRIANGLE_FAN || d.mode === void 0) {
					let e = i.isSkinnedMesh === !0, t = l.hasAttribute("skinIndex") && l.hasAttribute("skinWeight");
					e && t === !1 && console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."), f = e && t ? new Oe(l, p) : new A(l, p), f.isSkinnedMesh === !0 && f.normalizeSkinWeights();
				} else if (d.mode === V.LINES) f = new h(l, p);
				else if (d.mode === V.LINE_STRIP) f = new u(l, p);
				else if (d.mode === V.LINE_LOOP) f = new Fe(l, p);
				else if (d.mode === V.POINTS) f = new be(l, p);
				else throw Error("THREE.GLTFLoader: Primitive mode unsupported: " + d.mode);
				Object.keys(f.geometry.morphAttributes).length > 0 && zt(f, i), f.name = t.createUniqueName(i.name || "mesh_" + e), K(f, i), d.extensions && G(r, f, d), t.assignFinalMaterial(f), c.push(f);
			}
			for (let n = 0, r = c.length; n < r; n++) t.associations.set(c[n], {
				meshes: e,
				primitives: n
			});
			if (c.length === 1) return i.extensions && G(r, c[0], i), c[0];
			let l = new v();
			i.extensions && G(r, l, i), t.associations.set(l, { meshes: e });
			for (let e = 0, t = c.length; e < t; e++) l.add(c[e]);
			return l;
		});
	}
	loadCamera(e) {
		let t, n = this.json.cameras[e], r = n[n.type];
		if (!r) console.warn("THREE.GLTFLoader: Missing camera parameters.");
		else return n.type === "perspective" ? t = new ve(Ne.radToDeg(r.yfov), r.aspectRatio || 1, r.znear || 1, r.zfar || 2e6) : n.type === "orthographic" && (t = new we(-r.xmag, r.xmag, r.ymag, -r.ymag, r.znear, r.zfar)), n.name && (t.name = this.createUniqueName(n.name)), K(t, n), Promise.resolve(t);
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
					let t = new I();
					n !== null && t.fromArray(n.array, e * 16), a.push(t);
				} else console.warn("THREE.GLTFLoader: Joint \"%s\" could not be found.", t.joints[e]);
			}
			return new oe(i, a);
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
			let u = new Ve(i, void 0, l);
			return K(u, r), u;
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
				e.isSkinnedMesh && e.bind(r, Wt);
			});
			for (let e = 0, r = n.length; e < r; e++) t.add(n[e]);
			if (t.userData.pivot !== void 0 && n.length > 0) {
				let e = t.userData.pivot, r = n[0];
				t.pivot = new b().fromArray(e), t.position.x -= e[0], t.position.y -= e[1], t.position.z -= e[2], r.position.set(0, 0, 0), delete t.userData.pivot;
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
			if (o = i.isBone === !0 ? new ye() : t.length > 1 ? new v() : t.length === 1 ? t[0] : new je(), o !== t[0]) for (let e = 0, n = t.length; e < n; e++) o.add(t[e]);
			if (i.name && (o.userData.name = i.name, o.name = a), K(o, i), i.extensions && G(n, o, i), i.matrix !== void 0) {
				let e = new I();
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
		let t = this.extensions, n = this.json.scenes[e], r = this, i = new v();
		n.name && (i.name = r.createUniqueName(n.name)), K(i, n), n.extensions && G(t, i, n);
		let a = n.nodes || [], o = [];
		for (let e = 0, t = a.length; e < t; e++) o.push(r.getDependency("node", a[e]));
		return Promise.all(o).then(function(e) {
			for (let t = 0, n = e.length; t < n; t++) {
				let n = e[t];
				n.parent === null ? i.add(n) : i.add(et(n));
			}
			return r.associations = ((e) => {
				let t = /* @__PURE__ */ new Map();
				for (let [e, n] of r.associations) (e instanceof Re || e instanceof m) && t.set(e, n);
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
		W[i.path] === W.weights ? (c(e), e.isGroup && e.children.forEach(c)) : s.push(o);
		let l;
		switch (W[i.path]) {
			case W.weights:
				l = Pe;
				break;
			case W.rotation:
				l = We;
				break;
			case W.translation:
			case W.scale:
				l = f;
				break;
			default: switch (n.itemSize) {
				case 1:
					l = Pe;
					break;
				default: l = f;
			}
		}
		let u = r.interpolation === void 0 ? pe : Ft[r.interpolation], d = this._getArrayFromAccessor(n);
		for (let e = 0, n = s.length; e < n; e++) {
			let n = new l(s[e] + "." + W[i.path], t.array, d, u);
			r.interpolation === "CUBICSPLINE" && this._createCubicSplineTrackInterpolant(n), a.push(n);
		}
		return a;
	}
	_getArrayFromAccessor(e) {
		let t = e.array;
		if (e.normalized) {
			let e = Ht(t.constructor), n = new Float32Array(t.length);
			for (let r = 0, i = t.length; r < i; r++) n[r] = t[r] * e;
			t = n;
		}
		return t;
	}
	_createCubicSplineTrackInterpolant(e) {
		e.createInterpolant = function(e) {
			return new (this instanceof We ? jt : kt)(this.times, this.values, this.getValueSize() / 3, e);
		}, e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline = !0;
	}
};
function Kt(e, n, r) {
	let i = n.attributes, a = new Ge();
	if (i.POSITION !== void 0) {
		let e = r.json.accessors[i.POSITION], t = e.min, n = e.max;
		if (t !== void 0 && n !== void 0) {
			if (a.set(new b(t[0], t[1], t[2]), new b(n[0], n[1], n[2])), e.normalized) {
				let t = Ht(H[e.componentType]);
				a.min.multiplyScalar(t), a.max.multiplyScalar(t);
			}
		} else {
			console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");
			return;
		}
	} else return;
	let o = n.targets;
	if (o !== void 0) {
		let e = new b(), t = new b();
		for (let n = 0, i = o.length; n < i; n++) {
			let i = o[n];
			if (i.POSITION !== void 0) {
				let n = r.json.accessors[i.POSITION], a = n.min, o = n.max;
				if (a !== void 0 && o !== void 0) {
					if (t.setX(Math.max(Math.abs(a[0]), Math.abs(o[0]))), t.setY(Math.max(Math.abs(a[1]), Math.abs(o[1]))), t.setZ(Math.max(Math.abs(a[2]), Math.abs(o[2]))), n.normalized) {
						let e = Ht(H[n.componentType]);
						t.multiplyScalar(e);
					}
					e.max(t);
				} else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");
			}
		}
		a.expandByVector(e);
	}
	e.boundingBox = a;
	let s = new t();
	a.getCenter(s.center), s.radius = a.min.distanceTo(a.max) / 2, e.boundingSphere = s;
}
function qt(e, t, n) {
	let r = t.attributes, i = [];
	function a(t, r) {
		return n.getDependency("accessor", t).then(function(t) {
			e.setAttribute(r, t);
		});
	}
	for (let t in r) {
		let n = Pt[t] || t.toLowerCase();
		n in e.attributes || i.push(a(r[t], n));
	}
	if (t.indices !== void 0 && !e.index) {
		let r = n.getDependency("accessor", t.indices).then(function(t) {
			e.setIndex(t);
		});
		i.push(r);
	}
	return De.workingColorSpace !== "srgb-linear" && "COLOR_0" in r && console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${De.workingColorSpace}" not supported.`), K(e, t), Kt(e, t, n), Promise.all(i).then(function() {
		return t.targets === void 0 ? e : Rt(e, t.targets, n);
	});
}
// skiss/vandrarnas-grafik.ts
var Jt = [
	"#ffcc66",
	"#66e0ff",
	"#ff7a9a",
	"#9dff7a",
	"#c9a0ff",
	"#ff9a3c",
	"#3fd0b0",
	"#f2f2f2"
], Yt = [
	"legoknekt",
	"tjuv",
	"ortkvinna",
	"kartritare",
	"ormtjusare",
	"pilgrim"
], Xt = 1.29, Zt = {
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
}, Qt = {
	storHuva: 1.12,
	turban: 1.2,
	turbantopp: 1.2,
	"brätte0.4": 1.15,
	storHjälm: 1.15,
	hjälmkant: 1.15
}, q = (e) => e instanceof A ? e.geometry.name : "", $t = new C({
	color: 788742,
	side: 1
});
$t.onBeforeCompile = (e) => {
	e.vertexShader = e.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n	transformed += normalize(normal) * 0.026;");
};
function en(e) {
	let t = new _(e), n = {
		h: 0,
		s: 0,
		l: 0
	};
	return t.getHSL(n), new _().setHSL(n.h, Math.min(1, n.s * 1.3 + .1), n.l * .86);
}
function tn(e) {
	let t = document.createElement("canvas");
	t.width = t.height = 128;
	let n = t.getContext("2d"), r = n.createRadialGradient(64, 64, 0, 64, 64, 64);
	r.addColorStop(0, e), r.addColorStop(1, "rgba(0,0,0,0)"), n.fillStyle = r, n.fillRect(0, 0, 128, 128);
	let i = new de(t);
	return i.colorSpace = s, i;
}
var nn = tn("rgba(255,255,255,1)");
function J(e, t, n = {}) {
	let r = n.synas ?? !!n.efter, i = n.silhuett ?? !!n.efter, a = j(O(e, t), t), o = a.grupp;
	o.rotation.y = n.vinkel ?? .45;
	let s = null, l = [], u = [];
	o.traverse((e) => {
		q(e) === "ben" && u.push(e), e instanceof v && e.children.some((e) => q(e) === "stortHuvud") && (s = e), e instanceof v && e.children.some((e) => q(e) === "arm") && l.push(e);
	});
	let d = s, f = l.find((e) => e.position.x > 0), p = l.find((e) => e !== f), m = [], h = /* @__PURE__ */ new Map(), g = new _(t);
	if (o.traverse((e) => {
		if (!(e instanceof A)) return;
		if (e.userData.kontur) {
			r && (e.material = $t);
			return;
		}
		if (!(e.material instanceof N)) return;
		let n = h.get(e.material);
		n || (n = w(e.material, r), r && e.material.color.equals(g) && !/sockel/.test(q(e)) && n.color.copy(en(t)), h.set(e.material, n), m.push(n)), e.material = n;
	}), i) {
		let t = new Set(Zt[e] || []);
		d.traverse((e) => {
			let n = q(e);
			n && (n === "stortHuvud" ? e.scale.setScalar(1.2) : n === "vandraröga" && e.position.set(e.position.x * 1.25, e.position.y, e.position.z * 1.22), e.parent === d && e.position.y > 1.23 && n !== "stortHuvud" && (e.position.y = Xt + (e.position.y - Xt) * 1.2), (t.has(n) || n.startsWith("stav")) && (n.startsWith("stav") ? e.scale.set(1.25, 1, 1.25) : e.scale.multiplyScalar(Qt[n] || 1.4)));
		});
	}
	if (n.egen !== void 0) {
		let e = new A(new He(3.4, 3.4), new C({
			map: nn,
			color: n.egen >= 4 ? 16730666 : 16756832,
			transparent: !0,
			opacity: .95,
			blending: 2,
			depthWrite: !1
		}));
		e.rotation.x = -Math.PI / 2, e.position.y = .015, o.add(e);
		let r = new A(new c(.56, .66, 40), new C({
			color: t,
			transparent: !0,
			opacity: .85
		}));
		r.rotation.x = -Math.PI / 2, r.position.y = .02, o.add(r);
	}
	return {
		rot: o,
		figur: a,
		kropp: d,
		bar: f,
		annan: p,
		ben: u,
		material: m
	};
}
var Y = (e) => document.getElementById(e);
function rn(e, t, n) {
	Jt.forEach((r, i) => {
		let a = J(Yt[i % 6], r, {
			efter: t,
			synas: t,
			silhuett: !1,
			egen: i === 0 && t ? n : void 0
		});
		if (a.rot.position.set((i - 3.5) * 1.2, 0, (i - 3.5) * -1.2), i === 0 && !t) {
			let e = new A(new c(.56, .66, 40), new C({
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
var an = [];
for (let [e, t] of [["s1fore", !1], ["s1efter", !0]]) for (let n of [1, 4]) {
	let r = F(Y(e + n), 640, 170, 39, new b(0, .7, 0));
	Le(r, n), rn(r, t, n), an.push(r);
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
	let r = n > 26, i = F(Y(e), r ? 640 : 330, r ? 240 : 110, n, new b(0, .7, 0));
	Yt.forEach((e, n) => {
		let r = J(e, Jt[n], {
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
var on = (e) => e * e * (3 - 2 * e), sn = (e, t, n) => e + (t - e) * n;
function cn(e, t, n, r, i) {
	let a = Math.sin(Math.PI * n);
	switch (i.visible = t === "drick", t) {
		case "anfall": {
			let t = n < .42 ? on(n / .42) : 1 - on((n - .42) / .58), r = n < .42 ? 0 : Math.sin(Math.PI * (n - .42) / .58);
			e.bar.rotation.x = sn(0, -2.7, t) - .6 * r, e.bar.rotation.z = .22 + .35 * t, e.annan.rotation.x = .4 * a;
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
var ln = [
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
], un = {
	anfall: 900,
	sok: 1100,
	drick: 1100,
	traffad: 700
};
for (let e of [!1, !0]) ln.forEach(([t, n, r]) => {
	let i = F(Y("s3" + (e ? "efter" : "fore") + "-" + t), 150, 150, 26 * 1.95, new b(0, .85, 0)), a = J(n, r, { efter: e });
	i.scen.add(a.rot);
	let o = a.rot.userData.modell, s = new A(new l(.1, 0), new N({
		color: 12068906,
		flatShading: !0
	}));
	s.position.set(0, -.5, .06), s.visible = !1, a.bar.add(s), i.rita = (n) => {
		let r = un[t] || 0, i = r + 900, c = r ? Math.min(1, n % i / r) : 0;
		a.figur.steg(n, !1), o.position.set(0, P, 0), o.rotation.set(0, 0, 0), a.kropp.rotation.z = 0, a.bar.rotation.z = .22, a.material.forEach((e) => e.emissive.setRGB(0, 0, 0)), r && X(o, t, c, n), e && cn(a, t, c, n, s);
	};
});
function dn(e, t, n) {
	let r = new Float32Array(e * 3), a = new Ue();
	return a.setAttribute("position", new i(r, 3)), new be(a, new Ke({
		color: t,
		size: n,
		map: nn,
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
	let i = F(Y("s4-" + e), 150, 150, 26 * 1.95, new b(0, .85, 0)), a = J(t, n, {
		efter: !0,
		egen: e === "morker" ? void 0 : 1
	});
	i.scen.add(a.rot);
	let o = a.rot.userData.modell, s = null;
	if (e === "gift" && (s = dn(14, 9101146, .16), a.material.forEach((e) => {
		e.color.getHex() === 14995378 && e.color.set(11061392);
	})), e === "guld" && (s = dn(12, 16767072, .13)), s && o.add(s), e === "morker" && (a.material.forEach((e) => e.color.multiplyScalar(.55)), i.fackla.intensity = 6), e === "blick") {
		let e = new ae(new se({
			map: nn,
			color: 16767050,
			transparent: !0,
			depthWrite: !1,
			blending: 2
		}));
		e.scale.set(.7, .4, 1), e.position.y = 2.04, o.add(e);
		let t = new A(new le(.05, .2, .02), new C({ color: 1707012 }));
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
	let t = F(Y("s5-" + e), 170, 150, 26 * 1.95, new b(0, .85, 0)), n = J("pilgrim", "#66e0ff", {
		efter: !0,
		vinkel: Math.PI * 1.25 - .35
	});
	if (t.scen.add(n.rot), e > 0) {
		let t = e === 1 ? .2 : .32, r = new A(new l(t, 0), new N({
			color: 6968372,
			flatShading: !0
		}));
		r.position.set(.05, .82 - (e === 2 ? .04 : 0), -.3 - t * .6), r.castShadow = !0, n.kropp.add(r);
		for (let r = 0; r < e * 3; r++) {
			let e = new A(new Ee(.05, .05, .015, 10), new N({
				color: 15251504,
				emissive: 3811328
			}));
			e.position.set(.05 + Math.cos(r * 2.1) * t * .45, .82 + t * .9, -.3 - t * .6 + Math.sin(r * 2.1) * t * .45), e.rotation.set(Math.cos(r) * .6, 0, Math.sin(r) * .6), n.kropp.add(e);
		}
	}
	t.rita = (t) => n.figur.steg(t + e * 300, !1);
});
var fn = [
	["dyker upp", 1300],
	["vilar", 1100],
	["anfaller", 950],
	["vilar", 600],
	["träffad", 750],
	["trött", 1700]
], pn = fn.reduce((e, [, t]) => e + t, 0);
function mn(e) {
	let t = e % pn;
	for (let [e, n] of fn) {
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
function hn(e) {
	let t = j(x(e), "#7a2418"), n = t.grupp;
	n.rotation.y = .55;
	let r = [], i = /* @__PURE__ */ new Map();
	return n.traverse((e) => {
		if (!(e instanceof A) || e.userData.kontur || !(e.material instanceof N)) return;
		let t = i.get(e.material);
		t || (t = w(e.material, !1), i.set(e.material, t), r.push(t)), e.material = t;
	}), {
		rot: n,
		modell: n.userData.modell,
		figur: t,
		material: r
	};
}
function gn(e, t) {
	let n = (e) => Math.sin(Math.PI * e), r = (e) => 1 - (1 - Math.min(1, Math.max(0, e))) ** 3, i = (e, t) => {
		e && (t.rotation.x += .18);
	};
	switch (e) {
		case "krypare": {
			let e = Z(t.rot, "kryparkropp")[0], a = Z(t.rot, "kryparhuvud")[0], o = Z(t.rot, "kryparben"), s = o.filter((e) => e.position.z > .1);
			return (c, l, u) => {
				if (c === "dyker upp") t.figur.dor(1 - r(l)), t.modell.position.y = P - .25 * (1 - r(l));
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
			let e = Q(t.rot, "yngelhuvud"), i = e.parent, a = new A(new le(.025, .01, .18), new C({ color: 11545130 }));
			a.position.set(0, -.03, .27), e.add(a);
			let o = dn(16, 12101768, .22);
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
			let e = Q(t.rot, "vakttorso"), a = Z(t.rot, "vaktsköld")[0], o = Z(t.rot, "spjut")[0], s = Z(t.rot, "udd")[0], c = Z(t.rot, "fjäll"), l = Z(t.rot, "vaktben"), u = new v();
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
].forEach(([e]) => {
	for (let t of [!1, !0]) {
		let n = Y("s7" + (t ? "efter" : "fore") + "-" + e), r = F(n, 170, 170, 26 * 1.95, new b(0, .85, 0)), i = hn(e);
		r.scen.add(i.rot);
		let a = document.getElementById(n.id + "-fas"), o = t ? gn(e, i) : null;
		r.rita = (e) => {
			let { namn: n, f: r } = mn(e);
			a && a.textContent !== n && (a.textContent = n), i.modell.position.set(0, P, 0), i.modell.rotation.set(0, 0, 0);
			let s = n.startsWith("trött");
			i.figur.steg(t && s ? e * .45 : e, !1), t ? o(n, r, e) : (n === "anfaller" && X(i.modell, "anfall", r, e), n === "träffad" && X(i.modell, "traffad", r, e));
		};
	}
});
var _n = [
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
], vn = _n.reduce((e, [, t]) => e + t, 0);
function yn() {
	let e = new v(), t = new N({
		color: 15251530,
		emissive: 2759680
	}), n = 3, r = () => (n = n * 16807 % 2147483647) / 2147483647;
	for (let n = 0; n < 5; n++) {
		let i = .9 - n * .17;
		for (let a = 0; a < 12 - n * 2; a++) {
			let a = r() * Math.PI * 2, o = r() * i, s = new A(new Ee(.16, .16, .05, 10), t);
			s.rotation.set((r() - .5) * .6, 0, (r() - .5) * .6), s.position.set(Math.cos(a) * o, .03 + n * .08 + r() * .03, Math.sin(a) * o), e.add(s);
		}
	}
	return e;
}
for (let e of [!1, !0]) {
	let t = Y("s8" + (e ? "efter" : "fore")), n = F(t, 340, 220, 98.8, new b(0, .6, 0));
	n.scen.add(yn());
	let r = Te();
	n.scen.add(r.grupp);
	let i = document.getElementById(t.id + "-fas"), a = Q(r.grupp, "ormskalle"), o = Q(r.grupp, "ormkropp"), s = Z(r.grupp, "ormlock"), c = Z(r.grupp, "ormöga"), l = Z(r.grupp, "ormtunga")[0];
	n.rita = (t) => {
		let n = t % vn, u = "", d = 0, f = 0;
		for (let [e, t, r] of _n) {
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
var bn = "modeller-prov/", xn = new nt(), Sn = /* @__PURE__ */ new Map();
function Cn(e) {
	let t = Sn.get(e);
	return t || (t = xn.loadAsync(bn + e), Sn.set(e, t)), t;
}
function wn(e) {
	let t = new C({
		color: 788742,
		side: 1
	});
	return t.onBeforeCompile = (t) => {
		t.vertexShader = t.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>\n\ttransformed += normalize(objectNormal) * ${e.toFixed(4)};`);
	}, t.customProgramCacheKey = () => "skinnadKontur" + e.toFixed(4), t;
}
var Tn = {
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
}, En = [
	["vilar", 1500],
	["anfaller", 1100],
	["vilar", 700],
	["träffad", 800],
	["söker", 1300],
	["dör", 1900]
], Dn = En.reduce((e, [, t]) => e + t, 0);
function On(e) {
	let t = e % Dn;
	for (let [e, n] of En) {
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
function kn(e) {
	let t = x(e), n = t ? j(t, "#7a2418") : j(O(e, $), $), r = n.grupp.userData.modell, i = new Ge().setFromObject(r.children[0]).getSize(new b());
	return {
		fig: n,
		storlek: Math.max(i.x, i.z),
		hojd: i.y
	};
}
async function An(e, t) {
	let n = Tn[e], r;
	try {
		r = await Cn(n.fil);
	} catch {
		return null;
	}
	let { clone: i } = await Promise.resolve().then(() => $e), a = i(r.scene);
	a.traverse((e) => {
		e instanceof A && (n.behall.test(e.name) || (e.visible = !1), e.castShadow = !0);
	});
	let o = kn(n.jamfor), s = new Ge();
	a.updateMatrixWorld(!0), a.traverse((e) => {
		e instanceof A && e.visible && s.expandByObject(e);
	});
	let c = s.getSize(new b()), l = n.hojd === "hojd" ? o.hojd / c.y : o.storlek * 1.15 / Math.max(c.x, c.z);
	if (a.scale.setScalar(l), t) {
		let e = /* @__PURE__ */ new Map(), t = [];
		a.traverse((r) => {
			if (!(r instanceof A) || !r.visible) return;
			let i = r.material, a = n.mantel && n.mantel.test(r.name) || !!n.mantelMaterial && i.name === n.mantelMaterial, o = a ? null : i, s = o ? e.get(o) : void 0;
			if (!s) {
				let t = new N({
					map: i.map,
					color: i.color.clone()
				});
				n.farger && n.farger[i.name] && t.color.set(n.farger[i.name]), a && t.color.copy(n.mantelMaterial ? new _($) : en($).multiplyScalar(1.6)), Ie(t), s = w(t, !0), o && e.set(o, s);
			}
			r.material = s, r instanceof Oe && t.push(r);
		}), a.updateMatrixWorld(!0), t.forEach((e) => {
			let t = e.getWorldScale(new b()).x, n = new Oe(e.geometry, wn(.026 / t));
			n.bind(e.skeleton, e.bindMatrix), n.position.copy(e.position), n.quaternion.copy(e.quaternion), n.scale.copy(e.scale), e.parent.add(n);
		});
	}
	let u = j({
		grupp: new v(),
		steg() {}
	}, n.jamfor === "yngel" ? "#7a2418" : $, (n.jamfor, 1));
	u.grupp.userData.modell.add(a);
	let d = u.grupp;
	d.rotation.y = .45;
	let f = new qe(a), p = /* @__PURE__ */ new Map();
	for (let e of r.animations) p.set(e.name, f.clipAction(e));
	return {
		rot: d,
		spela: (e, t) => {
			let r = n.klipp[e] || n.klipp.vilar;
			p.forEach((e, t) => {
				t !== r && e.stop();
			});
			let i = p.get(r);
			if (!i) return;
			i.play();
			let a = i.getClip().duration, o = t / 1e3;
			i.time = e === "dör" || e === "träffad" || e === "anfaller" ? Math.min(o, a - .001) : o % a, f.update(0);
		}
	};
}
Object.keys(Tn).forEach((e) => {
	let t = Tn[e];
	for (let [n, r] of [["mellan", !1], ["nara", !0]]) for (let i of [
		"idag",
		"orig",
		"stil"
	]) {
		let a = document.getElementById(`s9-${e}-${n}-${i}`);
		if (!a) continue;
		let o = r ? 200 : 110, s = F(a, o, o, r ? 62.4 : 26, new b(0, r ? .8 : .6, 0)), c = document.getElementById(`s9-${e}-fas`);
		if (i === "idag") {
			let { fig: e } = kn(t.jamfor);
			e.grupp.rotation.y = .45, s.scen.add(e.grupp);
			let n = e.grupp.userData.modell;
			s.rita = (t) => {
				let { namn: i, f: a } = On(t);
				if (c && !r && c.textContent !== i && (c.textContent = i), n.position.set(0, P, 0), n.rotation.set(0, 0, 0), e.steg(t, !1), i === "anfaller" && X(n, "anfall", a, t), i === "träffad" && X(n, "traffad", a, t), i === "söker" && X(n, "sok", a, t), i === "dör") {
					let t = 1 - (1 - Math.min(1, a * 1.6)) ** 3;
					e.dor ? e.dor(Math.min(1, a * 1.6)) : (n.rotation.x += t * Math.PI * .48, n.position.y += t * .2);
				} else e.dor && e.dor(0);
			};
		} else An(e, i === "stil").then((e) => {
			e ? (s.scen.add(e.rot), s.rita = (t) => {
				let { namn: n, ms: r } = On(t);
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
		let n = F(t, 640, 150, 29.9, new b(0, .6, 0)), r = [];
		k.forEach(([t, , i], a) => {
			let o = e ? T(i, M[a]) : j(O(t, M[a]), M[a]);
			o.grupp.position.set((a - 2.5) * 1.25, 0, -(a - 2.5) * 1.25), o.grupp.rotation.y = .45, n.scen.add(o.grupp), r.push(o);
		}), n.rita = (e) => r.forEach((t) => t.steg(e, !1));
	}
}
k.forEach(([e, , t], n) => {
	for (let r of [!1, !0]) {
		let i = document.getElementById(`s10-${e}-${r ? "efter" : "fore"}`);
		if (!i) continue;
		let a = F(i, 170, 190, 65, new b(0, .85, 0)), o = r ? T(t, M[n]) : j(O(e, M[n]), M[n]);
		o.grupp.rotation.y = .45, a.scen.add(o.grupp), a.rita = (e) => o.steg(e, !1);
	}
});
for (let e of [!1, !0]) {
	let t = document.getElementById(e ? "s11efter" : "s11fore");
	if (!t) continue;
	let n = F(t, 560, 150, 29.9, new b(0, .6, 0)), r = [];
	S.forEach(([t, , i], a) => {
		let o = e ? D(i) : j(x(t), "#7a2418");
		o.grupp.position.set((a - 2) * 1.35, 0, -(a - 2) * 1.35), o.grupp.rotation.y = .45, n.scen.add(o.grupp), r.push(o);
	}), n.rita = (e) => r.forEach((t) => t.steg(e, !1));
}
S.forEach(([e, , t]) => {
	for (let n of [!1, !0]) {
		let r = document.getElementById(`s11-${e}-${n ? "efter" : "fore"}`);
		if (!r) continue;
		let i = F(r, 170, 190, 62.4, new b(0, .75, 0)), a = n ? D(t) : j(x(e), "#7a2418");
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
	let r = F(n, 640, 150, 29.9, new b(0, .6, 0)), i = [];
	k.forEach(([e, , n], a) => {
		let o = t === 0 ? j(O(e, M[a]), M[a]) : t === 1 ? T(n, M[a]) : ke(n, M[a]);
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
	let r = F(n, 640, 170, 29.9, new b(0, .7, 0)), i = [];
	S.forEach(([e, , n], a) => {
		let o = t === 0 ? j(x(e), "#7a2418") : t === 1 ? D(n) : ze(e, n);
		o.grupp.position.set((a - 2) * 1.5, 0, -(a - 2) * 1.5), o.grupp.rotation.y = .45, r.scen.add(o.grupp), i.push(o);
	}), r.rita = (e) => i.forEach((t) => t.steg(e, !1));
}
k.forEach(([e, , t], n) => {
	let r = document.getElementById(`s12-${e}`);
	if (!r) return;
	let i = F(r, 150, 180, 62.4, new b(0, .85, 0)), a = ke(t, M[n]);
	a.grupp.rotation.y = .45, i.scen.add(a.grupp), i.rita = (e) => a.steg(e, !1);
}), S.forEach(([e, , t]) => {
	let n = document.getElementById(`s12-${e}`);
	if (!n) return;
	let r = F(n, 150, 180, 52, new b(0, .95, 0)), i = ze(e, t);
	i.grupp.rotation.y = .45, r.scen.add(i.grupp), r.rita = (e) => i.steg(e, !1);
});
function jn(e) {
	e.traverse((e) => {
		e instanceof A && (e.userData.kontur ? e.material = $t : e.material instanceof N && (e.material = w(e.material, !0)));
	});
}
var Mn = {
	idag: "I dag: figurerna som de är i spelet.",
	A: "A: dagens figurer med kantljus, tjockare kontur, mättare färg och större kännetecken. Den egna vandraren (längst till vänster) har ljuspölen.",
	B: "B: egna figurer, omritade med spelets teknik.",
	C: "C: egna figurer, mörkare: längre, smalare, blekare och trasigare, och varelserna med tänder, taggar och klor.",
	D: "D: fria modeller (KayKit och Quaternius) med spelets stil. Bara Legoknekten, Tjuven, Ormtjusaren och det långa väsande finns som modeller; de andra står som i dag, gråa. Modellerna har inte vandrarens färg utom Legoknekten."
}, Nn = {
	legoknekt: "knightA",
	tjuv: "rogue",
	ormtjusare: "mage",
	yngel: "snake"
}, Pn = document.getElementById("s0vag");
if (Pn) {
	let e = F(Pn, 1e3, 380, 39, new b(-.3, .7, -.3)), t = new v();
	e.scen.add(t);
	let n = [], r = 0, i = (e) => new b((e - 2.5) * 2.1 + 1.6, 0, -(e - 2.5) * 2.1 + 1.6), a = (e) => new b((e - 2) * 2.6 - 2.2, 0, -(e - 2) * 2.6 - 2.2), o = (e) => e.traverse((e) => {
		if (e instanceof A && e.material instanceof N) {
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
		l && (l.textContent = Mn[e]), k.forEach(([t, , n], a) => {
			let l = M[a], u = null;
			if (e === "idag") {
				let e = j(O(t, l), l);
				u = {
					grupp: e.grupp,
					steg: (t) => e.steg(t + a * 300, !1)
				};
			} else if (e === "A") {
				let e = J(t, l, {
					efter: !0,
					egen: a === 0 ? 1 : void 0
				});
				u = {
					grupp: e.rot,
					steg: (t) => e.figur.steg(t + a * 300, !1)
				};
			} else if (e === "B") {
				let e = T(n, l);
				u = {
					grupp: e.grupp,
					steg: (t) => e.steg(t, !1)
				};
			} else if (e === "C") {
				let e = ke(n, l);
				u = {
					grupp: e.grupp,
					steg: (t) => e.steg(t, !1)
				};
			} else if (e === "D") {
				let e = Nn[t];
				if (e) An(e, !0).then((e) => {
					e && c === r && s({
						grupp: e.rot,
						steg: (t) => e.spela("vilar", t)
					}, i(a));
				});
				else {
					let e = j(O(t, l), l);
					o(e.grupp), u = {
						grupp: e.grupp,
						steg: (t) => e.steg(t + a * 300, !1)
					};
				}
			}
			u && s(u, i(a));
		}), S.forEach(([t, , n], i) => {
			let l = null;
			if (e === "idag" || e === "A" || e === "D" && !Nn[t]) {
				let n = j(x(t), "#7a2418");
				e === "A" && jn(n.grupp), e === "D" && o(n.grupp), l = {
					grupp: n.grupp,
					steg: (e) => n.steg(e + i * 400, !1)
				};
			} else if (e === "B") {
				let e = D(n);
				l = {
					grupp: e.grupp,
					steg: (t) => e.steg(t, !1)
				};
			} else if (e === "C") {
				let e = ze(t, n);
				l = {
					grupp: e.grupp,
					steg: (t) => e.steg(t, !1)
				};
			} else e === "D" && An(Nn[t], !0).then((e) => {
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
Me();
