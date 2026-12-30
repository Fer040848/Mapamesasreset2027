export type TierId = string;
export type TableId = string;
export type TableStatus = 'available' | 'held' | 'sold';
export type Locale = 'es' | 'en';
export type ThemeId = 'iluminal' | 'ultra' | 'recorrido' | 'chukum' | 'luciernagas';

export interface Tier {
  id: TierId;
  /** Precio por mesa, sin cargo por servicio. */
  price: number;
  /** Consumo incluido en el precio. */
  credit: number;
  capacity: number;
  color: string;
}

export interface Table {
  id: TableId;
  tier: TierId;
  /** 1 = junto a la cabina. */
  row: number;
  /** Metros, sistema de three.js: x este, y arriba, z sur. */
  position: [number, number, number];
}

export interface Catalog {
  currency: string;
  /** 0.15 = 15 %. */
  serviceFee: number;
  tiers: Tier[];
  tables: Table[];
}

export type TableStates = Partial<Record<TableId, TableStatus>>;

/** Lo que recibe tu página cuando alguien quiere reservar. Los montos son informativos: el servidor debe recalcularlos. */
export interface ReserveRequest {
  tableId: TableId;
  price: number;
  fee: number;
  total: number;
  currency: string;
}

export interface SeatMapOptions {
  theme: ThemeId;
  /** Por defecto usa src/data/catalog.json. */
  catalog?: Catalog;
  states?: TableStates;
  locale?: Locale;
  /** Dólares por peso. Si lo das, los precios llevan su aproximado en dólares; el cobro no cambia. */
  usdRate?: number | null;
  /** Carpeta pública con models/ y themes/. Por defecto «/». */
  assetsBase?: string;
  /** Sustituye por completo cómo se resuelve la URL de un recurso (CDN, archivos embebidos, etc.). */
  resolveAsset?: (path: string) => string;
  onSelect?: (tableId: TableId | null) => void;
  onReserve?: (request: ReserveRequest) => void;
}

export interface SeatMap {
  select(tableId: TableId | null): void;
  setStates(states: TableStates): void;
  setUsdRate(rate: number | null): void;
  destroy(): void;
}

/** Espacio que ocupa el panel de venta; las escenas centran la acción en lo que queda libre. */
export interface Insets { right: number; bottom: number }

export interface ThemeContext {
  /** Capa a pantalla completa donde el tema dibuja. */
  root: HTMLElement;
  catalog: Catalog;
  states: TableStates;
  locale: Locale;
  reducedMotion: boolean;
  asset: (path: string) => string;
  insets: () => Insets;
  /** El tema avisa que se tocó una mesa; el mapa decide y responde con ThemeInstance.select. */
  requestSelect: (tableId: TableId | null) => void;
  onProgress: (ratio: number) => void;
}

export interface ThemeInstance {
  select(tableId: TableId | null): void;
  /** Resalta una tarifa completa (al pasar por la lista) o ninguna. */
  highlight(tier: TierId | null): void;
  setStates(states: TableStates): void;
  layout(): void;
  destroy(): void;
}

export type ThemeFactory = (ctx: ThemeContext) => Promise<ThemeInstance>;
