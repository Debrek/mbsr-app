/** Kurze Hinweise unten am Bildschirm, z. B. „Gespeichert“ oder Fehlermeldungen */
export const toast = $state({ message: '', id: 0 });

let timer: ReturnType<typeof setTimeout> | undefined;

export function showToast(message: string, ms = 3500) {
  toast.message = message;
  toast.id++;
  clearTimeout(timer);
  timer = setTimeout(() => (toast.message = ''), ms);
}
