import { t as e } from "./OrbitControls-Cwnnhuoz.js";
import { i as t, n, r, t as i } from "./OutputPass-B8qzMZF3.js";
import { c, r as o, s, t as a } from "./i18n-DmvYh9dh.js";
import { D, F, Kt as d, O as f, P, Pt as m, R, S as ee, Tt as te, Yt as ne, _ as re, a as ie, at, c as oe, ct as g, gt as se, i as ce, it as _, l as le, n as ue, ot, qt as v, r as et, t as tt, vt as nt, w as rt } from "./shared-Bef6mzoW.js";
import { i as it, n as y, r as b, t as ae } from "./venue-Bez-Cf-L.js";
// src/themes/chukum/index.ts
var x = new v(8, 0, -38), S = 21, de = new v(27, 25, -64), C = new v(8, 0, -38.6), w = 1.5, T = async (T) => {
	let ct = a(T.locale), E = matchMedia("(max-width: 820px)").matches, lt = await it(T.asset("models/venue.glb"), T.asset("models/servicios.glb"), T.catalog, (e) => T.onProgress(e * .9)), l = new se(30, 1, 1, 200), O = new ce({
		root: T.root,
		camera: l,
		reducedMotion: T.reducedMotion,
		insets: T.insets,
		shadows: !0,
		maxPixelRatio: E ? 1.5 : 1.75
	}), { scene: k, renderer: A } = O;
	k.background = new rt(0xd8c8ab), A.toneMapping = 0;
	let j = { value: new d() }, M = (e, t = !1) => (e.onBeforeCompile = (e) => {
		e.uniforms.uCam = j, e.vertexShader = `varying vec2 vDisc; uniform vec2 uCam;
${e.vertexShader}`.replace("#include <begin_vertex>", `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec4 disc = modelMatrix * instanceMatrix * vec4(transformed, 1.);
          ${t ? `vec2 inst = instanceMatrix[3].xz, from = inst - vec2(${x.x.toFixed(1)}, ${(x.z - 3).toFixed(1)});
          float front = dot(normalize(from), uCam); transformed *= 1. - smoothstep(-.12, .22, front);` : ""}
          vDisc = instanceMatrix[3].xz;
        #else
          vDisc = (modelMatrix * vec4(transformed, 1.)).xz;
        #endif`), e.fragmentShader = `varying vec2 vDisc;
${e.fragmentShader}`.replace("#include <clipping_planes_fragment>", `if (distance(vDisc, vec2(${x.x.toFixed(1)}, ${x.z.toFixed(1)})) > ${S.toFixed(1)}) discard;
#include <clipping_planes_fragment>`);
	}, e.customProgramCacheKey = () => `disc-${t}`, e), N = (e, t = !1) => M(new g({
		color: e,
		roughness: 1,
		side: t ? 2 : 0
	}), t), p = N(0xefe3cb), ut = N(0xd6c5a4), dt = N(0xe6d8bc), en = N(0xcbb996), tn = N(7833178, !0), nn = N(0xa98d65, !0), rn = N(5991240), an = N(7241560), u = new at({ color: 0xffe2a8 }), on = M(new g({
		color: 4169103,
		roughness: .35
	})), sn = {
		cojin_oro: N(2300946),
		cojin_plata: N(0xc9471f),
		cojin_bronce: N(1409162),
		sala_sofa: N(0xfff8e8),
		sala_tapete: N(0xb99c70),
		sala_vela: u,
		carpa_foco: u,
		bano_cuerpo: rn,
		bano_puerta: an,
		bano_base: N(3090974),
		carpa_lona: M(new g({
			color: 0xf6ead0,
			roughness: 1,
			side: 2
		}))
	}, I = N(0x9c6f42), L = ae(lt, T.catalog, {
		shadows: !0,
		material: (e) => e === "agua" ? on : sn[e] ?? ([
			"madera",
			"sala_madera",
			"carpa_poste",
			"carpa_cuerda",
			"carpa_tapete"
		].includes(e) ? I : y(e) ? tn : b(e) ? nn : [
			"tierra",
			"tierra_baja",
			"selva_piso",
			"lote"
		].includes(e) ? ut : [
			"pista",
			"camino",
			"backstage"
		].includes(e) ? dt : e === "piedra" ? en : p),
		keep: (e, t, n) => !y(n) && !b(n) ? Math.hypot(e - x.x, t - x.z) < 90 : Math.hypot(e - x.x, t - x.z) < 19.8 && (!(e > -4 && e < 18 && t < -34 && t > -52.4) || n === "palma1" && t < -36.5 && t > -46)
	});
	k.add(L.group), L.group.traverse((e) => {
		e instanceof R && (e.frustumCulled = !1, e.customDepthMaterial = M(new ot({
			depthPacking: te,
			side: 2
		}), !0));
	});
	let cn = N(3813409), ln = N(0xc9471f);
	k.add(le((e) => e === "speaker" ? cn : e === "tube" ? ln : e === "wood" ? I : p, !0));
	let h = new _(new D(S, S, 1.6, 96, 1, !0).translate(0, -.82, 0), new g({
		color: 0xe6d8bc,
		roughness: 1
	}));
	h.position.copy(x), h.castShadow = h.receiveShadow = !0;
	let z = new _(new ee(S, 96).rotateX(-Math.PI / 2), new g({
		color: 0xd6c5a4,
		roughness: 1
	}));
	z.position.set(x.x, -.3, x.z), z.receiveShadow = !0;
	let B = new _(new nt(400, 400).rotateX(-Math.PI / 2), new m({
		color: 6112546,
		opacity: .38
	}));
	B.position.y = -1.64, B.receiveShadow = !0, k.add(h, z, B), k.add(new F(0xfffaf0, 0xcfae7c, 1.45));
	let V = new f(0xffe9c4, 2.3);
	V.position.set(-16, 34, -58), V.target.position.copy(x), V.castShadow = !0, V.shadow.mapSize.set(E ? 2048 : 4096, E ? 2048 : 4096), V.shadow.radius = 4, V.shadow.bias = -4e-4, V.shadow.normalBias = .03, Object.assign(V.shadow.camera, {
		left: -30,
		right: 30,
		top: 30,
		bottom: -30,
		near: 1,
		far: 110
	}), k.add(V, V.target);
	let H = new ne(1, 1, {
		samples: 4,
		type: P
	}), U = new r(A, H);
	U.addPass(new n(k, l));
	let W = [new d(1, 0), new d(0, 1)].map((e) => {
		let n = new t({
			uniforms: {
				tDiffuse: { value: null },
				uDir: { value: e },
				uSize: { value: new d(1, 1) },
				uFocus: { value: .5 },
				uBand: { value: .24 }
			},
			vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
			fragmentShader: "uniform sampler2D tDiffuse; uniform vec2 uDir, uSize; uniform float uFocus, uBand; varying vec2 vUv;\n        void main(){ float r = smoothstep(uBand, uBand + .42, abs(vUv.y - uFocus)) * uSize.y * .0062; vec4 c = vec4(0.); float w = 0.;\n          for (int i = -11; i <= 11; i++){ float k = exp(-float(i * i) / 46.); c += texture2D(tDiffuse, vUv + uDir * float(i) * r * .55 / uSize) * k; w += k; } gl_FragColor = c / w; }"
		});
		return U.addPass(n), n;
	});
	U.addPass(new i()), O.draw = () => U.render();
	let G = document.createElement("div");
	G.className = "c-shade", G.setAttribute("aria-hidden", "true");
	for (let [e, [t, n, r]] of [
		[
			-.06,
			-.12,
			.62
		],
		[
			.3,
			-.2,
			1.25
		],
		[
			-.1,
			.5,
			.08
		]
	].entries()) {
		let i = st(e);
		i.style.cssText = `left:${t * 100}%;top:${n * 100}%;--turn:${r}rad;animation-delay:${-e * 2.7}s`, G.append(i);
	}
	T.root.append(G);
	let K = new e(l, A.domElement);
	Object.assign(K, {
		enableDamping: !0,
		dampingFactor: .06,
		enablePan: !1,
		minPolarAngle: .35,
		maxPolarAngle: 1.2,
		autoRotate: !T.reducedMotion,
		autoRotateSpeed: .45,
		rotateSpeed: .7
	}), K.target = O.target, K.addEventListener("start", () => {
		K.autoRotate = !1, O.cancelFlight();
	}), O.own(() => K.dispose());
	let q = (e) => {
		let t = Math.tan(l.fov * Math.PI / 360) * 2 * ((O.height - O.insets.bottom) / O.height);
		return Math.max(e / (t * O.freeAspect), e * .78 / t);
	}, un = () => {
		let e = de.clone().sub(C);
		return E && (e.y *= 1.9), e.normalize(), C.clone().addScaledVector(e, q(E ? 18.5 : 33));
	};
	O.onResize = () => {
		U.setPixelRatio(A.getPixelRatio()), U.setSize(O.width, O.height), W.forEach((e) => {
			e.uniforms.uSize.value.set(O.width, O.height), e.uniforms.uFocus.value = .5 + O.insets.bottom / O.height / 2;
		}), K.minDistance = q(9), K.maxDistance = q(46);
	};
	let J = ue(T, (e) => `${e}<em>${o(c(T.catalog, s(T.catalog, e)).price, T.locale, T.catalog.currency)}</em>`), Y = new et(T.root), X = /* @__PURE__ */ new Map(), Z = /* @__PURE__ */ new Map(), dn = new re(3.3, 1, 3.6).translate(0, -.5, 0), Q = new g({
		color: 0xefe3cb,
		roughness: 1
	});
	for (let e of T.catalog.tables) {
		let t = L.tables.get(e.id), n = new _(dn, Q);
		n.position.y = .05, n.castShadow = n.receiveShadow = !0, n.scale.y = .001, t.add(n), X.set(e.id, n), Z.set(e.id, {
			y: 0,
			v: 0
		}), Y.add(J.buttons.get(e.id), new v(e.position[0], 1.7, e.position[2]), e.id);
	}
	Y.add(tt(ct.stage), oe.clone().add(new v(0, 5.6, -1.8)));
	let $ = null;
	A.shadowMap.autoUpdate = !1, A.shadowMap.needsUpdate = !0;
	let er = new d(9, 9);
	O.frame((e) => {
		O.flying || K.update(e), j.value.set(l.position.x - x.x, l.position.z - x.z + 3).normalize(), (er.distanceTo(j.value) > .012 || [...Z.values()].some((e) => Math.abs(e.v) > .004)) && (er.copy(j.value), A.shadowMap.needsUpdate = !0);
		for (let [t, n] of Z) {
			let r = t === $ ? w : 0;
			if (T.reducedMotion) n.y = r;
			else {
				let t = e / 4;
				for (let e = 0; e < 4; e++) n.v += ((r - n.y) * 90 - n.v * 10) * t, n.y += n.v * t;
			}
			let i = L.tables.get(t);
			i.position.y = Math.max(0, n.y), X.get(t).scale.y = Math.max(.001, i.position.y + .04), X.get(t).visible = i.position.y > .01, Y.point(t).y = 1.7 + i.position.y;
		}
		W.forEach((t) => {
			t.uniforms.uBand.value = ie(t.uniforms.uBand.value, $ ? .13 : .26, 3, e);
		}), l.updateMatrixWorld(), Y.update(l, O.width, O.height);
	}), O.layout();
	let tr = (e) => O.flyTo(un(), C, e, 0);
	return tr(0), O.start(), T.onProgress(1), {
		select(e) {
			if (J.select(e), $ = e, !e) {
				tr(1.4);
				return;
			}
			K.autoRotate = !1;
			let t = new v(...s(T.catalog, e).position);
			t.y = w * .8;
			let n = l.position.clone().sub(O.target);
			n.y = Math.hypot(n.x, n.z) * .62, n.normalize(), O.flyTo(t.clone().addScaledVector(n, q(E ? 9.5 : 13)), t, 1.4, .04);
		},
		highlight: J.highlight,
		setStates: J.setStates,
		layout: () => O.layout(),
		destroy() {
			Q.dispose(), H.dispose(), U.dispose(), O.destroy();
		}
	};
};
function st(e) {
	let t = document.createElement("canvas");
	t.width = 900, t.height = 460;
	let n = t.getContext("2d");
	n.filter = "blur(7px)", n.strokeStyle = n.fillStyle = "rgb(96,72,34)", n.lineCap = "round";
	let r = (e) => [40 + 800 * e, 90 + 40 * e + 210 * e * e];
	n.lineWidth = 7, n.beginPath();
	for (let e = 0; e <= 20; e++) {
		let [t, i] = r(e / 20);
		e ? n.lineTo(t, i) : n.moveTo(t, i);
	}
	n.stroke();
	for (let t = 2; t < 30; t++) for (let i of [-1, 1]) {
		let c = t / 30, [o, s] = r(c), a = Math.atan2(40 + 420 * c, 800) + i * (.95 - .45 * c) + Math.sin(t * 2.1 + e) * .06, D = 210 * Math.sin(Math.PI * (.2 + .72 * c)), F = o + Math.cos(a) * D, d = s + Math.sin(a) * D + 20, f = -Math.sin(a) * 9, P = Math.cos(a) * 9, m = o + Math.cos(a) * D * .45, R = s + Math.sin(a) * D * .45;
		n.beginPath(), n.moveTo(o, s), n.quadraticCurveTo(m + f, R + P, F, d), n.quadraticCurveTo(m - f, R - P, o, s), n.fill();
	}
	return t;
}
export { T as default };
