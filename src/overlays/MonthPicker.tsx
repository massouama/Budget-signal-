import { useRef } from 'react';
import { MONTHS } from '../data/budget';
import { fmt } from '../lib/format';
import { useStore } from '../store';
import { useDialog, useSwipeDown } from '../hooks';
import { CloseX, Grabber } from './Sheets';

const NAMES = ['Janv.', 'Févr.', 'Mars', 'Avril', 'Mai', 'Juin', 'Juil.', 'Août', 'Sept.', 'Oct.', 'Nov.', 'Déc.'];
/** Mois de l'année (0 = janvier) qui ont des données, et leur position dans MONTHS. */
const FIRST = 8; // septembre

/** Calendrier : choisir le mois affiché. */
export function MonthPicker() {
  const { s, set } = useStore();
  const close = () => set({ picker: false });
  const ref = useDialog(close);
  const scrimRef = useRef<HTMLDivElement>(null);
  useSwipeDown(ref, scrimRef, close);

  return (
    <>
      <div ref={scrimRef} className="scrim" onClick={close} />
      <section ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="picker-title" className="sheet card-sheet" style={{ display: 'flex', flexDirection: 'column', outline: 'none' }}>
        <Grabber onClose={close} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 40 }}>
          <span style={{ width: 44 }} />
          <h2 id="picker-title" className="hl">2026</h2>
          <span className="desk-only"><CloseX onClick={close} /></span>
          <span className="mob-only" style={{ width: 44 }} />
        </div>
        <div className="month-grid" role="list">
          {NAMES.map((n, m) => {
            const i = m - FIRST;
            const mo = i >= 0 && i < MONTHS.length ? MONTHS[i] : null;
            const current = !!mo && i === s.month;
            const over = mo ? mo.spent > s.budget : false;
            return (
              <button key={n} role="listitem" disabled={!mo} aria-current={current}
                aria-label={mo ? `${mo.label} 2026 : ${fmt(mo.spent)} euros dépensés` : `${n} 2026 : pas de données`}
                onClick={() => { if (mo) set({ month: i, picker: false, alert: null }); }}
                className="month-cell">
                <span className="hl">{n}</span>
                {mo ? (
                  <span className="fn num" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <span aria-hidden="true" style={{ width: 7, height: 7, borderRadius: '50%', background: over ? 'var(--peachS)' : 'var(--mintS)' }} />
                    <span className={current ? undefined : 'sec'}>{fmt(mo.spent)} €</span>
                  </span>
                ) : <span className="fn">{m > FIRST + MONTHS.length - 1 ? 'À venir' : '—'}</span>}
              </button>
            );
          })}
        </div>
        <div className="fn sec" style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 14 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><span aria-hidden="true" style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--mintS)' }} />Dans le budget</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><span aria-hidden="true" style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--peachS)' }} />Au-dessus</span>
        </div>
        <p className="fn sec center" style={{ marginTop: 8 }}>Démonstration : données de septembre à novembre 2026.</p>
      </section>
    </>
  );
}
