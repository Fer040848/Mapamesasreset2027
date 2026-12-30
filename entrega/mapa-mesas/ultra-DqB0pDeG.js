import { At as e, Ht as t, J as n, Mt as r, Rt as i, a, at as o, c, gt as s, it as l, n as ee, p as te, qt as ne, t as re, w as ie } from "./shared-Bef6mzoW.js";
import { t as ae } from "./i18n-DmvYh9dh.js";
// src/themes/ultra/camera.ts
var u = {
	target: [
		8,
		38.6,
		.4
	],
	radius: 29,
	height: 19,
	az0: 26,
	az1: 84,
	frames: 41,
	fov: 36,
	width: 1600,
	height_px: 1200
}, d = {
	eye: 1.35,
	back: 1.15,
	lookAt: [7, 29.8],
	lon: 100,
	latMin: -38,
	latMax: 52
}, f = (e, t) => [
	e[0] - t[0],
	e[1] - t[1],
	e[2] - t[2]
], p = (e, t) => e[0] * t[0] + e[1] * t[1] + e[2] * t[2], m = (e, t) => [
	e[1] * t[2] - e[2] * t[1],
	e[2] * t[0] - e[0] * t[2],
	e[0] * t[1] - e[1] * t[0]
], h = (e) => {
	let t = Math.hypot(...e);
	return [
		e[0] / t,
		e[1] / t,
		e[2] / t
	];
}, g = Math.PI / 180, oe = (e) => `themes/ultra/orbita-${String(e).padStart(2, "0")}.webp`;
function se(e, t) {
	let n = (u.az0 + (u.az1 - u.az0) * t / (u.frames - 1)) * g, r = u.target, i = [
		r[0] + Math.sin(n) * u.radius,
		r[1] + Math.cos(n) * u.radius,
		u.height
	], a = h(f([...r], i)), o = h(m(a, [
		0,
		0,
		1
	])), c = m(o, a), s = f([
		e[0],
		-e[2],
		e[1]
	], i), l = p(s, a), ee = 1 / Math.tan(u.fov / 2 * g);
	return [.5 + p(s, o) / l * ee * .5 * (u.height_px / u.width), .5 - p(s, c) / l * ee * .5];
}
function ce(e, t) {
	let n = {
		x0: 1,
		x1: 0,
		y0: 1,
		y1: 0
	};
	for (let [r, , i] of e) for (let [e, a, o] of [
		[
			-1.3,
			0,
			-1.4
		],
		[
			1.3,
			0,
			-1.4
		],
		[
			-1.3,
			0,
			1.4
		],
		[
			1.3,
			0,
			1.4
		],
		[
			0,
			2.4,
			0
		]
	]) {
		let [c, s] = se([
			r + e,
			a,
			i + o
		], t);
		n.x0 = Math.min(n.x0, c), n.x1 = Math.max(n.x1, c), n.y0 = Math.min(n.y0, s), n.y1 = Math.max(n.y1, s);
	}
	return n;
}
function le(e, t) {
	let n = e[0], r = -e[2] + d.back, i = (e, t) => Math.atan2(e - n, t - r), a = (i(t[0], -t[2]) - i(d.lookAt[0], d.lookAt[1])) / g;
	return a = (a + 540) % 360 - 180, {
		lon: a,
		lat: Math.atan2(t[1] - d.eye, Math.hypot(t[0] - n, -t[2] - r)) / g
	};
}
// src/themes/ultra/index.ts
var ue = (e) => new Promise((t, n) => {
	let r = new Image();
	r.decoding = "async", r.onload = () => r.decode().then(() => t(r), () => t(r)), r.onerror = () => n(/* @__PURE__ */ Error(`No se pudo cargar ${e}`)), r.src = e;
}), _ = async (v) => {
	let b = ae(v.locale), { root: M } = v, Z = Math.round((u.frames - 1) * .42), g = Array(u.frames);
	g[Z] = await ue(v.asset(oe(Z))), v.onProgress(.5);
	let _ = document.createElement("canvas"), f = document.createElement("div"), y = document.createElement("div"), p = document.createElement("div");
	_.className = "u-orbit", f.className = "u-pano", y.className = "sm-markers", p.className = "sm-tools u-tools", p.innerHTML = "<button type=\"button\" class=\"sm-tool sm-line\" hidden></button><p class=\"u-hint\"></p>";
	let x = p.querySelector("button"), S = p.querySelector("p");
	x.textContent = b.overview, S.textContent = b.orbit, M.append(_, f, y, p);
	let C = _.getContext("2d"), w = ee(v);
	for (let e of w.buttons.values()) y.append(e);
	let de = re(b.stage);
	y.append(de);
	let T = new te({ antialias: !0 });
	T.domElement.setAttribute("aria-hidden", "true"), f.append(T.domElement);
	let E = re(b.stage);
	E.classList.add("u-booth"), f.append(E);
	let D = new r();
	D.background = new ie(460293);
	let O = new s(60, 1, .1, 100), k = Math.PI / 180, A = new o({ toneMapped: !1 }), j = new i(20, 96, 48, (-90 - d.lon) * k, 2 * d.lon * k, (90 - d.latMax) * k, (d.latMax - d.latMin) * k);
	j.scale(-1, 1, 1);
	let m = new l(j, A);
	m.rotation.y = 0, D.add(m);
	let N = /* @__PURE__ */ new Map(), et = (r) => {
		let i = N.get(r);
		if (!i && (i = ue(v.asset(((e) => `themes/ultra/asiento-${e}.webp`)(r))).then((r) => {
			let i = new t(r);
			return i.colorSpace = e, i.anisotropy = 8, i.generateMipmaps = !1, i.minFilter = n, i.needsUpdate = !0, i;
		}), N.set(r, i), i.catch(() => N.delete(r)), N.size > 4)) {
			let [e, t] = N.entries().next().value;
			e !== r && (N.delete(e), t.then((e) => {
				A.map !== e && e.dispose();
			}, () => {}));
		}
		return i;
	}, P = Z, F = Z, I = 0, L = -4, R = 0, z = -4, B = null, V = null, H = 1, U = 1, tt = 1, W = 0, G = 0, K = {
		w: 1,
		h: 1
	}, q = !1, nt = 0, J = !0, rt = 0, it = 0, Y = !1, at = v.catalog.tables.map((e) => e.position), X = {
		w: 0,
		h: 0
	};
	for (let e = 0; e < u.frames; e++) {
		let t = ce(at, e);
		X.w = Math.max(X.w, t.x1 - t.x0), X.h = Math.max(X.h, t.y1 - t.y0);
	}
	function h() {
		H = M.clientWidth || 1, U = M.clientHeight || 1;
		let { right: e, bottom: t } = v.insets(), n = Math.min(devicePixelRatio, 2);
		K = {
			w: H - e,
			h: U - t
		}, _.width = H * n, _.height = U * n, C.setTransform(n, 0, 0, n, 0, 0), tt = Math.max(K.w / u.width, K.h / u.height_px, Math.min(K.w * .78 / (X.w * u.width), K.h * .7 / (X.h * u.height_px))), T.setPixelRatio(n), T.setSize(H, U, !1), O.aspect = H / U;
		let r = K.w / K.h, i = (r > 1 ? 78 : 62) * k, a = 2 * Math.atan(Math.tan(i / 2) / r), o = 2 * Math.atan(Math.tan(a / 2) * (U / K.h));
		O.fov = Math.min(o / k, 98), O.setViewOffset(H, U, e / 2, t / 2, H, U), O.updateProjectionMatrix(), J = !0;
	}
	function ot(e, t, n, r) {
		if (e >= n) return;
		let i = Math.min(t, e - 90), a = r ? C.createLinearGradient(i, 0, e, 0) : C.createLinearGradient(0, i, 0, e);
		a.addColorStop(0, "rgba(7,6,5,0)"), a.addColorStop(1, "rgba(7,6,5,1)"), C.fillStyle = a, r ? C.fillRect(i, 0, e - i + 1, U) : C.fillRect(0, i, H, e - i + 1);
	}
	function st() {
		let e = U / 2 / Math.tan(O.fov * k / 2), t = (t) => Math.atan(t / e) / k, n = t(K.h / 2) + .5;
		return {
			left: Math.min(0, t(K.w / 2) - d.lon + 1),
			right: Math.max(0, d.lon - t(H - K.w / 2) - 1),
			down: d.latMin + n,
			up: d.latMax - n
		};
	}
	let ct = (e) => {
		rt = requestAnimationFrame(ct);
		let t = Math.min(.05, (e - it) / 1e3);
		it = e, nt += t;
		let n = v.reducedMotion;
		if (B) {
			!q && !n && (R = Math.sin(nt * .22) * 9);
			let e = a(I, R, 7, t), r = a(L, z, 7, t);
			(Math.abs(e - I) + Math.abs(r - L) > .002 || J) && (I = e, L = r, function() {
				O.rotation.set(L * k, -I * k, 0, "YXZ"), T.render(D, O);
				let e = le(v.catalog.tables.find((e) => e.id === B).position, [
					c.x,
					5.6,
					c.z - 1.8
				]), t = new ne(Math.sin(e.lon * k) * Math.cos(e.lat * k), Math.sin(e.lat * k), -Math.cos(e.lon * k) * Math.cos(e.lat * k)).project(O);
				E.style.visibility = t.z > 1 ? "hidden" : "", E.style.transform = `translate(${((t.x + 1) / 2 * H).toFixed(1)}px, ${((1 - t.y) / 2 * U).toFixed(1)}px)`;
			}(), J = !1);
			return;
		}
		let r = a(P, Q ? F : Math.round(F), 9, t), i = Math.round(r) !== Math.round(P);
		P = Math.min(u.frames - 1, Math.max(0, r)), (i || J) && (function() {
			let e = function(e) {
				for (let t = 0; t < u.frames; t++) {
					if (g[e - t]) return e - t;
					if (g[e + t]) return e + t;
				}
				return Z;
			}(Math.round(P)), t = ce(at, e), n = function(e, t) {
				let n = tt;
				return W = Math.min(0, Math.max(K.w - u.width * n, K.w / 2 - e * u.width * n)), G = Math.min(0, Math.max(K.h - u.height_px * n, K.h / 2 - t * u.height_px * n)), n;
			}((t.x0 + t.x1) / 2, (t.y0 + t.y1) / 2), r = g[e];
			C.globalAlpha = 1, C.fillStyle = "#070605", C.fillRect(0, 0, H, U), C.drawImage(r, W, G, u.width * n, u.height_px * n), ot(W + u.width * n, K.w, H, !0), ot(G + u.height_px * n, K.h, U, !1);
			let i = (t, r) => {
				let [i, a] = se(r, e);
				t.style.transform = `translate(${(W + i * u.width * n).toFixed(1)}px, ${(G + a * u.height_px * n).toFixed(1)}px)`;
			};
			for (let e of v.catalog.tables) i(w.buttons.get(e.id), [
				e.position[0],
				1.5,
				e.position[2]
			]);
			let [a, o] = se([
				c.x,
				5.4,
				c.z - 1.8
			], e), s = W + a * u.width * n, l = Math.max(G + o * u.height_px * n, 44);
			de.style.transform = `translate(${s.toFixed(1)}px, ${l.toFixed(1)}px)`, de.style.visibility = s < 60 || s > H - 60 ? "hidden" : "";
		}(), J = !1);
	}, Q = !1, lt = 0, ut = 0, dt = (e) => {
		e.target.closest("button") || (Q = !0, q = !0, S.hidden = !0, lt = e.clientX, ut = e.clientY, M.setPointerCapture(e.pointerId), M.classList.add("is-dragging"), F = P);
	}, en = (e) => {
		if (!Q) return;
		let t = e.clientX - lt, n = e.clientY - ut;
		if (lt = e.clientX, ut = e.clientY, B) {
			let e = O.fov / U, r = st();
			R = Math.max(r.left, Math.min(r.right, R - t * e * 1.25)), z = Math.max(r.down, Math.min(r.up, z + n * e * 1.1));
		} else F = Math.max(0, Math.min(u.frames - 1, F - t / K.w * u.frames * 1.15));
	}, $ = () => {
		Q = !1, M.classList.remove("is-dragging");
	};
	async function tn(e) {
		if (V = e, x.hidden = e === null, S.textContent = e ? b.look : b.orbit, y.classList.toggle("is-off", e !== null), !e) M.classList.remove("is-seated"), B = null, q = !1, J = !0;
		else {
			M.classList.add("is-loading");
			try {
				let t = await et(e);
				if (Y || V !== e || B && !v.reducedMotion && (M.classList.add("is-switching"), await new Promise((e) => setTimeout(e, 260)), Y || V !== e)) return;
				A.map = t, A.needsUpdate = !0;
				let n = st(), r = Math.max(n.down, Math.min(n.up, -3));
				B = e, I = R = 0, L = z = r, q = !1, J = !0, nt = 0, M.classList.add("is-seated"), M.classList.remove("is-switching");
			} catch (t) {
				console.error("[seat-map]", t), V === e && (M.classList.remove("is-seated", "is-switching"), y.classList.remove("is-off"), S.textContent = b.orbit, x.hidden = !0, B = null);
			} finally {
				V === e && M.classList.remove("is-loading");
			}
		}
	}
	M.addEventListener("pointerdown", dt), M.addEventListener("pointermove", en), M.addEventListener("pointerup", $), M.addEventListener("pointercancel", $), x.addEventListener("click", () => v.requestSelect(null)), h();
	let nn = [...Array(u.frames).keys()].filter((e) => e !== Z).sort((e, t) => Math.abs(e - Z) - Math.abs(t - Z));
	(async () => {
		for (let e = 0; e < nn.length && !Y; e += 4) await Promise.allSettled(nn.slice(e, e + 4).map(async (e) => {
			g[e] = await ue(v.asset(oe(e))), J = !0;
		}));
	})(), it = performance.now(), rt = requestAnimationFrame(ct);
	let rn = new ResizeObserver(h);
	return rn.observe(M), v.onProgress(1), {
		select(e) {
			w.select(e), tn(e);
		},
		highlight: w.highlight,
		setStates: w.setStates,
		layout: h,
		destroy() {
			Y = !0, cancelAnimationFrame(rt), rn.disconnect(), M.removeEventListener("pointerdown", dt), M.removeEventListener("pointermove", en), M.removeEventListener("pointerup", $), M.removeEventListener("pointercancel", $), N.forEach((e) => e.then((e) => e.dispose(), () => {})), j.dispose(), A.dispose(), T.dispose(), T.forceContextLoss();
		}
	};
};
export { _ as default };
