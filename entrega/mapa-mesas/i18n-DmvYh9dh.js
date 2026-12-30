// src/core/catalog.ts
function e(e, t) {
	let n = e.tables.find((e) => e.id === t);
	if (!n) throw Error(`Mesa desconocida: ${t}`);
	return n;
}
function t(e, t) {
	let n = e.tiers.find((e) => e.id === t.tier);
	if (!n) throw Error(`Tarifa desconocida: ${t.tier}`);
	return n;
}
var n = (e, t) => e[t] ?? "available";
function r(n, r) {
	let { price: i } = t(n, e(n, r)), a = Math.round(i * n.serviceFee);
	return {
		tableId: r,
		price: i,
		fee: a,
		total: i + a,
		currency: n.currency
	};
}
function i(e, t, n = "MXN") {
	let r = String(Math.round(e)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
	return t === "es" ? `$${r}\xA0${n}` : n === "MXN" ? `MX$${r}` : `${n}\xA0${r}`;
}
var a = (e, t) => t ? `≈\xA0US$${String(Math.round(e * t)).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}` : "";
function o(e, t, r, i) {
	let a = e.tables.length, o = e.tables.findIndex((e) => e.id === r);
	for (let r = 1; r <= a; r++) {
		let s = e.tables[((o + i * r) % a + a) % a];
		if (n(t, s.id) === "available") return s.id;
	}
	return r;
}
// src/core/i18n.ts
var s = {
	title: "Elige tu mesa",
	intro: "8 mesas en el backstage, detrás de la cabina.",
	people: "personas",
	credit: "de consumo incluido",
	table: "Mesa",
	row: "Fila",
	rowFirst: "1, junto a la cabina",
	each: "por persona",
	capacity: "Lugares",
	included: "Consumo incluido",
	price: "Precio",
	fee: "Cargo por servicio",
	total: "Total",
	reserve: "Reservar mesa",
	all: "Ver las 8 mesas",
	prev: "Mesa anterior",
	next: "Mesa siguiente",
	available: "Disponible",
	held: "Apartada",
	sold: "Vendida",
	soldMsg: "Esta mesa ya se vendió. Elige otra.",
	heldMsg: "Alguien está apartando esta mesa. Si no paga, se libera.",
	loading: "Preparando el mapa",
	failed: "Tu navegador no pudo abrir el mapa 3D. Puedes elegir tu mesa en la lista.",
	stage: "Escenario",
	greenroom: "Greenroom",
	cenote: "Cenote",
	overview: "Ver desde arriba",
	seat: "Ver desde la mesa",
	look: "Arrastra para mirar alrededor",
	orbit: "Arrastra para girar",
	stops: [
		"Cenote",
		"Pista",
		"Escenario",
		"Backstage",
		"Tu mesa"
	],
	walk: "Recorrido",
	play: "Recorrer",
	pause: "Pausar"
}, c = {
	title: "Choose your table",
	intro: "8 backstage tables, right behind the DJ booth.",
	people: "guests",
	credit: "bar credit included",
	table: "Table",
	row: "Row",
	rowFirst: "1, next to the booth",
	each: "per guest",
	capacity: "Seats",
	included: "Bar credit included",
	price: "Price",
	fee: "Service fee",
	total: "Total",
	reserve: "Book table",
	all: "See all 8 tables",
	prev: "Previous table",
	next: "Next table",
	available: "Available",
	held: "On hold",
	sold: "Sold",
	soldMsg: "This table is sold. Choose another one.",
	heldMsg: "Someone is booking this table. If they do not pay, it opens again.",
	loading: "Preparing the map",
	failed: "Your browser could not open the 3D map. You can still choose your table from the list.",
	stage: "Stage",
	greenroom: "Greenroom",
	cenote: "Cenote",
	overview: "See from above",
	seat: "See from the table",
	look: "Drag to look around",
	orbit: "Drag to rotate",
	stops: [
		"Cenote",
		"Dance floor",
		"Stage",
		"Backstage",
		"Your table"
	],
	walk: "Walkthrough",
	play: "Walk",
	pause: "Pause"
}, l = (e) => e === "en" ? c : s;
export { r as a, t as c, o as i, a as n, n as o, i as r, e as s, l as t };
