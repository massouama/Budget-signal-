import { useEffect, useRef, useState } from 'react';
import { installMode, subscribeInstall, type InstallMode } from './pwa';
import { MONTHS } from './data/budget';
import { useStore } from './store';

/** Mois affiché et nombre de tickets scannés (le ticket ajouté compte pour novembre). */
export function useMonth() {
  const { s } = useStore();
  const mo = MONTHS[s.month];
  const tickets = mo.tickets + (s.added && s.month === 2 ? 1 : 0);
  return { mo, tickets };
}

/**
 * Ferme avec Échap, bloque le défilement de la page et place le focus dans le dialogue.
 * À utiliser dans un composant monté uniquement quand le dialogue est ouvert.
 */
export function useDialog(onClose: () => void) {
  const ref = useRef<HTMLElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; }, [onClose]);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') closeRef.current(); };
    window.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; prev?.focus?.(); };
  }, []);
  return ref;
}

export function useMedia(query: string) {
  const [m, setM] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setM(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return m;
}

/** État d'installation de la web app, mis à jour quand le navigateur propose l'installation. */
export function useInstall() {
  const [mode, setMode] = useState<InstallMode>(installMode);
  useEffect(() => subscribeInstall(() => setMode(installMode())), []);
  return mode;
}
