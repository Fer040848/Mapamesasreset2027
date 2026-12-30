import { a as e, n as t, o as n, r, s, t as m } from "./OutputPass-B8qzMZF3.js";
import { Ct as o, F, Gt as g, Kt as l, M, Nt as d, O as ee, P, Rt as te, Yt as p, a, at as h, b as ne, c, ct, gt as ie, i as ae, it, k as se, l as ce, n as le, o as ue, qt as _, r as de, s as et, t as tt, vt as nt, w, x as rt, yt as y } from "./shared-Bef6mzoW.js";
import { t as oe } from "./i18n-DmvYh9dh.js";
import { i as at, n as ot, r as st, t as re } from "./venue-Bez-Cf-L.js";
// node_modules/three/examples/jsm/shaders/LuminosityHighPassShader.js
var b = {
	name: "LuminosityHighPassShader",
	uniforms: {
		tDiffuse: { value: null },
		luminosityThreshold: { value: 1 },
		smoothWidth: { value: 1 },
		defaultColor: { value: new w(0) },
		defaultOpacity: { value: 0 }
	},
	vertexShader: "\n\n		varying vec2 vUv;\n\n		void main() {\n\n			vUv = uv;\n\n			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );\n\n		}",
	fragmentShader: "\n\n		uniform sampler2D tDiffuse;\n		uniform vec3 defaultColor;\n		uniform float defaultOpacity;\n		uniform float luminosityThreshold;\n		uniform float smoothWidth;\n\n		varying vec2 vUv;\n\n		void main() {\n\n			vec4 texel = clamp( texture2D( tDiffuse, vUv ), 0.0, 65504.0 ); // clamp to the half float range to prevent NaN, negative and infinite values from propagating\n\n			float v = luminance( texel.xyz );\n\n			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );\n\n			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );\n\n			gl_FragColor = mix( outputColor, texel, alpha );\n\n		}"
}, 
// node_modules/three/examples/jsm/postprocessing/UnrealBloomPass.js
x = class t extends n {
	constructor(t, n = 1, r, m) {
		super(), this.strength = n, this.radius = r, this.threshold = m, this.resolution = t === void 0 ? new l(256, 256) : new l(t.x, t.y), this.clearColor = new w(0, 0, 0), this.needsSwap = !1, this.renderTargetsHorizontal = [], this.renderTargetsVertical = [], this.nMips = 5;
		let o = Math.round(this.resolution.x / 2), F = Math.round(this.resolution.y / 2);
		this.renderTargetBright = new p(o, F, {
			type: P,
			depthBuffer: !1
		}), this.renderTargetBright.texture.name = "UnrealBloomPass.bright", this.renderTargetBright.texture.generateMipmaps = !1;
		for (let e = 0; e < this.nMips; e++) {
			let t = new p(o, F, {
				type: P,
				depthBuffer: !1
			});
			t.texture.name = "UnrealBloomPass.h" + e, t.texture.generateMipmaps = !1, this.renderTargetsHorizontal.push(t);
			let n = new p(o, F, {
				type: P,
				depthBuffer: !1
			});
			n.texture.name = "UnrealBloomPass.v" + e, n.texture.generateMipmaps = !1, this.renderTargetsVertical.push(n), o = Math.round(o / 2), F = Math.round(F / 2);
		}
		let M = b;
		this.highPassUniforms = g.clone(M.uniforms), this.highPassUniforms.luminosityThreshold.value = m, this.highPassUniforms.smoothWidth.value = .01, this.materialHighPassFilter = new d({
			uniforms: this.highPassUniforms,
			vertexShader: M.vertexShader,
			fragmentShader: M.fragmentShader
		}), this.separableBlurMaterials = [];
		let ee = [
			6,
			10,
			14,
			18,
			22
		];
		o = Math.round(this.resolution.x / 2), F = Math.round(this.resolution.y / 2);
		for (let e = 0; e < this.nMips; e++) this.separableBlurMaterials.push(this._getSeparableBlurMaterial(ee[e])), this.separableBlurMaterials[e].uniforms.invSize.value = new l(1 / o, 1 / F), o = Math.round(o / 2), F = Math.round(F / 2);
		this.compositeMaterial = this._getCompositeMaterial(this.nMips), this.compositeMaterial.uniforms.blurTexture1.value = this.renderTargetsVertical[0].texture, this.compositeMaterial.uniforms.blurTexture2.value = this.renderTargetsVertical[1].texture, this.compositeMaterial.uniforms.blurTexture3.value = this.renderTargetsVertical[2].texture, this.compositeMaterial.uniforms.blurTexture4.value = this.renderTargetsVertical[3].texture, this.compositeMaterial.uniforms.blurTexture5.value = this.renderTargetsVertical[4].texture, this.compositeMaterial.uniforms.bloomStrength.value = n, this.compositeMaterial.uniforms.bloomRadius.value = .1;
		let te = [
			1,
			.8,
			.6,
			.4,
			.2
		];
		this.compositeMaterial.uniforms.bloomFactors.value = te, this.bloomTintColors = [
			new _(1, 1, 1),
			new _(1, 1, 1),
			new _(1, 1, 1),
			new _(1, 1, 1),
			new _(1, 1, 1)
		], this.compositeMaterial.uniforms.bloomTintColors.value = this.bloomTintColors, this.copyUniforms = g.clone(s.uniforms), this.blendMaterial = new d({
			uniforms: this.copyUniforms,
			vertexShader: s.vertexShader,
			fragmentShader: s.fragmentShader,
			premultipliedAlpha: !0,
			blending: 2,
			depthTest: !1,
			depthWrite: !1,
			transparent: !0
		}), this._oldClearColor = new w(), this._oldClearAlpha = 1, this._basic = new h(), this._fsQuad = new e(null);
	}
	dispose() {
		for (let e = 0; e < this.renderTargetsHorizontal.length; e++) this.renderTargetsHorizontal[e].dispose();
		for (let e = 0; e < this.renderTargetsVertical.length; e++) this.renderTargetsVertical[e].dispose();
		this.renderTargetBright.dispose();
		for (let e = 0; e < this.separableBlurMaterials.length; e++) this.separableBlurMaterials[e].dispose();
		this.materialHighPassFilter.dispose(), this.compositeMaterial.dispose(), this.blendMaterial.dispose(), this._basic.dispose(), this._fsQuad.dispose();
	}
	setSize(e, t) {
		let n = Math.round(e / 2), r = Math.round(t / 2);
		this.renderTargetBright.setSize(n, r);
		for (let e = 0; e < this.nMips; e++) this.renderTargetsHorizontal[e].setSize(n, r), this.renderTargetsVertical[e].setSize(n, r), this.separableBlurMaterials[e].uniforms.invSize.value = new l(1 / n, 1 / r), n = Math.round(n / 2), r = Math.round(r / 2);
	}
	render(e, n, r, s, m) {
		e.getClearColor(this._oldClearColor), this._oldClearAlpha = e.getClearAlpha();
		let o = e.autoClear;
		e.autoClear = !1, e.setClearColor(this.clearColor, 0), m && e.state.buffers.stencil.setTest(!1), this.renderToScreen && (this._fsQuad.material = this._basic, this._basic.map = r.texture, e.setRenderTarget(null), e.clear(), this._fsQuad.render(e)), this.highPassUniforms.tDiffuse.value = r.texture, this.highPassUniforms.luminosityThreshold.value = this.threshold, this._fsQuad.material = this.materialHighPassFilter, e.setRenderTarget(this.renderTargetBright), e.clear(), this._fsQuad.render(e);
		let F = this.renderTargetBright;
		for (let n = 0; n < this.nMips; n++) this._fsQuad.material = this.separableBlurMaterials[n], this.separableBlurMaterials[n].uniforms.colorTexture.value = F.texture, this.separableBlurMaterials[n].uniforms.direction.value = t.BlurDirectionX, e.setRenderTarget(this.renderTargetsHorizontal[n]), e.clear(), this._fsQuad.render(e), this.separableBlurMaterials[n].uniforms.colorTexture.value = this.renderTargetsHorizontal[n].texture, this.separableBlurMaterials[n].uniforms.direction.value = t.BlurDirectionY, e.setRenderTarget(this.renderTargetsVertical[n]), e.clear(), this._fsQuad.render(e), F = this.renderTargetsVertical[n];
		this._fsQuad.material = this.compositeMaterial, this.compositeMaterial.uniforms.bloomStrength.value = this.strength, this.compositeMaterial.uniforms.bloomRadius.value = this.radius, this.compositeMaterial.uniforms.bloomTintColors.value = this.bloomTintColors, e.setRenderTarget(this.renderTargetsHorizontal[0]), e.clear(), this._fsQuad.render(e), this._fsQuad.material = this.blendMaterial, this.copyUniforms.tDiffuse.value = this.renderTargetsHorizontal[0].texture, m && e.state.buffers.stencil.setTest(!0), this.renderToScreen ? e.setRenderTarget(null) : e.setRenderTarget(r), this._fsQuad.render(e), e.setClearColor(this._oldClearColor, this._oldClearAlpha), e.autoClear = o;
	}
	_getSeparableBlurMaterial(e) {
		let t = [], n = e / 3;
		for (let r = 0; r < e; r++) t.push(.39894 * Math.exp(-.5 * r * r / (n * n)) / n);
		let r = [], s = [];
		for (let n = 1; n < e; n += 2) {
			let m = t[n], o = n + 1 < e ? t[n + 1] : 0, F = m + o;
			r.push((n * m + (n + 1) * o) / F), s.push(F);
		}
		return new d({
			defines: { KERNEL_PAIRS: r.length },
			uniforms: {
				colorTexture: { value: null },
				invSize: { value: new l(.5, .5) },
				direction: { value: new l(.5, .5) },
				centerWeight: { value: t[0] },
				gaussianOffsets: { value: r },
				gaussianWeights: { value: s }
			},
			vertexShader: "\n\n				varying vec2 vUv;\n\n				void main() {\n\n					vUv = uv;\n					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );\n\n				}",
			fragmentShader: "\n\n				#include <common>\n\n				varying vec2 vUv;\n\n				uniform sampler2D colorTexture;\n				uniform vec2 invSize;\n				uniform vec2 direction;\n				uniform float centerWeight;\n				uniform float gaussianOffsets[KERNEL_PAIRS];\n				uniform float gaussianWeights[KERNEL_PAIRS];\n\n				void main() {\n\n					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;\n\n					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {\n\n						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];\n						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;\n						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;\n						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];\n\n					}\n\n					gl_FragColor = vec4( diffuseSum, 1.0 );\n\n				}"
		});
	}
	_getCompositeMaterial(e) {
		return new d({
			defines: { NUM_MIPS: e },
			uniforms: {
				blurTexture1: { value: null },
				blurTexture2: { value: null },
				blurTexture3: { value: null },
				blurTexture4: { value: null },
				blurTexture5: { value: null },
				bloomStrength: { value: 1 },
				bloomFactors: { value: null },
				bloomTintColors: { value: null },
				bloomRadius: { value: 0 }
			},
			vertexShader: "\n\n				varying vec2 vUv;\n\n				void main() {\n\n					vUv = uv;\n					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );\n\n				}",
			fragmentShader: "\n\n				varying vec2 vUv;\n\n				uniform sampler2D blurTexture1;\n				uniform sampler2D blurTexture2;\n				uniform sampler2D blurTexture3;\n				uniform sampler2D blurTexture4;\n				uniform sampler2D blurTexture5;\n				uniform float bloomStrength;\n				uniform float bloomRadius;\n				uniform float bloomFactors[NUM_MIPS];\n				uniform vec3 bloomTintColors[NUM_MIPS];\n\n				float lerpBloomFactor( const in float factor ) {\n\n					float mirrorFactor = 1.2 - factor;\n					return mix( factor, mirrorFactor, bloomRadius );\n\n				}\n\n				void main() {\n\n					// 3.0 for backwards compatibility with previous alpha-based intensity\n					vec3 bloom = 3.0 * bloomStrength * (\n						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +\n						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +\n						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +\n						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +\n						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb\n					);\n\n					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );\n					gl_FragColor = vec4( bloom, bloomAlpha );\n\n				}"
		});
	}
};
x.BlurDirectionX = new l(1, 0), x.BlurDirectionY = new l(0, 1);
// src/themes/recorrido/index.ts
var S = (e, t, n) => new _(e, t, n), lt = [
	{
		at: S(26, 2.1, 12.5),
		look: S(24, 1.1, 21)
	},
	{
		at: S(18, 2.2, 3),
		look: S(9, 2.4, -8)
	},
	{
		at: S(8.6, 1.9, -8),
		look: S(7, 2.8, -28)
	},
	{
		at: S(7, 1.9, -17),
		look: S(7, 3, -29)
	},
	{
		at: S(2.4, 1.9, -24.5),
		look: S(6.4, 3.2, -30)
	},
	{
		at: S(-.4, 2.1, -31.5),
		look: S(6, 1.4, -37)
	},
	{
		at: S(2.6, 4.6, -34.2),
		look: S(8, .6, -40.5)
	},
	{
		at: S(8.2, 9.5, -30.5),
		look: S(8.2, 0, -42.5)
	}
], ut = [
	0,
	2 / 7,
	3.4 / 7,
	6 / 7,
	1
], C = async (k) => {
	let C = oe(k.locale), nn = matchMedia("(max-width: 820px)").matches, e = await at(k.asset("models/venue.glb"), k.asset("models/servicios.glb"), k.catalog, (e) => k.onProgress(e * .8)), P = new ie(62, 1, .1, 400), p = new ae({
		root: k.root,
		camera: P,
		reducedMotion: k.reducedMotion,
		insets: k.insets,
		maxPixelRatio: nn ? 1.25 : 1.5
	}), { scene: _, renderer: b } = p;
	b.toneMapping = 4, b.toneMappingExposure = 1.15;
	let n = (e, t = {}) => new ct({
		color: e,
		roughness: .95,
		...t
	}), dt = {
		tierra: n(5916210),
		tierra_baja: n(4470052),
		selva_piso: n(2304536),
		lote: n(3944482),
		asfalto: n(2763308),
		raya: n(0xcfcabc),
		camino: n(9271900),
		pista: n(6968896),
		agua: n(753544, {
			roughness: .12,
			metalness: .2,
			emissive: 692120,
			emissiveIntensity: .55
		}),
		piedra: n(0x9a9588),
		madera: n(7226662, { roughness: .7 }),
		rojo: n(8070168),
		vip: n(5981744),
		sofa_vip: n(0xb9a88f),
		gris: n(5592666),
		lona: n(0xe6d9c0, {
			emissive: 0xffc27a,
			emissiveIntensity: .22
		}),
		naranja: n(0xd06a2a),
		backstage: n(4864553),
		blanco: n(0xcfcac0),
		sala_sofa: n(0xefe6d6),
		sala_madera: n(7226662, { roughness: .6 }),
		sala_vela: new h({ color: new w(3.2, 1.7, .7) }),
		sala_metal: n(0xc9c6bd, {
			roughness: .25,
			metalness: .9
		}),
		sala_tapete: n(5914666),
		carpa_lona: n(0xd9c6a2, {
			side: 2,
			emissive: 0xffa04e,
			emissiveIntensity: .32
		}),
		carpa_poste: n(5913120),
		carpa_cuerda: n(9270096),
		carpa_tapete: n(7027232),
		carpa_foco: new h({ color: new w(4, 2.3, 1) }),
		bano_cuerpo: n(2506799, { roughness: .5 }),
		bano_puerta: n(3429696, { roughness: .45 }),
		bano_techo: n(0xd5d8cb, {
			emissive: 0xffd9a0,
			emissiveIntensity: .25
		}),
		bano_base: n(1316628),
		bano_metal: n(0xb9bab4, {
			roughness: .3,
			metalness: .8
		}),
		bano_libre: new h({ color: 7208858 }),
		bano_signo: new h({ color: 0xf2f4e6 }),
		cojin_oro: n(1447450),
		cojin_plata: n(0xe2401a),
		cojin_bronce: n(696509),
		azul_bano: n(1845808),
		tronco: n(5916214),
		contenedor: n(3949382),
		valla: n(6113843),
		hoja0: n(3362858, { side: 2 }),
		hoja1: n(4021292, { side: 2 }),
		hoja2: n(2836006, { side: 2 }),
		hoja3: n(4875312, { side: 2 }),
		hoja4: n(2703402, { side: 2 }),
		palma0: n(4219182, { side: 2 }),
		palma1: n(5205299, { side: 2 })
	}, en = n(5722186), v = new rt(lt.map((e) => e.at), !1, "centripetal"), T = new rt(lt.map((e) => e.look), !1, "centripetal"), tn = v.getPoints(80), s = re(e, k.catalog, {
		material: (e) => dt[e] ?? en,
		keep: (e, t, n) => !ot(n) && !st(n) ? !0 : Math.hypot(e - 8, t + 20) > (nn ? 48 : 70) ? !1 : e > -4 && e < 18.5 && t < -31.5 && t > -53 ? n === "palma1" && t < -36.5 && t > -46 : !tn.some((n) => Math.hypot(n.x - e, n.z - t) < 3.4)
	});
	_.add(s.group);
	let rn = new ct({
		color: 1118481,
		emissive: 0xfa755c,
		emissiveIntensity: 3.2
	}), an = {
		deck: n(1513498, { roughness: .6 }),
		truss: n(0xaeb4ba, {
			roughness: .35,
			metalness: .7
		}),
		metal: n(2369066, {
			roughness: .5,
			metalness: .4
		}),
		speaker: n(855568),
		wood: n(8014630, { roughness: .65 }),
		tube: rn
	};
	_.add(ce((e) => an[e]));
	let E = new et(0xffb08f, k.reducedMotion);
	_.add(E.group);
	let D = [], on = function() {
		let e = document.createElement("canvas");
		e.width = e.height = 128;
		let t = e.getContext("2d"), n = t.createRadialGradient(64, 64, 0, 64, 64, 64);
		return n.addColorStop(0, "#fff"), n.addColorStop(.35, "rgba(255,255,255,.45)"), n.addColorStop(1, "rgba(255,255,255,0)"), t.fillStyle = n, t.fillRect(0, 0, 128, 128), new ne(e);
	}();
	for (let e of k.catalog.tables) {
		let [t, , n] = e.position, r = new it(new nt(5.4, 5.4).rotateX(-Math.PI / 2), new h({
			map: on,
			color: 0xff9a4a,
			transparent: !0,
			opacity: .5,
			blending: 2,
			depthWrite: !1
		}));
		r.position.set(t, .09, n), _.add(r), D.push(r);
	}
	let O = new y(0xffc08a, 0, 9, 1.6), g = new y(0xff7a5a, 60, 26, 1.7), sn = new y(0xffb27a, 90, 26, 1.7);
	g.position.copy(c).add(S(0, 3.4, -1.5)), sn.position.set(8, 6, -41), _.add(O, g, sn);
	let A = new F(0xffffff, 2103311, 1), j = new ee(0xffffff, 1);
	j.position.set(-60, 18, 10), _.add(A, j);
	let u = new M(0, 22, 110);
	_.fog = u;
	let N = new d({
		side: 1,
		depthWrite: !1,
		fog: !1,
		uniforms: {
			uTop: { value: new w() },
			uLow: { value: new w() },
			uNight: { value: 0 }
		},
		vertexShader: "varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
		fragmentShader: "uniform vec3 uTop, uLow; uniform float uNight; varying vec3 vD;\n      float h(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }\n      void main(){ vec3 d = normalize(vD); vec3 c = mix(uLow, uTop, pow(clamp(d.y, 0., 1.), .55));\n        vec3 q = d * 190., i = floor(q); float s = step(.9975, h(i)) * smoothstep(.5, .1, length(fract(q) - .5)); c += s * uNight * smoothstep(.05, .4, d.y) * (.5 + h(i + 3.)); gl_FragColor = vec4(c, 1.); }"
	}), cn = new it(new te(300, 32, 16), N);
	_.add(cn);
	let f = (e, t, n) => new w(e).lerp(new w(t), n);
	function ln(e) {
		N.uniforms.uTop.value = f(2906746, 132620, e), N.uniforms.uLow.value = f(0xf08a5a, 662050, e), N.uniforms.uNight.value = e, u.color = f(0xb86f4e, 462868, e), u.far = 110 - 35 * e, A.color = f(0xffd2b0, 4878472, e), A.intensity = 1.9 - 1.15 * e, j.color = f(0xffa066, 7315648, e), j.intensity = 2.6 - 2.2 * e, rn.emissiveIntensity = 1.4 + 2.2 * e, D.forEach((t) => {
			t.material.userData.base = .12 + .42 * e;
		});
	}
	let i = new r(b), un = new x(new l(1, 1), .55, .5, .85);
	i.addPass(new t(_, P)), i.addPass(un), i.addPass(new m()), p.draw = () => i.render(), p.onResize = () => {
		i.setPixelRatio(b.getPixelRatio()), i.setSize(p.width, p.height), P.fov = p.freeAspect < 1 ? 74 : 60, P.updateProjectionMatrix();
	};
	let I = le(k), L = new de(k.root);
	for (let e of k.catalog.tables) L.add(I.buttons.get(e.id), S(e.position[0], 1.7, e.position[2]), e.id);
	let dn = tt(C.stage), er = tt(C.cenote);
	L.add(dn, c.clone().add(S(0, 5.6, -1.8))), L.add(er, S(24, 2.6, 21));
	let R = document.createElement("div");
	R.className = "r-walk", R.innerHTML = `<button type="button" class="r-play sm-line"></button><div class="r-track"><input type="range" min="0" max="1000" value="0" aria-label="${C.walk}"><i></i><div class="r-stops">${C.stops.map((e, t) => `<button type="button" data-i="${t}" style="left:${ut[t] * 100}%">${e}</button>`).join("")}</div></div><output></output>`, k.root.append(R);
	let z = R.querySelector("input"), tr = R.querySelector("i"), nr = R.querySelector(".r-play"), rr = R.querySelector("output"), B = +!!k.reducedMotion, V = B, H = !k.reducedMotion, U = null, W = 0, G = 0, K = 0, q = 0, J = (e) => {
		H = e, nr.textContent = e ? C.pause : C.play;
	};
	J(H);
	let Y = () => {
		U && k.requestSelect(null);
	};
	nr.addEventListener("click", () => {
		Y(), !H && V > .995 && (V = 0), J(!H);
	}), z.addEventListener("input", () => {
		Y(), J(!1), V = Number(z.value) / 1e3;
	}), R.querySelector(".r-stops").addEventListener("click", (e) => {
		let t = e.target.dataset.i;
		t !== void 0 && (Y(), J(!1), V = ut[Number(t)]);
	});
	let ir = (e) => {
		e.preventDefault(), U || (J(!1), V = Math.min(1, Math.max(0, V + e.deltaY * 35e-5)));
	};
	k.root.addEventListener("wheel", ir, { passive: !1 });
	let X = !1, ar = 0, Z = 0, or = (e) => {
		e.target.closest("button, .r-walk") || (X = !0, ar = e.clientX, Z = e.clientY, k.root.setPointerCapture(e.pointerId));
	}, sr = (e) => {
		X && (K += (e.clientX - ar) * .0032, q = Math.max(-.5, Math.min(.5, q + (e.clientY - Z) * .0026)), K = Math.max(-1.3, Math.min(1.3, K)), ar = e.clientX, Z = e.clientY);
	}, Q = () => {
		X = !1;
	};
	k.root.addEventListener("pointerdown", or), k.root.addEventListener("pointermove", sr), k.root.addEventListener("pointerup", Q), k.root.addEventListener("pointercancel", Q), p.own(() => {
		k.root.removeEventListener("wheel", ir), k.root.removeEventListener("pointerdown", or), k.root.removeEventListener("pointermove", sr), k.root.removeEventListener("pointerup", Q), k.root.removeEventListener("pointercancel", Q);
	});
	let cr = (e) => {
		let [t, , n] = k.catalog.tables.find((t) => t.id === e).position, r = S(t - c.x, 0, n - (c.z - 1.8)).normalize(), s = p.freeAspect < 1 ? 8.6 : 5.8;
		return {
			at: S(t + r.x * s, 3.1, n + r.z * s),
			look: S(t - r.x * 2.6, 1.5, n - r.z * 2.6)
		};
	}, lr = S(0, 0, 0), ur = S(0, 0, 0), dr = S(0, 0, 0), $ = new se(0, 0, 0, "YXZ"), ei = new o(), ti = -1;
	return p.frame((e, t) => {
		if (!U) {
			H && (V = Math.min(1, V + e / 34)) >= 1 && J(!1), B = k.reducedMotion ? V : a(B, V, 3.2, e), p.flying || (v.getPoint(B, lr), T.getPoint(B, ur), P.position.copy(lr), p.target.copy(ur)), (document.activeElement !== z || H) && (z.value = String(Math.round(B * 1e3))), tr.style.transform = `scaleX(${B})`;
			let t = 1080 + Math.round(B * 60) * 5;
			rr.textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
		}
		X || (K = a(K, 0, .6, e), q = a(q, 0, .6, e)), W = a(W, K, 9, e), G = a(G, q, 9, e), P.lookAt(p.target), P.getWorldDirection(dr), $.setFromQuaternion(P.quaternion), $.y += W, $.x += G, $.z = 0, P.quaternion.copy(ei.setFromEuler($));
		let n = U ? 1 : ue(Math.min(1, B * 1.15));
		Math.abs(n - ti) > .002 && (ti = n, ln(n)), E.intensity = a(E.intensity, U ? 1 : (.15 + .85 * n) * (1 - ue(Math.min(1, Math.max(0, (B - .62) / .2)))), 4, e), E.update(e, t), D.forEach((n, r) => {
			let s = k.catalog.tables[r].id, m = U === null ? 1 : U === s ? 1.25 : .35;
			n.material.opacity = a(n.material.opacity, n.material.userData.base * m * (k.reducedMotion ? 1 : .92 + .08 * Math.sin(t * 7 + r * 2)), 6, e);
		}), O.intensity = a(O.intensity, U ? 3 : 0, 4, e), cn.position.copy(P.position), P.updateMatrixWorld(), L.update(P, p.width, p.height);
		let r = U !== null || B > .68;
		k.root.classList.toggle("r-far", !r), dn.style.opacity = B > .12 && !(U === null && B > .4 && B < .72) ? "1" : "0", er.style.opacity = B < .16 && !U ? "1" : "0";
	}), p.layout(), ln(0), v.getPoint(B, P.position), T.getPoint(B, p.target), p.start(), k.onProgress(1), {
		select(e) {
			if (I.select(e), U = e, K = q = 0, k.root.classList.toggle("r-seated", e !== null), e) {
				J(!1);
				let t = cr(e), [n, , r] = k.catalog.tables.find((t) => t.id === e).position;
				p.flyTo(t.at, t.look, 1.9, .1), O.position.set(n, 2.4, r), E.aim(S(n, .6, r));
			} else E.aim(null), B = V = 1, p.flyTo(v.getPoint(1), T.getPoint(1), 1.6);
		},
		highlight: I.highlight,
		setStates: I.setStates,
		layout: () => p.layout(),
		destroy() {
			on.dispose(), un.dispose(), i.dispose(), p.destroy();
		}
	};
};
export { C as default };
