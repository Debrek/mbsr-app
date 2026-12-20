/**
 * Sehr kleiner Hash-Router (#/…). Funktioniert ohne Server-Konfiguration,
 * also auch auf GitHub Pages und offline.
 */
export type Route =
  | { name: 'list' }
  | { name: 'player'; id: string }
  | { name: 'offline' }
  | { name: 'info' }
  | { name: 'admin' }
  | { name: 'privacy' };

function parse(hash: string): Route {
  const path = hash.replace(/^#/, '') || '/';
  const player = path.match(/^\/uebung\/([\w-]+)$/);
  if (player) return { name: 'player', id: player[1] };
  if (path === '/offline') return { name: 'offline' };
  if (path === '/kursinfo') return { name: 'info' };
  if (path === '/kursleitung') return { name: 'admin' };
  if (path === '/datenschutz') return { name: 'privacy' };
  return { name: 'list' };
}

export const router = $state({ route: parse(location.hash) });

window.addEventListener('hashchange', () => {
  router.route = parse(location.hash);
});

export const href = {
  list: '#/',
  player: (id: string) => `#/uebung/${id}`,
  offline: '#/offline',
  info: '#/kursinfo',
  admin: '#/kursleitung',
  privacy: '#/datenschutz',
};
