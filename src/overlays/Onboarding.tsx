import { PROFILE } from '../data/budget';
import { fmt } from '../lib/format';
import { useStore, type Source } from '../store';
import { Icon } from '../components/Icon';
import { Sep, Stepper, Tile } from '../components/ui';

const SOURCES: [Source, string, string, boolean][] = [
  ['demo', 'Démonstration', 'Données fictives, prêtes à l’emploi', true],
  ['csv', 'Importer un fichier', 'Export CSV de votre banque', true],
  ['bank', 'Connecter ma banque', 'Bientôt disponible', false],
];

export function Onboarding() {
  const { s, set, flash } = useStore();
  const step = s.onb;
  const editing = s.onbEdit;
  const close = () => set({ onb: -1, onbEdit: false });
  const next = () => {
    if (step < 2) { set({ onb: step + 1 }); return; }
    if (editing) { close(); set({ sheet: 'prof' }); flash('Réponses enregistrées'); }
    else { set({ onb: -1, tab: 'mois' }); flash(`Bienvenue, ${PROFILE.name}`); }
  };

  return (
    <section role="dialog" aria-modal="true" aria-label={editing ? 'Modifier mes réponses' : 'Présentation de Budget Signal'} className="onb">
      <div className="in">
        <div style={{ height: 44, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {step > 0 ? (
            <button onClick={() => set({ onb: step - 1 })} className="bd link" style={{ height: 44, display: 'flex', alignItems: 'center', gap: 4, fontWeight: 400, marginLeft: -6 }}>
              <Icon name="chevL" size={18} sw={2.6} />Retour
            </button>
          ) : <span />}
          {editing
            ? <button onClick={() => { close(); set({ sheet: 'prof' }); }} className="bd link" style={{ height: 44, fontWeight: 400 }}>Fermer</button>
            : step < 2 && <button onClick={close} className="bd link" style={{ height: 44, fontWeight: 400 }}>Passer</button>}
        </div>

        <div style={{ flex: '1 1 auto', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '24px 0' }}>
          {step === 0 && (
            <div className="center">
              <span aria-hidden="true" style={{ width: 72, height: 72, margin: '0 auto', borderRadius: 20, background: 'var(--btn)', color: 'var(--btnT)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="pulse" size={38} /></span>
              <h1 className="lt" style={{ marginTop: 24 }}>Votre argent,<br />expliqué simplement.</h1>
              <p className="bd sec" style={{ margin: '12px 8px 0' }}>Budget Signal lit vos dépenses, repère ce qui change et vous l'explique. Vous gardez toujours la main.</p>
              <div style={{ marginTop: 36, display: 'flex', flexDirection: 'column', gap: 20, textAlign: 'left' }}>
                <Feature icon="lines" tone="blue" title="Une synthèse claire" sub="Votre mois en quelques phrases" />
                <Feature icon="bolt" tone="peach" title="Des alertes expliquées" sub="Pourquoi, et quoi vérifier" />
                <Feature icon="calendar" tone="mint" title="Le calendrier français" sub="Impôts, fêtes, rentrée, énergie" />
              </div>
            </div>
          )}

          {step === 1 && (
            <div>
              <h1 className="lt center">D'où viennent<br />vos données ?</h1>
              <p className="bd sec center" style={{ margin: '12px 8px 0' }}>Choisissez une source. Vous pourrez la changer plus tard.</p>
              <div role="radiogroup" aria-label="Source des données" className="card list" style={{ marginTop: 32, borderRadius: 22 }}>
                {SOURCES.map(([id, label, sub, ok], i) => {
                  const on = s.src === id;
                  return (
                    <div key={id}>
                      {i > 0 && <Sep />}
                      <button role="radio" aria-checked={on} aria-disabled={!ok} onClick={ok ? () => set({ src: id }) : undefined}
                        style={{ width: '100%', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12, opacity: ok ? 1 : 0.45, cursor: ok ? 'pointer' : 'not-allowed' }}>
                        <span style={{ flex: '1 1 auto' }}><span className="bd" style={{ display: 'block', fontWeight: 500 }}>{label}</span><span className="fn sec" style={{ display: 'block' }}>{sub}</span></span>
                        <span aria-hidden="true" style={{ flex: '0 0 22px', height: 22, borderRadius: '50%', border: on ? 0 : '1.5px solid var(--text2)', background: on ? 'var(--btn)' : 'transparent', color: 'var(--btnT)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          {on && <Icon name="check" size={12} sw={3.4} />}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
              <p className="fn sec center" style={{ margin: '14px 16px 0' }}>Budget Signal lit vos opérations. Il ne fait jamais de paiement ni de virement.</p>
            </div>
          )}

          {step === 2 && (
            <div className="center">
              <h1 className="lt">Votre budget<br />mensuel</h1>
              <p className="bd sec" style={{ margin: '12px 8px 0' }}>Budget Signal compare vos dépenses à ce montant.</p>
              <div style={{ marginTop: 36 }}>
                <Stepper big value={fmt(s.budget)} onMinus={() => set({ budget: Math.max(2000, s.budget - 50) })} onPlus={() => set({ budget: Math.min(5000, s.budget + 50) })} />
              </div>
              <p className="sh sec num" style={{ marginTop: 16 }}>Vos revenus : {fmt(PROFILE.income)} € par mois</p>
              <p className="fn sec" style={{ marginTop: 4 }}>Modifiable à tout moment dans votre profil.</p>
            </div>
          )}
        </div>

        <div aria-hidden="true" style={{ display: 'flex', justifyContent: 'center', gap: 6, marginBottom: 20 }}>
          {[0, 1, 2].map((i) => <span key={i} style={{ width: i === step ? 22 : 8, height: 8, borderRadius: 999, background: i === step ? 'var(--text)' : 'var(--track)', transition: 'width .2s' }} />)}
        </div>
        <button onClick={next} className="btn primary" style={{ flex: '0 0 52px', height: 52 }}>{step < 2 ? 'Continuer' : editing ? 'Enregistrer' : 'Commencer'}</button>
      </div>
    </section>
  );
}

function Feature({ icon, tone, title, sub }: { icon: 'lines' | 'bolt' | 'calendar'; tone: 'blue' | 'peach' | 'mint'; title: string; sub: string }) {
  return (
    <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
      <Tile icon={icon} tone={tone} size="lg" />
      <span><span className="hl" style={{ display: 'block' }}>{title}</span><span className="sh sec" style={{ display: 'block' }}>{sub}</span></span>
    </div>
  );
}
