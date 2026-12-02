import { FISC, FOYER, TRANCHES, impot, type FiscAid, type FiscGroup } from '../data/impots';
import { fmt, ink, fill } from '../lib/format';
import { useStore } from '../store';
import { useMedia } from '../hooks';
import { Icon } from '../components/Icon';
import { Chevron, Label, Progress, Sep } from '../components/ui';

export function Impots() {
  const { s, set } = useStore();
  const wide = useMedia('(min-width: 900px)');
  const R = FOYER.revenuImposable;
  const tax = Math.round(impot(R));
  const preleve = FOYER.prelevesMois * FOYER.moisPreleves;

  // « Et si je gagnais plus ? » : +X € nets par mois ≈ +X × 12 × 0,9 de revenu imposable
  const ex = s.extra;
  const dTax = impot(R + ex * 12 * 0.9) - impot(R);
  const keepY = ex * 12 - dTax;
  const per100 = ex > 0 ? Math.round((keepY / (ex * 12)) * 100) : 73;

  return (
    <div>
      <div className="cols">
        <section aria-labelledby="impot-total">
          <div className="center hero-left" style={{ marginTop: 8 }}>
            <p className="sh sec">Impôt sur le revenu 2026</p>
            <p id="impot-total" className="big num" style={{ marginTop: 4 }}>{fmt(tax)}<span className="unit"> €</span></p>
            <p className="sh sec" style={{ marginTop: 2 }}>Estimation · célibataire, 1 part</p>
          </div>

          <div className="card pad mt20" style={{ borderRadius: 22 }}>
            <div className="sh num" style={{ display: 'flex', justifyContent: 'space-between' }}><span>Déjà prélevé à la source</span><span className="strong">{fmt(preleve)} €</span></div>
            <div style={{ marginTop: 10 }}><Progress pct={(preleve / tax) * 100} /></div>
            <div className="fn sec num" style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
              <span>{FOYER.moisPreleves} mois × {FOYER.prelevesMois} €</span><span>Reste ≈ {fmt(tax - preleve)} € en décembre</span>
            </div>
          </div>

          <h2 className="t2" style={{ marginTop: 28 }}>Comment c'est calculé</h2>
          <p className="sh sec num" style={{ marginTop: 2 }}>Votre revenu imposable : {fmt(R)} €</p>
          <div className="card list mt12">
            <div role="img" aria-label="Revenu imposable réparti en trois tranches : 0 %, 11 % et 30 %" className="stack" style={{ margin: '16px 16px 6px' }}>
              {TRANCHES.map((t) => <div key={t.rate} style={{ width: `${t.w}%`, background: t.dot }} />)}
            </div>
            {TRANCHES.map((t, i) => (
              <div key={t.rate}>
                {i > 0 && <Sep inset={40} />}
                <div className="num" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px' }}>
                  <span aria-hidden="true" className="dot" style={{ background: t.dot }} />
                  <span style={{ flex: '1 1 auto', minWidth: 0 }}><span className="hl" style={{ display: 'block' }}>{t.rate}</span><span className="fn sec" style={{ display: 'block' }}>{t.range}</span></span>
                  <span style={{ textAlign: 'right' }}><span className="hl" style={{ display: 'block' }}>{t.tax}</span><span className="fn sec" style={{ display: 'block' }}>sur {t.base}</span></span>
                </div>
              </div>
            ))}
            <div className="num center" style={{ display: 'flex', background: 'var(--surface2)', padding: '12px 0' }}>
              <div style={{ flex: '1 1 0' }}><p className="fn sec">Taux moyen</p><p className="hl" style={{ marginTop: 2 }}>{((tax / R) * 100).toFixed(1).replace('.', ',')} %</p></div>
              <div aria-hidden="true" style={{ width: 0.5, background: 'var(--line)' }} />
              <div style={{ flex: '1 1 0' }}><p className="fn sec">Taux marginal</p><p className="hl" style={{ marginTop: 2, color: 'var(--peach)' }}>30 %</p></div>
            </div>
          </div>
          <p className="fn sec num note">Le taux de 30 % ne touche que vos 9 301 derniers euros, pas tout votre revenu.</p>
        </section>

        <section aria-labelledby="etsi">
          <h2 id="etsi" className="t2" style={{ marginTop: wide ? 8 : 28 }}>Et si je gagnais plus ?</h2>
          <div className="card pad mt12">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <span className="sh sec">Augmentation</span><span className="hl num" style={{ color: 'var(--blue)' }}>+{fmt(ex)} € / mois</span>
            </div>
            <input type="range" min={0} max={1000} step={50} value={ex} onChange={(e) => set({ extra: Number(e.target.value) })} aria-label="Augmentation de revenu par mois" style={{ margin: '14px 0 4px' }} />
            <div className="c2 sec num" aria-hidden="true" style={{ display: 'flex', justifyContent: 'space-between' }}><span>0 €</span><span>1 000 €</span></div>
            <div className="center" style={{ marginTop: 18 }}>
              <p className="sh sec">Sur 100 € gagnés en plus, vous gardez</p>
              <p className="num" style={{ marginTop: 2, fontSize: wide ? 46 : 40, lineHeight: wide ? '52px' : '46px', fontWeight: 700, color: 'var(--mint)' }}>{per100} €</p>
            </div>
            <div aria-hidden="true" className="stack" style={{ marginTop: 12 }}>
              <div style={{ width: `${per100}%`, background: 'var(--mintS)' }} /><div style={{ flex: '1 1 auto', background: 'var(--peachS)' }} />
            </div>
            <div className="fn num" style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
              <span className="strong" style={{ color: 'var(--mint)' }}>Gardé +{fmt(keepY)} € / an</span>
              <span className="strong" style={{ color: 'var(--peach)' }}>Impôt +{fmt(dTax)} € / an</span>
            </div>
          </div>
          <p className="fn sec note">Calcul indicatif : on suppose que l’augmentation est un salaire, avec la déduction de 10 % pour frais.</p>
        </section>
      </div>

      <section aria-labelledby="pistes" style={{ marginTop: wide ? 64 : 32 }}>
        <h2 id="pistes" className={wide ? 't1' : 't2'}>Ce qui existe</h2>
        <p className={wide ? 'bd sec' : 'sh sec'} style={{ marginTop: 2 }}>8 aides fiscales, expliquées pour vous. {wide ? 'Cliquez' : 'Touchez'} pour le détail.</p>
        {wide ? (
          <div className="cols even">
            <div><FiscGroupView g={FISC[1]} /></div>
            <div><FiscGroupView g={FISC[0]} /><FiscGroupView g={FISC[2]} /></div>
          </div>
        ) : FISC.map((g) => <FiscGroupView key={g.title} g={g} />)}
        <p className="fn sec note" style={{ marginTop: 14 }}>
          Règles en vigueur en 2026 (impots.gouv.fr, economie.gouv.fr, service-public.fr). Pour information : à vous de voir si cela correspond à votre situation. Barème 2026 appliqué à vos revenus à titre indicatif ; seul le simulateur officiel des impôts fait foi.
        </p>
      </section>
    </div>
  );
}

function FiscGroupView({ g }: { g: FiscGroup }) {
  return (
    <>
      <Label>{g.title}</Label>
      <div className="card list">
        {g.rows.map((r, i) => <FiscRow key={r.id} r={r} first={i === 0} />)}
      </div>
    </>
  );
}

function FiscRow({ r, first }: { r: FiscAid; first: boolean }) {
  const { s, set } = useStore();
  const open = s.fiscOpen === r.id;
  const panel = `fisc-${r.id}`;
  return (
    <div>
      {!first && <Sep inset={60} />}
      <button onClick={() => set({ fiscOpen: open ? null : r.id })} aria-expanded={open} aria-controls={panel} className="row" style={{ minHeight: 64 }}>
        <span aria-hidden="true" className="tile" style={{ background: fill(r.tone), color: ink(r.tone) }}><Icon name={r.icon} size={17} /></span>
        <span className="grow"><span className="bd" style={{ fontWeight: 500 }}>{r.name}</span><span className="fn sec">{r.sub}</span></span>
        {r.pill && <span className="fn num pill" style={{ background: fill(r.tone), color: ink(r.tone) }}>{r.pill}</span>}
        <Chevron open={open} />
      </button>
      {open && (
        <div id={panel} className="expand">
          <p className="sh">{r.principe}</p>
          {r.slider === 'per' && <PerSim />}
          {r.slider === 'don' && <DonSim />}
          {r.vous && (
            <div style={{ marginTop: 12, padding: '12px 14px', borderRadius: 14, background: 'var(--blueF)' }}>
              <p className="fn strong" style={{ color: 'var(--blue)' }}>Pour vous</p>
              <p className="sh" style={{ marginTop: 2 }}>{r.vous}</p>
            </div>
          )}
          {r.plafond && <p className="fn sec" style={{ marginTop: 12 }}><span className="strong" style={{ color: 'var(--text)' }}>Plafond · </span>{r.plafond}</p>}
          {r.attention && <p className="fn sec" style={{ marginTop: 6 }}><span className="strong" style={{ color: 'var(--text)' }}>À savoir · </span>{r.attention}</p>}
        </div>
      )}
    </div>
  );
}

function SimBox({ label, value, min, max, step, onChange, aria, children }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; aria: string; children: React.ReactNode }) {
  return (
    <div style={{ marginTop: 14, padding: 14, borderRadius: 14, background: 'var(--surface2)' }}>
      <div className="sh num" style={{ display: 'flex', justifyContent: 'space-between' }}><span className="sec">{label}</span><span className="strong">{fmt(value)} €</span></div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} aria-label={aria} style={{ margin: '10px 0 6px', accentColor: 'var(--blue)' }} />
      {children}
    </div>
  );
}

function PerSim() {
  const { s, set } = useStore();
  return (
    <SimBox label="Je verse" value={s.perAmt} min={0} max={4710} step={10} onChange={(v) => set({ perAmt: v })} aria="Montant versé sur le PER">
      <p className="hl num" style={{ marginTop: 4, color: 'var(--mint)' }}>Impôt en moins : {fmt(Math.round(s.perAmt * FOYER.tmi))} €</p>
    </SimBox>
  );
}

function DonSim() {
  const { s, set } = useStore();
  return (
    <SimBox label="Je donne" value={s.donAmt} min={0} max={1000} step={10} onChange={(v) => set({ donAmt: v })} aria="Montant du don">
      <p className="hl num" style={{ marginTop: 4, color: 'var(--mint)' }}>Coût réel : {fmt(Math.round(s.donAmt * 0.34))} €</p>
      <p className="fn sec num" style={{ marginTop: 2 }}>{fmt(Math.round(s.donAmt * 0.25))} € pour une association d'aide aux personnes en difficulté</p>
    </SimBox>
  );
}
