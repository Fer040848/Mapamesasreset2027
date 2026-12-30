import type { Locale } from '../src';

/** Idiomas de reset.ferchx.com. El mapa está en español e inglés: los demás ven inglés, pero Stripe y el correo sí salen en el suyo. */
const SITE = ['es', 'en', 'fr', 'it', 'de', 'pt', 'zh'];
const asked = new URLSearchParams(location.search).get('lang') ?? '';
export const siteLang = SITE.includes(asked) ? asked : 'es';
export const locale: Locale = siteLang === 'es' ? 'es' : 'en';

const es = {
  title: 'Mapa de mesas RESET 2027', styles: 'Estilos', demo: 'DEMO: mesas vendidas', credit: 'Diseño y código:', other: 'English',
  names: { iluminal: 'Iluminal', ultra: 'Ultrarrealista', recorrido: 'Recorrido', chukum: 'Chukum', luciernagas: 'Luciérnagas' },
  flyer: 'ILUMINAL presenta RESET, Intimate Festival. 5 de enero, Cenote Experience, Tulum.',
  table: 'Mesa', back: 'Volver al mapa', name: 'Nombre completo', email: 'Correo', phone: 'Teléfono', people: 'Personas', trap: 'Sitio web',
  terms: (l: string) => `Acepto los <a href="${l}/terminos/" target="_blank" rel="noopener">términos</a> y la <a href="${l}/privacidad/" target="_blank" rel="noopener">política de privacidad</a>.`,
  note: 'Pagas con tarjeta en la página segura de Stripe. Tu mesa queda apartada mientras pagas. Los dólares son aproximados.', offline: 'El pago funciona en el enlace publicado; en este archivo solo se muestra.',
  price: 'Precio', fee: 'Cargo por servicio', total: 'Total', opening: 'Abriendo Stripe…', pay: (m: string) => `Pagar ${m} con Stripe`,
  field: { nombre: 'Escribe tu nombre completo.', email: 'Revisa tu correo, por ejemplo nombre@correo.com.', telefono: 'Escribe tu teléfono con lada, mínimo 8 números.', personas: 'Elige cuántas personas son.', acepto: 'Para pagar, acepta los términos.' } as Record<string, string>,
  fail: {
    mesa_no_disponible: 'Alguien acaba de apartar esta mesa. Elige otra en el mapa.', demasiados_intentos: 'Hubo varios intentos seguidos. Espera una hora o escribe a contacto@ferchx.com.',
    pago_no_disponible: 'Stripe no abrió el pago y la mesa quedó libre. Inténtalo de nuevo.', proveedor_no_disponible: 'El pago con Stripe no está activo en este momento.',
  } as Record<string, string>,
  elsewhere: (u: string) => `No se pudo abrir el pago desde aquí. Puedes pagar esta mesa en <a href="${u}">reset.ferchx.com</a>.`,
};
const en: typeof es = {
  title: 'RESET 2027 table map', styles: 'Styles', demo: 'DEMO: sold tables', credit: 'Design and code:', other: 'Español',
  names: { iluminal: 'Iluminal', ultra: 'Ultra realistic', recorrido: 'Walkthrough', chukum: 'Chukum', luciernagas: 'Fireflies' },
  flyer: 'ILUMINAL presents RESET, Intimate Festival. January 5th, Cenote Experience, Tulum.',
  table: 'Table', back: 'Back to the map', name: 'Full name', email: 'Email', phone: 'Phone', people: 'Guests', trap: 'Website',
  terms: (l) => `I accept the <a href="${l}/terminos/#en" target="_blank" rel="noopener">terms</a> and the <a href="${l}/privacidad/#en" target="_blank" rel="noopener">privacy policy</a>.`,
  note: 'You pay by card on Stripe’s secure page. Your table is held while you pay. US dollar amounts are approximate.', offline: 'Payment works on the published link; this file only shows it.',
  price: 'Price', fee: 'Service fee', total: 'Total', opening: 'Opening Stripe…', pay: (m) => `Pay ${m} with Stripe`,
  field: { nombre: 'Enter your full name.', email: 'Check your email, for example name@email.com.', telefono: 'Enter your phone with country code, at least 8 digits.', personas: 'Choose how many guests.', acepto: 'To pay, accept the terms.' },
  fail: {
    mesa_no_disponible: 'Someone just took this table. Choose another one on the map.', demasiados_intentos: 'Too many attempts in a row. Wait an hour or write to contacto@ferchx.com.',
    pago_no_disponible: 'Stripe did not open the payment and the table is free again. Please try again.', proveedor_no_disponible: 'Stripe payments are not active right now.',
  },
  elsewhere: (u) => `We could not open the payment here. You can pay for this table at <a href="${u}">reset.ferchx.com</a>.`,
};
export const ui = locale === 'es' ? es : en;
