import { useEffect, useRef, useState } from 'react';
import { useStore } from '../store';
import { lockLabel, verifyBiometric } from '../lock';
import { Icon } from '../components/Icon';

function FaceGlyph() {
  return (
    <svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2" />
      <path d="M9 9v1.5M15 9v1.5M12 9v4h-1M9.5 16c1.4 1 3.6 1 5 0" />
    </svg>
  );
}

/** Écran de verrouillage : l'app reste floutée tant que Face ID n'a pas reconnu la personne. */
export function LockScreen({ waitFor = false }: { waitFor?: boolean }) {
  const { s, set } = useStore();
  const [failed, setFailed] = useState(false);
  const pending = useRef<AbortController | null>(null);
  const tried = useRef(false);

  // auto = tentative à l'ouverture : si le téléphone la refuse sans toucher l'écran, on n'affiche pas d'erreur.
  const unlock = async (auto = false) => {
    pending.current?.abort();
    const ctrl = new AbortController();
    pending.current = ctrl;
    setFailed(false);
    const ok = await verifyBiometric(s.lockCred, ctrl.signal);
    if (ctrl.signal.aborted) return;
    if (ok) set({ locked: false }); else if (!auto) setFailed(true);
  };

  // Face ID se lance tout seul, une fois l'animation d'ouverture terminée.
  useEffect(() => {
    if (tried.current || waitFor) return;
    tried.current = true;
    const id = window.setTimeout(() => { void unlock(true); }, 250);
    return () => { window.clearTimeout(id); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [waitFor]);
  useEffect(() => () => pending.current?.abort(), []);

  const reset = () => {
    try { localStorage.removeItem('signal:v1'); } catch { /* ignoré */ }
    window.location.reload();
  };

  return (
    <section role="dialog" aria-modal="true" aria-labelledby="lock-title" className="lock">
      <img src="./icons/icon-192.png" alt="" width={64} height={64} style={{ borderRadius: 16 }} />
      <h1 id="lock-title" className="t2" style={{ marginTop: 20 }}>Budget Signal est verrouillé</h1>
      <p className="sh sec" style={{ marginTop: 6, maxWidth: 280 }}>
        {failed ? 'Non reconnu. Réessayez.' : `Utilisez ${lockLabel() === 'Face ID' ? 'Face ID' : 'votre empreinte ou votre visage'} pour ouvrir l’app.`}
      </p>
      <button onClick={() => unlock()} className="glass" aria-label={`Déverrouiller avec ${lockLabel()}`}
        style={{ marginTop: 32, width: 76, height: 76, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--blue)' }}>
        <FaceGlyph />
      </button>
      <button onClick={() => unlock()} className="bd link" style={{ marginTop: 14, height: 44, fontWeight: 600 }}>
        Déverrouiller
      </button>
      <button onClick={reset} className="fn sec" style={{ position: 'absolute', bottom: 'calc(24px + var(--sab))', left: 0, right: 0, height: 44, textAlign: 'center' }}>
        <Icon name="info" size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />Problème ? Réinitialiser Budget Signal sur cet appareil
      </button>
    </section>
  );
}
