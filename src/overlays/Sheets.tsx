import { useRef, useState, type ReactNode } from 'react';
import { ALERTS, CAL, PROFILE, SAVINGS } from '../data/budget';
import { fmt } from '../lib/format';
import { useStore, type NotifKey, type Source } from '../store';
import { Icon } from '../components/Icon';
import { Chevron, Label, Progress, Sep, Stepper } from '../components/ui';
import { CalList } from '../screens/Mois';
import { useDialog, useMonth, useSwipeDown } from '../hooks';
import { InstallRow } from '../components/Install';
import { SecurityRow } from './Security';

/** Vrai si la feuille réapparaît après un changement de thème : on ne rejoue pas son animation d'ouverture. */
function useNoReplay() {
  const [still] = useState(() => !!(window as Window & { __resuming?: boolean }).__resuming);
  return still ? { animation: 'none' } : undefined;
}

/** Poignée en haut de la feuille : on la tire vers le bas pour fermer (un toucher ferme aussi). */
export function Grabber({ onClose }: { onClose: () => void }) {
  return (
    <button onClick={onClose} aria-label="Fermer" className="grab-zone">
      <span aria-hidden="true" className="grabber" />
    </button>
  );
}

export function CloseX({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} aria-label="Fermer" className="xbtn" style={{ marginRight: -7 }}>
      <span aria-hidden="true"><Icon name="close" size={12} /></span>
    </button>
  );
}

/* ───────── Alerte expliquée ───────── */
export function AlertSheet() {
  const { s, set } = useStore();
  const close = () => set({ alert: null });
  const ref = useDialog(close);
  const scrimRef = useRef<HTMLDivElement>(null);
  useSwipeDown(ref, scrimRef, close);
  const still = useNoReplay();
  if (!s.alert) return null;
  const a = ALERTS[s.alert];
  const max = Math.max(...a.series);
  const tint = `var(--${a.tone})`;
  const markSeen = () => set({ alert: null, seen: { ...s.seen, [s.alert!]: true } });

  return (
    <>
      <div ref={scrimRef} className="scrim" onClick={close} style={still} />
      <section ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="alert-title" className="sheet card-sheet" style={{ display: 'flex', flexDirection: 'column', outline: 'none', ...still }}>
        <Grabber onClose={close} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 44, marginTop: 4 }}>
          <span style={{ width: 44 }} />
          <span className="fn strong" style={{ color: tint }}>{a.tag}</span>
          <span className="desk-only"><CloseX onClick={close} /></span>
          <span className="mob-only" style={{ width: 44 }} />
        </div>
        <h2 id="alert-title" className="t1 pre center" style={{ marginTop: 8 }}>{a.title}</h2>
        <p className="bd sec center" style={{ margin: '8px 8px 0' }}>{a.body}</p>
        <div style={{ marginTop: 20 }}>
          <div role="img" aria-label={a.chartLabel} style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 72 }}>
            {a.series.map((v, i) => (
              <div key={i} style={{ flex: '1 1 0', height: Math.max(6, Math.round((v / max) * 72)), background: a.hi.includes(i) ? `var(--${a.tone}S)` : 'var(--barN)', borderRadius: 4 }} />
            ))}
          </div>
          <div className="fn num" aria-hidden="true" style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
            <span className="sec">{a.from}</span><span className="strong" style={{ color: tint }}>{a.to}</span>
          </div>
        </div>
        <div className="inset" style={{ marginTop: 20 }}>
          {a.checks.map((c, i) => (
            <div key={c}>
              {i > 0 && <Sep inset={44} />}
              <div className="sh" style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 46, padding: '0 14px' }}>
                <Icon name="check" size={18} sw={2.6} style={{ color: 'var(--mint)', flex: '0 0 18px' }} />{c}
              </div>
            </div>
          ))}
          <Sep inset={44} />
          <div className="sh" style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 46, padding: '0 14px' }}>
            <Icon name="warn" size={18} style={{ color: 'var(--peach)', flex: '0 0 18px' }} />{a.verify}
          </div>
        </div>
        <p className="fn sec center" style={{ marginTop: 14 }}>Budget Signal explique, vous décidez. Aucune action n’est faite à votre place.</p>
        <div style={{ marginTop: 16, display: 'flex', gap: 10 }}>
          <button onClick={markSeen} className="btn primary">Compris</button>
          <button onClick={close} className="btn soft">Me le rappeler</button>
        </div>
      </section>
    </>
  );
}

/* ───────── Feuilles pleine hauteur ───────── */
const TITLES = { syn: 'Synthèse', cal: 'À venir', ep: 'Épargne', prof: 'Profil' } as const;

export function FullSheet() {
  const { s, set } = useStore();
  const close = () => set({ sheet: null });
  const ref = useDialog(close);
  const scrimRef = useRef<HTMLDivElement>(null);
  useSwipeDown(ref, scrimRef, close);
  const still = useNoReplay();
  if (!s.sheet) return null;
  return (
    <>
      <div ref={scrimRef} className="scrim" onClick={close} style={still} />
      <section ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="sheet-title" className="sheet" style={{ outline: 'none', ...still }}>
        <Grabber onClose={close} />
        <div className="sheet-head grab-zone-head">
          <span style={{ width: 56 }} />
          <h2 id="sheet-title" className="hl">{TITLES[s.sheet]}</h2>
          <button onClick={close} className="hl link desk-only" style={{ width: 56, height: 44, textAlign: 'right' }}>OK</button>
          <span className="mob-only" style={{ width: 56 }} />
        </div>
        <div className="sheet-body"><div className="inner">
          {s.sheet === 'syn' && <Synthese />}
          {s.sheet === 'cal' && <Calendrier />}
          {s.sheet === 'ep' && <Epargne />}
          {s.sheet === 'prof' && <Profil />}
        </div></div>
      </section>
    </>
  );
}

function Synthese() {
  const { s } = useStore();
  const { mo } = useMonth();
  return (
    <>
      <p className="fn sec center">{mo.label} 2026 · rédigée par Budget Signal</p>
      <p className="t1 pre center" style={{ margin: '8px 0 20px' }}>{mo.statement}</p>
      {mo.syn(s.budget).map((p) => <p key={p} className="bd" style={{ marginBottom: 14 }}>{p}</p>)}
      <Disclaimer>Budget Signal explique, vous décidez. Ce résumé ne remplace pas votre jugement et ne prend aucune action.</Disclaimer>
    </>
  );
}

function Disclaimer({ children }: { children: ReactNode }) {
  return (
    <div style={{ marginTop: 8, padding: '14px 16px', borderRadius: 18, background: 'var(--surface2)', display: 'flex', gap: 10 }}>
      <Icon name="info" size={18} style={{ color: 'var(--blue)', flex: '0 0 18px' }} />
      <span className="fn sec">{children}</span>
    </div>
  );
}

function Calendrier() {
  return (
    <>
      <p className="sh sec center" style={{ marginBottom: 16 }}>Les moments qui comptent pour votre budget, en France.</p>
      <div className="card list"><CalList items={CAL} /></div>
    </>
  );
}

function Epargne() {
  const pct = Math.round((SAVINGS.balance / SAVINGS.goal) * 100);
  const months = Math.ceil((SAVINGS.goal - SAVINGS.balance) / SAVINGS.monthly);
  return (
    <>
      <div className="center">
        <p className="sh sec">{SAVINGS.label}</p>
        <p className="big num" style={{ marginTop: 2 }}>{fmt(SAVINGS.balance)}<span className="unit"> €</span></p>
        <p className="sh num strong" style={{ marginTop: 2, color: 'var(--mint)' }}>+{SAVINGS.monthly} € ce mois · 11 mois sans interruption</p>
      </div>
      <div style={{ marginTop: 20 }}>
        <Progress pct={pct} />
        <div className="fn sec num" style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}><span>{pct} % de l'objectif</span><span>{fmt(SAVINGS.goal)} €</span></div>
      </div>
      <div className="card pad mt20" style={{ borderRadius: 22 }}>
        <div role="img" aria-label="Épargne passée de 6 770 à 8 420 euros en 12 mois" style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 80 }}>
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} style={{ flex: '1 1 0', height: Math.round(((SAVINGS.start + i * SAVINGS.monthly) / SAVINGS.balance) * 80), background: i === 11 ? 'var(--mintS)' : 'var(--barN)', borderRadius: 4 }} />
          ))}
        </div>
        <div className="fn sec num" aria-hidden="true" style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}><span>Déc · {fmt(SAVINGS.start)} €</span><span>Nov · {fmt(SAVINGS.balance)} €</span></div>
      </div>
      <div className="card list sh" style={{ marginTop: 16, borderRadius: 22 }}>
        <KV k="Objectif atteint dans" v={`≈ ${months} mois`} />
        <Sep />
        <KV k="Intérêts estimés à 1,7 %" v={`≈ ${fmt(SAVINGS.balance * SAVINGS.rate)} € / an`} />
        <Sep />
        <KV k="Versement automatique" v={`${SAVINGS.monthly} € le 5`} />
      </div>
      <p className="fn sec note">Taux réel du Livret A (1,7 % depuis le 1er août 2026). Solde et versements fictifs.</p>
    </>
  );
}

function KV({ k, v }: { k: string; v: string }) {
  return <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '14px 16px' }}><span>{k}</span><span className="sec num">{v}</span></div>;
}

const NOTIFS: [NotifKey, string, string][] = [
  ['ecarts', 'Écarts et anomalies', 'Dès qu’une dépense sort de vos habitudes'],
  ['faibles', 'Signaux faibles', 'Une fois par semaine, le dimanche'],
  ['echeances', 'Échéances à venir', '3 jours avant chaque date'],
];

function Profil() {
  const { s, set } = useStore();
  const { tickets } = useMonth();
  const src: Record<Source, string> = { demo: 'Démonstration', csv: 'Fichier CSV', bank: 'Banque' };
  return (
    <>
      <div className="center">
        <span aria-hidden="true" className="t1" style={{ width: 72, height: 72, margin: '0 auto', borderRadius: '50%', background: 'var(--blueF)', color: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{PROFILE.initial}</span>
        <p className="t2" style={{ marginTop: 10 }}>{PROFILE.name}</p>
        <p className="sh sec" style={{ marginTop: 2 }}>{PROFILE.situation}</p>
      </div>
      <Label>Mes réponses</Label>
      <div className="card list bd" style={{ borderRadius: 22 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 8px 8px 16px' }}>
          <span>Budget mensuel</span>
          <Stepper value={fmt(s.budget)} onMinus={() => set({ budget: Math.max(2000, s.budget - 50) })} onPlus={() => set({ budget: Math.min(5000, s.budget + 50) })} />
        </div>
        <Sep />
        <button onClick={() => set({ sheet: null, onb: 1, onbEdit: true })} className="row" style={{ minHeight: 48 }}>
          <span className="grow">Source des données</span><span className="sec">{src[s.src]}</span><Chevron />
        </button>
        <Sep />
        <button onClick={() => set({ sheet: null, onb: 1, onbEdit: true })} className="row link" style={{ minHeight: 48, fontWeight: 400 }}>
          <span className="grow">Modifier mes réponses</span>
        </button>
      </div>
      <p className="fn sec note">Revenus du mois : {fmt(PROFILE.income)} € · {tickets} tickets scannés ce mois</p>
      <SecurityRow />
      <Label>Apparence</Label>
      <div role="group" aria-label="Thème" className="seg">
        <button aria-pressed={s.mode === 'clair'} onClick={() => set({ mode: 'clair' })} style={{ height: 34, fontSize: 15 }}>Clair</button>
        <button aria-pressed={s.mode === 'sombre'} onClick={() => set({ mode: 'sombre' })} style={{ height: 34, fontSize: 15 }}>Sombre</button>
      </div>
      <Label>Notifications</Label>
      <div className="card list bd" style={{ borderRadius: 22 }}>
        {NOTIFS.map(([k, label, sub], i) => (
          <div key={k}>
            {i > 0 && <Sep />}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '10px 16px' }}>
              <span><span style={{ display: 'block' }}>{label}</span><span className="fn sec" style={{ display: 'block' }}>{sub}</span></span>
              <button role="switch" aria-checked={s.notif[k]} aria-label={label} className="switch" onClick={() => set({ notif: { ...s.notif, [k]: !s.notif[k] } })}><span /></button>
            </div>
          </div>
        ))}
      </div>
      <InstallRow />
      <button onClick={() => set({ sheet: null, onb: 0, onbEdit: false })} className="card bd link center" style={{ display: 'block', width: '100%', marginTop: 24, borderRadius: 22, padding: '14px 16px', fontWeight: 400 }}>Revoir la présentation</button>
    </>
  );
}
