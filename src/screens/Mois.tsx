import { ALERTS, CAL, HAB, SAVINGS, type AlertKind } from '../data/budget';
import { useMonth } from '../hooks';
import { fmt, type Tone } from '../lib/format';
import { useStore } from '../store';
import { Icon, type IconName } from '../components/Icon';
import { Chevron, Progress, Sep, Tile } from '../components/ui';
import type { TrendCat } from '../data/trends';
import { InstallCard } from '../components/Install';

const KIND_ICON: Record<AlertKind, IconName> = { bolt: 'bolt', copy: 'copy', trend: 'trend', bag: 'bag' };
const CATMAP: Record<string, TrendCat> = { Courses: 'courses', 'Énergie': 'energie', Loisirs: 'loisirs', Abonnements: 'abos' };
const CAT_TONES: Tone[] = ['blue', 'mint', 'lav', 'peach', 'sun'];

export function Mois() {
  const { s, set } = useStore();
  const { mo, tickets } = useMonth();
  const B = s.budget;
  const diff = mo.spent - B, over = diff > 0;
  const fillPct = over ? (B / mo.spent) * 100 : (mo.spent / B) * 100;
  const syn = mo.syn(B);
  const count = mo.alerts.filter((id) => !s.seen[id]).length;

  // Catégories : les 5 plus grosses, puis « Autres »
  const names = Object.keys(mo.cats).filter((n) => n !== 'Divers').sort((a, b) => mo.cats[b] - mo.cats[a]);
  const top = names.slice(0, 5);
  const rest = mo.spent - top.reduce((t, n) => t + mo.cats[n], 0);
  const cats = top.map((n, i) => {
    const v = mo.cats[n], h = HAB[n], r = v / h;
    let delta: string, color: string;
    if (r >= 2) { delta = '×' + r.toFixed(1).replace('.', ','); color = 'var(--peach)'; }
    else {
      const pc = Math.round(((v - h) / h) * 100);
      if (Math.abs(pc) < 5) { delta = 'habituel'; color = 'var(--text2)'; }
      else { delta = `${pc > 0 ? '+' : '−'}${Math.abs(pc)} %`; color = pc > 0 ? 'var(--peach)' : 'var(--mint)'; }
    }
    return { name: n, v, dot: `var(--${CAT_TONES[i]}S)`, delta, color, go: CATMAP[n] ?? 'total' };
  });

  return (
    <>
    <InstallCard />
    <div className="cols">
      <div>
        <div className="center hero-left" style={{ marginTop: 8 }}>
          <p className="t1 pre">{mo.statement}</p>
          <p className="big num" style={{ marginTop: 18 }}>{fmt(mo.spent)}<span className="unit"> €</span></p>
          <p className="sh sec num" style={{ marginTop: 2 }}>dépensés sur {fmt(B)} € prévus</p>
        </div>
        <div style={{ marginTop: 20 }}>
          <div role="img" aria-label={`Dépensé ${fmt(mo.spent)} euros pour un budget de ${fmt(B)} euros`} className="bar">
            <i style={{ width: `${fillPct.toFixed(1)}%`, background: 'var(--blueS)' }} />
            {over && <i style={{ left: `calc(${fillPct.toFixed(1)}% + 2px)`, right: 0, width: 'auto', borderRadius: 0, background: 'var(--peachS)' }} />}
          </div>
          <div className="fn num" style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10 }}>
            <span className="sec">Budget {fmt(B)} €</span>
            <span className="strong" style={{ color: over ? 'var(--peach)' : 'var(--mint)' }}>
              {over ? `+${fmt(diff)} €` : diff === 0 ? 'Pile le budget' : `${fmt(-diff)} € sous le budget`}
            </span>
          </div>
        </div>

        <button onClick={() => set({ sheet: 'syn' })} className="card pad" style={{ display: 'block', width: '100%', marginTop: 24, borderRadius: 22 }}>
          <span className="fn strong" style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--blue)' }}><Icon name="lines" size={14} />Synthèse du mois</span>
          <span className="bd clamp" style={{ marginTop: 6 }}>{syn[0]} {syn[1]}</span>
          <span className="sh strong" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10, color: 'var(--blue)' }}>Lire la synthèse<Icon name="chevR" size={12} sw={3} /></span>
        </button>

        <div className="h2row">
          <h2 className="t2">À regarder</h2>
          {count > 0 && <span className="fn num badge" style={{ background: 'var(--peachF)', color: 'var(--peach)' }}>{count}</span>}
          {mo.alerts.length > 0 && count === 0 && <span className="fn strong" style={{ color: 'var(--mint)' }}>Tout est vu</span>}
        </div>
        {mo.alerts.length > 0 ? (
          <div className="card list mt12">
            {mo.alerts.map((id, i) => {
              const a = ALERTS[id], seen = !!s.seen[id];
              return (
                <div key={id}>
                  {i > 0 && <Sep inset={60} />}
                  <button onClick={() => set({ alert: id })} className="row" style={{ height: 64, opacity: seen ? 0.5 : 1 }}>
                    <Tile icon={KIND_ICON[a.kind]} tone={a.tone} />
                    <span className="grow"><span className="bd" style={{ fontWeight: 500 }}>{a.name}</span><span className="fn sec">{a.sub}</span></span>
                    {seen ? <Icon name="check" size={18} label="Vu" style={{ color: 'var(--mint)' }} />
                      : <span className="hl num" style={{ color: `var(--${a.valTone})` }}>{a.val}</span>}
                    <Chevron />
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="card mt12" style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 12 }}>
            <span aria-hidden="true" className="tile" style={{ borderRadius: '50%', background: 'var(--mintF)', color: 'var(--mint)' }}><Icon name="check" size={16} sw={3} /></span>
            <span><span className="hl" style={{ display: 'block' }}>Rien à signaler</span><span className="fn sec" style={{ display: 'block' }}>Toutes vos dépenses sont dans vos habitudes.</span></span>
          </div>
        )}
      </div>

      <div>
        <h2 className="t2 section-title">Où va l'argent</h2>
        <div className="card mt12" style={{ padding: '16px 0 4px' }}>
          <div role="img" aria-label="Répartition des dépenses par catégorie" className="stack" style={{ margin: '0 16px 8px' }}>
            {cats.map((c) => <div key={c.name} style={{ width: `${(c.v / mo.spent) * 100}%`, background: c.dot }} />)}
            <div style={{ width: `${(rest / mo.spent) * 100}%`, background: 'var(--barN)' }} />
          </div>
          {cats.map((c, i) => (
            <div key={c.name}>
              {i > 0 && <Sep inset={40} />}
              <button onClick={() => set({ tab: 'tend', cat: c.go, bar: null })} className="row" style={{ gap: 14, padding: '6px 16px' }}>
                <span aria-hidden="true" className="dot" style={{ background: c.dot }} />
                <span className="grow"><span className="bd">{c.name}</span>{c.name === 'Courses' && <span className="fn sec">{tickets} tickets scannés</span>}</span>
                <span className="fn num strong" style={{ color: c.color }}>{c.delta}</span>
                <span className="bd num" style={{ minWidth: 70, textAlign: 'right', fontWeight: 500 }}>{fmt(c.v)} €</span>
              </button>
            </div>
          ))}
          <Sep inset={40} />
          <button onClick={() => set({ tab: 'tend', cat: 'total', bar: null })} className="row" style={{ gap: 14, padding: '6px 16px' }}>
            <span aria-hidden="true" className="dot" style={{ background: 'var(--barN)' }} />
            <span className="grow"><span className="bd">Autres</span></span>
            <span className="fn num strong sec">{names.length - 4} catégories</span>
            <span className="bd num" style={{ minWidth: 70, textAlign: 'right', fontWeight: 500 }}>{fmt(rest)} €</span>
          </button>
        </div>

        <div className="h2row">
          <h2 className="t2">À venir</h2>
          <button onClick={() => set({ sheet: 'cal' })} className="sh link" style={{ height: 44, fontWeight: 400 }}>Tout voir</button>
        </div>
        <div className="card list" style={{ marginTop: 4 }}><CalList items={CAL.slice(0, 3)} /></div>

        <h2 className="t2 section-title">Épargne</h2>
        <button onClick={() => set({ sheet: 'ep' })} className="card pad mt12" style={{ display: 'block', width: '100%' }}>
          <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span><span className="fn sec" style={{ display: 'block' }}>{SAVINGS.label}</span><span className="t2 num" style={{ display: 'block', fontWeight: 600 }}>{fmt(SAVINGS.balance)} €</span></span>
            <span className="fn num strong" style={{ padding: '4px 10px', borderRadius: 999, background: 'var(--mintF)', color: 'var(--mint)' }}>+{SAVINGS.monthly} € ce mois</span>
          </span>
          <span style={{ display: 'block', marginTop: 14 }}><Progress pct={(SAVINGS.balance / SAVINGS.goal) * 100} /></span>
          <span className="fn sec num" style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
            <span>{Math.round((SAVINGS.balance / SAVINGS.goal) * 100)} % de votre objectif</span><span>{fmt(SAVINGS.goal)} €</span>
          </span>
        </button>
      </div>
    </div>
    </>
  );
}

export function CalList({ items }: { items: typeof CAL }) {
  return (
    <>
      {items.map((e, i) => (
        <div key={e.title + e.top}>
          {i > 0 && <Sep inset={76} />}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px' }}>
            <span className="num" style={{ flex: '0 0 46px', height: 46, borderRadius: 12, background: `var(--${e.tone}F)`, color: `var(--${e.tone})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <span className="hl" style={{ lineHeight: '20px' }}>{e.top}</span><span className="c2 strong">{e.bottom}</span>
            </span>
            <span style={{ minWidth: 0 }}><span className="bd" style={{ display: 'block', fontWeight: 500 }}>{e.title}</span><span className="fn sec" style={{ display: 'block' }}>{e.sub}</span></span>
          </div>
        </div>
      ))}
    </>
  );
}
