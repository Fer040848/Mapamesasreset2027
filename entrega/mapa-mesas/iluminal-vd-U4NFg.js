import { t as e } from "./OrbitControls-Cwnnhuoz.js";
import { o as t, s, t as r } from "./i18n-DmvYh9dh.js";
import { At as i, F, Kt as o, Lt as v, N, Nt as l, O, Ot as d, Pt as ee, Rt as te, a, at as p, c, ct, gt as re, i as ie, it as h, l as ae, n as oe, qt as g, r as se, t as ce, vt as _, yt as le, zt as ue } from "./shared-Bef6mzoW.js";
import { i as de, n, r as et, t as tt } from "./venue-Bez-Cf-L.js";
// src/themes/iluminal/shaders.ts
var nt = "varying vec2 vP; uniform float uAspect; void main(){ vP = vec2(position.x * uAspect, position.y); gl_Position = vec4(position.xy, 1., 1.); }", rt = "\nvarying vec2 vP; uniform float uTime, uDive, uAspect, uTurn;\nfloat fold(vec2 p){\n  p = p * 1.45 + vec2(uTurn, 0.); float t = uTime * .06;\n  float a = sin(p.x * 1.15 + 1.5 * sin(p.y * .85 + t) + .5 * sin(p.y * 1.9 - t * 1.3));\n  float b = sin(p.x * .62 - p.y * .9 + 1.1 * sin(p.x * .7 + t * .8) + 2.);\n  return a * .85 + b * .7;\n}\nfloat hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }\nvec3 silk(vec2 p){\n  float e = .02, h = fold(p); vec3 n = normalize(vec3((h - fold(p + vec2(e, 0.))) / e * .55, (h - fold(p + vec2(0., e))) / e * .55, 1.));\n  float d = dot(n, normalize(vec3(-.5, .55, .67)));\n  // La sombra más honda se queda en un verde claro: así la tinta siempre supera 7:1 encima.\n  vec3 c = mix(vec3(.555, .695, .475), vec3(.80, .89, .71), smoothstep(.12, .78, d)); c = mix(c, vec3(.97, 1., .93), smoothstep(.76, .97, d));\n  return c;\n}\nfloat caustic(vec2 p){ float t = uTime * .22, s = 0.; for (int i = 0; i < 3; i++){ p += vec2(sin(p.y * 1.7 + t + float(i) * 2.1), cos(p.x * 1.5 - t * .8 + float(i))) * .42; s += pow(1. - abs(sin(p.x + p.y * .6)), 9.); } return s; }\nvec3 deep(vec2 p){\n  float y = p.y * .5 + .5; vec3 c = mix(vec3(.008, .03, .02), vec3(.05, .165, .115), smoothstep(0., 1.1, y));\n  c += vec3(.20, .42, .27) * caustic(p * 1.3) * .16 * smoothstep(.05, 1., y);\n  vec2 q = p * 3.2; q.y -= uTime * .35; vec2 id = floor(q), f = fract(q) - .5; float r = hash(id);\n  if (r > .87) { vec2 o = vec2(sin(uTime * .8 + r * 40.) * .16, 0.); float k = length(f - o), R = .03 + .05 * fract(r * 91.); c += vec3(.5, .8, .6) * smoothstep(.014, 0., abs(k - R)) * .55; }\n  return c;\n}\nvoid main(){\n  vec2 p = vP; float line = mix(-1.25, 1.35, uDive) + (sin(p.x * 3. + uTime * 1.4) * .02 + sin(p.x * 7. - uTime * 2.) * .008);\n  vec3 c = p.y < line ? deep(p) : silk(p);\n  c += vec3(.8, 1., .82) * smoothstep(.012, 0., abs(p.y - line)) * .8;\n  c += (hash(gl_FragCoord.xy + fract(uTime)) - .5) * .035;\n  gl_FragColor = vec4(c, 1.);\n}", it = "varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }", at = "\nvarying vec3 vW; uniform vec3 uCenter; uniform float uRadius, uLevel, uTime, uDive, uGlow, uSeed;\nvoid main(){\n  vec3 ro = (cameraPosition - uCenter) / uRadius, rd = normalize(vW - cameraPosition);\n  float b = dot(ro, rd), k = b * b - dot(ro, ro) + 1.; if (k < 0.) discard; float s = sqrt(k), t0 = -b - s, t1 = -b + s;\n  vec3 a = ro + rd * t0, z = ro + rd * t1, n = a; float level = uLevel * 2. - 1.;\n  float wave = .022 * sin(a.x * 5. + uTime * 1.7 + uSeed) + .014 * sin(a.z * 7. - uTime * 1.3); float h = level + wave * step(.02, uLevel);\n  // Tramo del rayo que cruza agua.\n  float tc = (h - ro.y) / (abs(rd.y) < 1e-4 ? 1e-4 : rd.y), len = 0.; bool inA = a.y < h, inZ = z.y < h;\n  if (inA && inZ) len = t1 - t0; else if (inA) len = tc - t0; else if (inZ) len = t1 - tc;\n  float view = max(0., dot(n, -rd)), fres = pow(1. - view, 2.6);\n  vec3 shallow = mix(vec3(.60, .80, .58), vec3(.10, .44, .30), uDive), dark = mix(vec3(.24, .47, .30), vec3(.02, .16, .11), uDive);\n  float body = 1. - exp(-len * 1.15); vec3 water = mix(shallow, dark, smoothstep(.2, 1.9, len));\n  vec4 c = vec4(water * body, body) * .78;\n  // Superficie: espejo claro y la línea del nivel, como en el flyer.\n  if (inA != inZ) { vec3 q = ro + rd * tc; float rim = length(q.xz) / max(.05, sqrt(1. - h * h)); float film = .20 + .55 * smoothstep(.93, .995, rim); vec3 sc = mix(vec3(.94, 1., .92), vec3(.66, .95, .72), uDive); c.rgb = mix(c.rgb, sc, film * (1. - c.a * .3)); c.a = max(c.a, film); }\n  float skin = smoothstep(.018, .0, abs(a.y - h)) * step(.02, uLevel); c.rgb += vec3(.95, 1., .94) * skin * .8; c.a = max(c.a, skin * .85);\n  // Orilla: el vidrio concentra lo oscuro arriba y la luz abajo.\n  vec3 edge = mix(vec3(.30, .47, .28), vec3(.98, 1., .95), smoothstep(-.1, -.9, n.y) + smoothstep(.55, .95, n.y) * .5); edge = mix(edge, vec3(.60, .92, .68), uDive * .7);\n  c.rgb = mix(c.rgb, edge, fres * .85); c.a = max(c.a, fres * .85 + .05);\n  // Ventana de luz arriba a la izquierda de quien mira: chica y suave, para no tapar la sala.\n  vec3 q1 = vec3(viewMatrix * vec4(n, 0.)); vec2 g = q1.xy - vec2(-.46, .60); g = mat2(.79, .61, -.61, .79) * g; float hi = smoothstep(1., .55, length(g * vec2(9., 5.))) * .85 + smoothstep(.10, .0, length(q1.xy - vec2(.55, -.58))) * .4;\n  c.rgb = mix(c.rgb, vec3(1.), min(1., hi)); c.a = max(c.a, min(1., hi));\n  float bottom = pow(max(0., -n.y), 5.) * step(.02, uLevel); c.rgb += vec3(.9, 1., .85) * bottom * .5;\n  c.rgb += vec3(1., .80, .48) * uGlow * (.10 + .35 * fres);\n  gl_FragColor = vec4(c.rgb, clamp(c.a, 0., 1.));\n}", ot = "varying vec2 vUv; uniform float uDive, uLevel; void main(){ vec2 p = vUv * 2. - 1.; float r = length(p); float sh = smoothstep(1., .25, r) * .42; float li = smoothstep(.5, 0., length(p - vec2(.12, .06))) * step(.02, uLevel);\n  vec3 c = mix(vec3(.10, .24, .13), vec3(0., .02, .012), uDive); vec3 g = mix(vec3(1., 1., .96), vec3(.55, .95, .65), uDive); float a = max(sh, li * .8); gl_FragColor = vec4(mix(c, g, li), a); }", 
// src/themes/iluminal/index.ts
y = new g(8, 1.6, -39.6), st = new g(23, 19, -72), b = 2.12, ne = {
	available: .5,
	held: .2,
	sold: 0
}, lt = async (j) => {
	let lt = r(j.locale), T = matchMedia("(max-width: 820px)").matches, ut = await de(j.asset("models/venue.glb"), j.asset("models/servicios.glb"), j.catalog, (e) => j.onProgress(e * .9)), C = new re(28, 1, 1, 220), w = new ie({
		root: j.root,
		camera: C,
		reducedMotion: j.reducedMotion,
		insets: j.insets,
		shadows: !0,
		maxPixelRatio: T ? 1.6 : 1.75
	}), { scene: x, renderer: E } = w;
	E.toneMapping = 0, E.outputColorSpace = i;
	let D = { value: 0 }, u = { value: 0 }, k = { value: 0 }, A = { value: 1 }, S = new h(new _(2, 2), new l({
		vertexShader: nt,
		fragmentShader: rt,
		uniforms: {
			uTime: D,
			uDive: u,
			uTurn: k,
			uAspect: A
		},
		depthTest: !1,
		depthWrite: !1
	}));
	S.frustumCulled = !1, S.renderOrder = -10, x.add(S);
	let M = (e, t = {}) => new ct({
		color: e,
		roughness: .85,
		...t
	}), m = M(0xe6eed8), dt = M(0xf3f5e6, { side: 2 }), P = M(0x9dba86), en = M(8365420, { side: 2 }), tn = M(0xb9c8a4), f = M(1848357), nn = M(5214058, { roughness: .15 }), rn = M(0xfbfbf0), I = M(0x9a7446), an = new p({ color: 0xfff0c4 }), on = {
		cojin_oro: M(1516315),
		cojin_plata: M(0xe0522c),
		cojin_bronce: M(1417388)
	}, sn = [
		"tierra",
		"tierra_baja",
		"selva_piso",
		"lote",
		"pista",
		"camino",
		"backstage",
		"asfalto",
		"raya",
		"valla",
		"contenedor",
		"gris",
		"rojo",
		"vip",
		"sofa_vip",
		"naranja",
		"lona",
		"blanco",
		"azul_bano",
		"carpa_tapete"
	], L = tt(ut, j.catalog, {
		shadows: !0,
		material: (e, t) => t.table ? on[e] ?? (e === "sala_madera" ? I : e === "sala_vela" ? an : e === "sala_tapete" ? P : rn) : sn.includes(e) ? null : e === "agua" ? nn : e === "carpa_lona" ? dt : e === "carpa_foco" || e === "bano_signo" || e === "bano_libre" ? an : e.startsWith("bano_") ? e === "bano_techo" ? m : e === "bano_puerta" ? P : f : n(e) ? en : et(e) || e === "madera" || e.startsWith("carpa_") ? tn : m,
		keep: (e, t, s) => n(s) || et(s) ? !(e > -3.5 && e < 18.6 && t < -34.4 && t > -52.5) && Math.hypot(e - 8, t + 34) < 34 && t > -34.5 && t < 0 && !(e > 4.5 && e < 9.5 && t > -26) && !(e > 13.5 && e < 26 && t < -28) : Math.hypot(e - 8, t + 38) < 24
	});
	x.add(L.group);
	let cn = M(0xe9f0dc), ln = new p({ color: 0xfff7da });
	x.add(ae((e) => e === "tube" ? ln : e === "speaker" || e === "deck" ? f : e === "wood" ? I : cn, !0));
	let R = new h(new _(160, 160).rotateX(-Math.PI / 2), new ee({
		color: 2115115,
		opacity: .34
	}));
	R.position.y = -.02, R.receiveShadow = !0, x.add(R);
	let z = new F(0xffffff, 0xb6cf9e, 2.1), B = new O(0xfffbe8, 1.9), V = new le(0xffb566, 0, 9, 1.4);
	B.position.set(-14, 30, -62), B.target.position.copy(y), B.castShadow = !0, B.shadow.mapSize.setScalar(2048), B.shadow.radius = 7, B.shadow.bias = -5e-4, B.shadow.normalBias = .04, Object.assign(B.shadow.camera, {
		left: -26,
		right: 26,
		top: 26,
		bottom: -26,
		near: 1,
		far: 90
	}), x.add(z, B, B.target, V), E.shadowMap.autoUpdate = !1, E.shadowMap.needsUpdate = !0;
	let un = new te(1, 48, 32), dn = new _(1, 1).rotateX(-Math.PI / 2), H = /* @__PURE__ */ new Map(), U = oe(j), W = new se(j.root);
	j.catalog.tables.forEach((e, t) => {
		let s = L.tables.get(e.id), r = new N(), i = new g(...e.position);
		r.position.copy(i), L.group.add(r), s.traverse((e) => {
			e.castShadow = !1, e.receiveShadow = !1;
		});
		let F = {
			uCenter: { value: new g() },
			uRadius: { value: b },
			uLevel: { value: ne.available },
			uTime: D,
			uDive: u,
			uGlow: { value: 0 },
			uSeed: { value: t * 1.7 }
		}, o = new h(un, new l({
			vertexShader: it,
			fragmentShader: at,
			uniforms: F,
			transparent: !0,
			depthWrite: !1
		}));
		o.scale.setScalar(b), o.position.y = b, o.renderOrder = 3;
		let v = new h(dn, new l({
			vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
			fragmentShader: ot,
			uniforms: {
				uDive: u,
				uLevel: F.uLevel
			},
			transparent: !0,
			depthWrite: !1
		}));
		v.scale.setScalar(b * 2.5), v.position.set(.5, .01, .3), v.renderOrder = 1, r.add(o, v), H.set(e.id, {
			group: r,
			uniforms: F,
			lounge: s,
			level: 0,
			grow: 1,
			seed: t * 1.7,
			base: i
		}), W.add(U.buttons.get(e.id), new g(i.x, 4.59, i.z), e.id);
	}), W.add(ce(lt.stage), c.clone().add(new g(0, 6, -1.8)));
	let G = new e(C, E.domElement);
	Object.assign(G, {
		enableDamping: !0,
		dampingFactor: .05,
		enablePan: !1,
		enableZoom: !0,
		minPolarAngle: .45,
		maxPolarAngle: 1.36,
		minAzimuthAngle: 1.7,
		maxAzimuthAngle: 3.9,
		rotateSpeed: .5
	}), G.minAzimuthAngle = -1e400, G.maxAzimuthAngle = 1e400, G.target = w.target, w.own(() => G.dispose());
	let K = j.reducedMotion;
	G.addEventListener("start", () => {
		K = !0, w.cancelFlight();
	});
	let q = (e) => {
		let t = Math.tan(C.fov * Math.PI / 360) * 2 * ((w.height - w.insets.bottom) / w.height);
		return Math.max(e / (t * w.freeAspect), e * .6 / t);
	}, er = () => {
		let e = st.clone().sub(y);
		return T && (e.y *= 1.75), e.normalize(), y.clone().addScaledVector(e, q(T ? 21 : 31));
	};
	w.onResize = () => {
		A.value = w.width / w.height, G.minDistance = q(5), G.maxDistance = q(44);
	};
	let J = null, Y = null, tr = j.states;
	for (let [e, t] of U.buttons) {
		let s = () => {
			Y = e;
		}, r = () => {
			Y === e && (Y = null);
		};
		t.addEventListener("pointerenter", s), t.addEventListener("pointerleave", r), t.addEventListener("focus", s), t.addEventListener("blur", r);
	}
	let nr = new d(), rr = new o(), ir = new v(), ar = new g(), or = 0, sr = 0, cr = (e) => {
		let t = E.domElement.getBoundingClientRect();
		rr.set((e.clientX - t.left) / t.width * 2 - 1, -((e.clientY - t.top) / t.height) * 2 + 1), nr.setFromCamera(rr, C);
		let s = null, r = 1e400;
		for (let [e, t] of H) if (ir.set(t.uniforms.uCenter.value, b), nr.ray.intersectSphere(ir, ar)) {
			let t = ar.distanceTo(C.position);
			t < r && (r = t, s = e);
		}
		return s;
	}, X = E.domElement;
	X.addEventListener("pointerdown", (e) => {
		or = e.clientX, sr = e.clientY;
	}), X.addEventListener("pointermove", (e) => {
		e.pointerType !== "mouse" || e.buttons || (Y = cr(e), X.style.cursor = Y ? "pointer" : "grab");
	}), X.addEventListener("pointerup", (e) => {
		if (Math.hypot(e.clientX - or, e.clientY - sr) > 6) return;
		let t = cr(e);
		t && j.requestSelect(t === J ? null : t);
	});
	let Z = new ue(), lr = new g(), Q = 0;
	w.frame((e, s) => {
		D.value = j.reducedMotion ? 4 : s, u.value = j.reducedMotion ? +!!J : a(u.value, +!!J, 2.6, e);
		let r = u.value;
		z.intensity = 2.1 - 1.35 * r, B.intensity = 1.9 - 1.35 * r, V.intensity = 26 * r, z.color.setRGB(1 - .35 * r, 1, 1 - .2 * r), R.material.opacity = .34 * (1 - r * .7), w.flying || (Q += e, !K && !J && (lr.copy(C.position).sub(w.target), Z.setFromVector3(lr), Z.theta += Math.cos(Q * .2) * .032 * e, C.position.setFromSpherical(Z).add(w.target)), G.update(e)), k.value = Math.atan2(C.position.x - y.x, C.position.z - y.z) * .8;
		for (let [r, i] of H) {
			let F = t(tr, r), o = r === J, v = r === Y || o, N = ne[F] + (v && F === "available" ? .07 : 0);
			i.level = j.reducedMotion ? N : a(i.level, N, 1.9, e), i.grow = j.reducedMotion ? 1 : a(i.grow, v && !o ? 1.07 : 1, 7, e);
			let l = j.reducedMotion ? 0 : Math.sin(s * .9 + i.seed) * .05, O = b * 2 * i.level;
			i.group.scale.setScalar(i.grow), i.uniforms.uLevel.value = i.level, i.uniforms.uRadius.value = b * i.grow, i.uniforms.uCenter.value.set(i.base.x, b * i.grow, i.base.z), i.uniforms.uGlow.value = a(i.uniforms.uGlow.value, o ? 1 : v ? .35 : 0, 5, e);
			let d = F === "sold" ? 0 : 1;
			i.lounge.visible = d > 0, i.lounge.position.y = O * i.grow + l + .02, i.lounge.rotation.y = j.reducedMotion ? 0 : Math.sin(s * .4 + i.seed) * .05, i.lounge.scale.setScalar(i.grow * (F === "held" ? .74 : .92)), o && V.position.set(i.base.x, O + 1.3, i.base.z);
		}
		C.updateMatrixWorld(), W.update(C, w.width, w.height);
	}), w.layout();
	let $ = (e) => {
		Q = 0, w.flyTo(er(), y, e, 0);
	};
	return $(0), w.start(), j.onProgress(1), {
		select(e) {
			if (U.select(e), J = e, j.root.classList.toggle("i-deep", e !== null), K = j.reducedMotion, !e) {
				$(2);
				return;
			}
			let t = new g(...s(j.catalog, e).position);
			t.y = b + (T ? .75 : .35);
			let r = t.clone().sub(c);
			r.y = 0, r.normalize(), r.y = .42, r.normalize(), w.flyTo(t.clone().addScaledVector(r, q(T ? 6.8 : 9)), t, 2, .02);
		},
		highlight: U.highlight,
		setStates(e) {
			tr = e, U.setStates(e);
		},
		layout: () => w.layout(),
		destroy() {
			w.destroy();
		}
	};
};
export { lt as default };
