import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { AlertId } from './data/budget';
import type { Period, TrendCat } from './data/trends';
import type { EcoSeg } from './data/eco';
import { applyTheme } from './theme';
import { isIos, isStandalone } from './pwa';

export type Tab = 'mois' | 'tend' | 'impots' | 'eco';
export type Sheet = 'syn' | 'cal' | 'ep' | 'prof' | null;
export type Mode = 'clair' | 'sombre';
export type Source = 'demo' | 'csv' | 'bank';
export type NotifKey = 'ecarts' | 'faibles' | 'echeances';

export interface State {
  onb: number;              // étape de présentation, -1 = terminée
  onbEdit: boolean;         // questionnaire rouvert depuis le profil (réponses modifiables)
  tab: Tab;
  month: number;            // 0 = septembre … 2 = novembre
  sheet: Sheet;
  picker: boolean;          // calendrier de choix du mois ouvert
  alert: AlertId | null;
  scan: 'viseur' | 'resultat' | null;
  seen: Partial<Record<AlertId, boolean>>;
  mode: Mode;
  toast: string;
  period: Period;
  cat: TrendCat;
  bar: number | null;
  extra: number;            // simulateur « Et si je gagnais plus ? »
  ecoSeg: EcoSeg;
  ecoOpen: string | null;
  fiscOpen: string | null;
  perAmt: number;
  donAmt: number;
  budget: number;
  added: boolean;           // ticket scanné ajouté
  src: Source;
  notif: Record<NotifKey, boolean>;
  installHidden: boolean;   // carte « Installer Signal » masquée
  lockOn: boolean;          // verrouillage Face ID / biométrique activé
  lockCred: string;         // identifiant de la clé biométrique
  locked: boolean;          // app actuellement verrouillée
}

const KEY = 'signal:v1';
const RESUME = 'signal:resume';
const PERSISTED = ['onb', 'seen', 'mode', 'budget', 'added', 'src', 'notif', 'installHidden', 'lockOn', 'lockCred'] as const;

function initial(): State {
  const prefersDark = typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  const base: State = {
    onb: 0, onbEdit: false, picker: false, tab: 'mois', month: 2, sheet: null, alert: null, scan: null, seen: {}, mode: prefersDark ? 'sombre' : 'clair',
    toast: '', period: '12m', cat: 'total', bar: null, extra: 200, ecoSeg: 'prix', ecoOpen: null, fiscOpen: null,
    perAmt: 1000, donAmt: 100, budget: 3300, added: false, src: 'demo',
    notif: { ecarts: true, faibles: true, echeances: true }, installHidden: false,
    lockOn: false, lockCred: '', locked: false,
  };
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && typeof saved === 'object') for (const k of PERSISTED) if (k in saved) (base as unknown as Record<string, unknown>)[k] = saved[k];
  } catch { /* stockage indisponible : on garde les valeurs par défaut */ }
  base.locked = base.lockOn && !!base.lockCred;   // verrouillée à l'ouverture
  // Retour après un rechargement dû au changement de thème : même écran, pas de nouveau Face ID.
  try {
    const r = JSON.parse(sessionStorage.getItem(RESUME) || 'null');
    sessionStorage.removeItem(RESUME);
    if (r && Date.now() - r.at < 10_000) {
      base.tab = r.tab; base.month = r.month; base.sheet = r.sheet; base.locked = false;
      const w = window as Window & { __resumeScroll?: number; __resumeSheetScroll?: number; __resuming?: boolean };
      w.__resumeScroll = Number(r.scroll) || 0;
      w.__resumeSheetScroll = Number(r.sheetScroll) || 0;
      w.__resuming = true;
    }
  } catch { /* ignoré */ }
  // Raccourcis de l'icône d'app : ?tab=impots, ?action=scan
  const q = new URLSearchParams(window.location.search);
  const tab = q.get('tab');
  if (tab === 'mois' || tab === 'tend' || tab === 'impots' || tab === 'eco') { base.tab = tab; if (base.onb >= 0) base.onb = -1; }
  if (q.get('action') === 'scan') { base.scan = 'viseur'; if (base.onb >= 0) base.onb = -1; }
  return base;
}

interface Ctx {
  s: State;
  set: (patch: Partial<State>) => void;
  flash: (msg: string) => void;
}

const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(initial);
  const timer = useRef<number | undefined>(undefined);

  const set = useCallback((patch: Partial<State>) => setS((p) => ({ ...p, ...patch })), []);
  const flash = useCallback((msg: string) => {
    window.clearTimeout(timer.current);
    setS((p) => ({ ...p, toast: msg }));
    timer.current = window.setTimeout(() => setS((p) => ({ ...p, toast: '' })), 2600);
  }, []);

  useEffect(() => {
    try {
      const out: Record<string, unknown> = {};
      for (const k of PERSISTED) out[k] = s[k];
      localStorage.setItem(KEY, JSON.stringify(out));
    } catch { /* ignoré */ }
  }, [s]);

  // Thème : sur iPhone en app installée, la barre d'état (heure, batterie) ne change de couleur
  // qu'au chargement. On recharge donc l'app en revenant exactement au même endroit.
  const firstMode = useRef(true);
  useEffect(() => {
    applyTheme(s.mode);
    if (firstMode.current) { firstMode.current = false; return; }
    if (isIos() && isStandalone()) {
      try {
        const out: Record<string, unknown> = {};
        for (const k of PERSISTED) out[k] = s[k];
        localStorage.setItem(KEY, JSON.stringify(out));
        sessionStorage.setItem(RESUME, JSON.stringify({ at: Date.now(), tab: s.tab, month: s.month, sheet: s.sheet, scroll: document.querySelector('.app')?.scrollTop ?? 0, sheetScroll: document.querySelector('.sheet-body')?.scrollTop ?? 0 }));
      } catch { /* ignoré */ }
      // Fondu vers la couleur du nouveau thème, puis rechargement (rien ne « saute » à l'écran).
      const veil = document.createElement('div');
      veil.style.cssText = `position:fixed;inset:0;z-index:9999;background:${s.mode === 'sombre' ? '#16171B' : '#F3F1EC'};opacity:0;transition:opacity .18s ease`;
      document.body.appendChild(veil);
      requestAnimationFrame(() => { veil.style.opacity = '1'; });
      window.setTimeout(() => window.location.reload(), 200);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.mode]);

  const value = useMemo(() => ({ s, set, flash }), [s, set, flash]);
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('useStore doit être utilisé dans <StoreProvider>');
  return c;
}
