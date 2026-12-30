import type { Locale } from './types';

const es = {
  title: 'Elige tu mesa',
  intro: '8 mesas en el backstage, detrás de la cabina.',
  people: 'personas', credit: 'de consumo incluido', table: 'Mesa', row: 'Fila', rowFirst: '1, junto a la cabina',
  each: 'por persona', capacity: 'Lugares', included: 'Consumo incluido', price: 'Precio', fee: 'Cargo por servicio', total: 'Total',
  reserve: 'Reservar mesa', all: 'Ver las 8 mesas', prev: 'Mesa anterior', next: 'Mesa siguiente',
  available: 'Disponible', held: 'Apartada', sold: 'Vendida', soldMsg: 'Esta mesa ya se vendió. Elige otra.', heldMsg: 'Alguien está apartando esta mesa. Si no paga, se libera.',
  loading: 'Preparando el mapa', failed: 'Tu navegador no pudo abrir el mapa 3D. Puedes elegir tu mesa en la lista.',
  stage: 'Escenario', greenroom: 'Greenroom', cenote: 'Cenote', overview: 'Ver desde arriba', seat: 'Ver desde la mesa', look: 'Arrastra para mirar alrededor', orbit: 'Arrastra para girar',
  stops: ['Cenote', 'Pista', 'Escenario', 'Backstage', 'Tu mesa'], walk: 'Recorrido', play: 'Recorrer', pause: 'Pausar',
};
const en: typeof es = {
  title: 'Choose your table',
  intro: '8 backstage tables, right behind the DJ booth.',
  people: 'guests', credit: 'bar credit included', table: 'Table', row: 'Row', rowFirst: '1, next to the booth',
  each: 'per guest', capacity: 'Seats', included: 'Bar credit included', price: 'Price', fee: 'Service fee', total: 'Total',
  reserve: 'Book table', all: 'See all 8 tables', prev: 'Previous table', next: 'Next table',
  available: 'Available', held: 'On hold', sold: 'Sold', soldMsg: 'This table is sold. Choose another one.', heldMsg: 'Someone is booking this table. If they do not pay, it opens again.',
  loading: 'Preparing the map', failed: 'Your browser could not open the 3D map. You can still choose your table from the list.',
  stage: 'Stage', greenroom: 'Greenroom', cenote: 'Cenote', overview: 'See from above', seat: 'See from the table', look: 'Drag to look around', orbit: 'Drag to rotate',
  stops: ['Cenote', 'Dance floor', 'Stage', 'Backstage', 'Your table'], walk: 'Walkthrough', play: 'Walk', pause: 'Pause',
};
export type Strings = typeof es;
export const strings = (locale: Locale): Strings => (locale === 'en' ? en : es);
