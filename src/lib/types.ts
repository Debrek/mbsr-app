export interface Category {
  id: string;
  name: string;
  /** Reihenfolge, legt die Kursleitung fest */
  sort: number;
}

export interface Recording {
  id: string;
  title: string;
  categoryId: string;
  description?: string;
  /** Dauer in Sekunden – wird beim Hochladen aus der Audiodatei gelesen */
  durationSec: number;
  sort: number;
  visible: boolean;
  /**
   * Abspielbare Adresse der Audiodatei. Wird beim Laden des Katalogs
   * vorab ermittelt (ab Etappe 5: signierte URL), damit das Abspielen
   * direkt im Tipp-Ereignis starten kann – iOS verlangt das.
   */
  audioUrl?: string;
  sizeBytes?: number;
}

export interface Catalog {
  /** Design, das die Kursleitung gewählt hat (siehe lib/theme.ts) */
  theme?: string;
  categories: Category[];
  recordings: Recording[];
  courseInfo: string;
}

export interface CategoryGroup {
  category: Category;
  recordings: Recording[];
}
