import { a as e, c, i as n, n as r, o, r as a, s, t } from "./i18n-DmvYh9dh.js";
var i = {
	currency: "MXN",
	serviceFee: .15,
	tiers: [
		{
			id: "oro",
			price: 1e5,
			credit: 85e3,
			capacity: 8,
			color: "#141414"
		},
		{
			id: "plata",
			price: 75e3,
			credit: 6e4,
			capacity: 6,
			color: "#eb4b23"
		},
		{
			id: "bronce",
			price: 5e4,
			credit: 35e3,
			capacity: 6,
			color: "#00a5c3"
		}
	],
	tables: [
		{
			id: "B1",
			tier: "oro",
			row: 1,
			position: [
				1,
				0,
				-37.7
			]
		},
		{
			id: "B2",
			tier: "oro",
			row: 1,
			position: [
				7,
				0,
				-37.7
			]
		},
		{
			id: "B3",
			tier: "plata",
			row: 1,
			position: [
				13,
				0,
				-37.7
			]
		},
		{
			id: "B4",
			tier: "plata",
			row: 2,
			position: [
				4,
				0,
				-41.4
			]
		},
		{
			id: "B5",
			tier: "plata",
			row: 2,
			position: [
				10,
				0,
				-41.4
			]
		},
		{
			id: "B6",
			tier: "plata",
			row: 2,
			position: [
				16,
				0,
				-41.4
			]
		},
		{
			id: "B7",
			tier: "bronce",
			row: 3,
			position: [
				7,
				0,
				-45.1
			]
		},
		{
			id: "B8",
			tier: "bronce",
			row: 3,
			position: [
				13,
				0,
				-45.1
			]
		}
	]
};
// src/ui/SalesPanel.ts
function l(e, c = {}, ...n) {
	let r = document.createElement(e);
	for (let [e, n] of Object.entries(c)) e.startsWith("on") ? r.addEventListener(e.slice(2), n) : n === !0 ? r.setAttribute(e, "") : n !== !1 && n != null && r.setAttribute(e, String(n));
	return r.append(...n.filter((e) => e !== null)), r;
}
var u = "<svg class=\"sm-fold\" viewBox=\"0 0 100 100\" preserveAspectRatio=\"none\" aria-hidden=\"true\"><path d=\"M100 0H15C2 17 25 28 21 47S1 78 11 100H100Z\"/><path d=\"M0 100V9C17 0 30 9 48 6S82 0 100 5V100Z\"/></svg>", d = "<svg viewBox=\"0 0 40 22\" aria-hidden=\"true\"><path d=\"M0 11H37M27 1.5 37 11 27 20.5\"/></svg>", f = class {
	o;
	el = l("aside", { class: "sm-panel" });
	body = l("div", { class: "sm-body" });
	t;
	selected = null;
	constructor(e) {
		this.o = e, this.t = t(e.locale), this.el.setAttribute("aria-label", this.t.title), this.el.innerHTML = u, this.el.append(this.body), this.render();
	}
	select(e) {
		e !== this.selected && (this.selected = e, this.render());
	}
	setStates(e) {
		this.o.states = e, this.render();
	}
	setUsdRate(e) {
		this.o.usdRate = e, this.render();
	}
	render() {
		let e = this.el.contains(document.activeElement);
		this.el.classList.toggle("is-detail", this.selected !== null), this.body.replaceChildren(this.selected ? this.detail(this.selected) : this.list()), e && this.el.querySelector("[data-focus]")?.focus({ preventScroll: !0 });
	}
	money(e) {
		return a(e, this.o.locale, this.o.catalog.currency);
	}
	usd(e) {
		let c = r(e, this.o.usdRate);
		return c ? l("span", { class: "sm-usd" }, c) : null;
	}
	list() {
		let { catalog: e, states: c } = this.o, n = this.t;
		return l("div", { class: "sm-list" }, l("h2", {
			tabindex: -1,
			"data-focus": !0
		}, n.title), l("p", { class: "sm-intro" }, n.intro), l("div", { class: "sm-tiers" }, ...e.tiers.map((r) => l("section", {
			class: "sm-tier",
			"data-tier": r.id,
			style: `--tier:${r.color}`,
			onpointerenter: () => this.o.onHighlight(r.id),
			onpointerleave: () => this.o.onHighlight(null),
			onfocusin: () => this.o.onHighlight(r.id),
			onfocusout: () => this.o.onHighlight(null)
		}, l("h3", {}, l("i", {
			class: "sm-drop",
			"aria-hidden": "true"
		}), this.money(r.price)), this.usd(r.price), l("p", {}, `${r.capacity} ${n.people}, ${this.money(r.credit)} ${n.credit}`), l("div", { class: "sm-ids" }, ...e.tables.filter((e) => e.tier === r.id).map((e) => {
			let r = o(c, e.id);
			return l("button", {
				type: "button",
				class: "sm-id sm-line",
				"data-status": r,
				"aria-label": `${n.table} ${e.id}, ${n[r]}`,
				onclick: () => this.o.onSelect(e.id)
			}, l("b", {}, e.id), r === "available" ? null : l("small", {}, n[r]));
		}))))));
	}
	detail(r) {
		let { catalog: a, states: t } = this.o, i = this.t, u = s(a, r), d = c(a, u), f = o(t, r), p = e(a, r), m = (e, c, n = "", r = null) => l("div", { class: n }, l("dt", {}, e), l("dd", {}, c, r)), h = (e, c, o) => {
			let s = l("button", {
				type: "button",
				class: "sm-step",
				"aria-label": c,
				onclick: () => this.o.onSelect(n(a, t, r, e))
			});
			return s.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${o}"/></svg>`, s;
		};
		return l("div", {
			class: "sm-card",
			style: `--tier:${d.color}`
		}, l("div", { class: "sm-card-top" }, l("button", {
			type: "button",
			class: "sm-back sm-line",
			onclick: () => this.o.onSelect(null)
		}, i.all), h(-1, i.prev, "M24 12H1M9 4 1 12l8 8"), h(1, i.next, "M0 12h23M15 4l8 8-8 8")), l("h2", {
			tabindex: -1,
			"data-focus": !0
		}, l("i", {
			class: "sm-drop",
			"aria-hidden": "true"
		}), `${i.table} ${r}`), l("p", { class: "sm-price" }, this.money(d.price), this.usd(d.price), l("small", {}, `${this.money(d.price / d.capacity)} ${i.each}`)), l("dl", {}, m(i.capacity, String(d.capacity)), m(i.included, this.money(d.credit)), m(i.row, u.row === 1 ? i.rowFirst : String(u.row), "sm-extra"), m(`${i.fee} (${Math.round(a.serviceFee * 100)}\xA0%)`, this.money(p.fee)), m(i.total, this.money(p.total), "sm-total", this.usd(p.total))), f === "available" ? this.reserve(p, `${i.reserve} ${r}`) : l("p", {
			class: "sm-status",
			role: "status"
		}, f === "sold" ? i.soldMsg : i.heldMsg));
	}
	reserve(e, c) {
		let n = l("button", {
			type: "button",
			class: "sm-cta sm-line",
			onclick: () => this.o.onReserve(e)
		}, c);
		return n.insertAdjacentHTML("beforeend", d), n;
	}
}, 
// src/index.ts
p = {
	iluminal: () => import("./iluminal-vd-U4NFg.js"),
	ultra: () => import("./ultra-DqB0pDeG.js"),
	recorrido: () => import("./recorrido-D1E9lizI.js"),
	chukum: () => import("./chukum-DkAQ1bTI.js"),
	luciernagas: () => import("./luciernagas-BRrnBRan.js")
}, m = Object.keys(p);
function h(c, n) {
	let r = n.catalog ?? i, o = n.locale ?? "es", a = t(o), l = (n.assetsBase ?? "/").replace(/\/?$/, "/"), u = n.states ?? {}, d = null, m = null, h = !1, g = document.createElement("div");
	g.className = "sm", g.dataset.theme = n.theme, g.lang = o;
	let _ = document.createElement("div");
	_.className = "sm-scene";
	let v = document.createElement("div");
	v.className = "sm-loader", v.setAttribute("role", "status"), v.innerHTML = "<p></p><div><i></i></div>", v.querySelector("p").textContent = a.loading;
	let y = v.querySelector("i"), b = (e) => {
		e !== null && s(r, e), e !== d && (d = e, g.classList.toggle("has-selection", e !== null), x.select(e), m?.layout(), m?.select(e), n.onSelect?.(e));
	}, x = new f({
		catalog: r,
		states: u,
		locale: o,
		usdRate: n.usdRate ?? null,
		onSelect: b,
		onHighlight: (e) => m?.highlight(e),
		onReserve: (c) => n.onReserve?.(e(r, c.tableId))
	});
	g.append(_, x.el, v), c.append(g), g.addEventListener("keydown", (e) => {
		e.key === "Escape" && d && b(null);
	});
	let S = () => {
		let e = g.getBoundingClientRect(), c = x.el.getBoundingClientRect();
		return c.width > e.width * .7 ? {
			right: 0,
			bottom: e.bottom - c.top
		} : {
			right: e.right - c.left,
			bottom: 0
		};
	};
	return p[n.theme]().then((e) => e.default({
		root: _,
		catalog: r,
		states: u,
		locale: o,
		insets: S,
		reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
		asset: n.resolveAsset ?? ((e) => l + e),
		requestSelect: b,
		onProgress: (e) => {
			y.style.transform = `scaleY(${e})`;
		}
	})).then((e) => {
		h ? e.destroy() : (m = e, m.setStates(u), d && m.select(d), g.classList.add("is-ready"));
	}).catch((e) => {
		console.error("[seat-map]", e), g.classList.add("is-failed"), v.querySelector("p").textContent = a.failed;
	}), {
		select: b,
		setStates(e) {
			u = e, x.setStates(e), m?.setStates(e);
		},
		setUsdRate(e) {
			x.setUsdRate(e);
		},
		destroy() {
			h = !0, m?.destroy(), g.remove();
		}
	};
}
export { m as THEME_IDS, h as createSeatMap, r as dollars, a as money, e as quote };
