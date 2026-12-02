/**
 * Verrouillage biométrique (Face ID, Touch ID, empreinte) avec WebAuthn.
 * Le téléphone vérifie le visage ou le doigt lui-même : l'app ne voit jamais
 * de donnée biométrique, elle reçoit seulement « vérifié » ou « refusé ».
 * C'est un verrou local de l'app (démonstrateur) : il n'y a pas de serveur.
 */
import { isIos } from './pwa';

const b64 = (buf: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const random = (n: number) => crypto.getRandomValues(new Uint8Array(n));

/** Nom affiché : « Face ID » sur iPhone et iPad, sinon un terme générique. */
export const lockLabel = () => (isIos() ? 'Face ID' : 'Verrouillage biométrique');

export async function biometricAvailable(): Promise<boolean> {
  try {
    return !!window.PublicKeyCredential && window.isSecureContext
      && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch { return false; }
}

/** Crée la clé liée à Face ID / l'empreinte. Renvoie son identifiant, ou null si refusé. */
export async function enrollBiometric(name: string): Promise<string | null> {
  try {
    const cred = await navigator.credentials.create({
      publicKey: {
        challenge: random(32),
        rp: { name: 'Budget Signal' },
        user: { id: random(16), name: `Budget Signal · ${name}`, displayName: name },
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
        authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'preferred' },
        timeout: 60000,
        attestation: 'none',
      },
    }) as PublicKeyCredential | null;
    return cred ? b64(cred.rawId) : null;
  } catch { return null; }
}

/** Demande Face ID / l'empreinte. Vrai si la personne est reconnue. */
export async function verifyBiometric(credId: string, signal?: AbortSignal): Promise<boolean> {
  try {
    const res = await navigator.credentials.get({
      signal,
      publicKey: {
        challenge: random(32),
        allowCredentials: [{ type: 'public-key', id: unb64(credId) }],
        userVerification: 'required',
        timeout: 60000,
      },
    });
    return !!res;
  } catch { return false; }
}
