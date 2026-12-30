import { statusOf } from '../core/catalog';
import { strings } from '../core/i18n';
import type { TableId, TableStates, ThemeContext, TierId } from '../core/types';

/** Botones de mesa iguales en comportamiento para todos los temas; cada tema los viste con CSS. */
export function tableButtons(ctx: ThemeContext, content: (id: TableId) => string = (id) => id) {
  const t = strings(ctx.locale);
  const buttons = new Map<TableId, HTMLButtonElement>();
  let states: TableStates = ctx.states, selected: TableId | null = null, tier: TierId | null = null;
  for (const table of ctx.catalog.tables) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'sm-marker'; b.dataset.tier = table.tier;
    b.innerHTML = `<span>${content(table.id)}</span>`;
    b.addEventListener('click', () => ctx.requestSelect(selected === table.id ? null : table.id));
    buttons.set(table.id, b);
  }
  const paint = () => {
    for (const table of ctx.catalog.tables) {
      const b = buttons.get(table.id)!, status = statusOf(states, table.id);
      b.dataset.status = status;
      b.classList.toggle('is-selected', selected === table.id);
      b.classList.toggle('is-dim', (selected !== null && selected !== table.id) || (tier !== null && tier !== table.tier));
      b.setAttribute('aria-pressed', String(selected === table.id));
      b.setAttribute('aria-label', `${t.table} ${table.id}, ${t[status]}`);
    }
  };
  paint();
  return {
    buttons,
    select(id: TableId | null) { selected = id; paint(); },
    highlight(id: TierId | null) { tier = id; paint(); },
    setStates(next: TableStates) { states = next; paint(); },
  };
}

export function sceneLabel(text: string) {
  const el = document.createElement('span');
  el.className = 'sm-label';
  el.innerHTML = '<span></span>'; el.firstElementChild!.textContent = text;
  return el;
}
