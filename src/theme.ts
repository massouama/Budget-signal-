import type { Mode } from './store';

/**
 * Couleur de la barre d'état (heure, batterie) assortie au thème.
 * iOS ne relit pas une balise <meta> modifiée : on remplace la balise par une nouvelle
 * pour qu'il prenne la nouvelle couleur sans relancer l'app.
 */
function replaceMeta(name: string, content: string) {
  document.querySelectorAll(`meta[name="${name}"]`).forEach((m) => m.remove());
  const m = document.createElement('meta');
  m.name = name;
  m.content = content;
  document.head.appendChild(m);
}

export function applyTheme(mode: Mode) {
  const dark = mode === 'sombre';
  const bg = dark ? '#16171B' : '#F3F1EC';
  const root = document.documentElement.classList;
  root.remove('clair', 'sombre');
  root.add(mode);
  document.documentElement.style.backgroundColor = bg;
  replaceMeta('theme-color', bg);
  replaceMeta('apple-mobile-web-app-status-bar-style', dark ? 'black' : 'default');
}
