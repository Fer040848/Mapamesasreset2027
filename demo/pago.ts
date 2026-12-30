import { dollars, money, type ReserveRequest, type TableId, type TableStates } from '../src';
import { locale, siteLang, ui } from './idioma';
import flyer from './marca/flyer.webp';

/**
 * Ventana de pago con la imagen de ILUMINAL. No maneja tarjetas ni llaves: manda los datos a la API del evento (la de reset.ferchx.com),
 * que aparta la mesa, calcula el total en el servidor y devuelve la página de cobro de Stripe.
 */
const PAGAR = 'https://reset.ferchx.com/api/pagar', LEGAL = 'https://reset.ferchx.com/legal', online = location.protocol.startsWith('http');
const STATE: Record<string, TableStates[TableId]> = { disponible: 'available', apartada: 'held', vendida: 'sold' };

/** Disponibilidad real. Si la API no responde se devuelve null y el mapa sigue como estaba. */
export async function liveStates(): Promise<TableStates | null> {
  if (!online) return null;
  try {
    const r = await fetch('/api/mesas', { cache: 'no-store' }); if (!r.ok) return null;
    const j = (await r.json()) as { mesas?: Array<{ id: TableId; estado: string }> };
    return Object.fromEntries((j.mesas ?? []).map((m) => [m.id, STATE[m.estado] ?? 'held'])) as TableStates;
  } catch { return null; }
}

/** Dólares por peso, el mismo dato que usa reset.ferchx.com. Si no responde, se muestran solo pesos. */
export async function usdRate(): Promise<number | null> {
  if (!online) return null;
  try { return Number(((await (await fetch('/api/divisas')).json()) as { tasas?: { USD?: number } }).tasas?.USD) || null; } catch { return null; }
}

export function createCheckout(onStates: (s: TableStates) => void) {
  const dialog = document.createElement('dialog'); dialog.className = 'p-dialog'; dialog.setAttribute('aria-labelledby', 'p-title');
  dialog.innerHTML = `
    <img class="p-flyer" src="${flyer}" width="900" height="1600" alt="${ui.flyer}">
    <form novalidate>
      <header><h2 id="p-title"></h2><button type="button" class="p-back">${ui.back}</button></header><dl></dl>
      <div class="p-fields">
        <label>${ui.name}<input name="nombre" autocomplete="name" maxlength="80"></label>
        <label>${ui.email}<input name="email" type="email" autocomplete="email" inputmode="email" maxlength="120"></label>
        <label>${ui.phone}<input name="telefono" type="tel" autocomplete="tel" inputmode="tel" maxlength="30"></label>
        <label>${ui.people}<select name="personas"></select></label>
        <label class="p-trap" aria-hidden="true">${ui.trap}<input name="sitio_web" tabindex="-1" autocomplete="off"></label>
      </div>
      <label class="p-terms"><input type="checkbox" name="acepto"><span>${ui.terms(LEGAL)}</span></label>
      <p class="p-error" role="alert"></p>
      <button type="submit" class="p-pay"></button>
      <p class="p-note">${online ? ui.note : ui.offline}</p>
    </form>`;
  document.body.append(dialog);
  const $ = <T extends Element>(s: string) => dialog.querySelector<T>(s)!;
  const form = $<HTMLFormElement>('form'), pay = $<HTMLButtonElement>('.p-pay'), error = $<HTMLElement>('.p-error'), people = $<HTMLSelectElement>('select');
  let request: ReserveRequest | null = null, busy = false, rate: number | null = null;
  const field = (n: string) => form.elements.namedItem(n) as HTMLInputElement;
  const label = () => { pay.textContent = busy ? ui.opening : ui.pay(money(request!.total, locale, request!.currency)); pay.disabled = busy || !online; };
  function mark(names: string[]) {
    for (const n of Object.keys(ui.field)) { const bad = names.includes(n); field(n).toggleAttribute('aria-invalid', bad); if (bad) field(n).setAttribute('aria-invalid', 'true'); }
    error.textContent = names.map((n) => ui.field[n]).join(' '); if (names[0]) field(names[0]).focus();
  }

  /** Salida segura: si el pago no abre aquí, la misma mesa se paga en la página del evento. */
  const other = () => { error.innerHTML = ui.elsewhere(`https://reset.ferchx.com/${siteLang === 'en' ? '' : `${siteLang}/`}#mesas`); };

  form.addEventListener('submit', async (e) => {
    e.preventDefault(); if (busy || !request || !online) return;
    const v = (n: string) => field(n).value.trim(), digits = v('telefono').replace(/\D/g, '');
    const bad = [v('nombre').length < 2 && 'nombre', !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email')) && 'email', (digits.length < 8 || !/^[+\d\s\-()]+$/.test(v('telefono'))) && 'telefono', !people.value && 'personas', !field('acepto').checked && 'acepto'].filter((x): x is string => !!x);
    mark(bad); if (bad.length) return;
    busy = true; label();
    try {
      const r = await fetch(PAGAR, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mesa: request.tableId, proveedor: 'stripe', nombre: v('nombre'), email: v('email'), telefono: v('telefono'), personas: Number(people.value), extra_vip: 0, notas: '', idioma: siteLang, acepto: true, sitio_web: field('sitio_web').value }) });
      const j = (await r.json().catch(() => ({}))) as { ok?: boolean; url?: string; error?: string; campos?: Record<string, string> };
      if (j.ok && j.url?.startsWith('https://checkout.stripe.com/')) { location.assign(j.url); return; }
      busy = false; label();
      const names = Object.keys(j.campos ?? {}).filter((n) => ui.field[n]);
      if (names.length) mark(names); else if (ui.fail[j.error ?? '']) error.textContent = ui.fail[j.error!]!; else other();
      if (j.error === 'mesa_no_disponible') { const s = await liveStates(); if (s) onStates(s); }
    } catch { busy = false; label(); other(); }
  });
  $('.p-back').addEventListener('click', () => dialog.close());
  addEventListener('pageshow', (e) => { if (e.persisted) { busy = false; if (request) label(); } });   // regresó de Stripe con «atrás»

  return {
    setUsdRate(value: number | null) { rate = value; },
    open(r: ReserveRequest, seats: number) {
      request = r; busy = false; mark([]);
      $('h2').textContent = `${ui.table} ${r.tableId}`;
      $('dl').innerHTML = ([[ui.price, r.price], [ui.fee, r.fee], [ui.total, r.total]] as const).map(([k, n]) => `<div><dt>${k}</dt><dd>${money(n, locale, r.currency)}<small>${dollars(n, rate)}</small></dd></div>`).join('');
      people.innerHTML = Array.from({ length: seats }, (_, i) => `<option${i + 1 === seats ? ' selected' : ''}>${i + 1}</option>`).join('');
      label(); dialog.showModal(); form.scrollTop = 0;
    },
  };
}
