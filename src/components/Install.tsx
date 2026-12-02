import { useState } from 'react';
import { useInstall } from '../hooks';
import { promptInstall } from '../pwa';
import { useStore } from '../store';
import { Icon } from './Icon';

function ShareGlyph() {
  return (
    <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ verticalAlign: '-2px' }}>
      <path d="M12 3v12M8 7l4-4 4 4" /><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1" />
    </svg>
  );
}

/** Carte discrète qui invite à installer Signal sur l'écran d'accueil. */
export function InstallCard() {
  const { s, set, flash } = useStore();
  const mode = useInstall();
  const [howto, setHowto] = useState(false);
  if (s.installHidden || mode === 'installed' || mode === 'none') return null;

  const install = async () => {
    if (mode === 'prompt') { if (await promptInstall()) flash('Budget Signal est installé'); }
    else setHowto(!howto);
  };

  return (
    <div className="card" style={{ marginTop: 8, marginBottom: 20, padding: '14px 14px 14px 16px', borderRadius: 22 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <img src="./icons/icon-192.png" alt="" width={38} height={38} style={{ borderRadius: 9, flex: '0 0 38px' }} />
        <span style={{ flex: '1 1 auto', minWidth: 0 }}>
          <span className="sh strong" style={{ display: 'block' }}>Installer Budget Signal</span>
          <span className="fn sec" style={{ display: 'block' }}>Plein écran, même hors ligne</span>
        </span>
        <button onClick={install} className="sh" style={{ flex: '0 0 auto', height: 32, padding: '0 14px', borderRadius: 999, background: 'var(--btn)', color: 'var(--btnT)', fontWeight: 600 }}>
          Installer
        </button>
        <button onClick={() => set({ installHidden: true })} aria-label="Masquer" className="xbtn" style={{ width: 28, height: 32, flex: '0 0 28px', marginRight: -4 }}>
          <span aria-hidden="true" style={{ width: 24, height: 24 }}><Icon name="close" size={10} /></span>
        </button>
      </div>
      {howto && <IosSteps />}
    </div>
  );
}

function IosSteps() {
  return (
    <ol className="sh" style={{ margin: '12px 0 0', padding: '12px 14px 12px 32px', borderRadius: 14, background: 'var(--surface2)', display: 'flex', flexDirection: 'column', gap: 6 }}>
      <li>Ouvrez cette page dans <strong>Safari</strong>.</li>
      <li>Touchez <strong>Partager</strong> <ShareGlyph />.</li>
      <li>Choisissez <strong>Sur l’écran d’accueil</strong>, puis <strong>Ajouter</strong>.</li>
    </ol>
  );
}

/** Ligne « Application » dans le profil. */
export function InstallRow() {
  const { flash } = useStore();
  const mode = useInstall();
  const [howto, setHowto] = useState(false);
  if (mode === 'none') return null;
  return (
    <>
      <p className="label">Application</p>
      <div className="card list bd" style={{ borderRadius: 22 }}>
        {mode === 'installed' ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px' }}>
            <span>Installée sur l’écran d’accueil</span><Icon name="check" size={18} sw={2.6} style={{ color: 'var(--mint)' }} />
          </div>
        ) : (
          <button onClick={async () => { if (mode === 'prompt') { if (await promptInstall()) flash('Budget Signal est installé'); } else setHowto(!howto); }}
            className="link" style={{ display: 'block', width: '100%', padding: '14px 16px', fontWeight: 400 }}>
            Installer Budget Signal sur l’écran d’accueil
          </button>
        )}
      </div>
      {howto && <IosSteps />}
    </>
  );
}
