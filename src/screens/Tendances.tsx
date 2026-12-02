import { CATS, PERIODS, computeTrend, type HlKind } from '../data/trends';
import { useStore } from '../store';
import { useMedia } from '../hooks';
import { Seg, Sep, Tile } from '../components/ui';
import type { IconName } from '../components/Icon';

const HL_ICON: Record<HlKind, IconName> = { up: 'trend', down: 'down', flat: 'flat', peak: 'peak', target: 'target' };

export function Tendances() {
  const { s, set } = useStore();
  const wide = useMedia('(min-width: 900px)');
  const H = wide ? 260 : 180;
  const t = computeTrend(s.period, s.cat, s.budget, s.bar, H);
  const sel = s.bar !== null && s.bar < t.bars.length ? s.bar : -1;

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px 24px', alignItems: 'center', marginTop: 8 }}>
        <Seg label="Période" items={PERIODS} value={s.period} onChange={(p) => set({ period: p, bar: null })} style={{ flex: '1 1 260px', maxWidth: wide ? 360 : undefined }} />
        <div className="chips" role="group" aria-label="Catégorie" style={wide ? { margin: 0, padding: 0 } : undefined}>
          {CATS.map((c) => (
            <button key={c.id} className="chip" aria-pressed={s.cat === c.id} onClick={() => set({ cat: c.id, bar: null })}>{c.label}</button>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 22, minHeight: 76 }}>
        <p className="c2 sec strong" style={{ letterSpacing: '.04em' }}>{t.cap}</p>
        <p className="num" style={{ marginTop: 2, fontSize: wide ? 38 : 30, lineHeight: wide ? '44px' : '36px', fontWeight: 700, letterSpacing: '.011em' }}>
          {t.big}<span style={{ fontSize: wide ? 21 : 17, fontWeight: 600, color: 'var(--text2)' }}> €</span>
        </p>
        <p className="fn sec num">{t.sub}</p>
      </div>

      <div role="img" aria-label={t.aria} className="chart" style={{ height: H }}>
        {t.grid.map((g) => <div key={g.b} aria-hidden="true" className="gl" style={{ bottom: g.b }}><span className="c2 sec num">{g.label}</span></div>)}
        <div aria-hidden="true" className="gl" style={{ bottom: 0 }} />
        <div aria-hidden="true" className="ref" style={{ bottom: t.lineB }} />
        <div className="bars">
          {t.bars.map((b, i) => {
            const on = i === sel;
            return (
              <button key={i} onClick={() => set({ bar: on ? null : i })} aria-label={`${b.full} : ${b.value} euros`} aria-pressed={on}>
                <i style={{ height: b.h, background: b.hot ? 'var(--peachS)' : 'var(--blueS)', opacity: sel >= 0 && !on ? 0.35 : 1 }} />
              </button>
            );
          })}
        </div>
      </div>
      <div aria-hidden="true" className="xlabels">{t.bars.map((b, i) => <span key={i} className="c2 sec">{b.label}</span>)}</div>
      <p className="fn sec" style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 12 }}>
        <span aria-hidden="true" style={{ width: 14, borderTop: '1.5px dashed var(--peachS)' }} />{t.lineLabel} · {wide ? 'cliquez' : 'touchez'} une barre pour le détail
      </p>

      <h2 className="t2" style={{ marginTop: 28 }}>Points clés</h2>
      {wide ? (
        <div className="cols3 mt12">
          {t.highlights.map((h) => (
            <div key={h.title} className="card" style={{ padding: 20 }}>
              <Tile icon={HL_ICON[h.kind]} tone={h.tone} size="lg" />
              <p className="hl" style={{ marginTop: 14 }}>{h.title}</p>
              <p className="sh sec" style={{ marginTop: 4 }}>{h.text}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="card list mt12">
          {t.highlights.map((h, i) => (
            <div key={h.title}>
              {i > 0 && <Sep inset={60} />}
              <div style={{ display: 'flex', gap: 12, padding: '14px 16px' }}>
                <Tile icon={HL_ICON[h.kind]} tone={h.tone} />
                <span style={{ minWidth: 0 }}><span className="hl" style={{ display: 'block' }}>{h.title}</span><span className="sh sec" style={{ display: 'block', marginTop: 2 }}>{h.text}</span></span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
