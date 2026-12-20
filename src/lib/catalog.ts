import type { Catalog, CategoryGroup } from './types';

/** Sichtbare Aufnahmen nach Kategorie gruppiert, leere Kategorien weggelassen */
export function groupByCategory(catalog: Catalog): CategoryGroup[] {
  return [...catalog.categories]
    .sort((a, b) => a.sort - b.sort)
    .map((category) => ({
      category,
      recordings: catalog.recordings
        .filter((r) => r.visible && r.categoryId === category.id)
        .sort((a, b) => a.sort - b.sort),
    }))
    .filter((g) => g.recordings.length > 0);
}
