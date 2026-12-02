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
    const app = document.querySelector('.app') as HTMLElement | null;
    if (app) app.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); if (app) app.style.overflow = ''; prev?.focus?.(); };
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

/**
 * Fermer une feuille en la faisant glisser vers le bas, comme sur iPhone (mobile uniquement).
 * On peut tirer depuis la poignée, ou depuis le contenu quand il est remonté tout en haut.
 */
export function useSwipeDown(sheetRef: React.RefObject<HTMLElement | null>, scrimRef: React.RefObject<HTMLElement | null>, onClose: () => void) {
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; }, [onClose]);
  useEffect(() => {
    const el = sheetRef.current;
    if (!el) return;
    const mq = window.matchMedia('(max-width: 899px)');
    let y0 = 0, dy = 0, t0 = 0, active = false, dragging = false;
    const scroller = () => (el.querySelector('.sheet-body') as HTMLElement | null) ?? el;
    const scrim = () => scrimRef.current;

    const start = (e: TouchEvent) => {
      if (!mq.matches || e.touches.length !== 1) return;
      const t = e.target as HTMLElement;
      if (t.closest('input, .no-swipe')) return;
      if (!t.closest('.grab-zone') && scroller().scrollTop > 0) return;
      y0 = e.touches[0].clientY; t0 = Date.now(); dy = 0; active = true; dragging = false;
    };
    const move = (e: TouchEvent) => {
      if (!active) return;
      dy = e.touches[0].clientY - y0;
      if (!dragging) {
        if (dy < -4) { active = false; return; }   // geste vers le haut : on laisse défiler
        if (dy < 6) return;
        dragging = true;
        el.style.transition = 'none';
        el.style.animation = 'none';
      }
      if (e.cancelable) e.preventDefault();
      const d = Math.max(0, dy);
      el.style.transform = `translateY(${d}px)`;
      const s = scrim();
      if (s) { s.style.transition = 'none'; s.style.opacity = String(Math.max(0, 1 - d / el.offsetHeight)); }
    };
    const end = () => {
      if (!active) return;
      active = false;
      if (!dragging) return;
      const v = dy / Math.max(1, Date.now() - t0);
      const s = scrim();
      el.style.transition = 'transform .28s cubic-bezier(.2,.8,.2,1)';
      if (s) s.style.transition = 'opacity .28s ease';
      if (dy > Math.min(140, el.offsetHeight * 0.25) || v > 0.6) {
        el.style.transform = 'translateY(110%)';
        if (s) s.style.opacity = '0';
        window.setTimeout(() => closeRef.current(), 230);
      } else {
        el.style.transform = '';
        if (s) s.style.opacity = '';
      }
    };
    el.addEventListener('touchstart', start, { passive: true });
    el.addEventListener('touchmove', move, { passive: false });
    el.addEventListener('touchend', end);
    el.addEventListener('touchcancel', end);
    return () => {
      el.removeEventListener('touchstart', start);
      el.removeEventListener('touchmove', move);
      el.removeEventListener('touchend', end);
      el.removeEventListener('touchcancel', end);
    };
  }, [sheetRef, scrimRef]);
}
