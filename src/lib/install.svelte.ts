/**
 * Installationshilfe: Hinweis, wie man die App auf den Home-Bildschirm legt.
 * - iPhone/iPad: nur von Hand möglich (Teilen → „Zum Home-Bildschirm“) – wir erklären es.
 * - Android (Chrome, Edge, Samsung): der Browser bietet „Installieren“ an – wir zeigen einen Knopf.
 */
const DISMISS_KEY = 'mbsr:install-hint:v1';

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const ua = navigator.userAgent;
const ios = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
const android = /Android/i.test(ua);

function isStandalone(): boolean {
  return matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
}

function wasDismissed(): boolean {
  try {
    return localStorage.getItem(DISMISS_KEY) === '1';
  } catch {
    return false;
  }
}

export const install = $state({
  platform: (ios ? 'ios' : android ? 'android' : 'other') as 'ios' | 'android' | 'other',
  installed: isStandalone(),
  /** Android: Browser kann direkt installieren */
  canPrompt: false,
  dismissed: wasDismissed(),
});

let deferred: InstallPromptEvent | null = null;

/** Früh aufrufen (vor dem ersten Rendern), sonst verpasst man das Ereignis */
export function initInstall() {
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); // eigenen, ruhigen Hinweis zeigen statt Browser-Leiste
    deferred = e as InstallPromptEvent;
    install.canPrompt = true;
  });
  addEventListener('appinstalled', () => {
    install.installed = true;
    install.canPrompt = false;
    deferred = null;
  });
  matchMedia('(display-mode: standalone)').addEventListener('change', () => (install.installed = isStandalone()));
}

/** Hinweis auf der Startseite: nur auf Handy/Tablet, nur im Browser, nur bis man ihn wegtippt */
export function showInstallCard(): boolean {
  return !install.installed && !install.dismissed && (install.platform !== 'other' || install.canPrompt);
}

export function dismissInstall() {
  install.dismissed = true;
  try {
    localStorage.setItem(DISMISS_KEY, '1');
  } catch {
    // egal – dann kommt der Hinweis beim nächsten Mal wieder
  }
}

export async function promptInstall() {
  if (!deferred) return;
  const e = deferred;
  deferred = null;
  install.canPrompt = false;
  await e.prompt();
  const { outcome } = await e.userChoice;
  if (outcome === 'accepted') install.installed = true;
}
