import { sampleCatalog } from './sample-data';
import type { Catalog, CategoryGroup } from './types';

/**
 * Einzige Stelle, an der die App ihre Daten holt.
 * Etappe 5 ersetzt die Beispieldaten hier durch Supabase –
 * die Ansichten bleiben unverändert.
 */
export async function loadCatalog(): Promise<Catalog> {
  return sampleCatalog;
}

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
