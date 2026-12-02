import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { MONTHS, PROFILE } from './data/budget';
import { useStore, type Tab } from './store';
import { Icon, type IconName } from './components/Icon';
import { Mois } from './screens/Mois';
import { Tendances } from './screens/Tendances';
import { Impots } from './screens/Impots';
import { Eco } from './screens/Eco';
import { AlertSheet, FullSheet } from './overlays/Sheets';
import { Scan } from './overlays/Scan';
import { Onboarding } from './overlays/Onboarding';
import { LockScreen } from './overlays/Lock';
import { Splash } from './overlays/Splash';
import { MonthPicker } from './overlays/MonthPicker';

const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'mois', label: 'Le mois', icon: 'tabMois' },
  { id: 'tend', label: 'Tendances', icon: 'tabTend' },
  { id: 'impots', label: 'Impôts', icon: 'tabImp' },
  { id: 'eco', label: 'Éco', icon: 'tabEco' },
];
const TITLES: Record<Tab, string> = { mois: '', tend: 'Tendances', impots: 'Impôts', eco: 'Économie' };

export default function App() {
  const { s, set } = useStore();
  // Animation d'ouverture : seulement au lancement, pas au retour après un changement de thème.
  const [splash, setSplash] = useState(() => !(window as Window & { __resuming?: boolean }).__resuming);
  const endSplash = useCallback(() => setSplash(false), []);
  const title = s.tab === 'mois' ? MONTHS[s.month].label : TITLES[s.tab];
  const goTab = (t: Tab) => { set({ tab: t }); document.querySelector('.app')?.scrollTo({ top: 0 }); };

  useEffect(() => { document.title = `${title} · Budget Signal`; }, [title]);

  // Après un changement de thème sur iPhone : remet la page exactement où elle était, avant l'affichage.
  useLayoutEffect(() => {
    const w = window as Window & { __resumeScroll?: number; __resumeSheetScroll?: number };
    if (w.__resumeScroll) { document.querySelector('.app')?.scrollTo({ top: w.__resumeScroll }); w.__resumeScroll = 0; }
    if (w.__resumeSheetScroll) { document.querySelector('.sheet-body')?.scrollTo({ top: w.__resumeSheetScroll }); w.__resumeSheetScroll = 0; }
    window.setTimeout(() => { document.documentElement.classList.remove('resuming'); (window as Window & { __resuming?: boolean }).__resuming = false; }, 700);
  }, []);

  // Reverrouille quand on revient dans l'app après plus d'une minute ailleurs.
  useEffect(() => {
    let hiddenAt = 0;
    const on = () => {
      if (document.visibilityState === 'hidden') hiddenAt = Date.now();
      else if (s.lockOn && s.lockCred && hiddenAt && Date.now() - hiddenAt > 60_000) set({ locked: true });
    };
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, [s.lockOn, s.lockCred, set]);

  const monthNav = s.tab === 'mois' && (
    <>
      <button onClick={() => s.month > 0 && set({ month: s.month - 1, alert: null })} aria-label="Mois précédent" disabled={s.month === 0} className="arrow" style={{ marginLeft: 4, opacity: s.month > 0 ? 1 : 0.3 }}><Icon name="chevL" size={14} /></button>
      <button onClick={() => s.month < 2 && set({ month: s.month + 1, alert: null })} aria-label="Mois suivant" disabled={s.month === 2} className="arrow" style={{ opacity: s.month < 2 ? 1 : 0.3 }}><Icon name="chevR" size={14} /></button>
    </>
  );
  const themeBtn = (
    <button onClick={() => set({ mode: s.mode === 'sombre' ? 'clair' : 'sombre' })} className="glass round" aria-label={s.mode === 'sombre' ? 'Passer en mode clair' : 'Passer en mode sombre'}>
      <Icon name={s.mode === 'sombre' ? 'sun' : 'moon'} size={18} sw={2} />
    </button>
  );
  const avatar = <button onClick={() => set({ sheet: 'prof' })} className="glass hl round" aria-label="Profil et réglages">{PROFILE.initial}</button>;

  return (
    <div className="app">
      {/* Ordinateur : barre du haut */}
      <header className="topnav">
        <div className="in">
          <div className="brand"><i aria-hidden="true"><Icon name="pulse" size={18} sw={2.6} /></i>Budget Signal</div>
          <nav aria-label="Navigation principale">
            <div className="seg">
              {TABS.map((t) => <button key={t.id} aria-pressed={s.tab === t.id} aria-current={s.tab === t.id ? 'page' : undefined} onClick={() => goTab(t.id)}>{t.label}</button>)}
            </div>
          </nav>
          <div className="actions">
            <button onClick={() => set({ scan: 'viseur' })} className="glass ticket"><Icon name="scan" size={18} sw={2} />Ticket</button>
            {themeBtn}
            {avatar}
          </div>
        </div>
      </header>

      {/* Mobile : grand titre */}
      <header className="mheader">
        <div className="in">
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            {s.tab === 'mois'
              ? <button onClick={() => set({ picker: true })} className="month-btn" aria-label={`${title} 2026, choisir un mois`}><h1>{title}</h1><Icon name="chevD" size={14} sw={3} style={{ color: 'var(--text2)' }} /></button>
              : <h1>{title}</h1>}
            {monthNav}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>{themeBtn}{avatar}</div>
        </div>
      </header>

      <main className="main">
        <div className="page-title">
          {s.tab === 'mois'
            ? <button onClick={() => set({ picker: true })} className="month-btn" aria-label={`${title} 2026, choisir un mois`}><h1>{title} 2026</h1><Icon name="chevD" size={16} sw={3} style={{ color: 'var(--text2)' }} /></button>
            : <h1>{title}</h1>}
          {monthNav}
        </div>
        {s.tab === 'mois' && <Mois />}
        {s.tab === 'tend' && <Tendances />}
        {s.tab === 'impots' && <Impots />}
        {s.tab === 'eco' && <Eco />}
      </main>

      {/* Mobile : barre d'onglets flottante + scanner */}
      <div className="tabbar-wrap">
        <nav aria-label="Navigation" className="glass tabbar">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => goTab(t.id)} aria-current={s.tab === t.id ? 'page' : undefined}>
              <Icon name={t.icon} size={22} sw={2} />{t.label}
            </button>
          ))}
        </nav>
        <button onClick={() => set({ scan: 'viseur' })} aria-label="Scanner un ticket de caisse" className="glass scanbtn"><Icon name="scan" size={24} sw={2} /></button>
      </div>

      {s.toast && <div role="status" className="glass sh toast"><Icon name="check" size={16} sw={3} style={{ color: 'var(--mint)' }} />{s.toast}</div>}
      {s.alert && <AlertSheet />}
      {s.sheet && <FullSheet />}
      {s.picker && <MonthPicker />}
      {s.scan && <Scan />}
      {s.onb >= 0 && <Onboarding />}
      {s.locked && <LockScreen waitFor={splash} />}
      {splash && <Splash onDone={endSplash} />}
    </div>
  );
}
