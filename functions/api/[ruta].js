// Disponibilidad y tipo de cambio de reset.ferchx.com, servidos desde el mismo dominio del mapa. Solo lectura y solo estas dos rutas.
const RUTAS = ['mesas', 'divisas'];

export async function onRequestGet({ params }) {
  if (!RUTAS.includes(params.ruta)) return new Response('No encontrado', { status: 404 });
  const r = await fetch(`https://reset.ferchx.com/api/${params.ruta}`);
  return new Response(r.body, { status: r.status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
}
