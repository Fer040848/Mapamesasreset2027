import { t as e } from "./OrbitControls-Cwnnhuoz.js";
import { s as t, t as n } from "./i18n-DmvYh9dh.js";
import { Kt as r, Nt as u, Ot as o, a, bt as s, c, gt as l, i, j, n as f, qt as p, r as ee, t as te, u as ne, v as m, w, y } from "./shared-Bef6mzoW.js";
import { i as re, n as ie, r as ae } from "./venue-Bez-Cf-L.js";
// src/themes/luciernagas/index.ts
var _ = new p(8, .6, -36), oe = new p(29, 19, -63), se = 38, ce = 122;
function le(e, t) {
	let n = (e.index ? e.toNonIndexed() : e).attributes.position, r = n.count / 3, u = new Float32Array(r), o = new p(), a = new p(), s = new p(), c = 0;
	for (let e = 0; e < r; e++) o.fromBufferAttribute(n, e * 3), a.fromBufferAttribute(n, e * 3 + 1).sub(o), s.fromBufferAttribute(n, e * 3 + 2).sub(o), c += a.cross(s).length() / 2, u[e] = c;
	return {
		area: c,
		sample(e) {
			let l = t() * c, i = 0, j = r - 1;
			for (; i < j;) {
				let e = i + j >> 1;
				u[e] < l ? i = e + 1 : j = e;
			}
			let f = t(), p = t();
			return f + p > 1 && (f = 1 - f, p = 1 - p), o.fromBufferAttribute(n, i * 3), a.fromBufferAttribute(n, i * 3 + 1).sub(o), s.fromBufferAttribute(n, i * 3 + 2).sub(o), e.copy(o).addScaledVector(a, f).addScaledVector(s, p);
		}
	};
}
var v = async (v) => {
	let ue = n(v.locale), g = matchMedia("(max-width: 820px)").matches, b = function(e) {
		return () => {
			e = e + 0x6d2b79f5 | 0;
			let t = Math.imul(e ^ e >>> 15, 1 | e);
			return (((t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t) ^ t >>> 14) >>> 0) / 4294967296;
		};
	}(2027), x = await re(v.asset("models/venue.glb"), v.asset("models/servicios.glb"), v.catalog, (e) => v.onProgress(e * .7)), S = new l(38, 1, .5, 300), C = new i({
		root: v.root,
		camera: S,
		reducedMotion: v.reducedMotion,
		insets: v.insets,
		maxPixelRatio: g ? 1.5 : 1.75
	}), { scene: h, renderer: T } = C;
	h.background = new w(264710);
	let E = g ? 9e4 : 27e4, de = [], et = [], tt = [], D = new p(), O = new w(), nt = (e, t, n, r = 0) => {
		O.setHex(e).multiplyScalar(.75 + b() * .4), de.push(D.x + (b() - .5) * r, D.y + (b() - .5) * r, D.z + (b() - .5) * r), et.push(O.r, O.g, O.b), tt.push(t, n, b());
	}, k = (e, t, n, r, u) => {
		let o = e.map((e) => ({
			part: e,
			s: le(e.geometry, b)
		})), a = o.reduce((e, t) => e + t.s.area * (t.part.instances?.length ?? 1), 0);
		for (let { part: e, s } of o) {
			let o = e.instances?.length ?? 1, c = Math.round(t * s.area * o / a), l = c * 30;
			for (; c > 0 && l-- > 0;) s.sample(D), e.instances && D.applyMatrix4(e.instances[Math.floor(b() * o)]), u(D) && (nt(n(e.role), e.table ? v.catalog.tables.findIndex((t) => t.id === e.table) : -1, r), c--);
		}
	}, A = (e) => Math.hypot(e.x - 8, e.z + 30) < se, d = (e) => x.parts.filter((t) => !t.table && e.includes(t.role)), M = x.parts.filter((e) => e.instances).map((e) => ({
		...e,
		instances: e.instances.filter((t) => {
			let n = t.elements[12], r = t.elements[14];
			return Math.hypot(n - 8, r + 34) < (e.role === "palma1" ? 19 : 27) && (e.role === "palma1" ? !(n > 2 && n < 11 && r > -30) : !(n > -3 && n < 18 && r < -34.5 && r > -49.5) && !(n > 13 && r < -44) && !(n > 2 && n < 12 && r > -27));
		})
	})).filter((e) => e.instances.length);
	k(M.filter((e) => e.role === "palma1"), E * .09, () => 0xa6c452, .85, A), k(M.filter((e) => ie(e.role) && e.role !== "palma1"), E * .36, (e) => e === "palma1" ? 9416778 : e === "palma0" ? 6068812 : 4160840, .9, A), k(M.filter((e) => ae(e.role)), E * .045, () => 9074e3, .8, A), k(d([
		"tierra",
		"tierra_baja",
		"selva_piso",
		"lote"
	]), E * .06, () => 3099188, .75, A), k(d([
		"pista",
		"camino",
		"backstage"
	]), E * .05, () => 7304536, .75, A), k(d(["agua"]), E * .05, () => 4173461, 1, A), k(x.parts.filter((e) => !e.table && !e.instances && [
		"piedra",
		"madera",
		"lona",
		"blanco",
		"azul_bano",
		"valla",
		"rojo",
		"vip",
		"gris",
		"naranja"
	].includes(e.role) || !e.table && !e.instances && /^(carpa|bano)_/.test(e.role)), E * .08, (e) => e === "lona" || e === "carpa_lona" ? 0xf0cf96 : e === "carpa_foco" ? 0xffe0a0 : e.startsWith("bano_") ? 7314034 : 9278592, .8, A);
	let rt = /* @__PURE__ */ new Map([
		["oro", 0xfff3dc],
		["plata", 0xff5a2e],
		["bronce", 2278614]
	]);
	v.catalog.tables.forEach((e) => k(x.parts.filter((t) => t.table === e.id && t.role !== "sala_tapete"), E * .23 / v.catalog.tables.length, (t) => t.startsWith("cojin") ? rt.get(e.tier) ?? 0xffffff : t === "sala_madera" ? 0xc48a52 : t === "sala_vela" ? 0xffc46a : 0xf2e8d8, 1.05, () => !0));
	let it = {
		deck: 7041116,
		truss: 0xffdfa8,
		metal: 8817272,
		speaker: 6054739,
		wood: 0xc48a52,
		tube: 0xffa04a
	}, N = ne(), at = {
		deck: .2,
		truss: .36,
		metal: .08,
		speaker: .12,
		wood: .06,
		tube: .18
	};
	for (let e of Object.keys(N)) {
		let t = le(N[e], b), n = E * .12 * at[e];
		for (let r = 0; r < n; r++) t.sample(D), nt(it[e], -1, e === "tube" ? 1.5 : 1);
		N[e].dispose();
	}
	x.parts.forEach((e) => e.geometry.dispose()), v.onProgress(.95);
	let P = new y();
	P.setAttribute("position", new j(de, 3)), P.setAttribute("aColor", new j(et, 3)), P.setAttribute("aMeta", new j(tt, 3));
	let F = v.catalog.tables.map(() => 0), I = {
		uTime: { value: 0 },
		uIn: { value: +!!v.reducedMotion },
		uSize: { value: 1 },
		uPick: { value: 0 },
		uMotion: { value: +!v.reducedMotion },
		uFocus: { value: F },
		uStage: { value: c.clone().add(new p(0, 0, -1.8)) },
		uRay0: { value: new p(0, -99, 0) },
		uRay: { value: new p(0, 1, 0) },
		uPush: { value: 0 }
	}, L = v.catalog.tables.length, ot = new u({
		uniforms: I,
		transparent: !0,
		depthWrite: !1,
		blending: 1,
		vertexShader: `attribute vec3 aColor, aMeta; uniform float uTime, uIn, uSize, uPick, uMotion, uPush; uniform float uFocus[${L}]; uniform vec3 uStage, uRay0, uRay; varying vec3 vColor; varying float vAlpha;
      vec3 hash(float n){ return fract(sin(vec3(n, n + 1.7, n + 4.1) * vec3(43758.5, 22578.1, 19642.3))) - .5; }
      void main(){
        float rnd = aMeta.z, table = aMeta.x; vec3 p = position, h = hash(rnd * 917. + p.x * 3.1 + p.z);
        float focus = 0.; for (int i = 0; i < ${L}; i++) if (abs(table - float(i)) < .5) focus = uFocus[i];
        // Armado: cada punto sale disperso y llega a su sitio, primero la cabina y al final lo más lejano.
        float d = distance(p.xz, uStage.xz), k = clamp(uIn * 2.1 - d * .022 - rnd * .35, 0., 1.); k = 1. - pow(1. - k, 3.);
        p = mix(p + h * vec3(30., 26., 30.) + vec3(0., 9., 0.), p, k);
        // Onda de la música: un anillo por compás que nace en el escenario.
        float beat = uTime * ${(ce / 60 / 4).toFixed(5)}, ring = fract(beat - d * .028), pulse = pow(1. - ring, 9.) * smoothstep(${se.toFixed(1)}, 6., d) * uMotion * k;
        p.y += pulse * .55 * (1. - focus);
        // La mesa elegida se condensa; el resto se afloja.
        p += h * (table >= 0. ? .03 : .1) * (1. - focus) * (1. + uPick * .5) + sin(uTime * .7 + rnd * 40.) * h * .1 * uMotion * (1. - focus);
        // El puntero abre un hueco.
        vec3 w = p - uRay0, away = w - uRay * dot(w, uRay); float r = length(away); p += normalize(away + 1e-4) * smoothstep(2.1, 0., r) * 1.1 * uPush * (1. - focus);
        vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(aMeta.y * uSize * (1. + focus * .5 + pulse * .8) / -mv.z, 1.2, 7.);
        float dim = mix(1., table >= 0. ? .5 : .32, uPick * (1. - focus));
        vColor = aColor * (1. + pulse * 1.5 + focus * .5) * dim; vAlpha = mix(.0, 1., k) * mix(.92, 1., focus);
      }`,
		fragmentShader: "varying vec3 vColor; varying float vAlpha; void main(){ float d = length(gl_PointCoord - .5); if (d > .5) discard; gl_FragColor = vec4(vColor, vAlpha * smoothstep(.5, .36, d)); \n#include <colorspace_fragment>\n }"
	}), R = new s(P, ot);
	R.frustumCulled = !1, h.add(R);
	let z = g ? 130 : 260, B = new Float32Array(z * 3), st = new Float32Array(z * 2);
	for (let e = 0; e < z; e++) B.set([
		-12 + b() * 40,
		.6 + b() * 5.5,
		-54 + b() * 42
	], e * 3), st.set([b(), b()], e * 2);
	let V = new y();
	V.setAttribute("position", new m(B, 3)), V.setAttribute("aSeed", new m(st, 2));
	let H = {
		uTime: I.uTime,
		uMotion: I.uMotion,
		uSize: I.uSize,
		uGoal: { value: new p(8, 1, -40) },
		uCall: { value: 0 }
	}, U = new s(V, new u({
		uniforms: H,
		transparent: !0,
		depthWrite: !1,
		blending: 2,
		vertexShader: "attribute vec2 aSeed; uniform float uTime, uMotion, uSize, uCall; uniform vec3 uGoal; varying float vLight;\n      void main(){ float s = aSeed.x * 6.283, t = uTime * uMotion * (.5 + aSeed.y * .6);\n        vec3 p = position + vec3(sin(t * .7 + s * 3.), sin(t * .9 + s * 5.) * .6, cos(t * .6 + s * 7.)) * 1.3;\n        float a = s * 9. + t * .9, r = 1.3 + aSeed.y * 1.5; vec3 ring = uGoal + vec3(cos(a) * r, .15 + aSeed.x * 2.4 + sin(t + s) * .25, sin(a) * r);\n        p = mix(p, ring, smoothstep(aSeed.y * .45, aSeed.y * .45 + .55, uCall) * step(aSeed.x, .62));\n        vLight = .3 + .7 * pow(.5 + .5 * sin(t * 2.2 + s * 11.), 2.); vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(uSize * 5.2 / -mv.z, 5., 34.); }",
		fragmentShader: "varying float vLight; void main(){ float d = length(gl_PointCoord - .5) * 2.; float core = smoothstep(.28, .0, d), halo = pow(max(0., 1. - d), 2.6); gl_FragColor = vec4((vec3(1., .97, .72) * core + vec3(.86, .92, .28) * halo * .7) * vLight, 1.); }"
	}));
	U.frustumCulled = !1, U.renderOrder = 4, h.add(U);
	let W = null, G = new e(S, T.domElement);
	Object.assign(G, {
		enableDamping: !0,
		dampingFactor: .05,
		enablePan: !1,
		minPolarAngle: .3,
		maxPolarAngle: 1.42,
		autoRotate: !v.reducedMotion,
		autoRotateSpeed: .35,
		rotateSpeed: .6
	}), G.target = C.target, G.addEventListener("start", () => {
		G.autoRotate = !1, C.cancelFlight();
	}), C.own(() => G.dispose());
	let K = (e) => {
		let t = Math.tan(S.fov * Math.PI / 360) * 2 * ((C.height - C.insets.bottom) / C.height);
		return Math.max(e / (t * C.freeAspect), e * .62 / t);
	};
	C.onResize = () => {
		I.uSize.value = C.height * T.getPixelRatio() * .115 * (g ? 1.25 : 1), G.minDistance = K(6), G.maxDistance = K(60);
	};
	let q = new r(), J = new o(), Y = 0, ct = (e) => {
		let t = T.domElement.getBoundingClientRect();
		q.set((e.clientX - t.left) / t.width * 2 - 1, -((e.clientY - t.top) / t.height) * 2 + 1), Y = 1;
	}, lt = () => {
		Y = 0;
	};
	T.domElement.addEventListener("pointermove", ct), T.domElement.addEventListener("pointerleave", lt), T.domElement.addEventListener("pointerup", (e) => {
		e.pointerType !== "mouse" && lt();
	});
	let X = f(v), Z = new ee(v.root);
	for (let e of v.catalog.tables) Z.add(X.buttons.get(e.id), new p(e.position[0], 1.7, e.position[2]), e.id);
	Z.add(te(ue.stage), c.clone().add(new p(0, 5.6, -1.8)));
	let Q = null;
	for (let [e, t] of X.buttons) t.addEventListener("pointerenter", () => {
		W = e;
	}), t.addEventListener("pointerleave", () => {
		W === e && (W = null);
	}), t.addEventListener("focus", () => {
		W = e;
	}), t.addEventListener("blur", () => {
		W === e && (W = null);
	});
	C.frame((e, n) => {
		let r = Q ?? W;
		if (r) {
			let e = t(v.catalog, r).position;
			H.uGoal.value.set(e[0], .3, e[2]);
		}
		H.uCall.value = v.reducedMotion ? +!!r : a(H.uCall.value, +!!r, 1.8, e), C.flying || G.update(e), I.uTime.value = n, I.uIn.value = Math.min(1.6, I.uIn.value + e / 2.6), v.catalog.tables.forEach((t, n) => {
			F[n] = a(F[n], +(t.id === Q), 4.5, e);
		}), I.uPick.value = a(I.uPick.value, +!!Q, 3.5, e), I.uPush.value = a(I.uPush.value, v.reducedMotion ? 0 : Y, 5, e), S.updateMatrixWorld(), J.setFromCamera(q, S), I.uRay0.value.copy(J.ray.origin), I.uRay.value.copy(J.ray.direction), Z.update(S, C.width, C.height), Z.show(I.uIn.value > .8);
	}), C.layout();
	let ut = () => {
		let e = oe.clone().sub(_);
		return g && (e.y *= 2.3), e.normalize(), _.clone().addScaledVector(e, K(g ? 21 : 36));
	}, $ = (e) => C.flyTo(ut(), _, e, 0);
	return $(0), v.reducedMotion || (S.position.multiplyScalar(1.12), $(3)), C.start(), v.onProgress(1), {
		select(e) {
			if (X.select(e), Q = e, !e) {
				$(1.8);
				return;
			}
			G.autoRotate = !1;
			let n = new p(...t(v.catalog, e).position);
			n.y = .7;
			let r = n.clone().sub(c);
			r.y = 0, r.normalize(), r.x += .35, r.y = .62, r.normalize(), C.flyTo(n.clone().addScaledVector(r, K(g ? 8 : 10.5)), n, 1.8, .05);
		},
		highlight: X.highlight,
		setStates: X.setStates,
		layout: () => C.layout(),
		destroy() {
			C.destroy();
		}
	};
};
export { v as default };
