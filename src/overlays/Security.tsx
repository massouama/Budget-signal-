import { useEffect, useState } from 'react';
import { PROFILE } from '../data/budget';
import { useStore } from '../store';
import { biometricAvailable, enrollBiometric, lockLabel, verifyBiometric } from '../lock';
import { Label } from '../components/ui';

/** Réglage « Face ID » dans le profil. */
export function SecurityRow() {
  const { s, set, flash } = useStore();
  const [avail, setAvail] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { biometricAvailable().then(setAvail); }, []);
  const label = lockLabel();
  const on = s.lockOn && !!s.lockCred;

  const toggle = async () => {
    if (busy) return;
    setBusy(true);
    if (!on) {
      const id = await enrollBiometric(PROFILE.name);
      if (id) { set({ lockOn: true, lockCred: id }); flash(`${label} activé`); }
      else flash('Activation annulée');
    } else if (await verifyBiometric(s.lockCred)) {
      set({ lockOn: false, lockCred: '' }); flash(`${label} désactivé`);
    }
    setBusy(false);
  };

  return (
    <>
      <Label>Sécurité</Label>
      <div className="card list bd" style={{ borderRadius: 22 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '10px 16px' }}>
          <span>
            <span style={{ display: 'block' }}>{label}</span>
            <span className="fn sec" style={{ display: 'block' }}>
              {avail === false ? 'Non disponible sur cet appareil ou ce navigateur' : 'Demandé à chaque ouverture de l’app'}
            </span>
          </span>
          <button role="switch" aria-checked={on} aria-label={`Verrouiller avec ${label}`} disabled={avail === false || busy}
            className="switch" onClick={toggle} style={{ opacity: avail === false ? 0.4 : 1 }}><span /></button>
        </div>
      </div>
      <p className="fn sec note">Votre visage ou votre empreinte restent sur votre téléphone : Budget Signal ne les voit jamais.</p>
    </>
  );
}
