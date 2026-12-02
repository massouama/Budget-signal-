import { useStore } from '../store';
import { Icon } from '../components/Icon';
import { Progress, Sep } from '../components/ui';
import { useEffect, useState } from 'react';
import { useDialog } from '../hooks';

const LINES: [string, string][] = [
  ['PATES COMPLETES', '1,89'], ['LAIT DEMI-ECR x2', '2,30'], ['POULET FERMIER', '9,45'], ['LEGUMES VRAC', '6,72'],
  ['FROMAGE COMTE', '5,90'], ['SHAMPOING', '3,95'], ['EPONGES x3', '3,22'],
];
const SPLIT: [string, string, string][] = [
  ['Alimentation', '26,26 €', 'var(--mintS)'], ['Hygiène', '3,95 €', 'var(--blueS)'], ['Maison', '3,22 €', 'var(--lavS)'], ['Autres articles', '14,39 €', 'var(--barN)'],
];

/**
 * Lecture de ticket de caisse (démonstration).
 * Dans la version réelle : photo → OCR → catégorisation automatique des articles.
 */
export function Scan() {
  const { s, set, flash } = useStore();
  const close = () => set({ scan: null });
  const ref = useDialog(close);
  const done = s.scan === 'resultat';
  const corner = done ? '#A8E0C8' : '#FFFFFF';
  const k = useFinderScale();

  const add = () => { set({ scan: null, tab: 'mois', month: 2, added: true }); flash('Ticket ajouté · 47,82 €'); };

  return (
    <div ref={ref as React.RefObject<HTMLDivElement>} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Scanner un ticket de caisse" className="scan" style={{ outline: 'none' }}>
      <div className="stage">
        <div className="scan-top">
          <button onClick={close} aria-label="Fermer le scanner" className="camglass round" style={{ width: 44, height: 44 }}><Icon name="close" size={14} sw={2.8} /></button>
          <span role="status" className="camglass sh strong" style={{ display: 'flex', alignItems: 'center', gap: 6, height: 36, padding: '0 14px', borderRadius: 999 }}>
            {done && <Icon name="check" size={14} sw={3} style={{ color: '#A8E0C8' }} />}{done ? 'Ticket lu' : 'Scanner un ticket'}
          </span>
          <span style={{ width: 44 }} />
        </div>

        <div className="finder-wrap">
          <div aria-hidden="true" className="finder" style={{ transform: `scale(${k})` }}>
            <div className="receipt">
              <div style={{ textAlign: 'center', fontWeight: 500, fontSize: 12 }}>SUPERMARCHÉ DU PARC</div>
              <div style={{ textAlign: 'center', color: '#6B6B6B' }}>28/11/2026  18:42</div>
              <div style={{ borderTop: '1px dashed #9A9A9A', margin: '10px 0' }} />
              {LINES.map(([l, v]) => <div key={l} className="l"><span>{l}</span><span>{v}</span></div>)}
              <div style={{ borderTop: '1px dashed #9A9A9A', margin: '10px 0' }} />
              <div className="l" style={{ fontWeight: 500 }}><span>TOTAL</span><span>47,82</span></div>
            </div>
            <div className="corners" style={{ color: corner }}><i /><i /><i /><i /></div>
          </div>
        </div>

        {!done && (
          <div className="scan-bottom">
            <p className="sh center" style={{ color: 'rgba(255,255,255,.85)' }}>Cadrez le ticket, Budget Signal lit le reste.</p>
            <button onClick={() => set({ scan: 'resultat' })} aria-label="Prendre la photo" className="shutter"><span aria-hidden="true" /></button>
          </div>
        )}

        {done && (
          <section aria-labelledby="ticket-title" className="result">
            <div aria-hidden="true" className="grabber" style={{ margin: '0 auto 14px' }} />
            <div className="center">
              <h2 id="ticket-title" className="hl">Supermarché du Parc</h2>
              <p className="fn sec">28 novembre · 7 articles</p>
              <p className="t1 num" style={{ marginTop: 6, fontWeight: 600 }}>47,82 €</p>
            </div>
            <div className="inset sh num" style={{ marginTop: 14 }}>
              {SPLIT.map(([l, v, c], i) => (
                <div key={l}>
                  {i > 0 && <Sep inset={34} />}
                  <div className={i === 3 ? 'sec' : undefined} style={{ display: 'flex', alignItems: 'center', gap: 10, height: 42, padding: '0 14px' }}>
                    <span aria-hidden="true" className="dot" style={{ background: c }} /><span style={{ flex: '1 1 auto' }}>{l}</span><span>{v}</span>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 16 }}>
              <div className="sh num" style={{ display: 'flex', justifyContent: 'space-between' }}><span>Courses ce mois</span><span><span className="strong">412 €</span><span className="sec"> sur 450 €</span></span></div>
              <div style={{ marginTop: 8 }}><Progress pct={91.5} /></div>
              <p className="fn sec num center" style={{ marginTop: 8 }}>Il reste 38 € pour les 2 derniers jours du mois.</p>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              <button onClick={add} className="btn primary">Ajouter</button>
              <button onClick={() => set({ scan: 'viseur' })} className="btn soft">Reprendre</button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

/** Réduit le viseur sur les petits écrans (iPhone SE…) pour qu'il ne chevauche pas le déclencheur. */
function useFinderScale() {
  const calc = () => Math.min(1, Math.max(0.6, (window.innerHeight - 290) / 452));
  const [k, setK] = useState(calc);
  useEffect(() => {
    const on = () => setK(calc());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return k;
}
