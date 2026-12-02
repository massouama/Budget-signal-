import { ECODATA, ECO_SEGS, ETAT, MILLE, type EcoGroup } from '../data/eco';
import { useStore } from '../store';
import { useMedia } from '../hooks';
import { Icon } from '../components/Icon';
import { Label, Seg, Sep } from '../components/ui';

const PILL = {
  bad: { bg: 'var(--peachF)', fg: 'var(--peach)' },
  good: { bg: 'var(--mintF)', fg: 'var(--mint)' },
  neutral: { bg: 'var(--track)', fg: 'var(--text2)' },
};

export function Eco() {
  const { s, set } = useStore();
  const wide = useMedia('(min-width: 900px)');
  const groups = s.ecoSeg === 'etat' ? [] : ECODATA[s.ecoSeg];

  return (
    <div>
      <div className="cols">
        <div className="center hero-left" style={{ marginTop: 8 }}>
          <p className="sh sec">Inflation sur un an · novembre 2026</p>
          <p className="big num" style={{ marginTop: 4 }}>+2,9<span className="unit"> %</span></p>
          <p className="sh sec" style={{ marginTop: 2 }}>En baisse après +3,4 % en octobre. L'énergie reste la cause principale.</p>
        </div>
        <div className="card pad mt20" style={{ borderRadius: 22, alignSelf: 'end' }}>
          <p className="fn strong" style={{ color: 'var(--blue)' }}>Pour vous</p>
          <p className="bd num" style={{ marginTop: 4 }}>Pour le même panier qu'il y a un an, vous dépensez <span className="strong" style={{ color: 'var(--peach)' }}>≈ 99 € de plus par mois</span>.</p>
          <p className="sh sec num" style={{ marginTop: 8 }}>Votre Livret A rapporte ≈ 143 € par an au taux actuel de 1,7 %.</p>
        </div>
      </div>

      <Seg label="Rubrique" items={ECO_SEGS} value={s.ecoSeg} onChange={(v) => set({ ecoSeg: v, ecoOpen: null })} style={{ marginTop: wide ? 40 : 20, maxWidth: wide ? 480 : undefined, marginInline: wide ? 'auto' : undefined }} />

      {s.ecoSeg !== 'etat' ? (
        <div className={wide ? 'cols even' : undefined}>
          {groups.map((g, gi) => <div key={g.title}><EcoGroupView g={g} gi={gi} /></div>)}
        </div>
      ) : (
        <div className={wide ? 'cols even' : undefined} style={{ marginTop: wide ? 8 : 0 }}>
          <div>
            <div className="card mt20 center" style={{ borderRadius: 22, padding: '18px 16px' }}>
              <p className="sh sec">Dette publique · fin juin 2026</p>
              <p className="num" style={{ marginTop: 2, fontSize: 34, lineHeight: '40px', fontWeight: 700 }}>{ETAT.dette}<span style={{ fontSize: 19, fontWeight: 600, color: 'var(--text2)' }}> Md€</span></p>
              <p className="sh num strong" style={{ marginTop: 2, color: 'var(--peach)' }}>{ETAT.dettePib}</p>
            </div>
            <div className="num" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12, marginTop: 12 }}>
              <div className="card" style={{ borderRadius: 20, padding: 14 }}><p className="fn sec">Déficit 2026</p><p className="t2" style={{ marginTop: 2 }}>{ETAT.deficit}<span className="fn sec" style={{ fontWeight: 400 }}> du PIB</span></p><p className="fn sec" style={{ marginTop: 2 }}>{ETAT.deficitObj}</p></div>
              <div className="card" style={{ borderRadius: 20, padding: 14 }}><p className="fn sec">Intérêts de la dette</p><p className="t2" style={{ marginTop: 2 }}>{ETAT.interets}<span className="fn sec" style={{ fontWeight: 400 }}> Md€</span></p><p className="fn sec" style={{ marginTop: 2 }}>{ETAT.interetsObj}</p></div>
            </div>
          </div>
          <div>
            <Label>Où vont 1 000 € d'impôts</Label>
            <div className="card" style={{ borderRadius: 22, padding: '16px 0 4px' }}>
              <div role="img" aria-label="Répartition de 1 000 euros d'impôts" className="stack" style={{ margin: '0 16px 8px' }}>
                {MILLE.map(([l, v, c]) => <div key={l} style={{ width: `${v / 10}%`, background: `var(--${c})` }} />)}
              </div>
              {MILLE.map(([l, v, c]) => (
                <div key={l} className="num" style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 40, padding: '0 16px' }}>
                  <span aria-hidden="true" className="dot" style={{ background: `var(--${c})` }} />
                  <span className="sh" style={{ flex: '1 1 auto' }}>{l}</span>
                  <span className="sh strong">{v} €</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <p className="fn sec" style={{ margin: '16px 16px 0' }}>
        Données réelles au 1er décembre 2026 : Insee, Banque de France, BCE, CRE, ministère de l'Économie, Crédit Logement/CSA. Mises à jour automatiques dans la version réelle.
      </p>
    </div>
  );
}

function EcoGroupView({ g, gi }: { g: EcoGroup; gi: number }) {
  const { s, set } = useStore();
  return (
    <>
      <Label>{g.title}</Label>
      <div className="card list" style={{ borderRadius: 22 }}>
        {g.rows.map((r, ri) => {
          const key = `${s.ecoSeg}${gi}-${ri}`;
          const open = s.ecoOpen === key && !!r.why;
          const p = PILL[r.tone];
          return (
            <div key={r.name}>
              {ri > 0 && <Sep />}
              <button onClick={r.why ? () => set({ ecoOpen: open ? null : key }) : undefined} aria-expanded={r.why ? open : undefined}
                className="row" style={{ minHeight: 60, padding: '8px 16px', cursor: r.why ? 'pointer' : 'default' }}>
                <span className="grow"><span className="bd" style={{ fontWeight: 500 }}>{r.name}</span><span className="fn sec">{r.sub}</span></span>
                <span className="sh num strong" style={{ flex: '0 0 auto', minWidth: 70, height: 30, padding: '0 10px', borderRadius: 8, background: p.bg, color: p.fg, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                  {r.arrow === 'up' && <Icon name="arrowUp" size={10} />}
                  {r.arrow === 'down' && <Icon name="arrowDown" size={10} />}
                  {r.val}
                </span>
              </button>
              {open && <p className="sh sec" style={{ margin: '-4px 0 0', padding: '0 16px 14px' }}>{r.why}</p>}
            </div>
          );
        })}
      </div>
    </>
  );
}
