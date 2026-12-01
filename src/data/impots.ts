/**
 * Impôt sur le revenu : barème officiel 2026 (revenus 2025), 1 part.
 * Aides fiscales : règles en vigueur en 2026 (impots.gouv.fr, economie.gouv.fr, service-public.fr).
 */
import type { Tone } from '../lib/format';

export const BAREME: [number, number][] = [[11600, 0], [29579, 0.11], [84577, 0.30], [181917, 0.41], [Infinity, 0.45]];

/** Impôt dû pour un revenu imposable (1 part, sans décote ni réduction). */
export function impot(revenu: number): number {
  let prev = 0, tot = 0;
  for (const [plafond, taux] of BAREME) {
    if (revenu > prev) tot += (Math.min(revenu, plafond) - prev) * taux;
    prev = plafond;
  }
  return tot;
}

export const FOYER = { revenuImposable: 38880, prelevesMois: 397, moisPreleves: 11, tmi: 0.30 };

export const TRANCHES = [
  { rate: '0 %', range: "Jusqu'à 11 600 €", base: '11 600 €', tax: '0 €', dot: 'var(--barN)', w: 29.8 },
  { rate: '11 %', range: 'De 11 600 à 29 579 €', base: '17 979 €', tax: '1 978 €', dot: 'var(--blueS)', w: 46.2 },
  { rate: '30 %', range: 'Au-delà de 29 579 €', base: '9 301 €', tax: '2 790 €', dot: 'var(--peachS)', w: 24 },
];

export type FiscIcon = 'hour' | 'heart' | 'house' | 'people' | 'car' | 'child' | 'cap' | 'person' | 'info';

export interface FiscAid {
  id: string;
  icon: FiscIcon;
  tone: Tone;
  name: string;
  sub: string;
  pill?: string;
  slider?: 'per' | 'don';
  principe: string;
  vous?: string;
  plafond?: string;
  attention?: string;
}

export interface FiscGroup { title: string; rows: FiscAid[] }

export const FISC: FiscGroup[] = [
  {
    title: 'Baisser votre revenu imposable',
    rows: [
      {
        id: 'per', icon: 'hour', tone: 'blue', name: 'Épargne retraite (PER)', sub: 'Ce que vous versez sort de vos revenus', pill: 'jusqu’à 4 710 €', slider: 'per',
        principe: 'Chaque euro versé sur un PER est retiré de votre revenu imposable. Plus votre tranche est haute, plus l’effet est fort.',
        vous: 'Vous êtes dans la tranche à 30 % : 100 € versés, c’est 30 € d’impôt en moins.',
        plafond: '10 % de vos revenus d’activité 2025, au minimum 4 710 €, au maximum 37 680 €. Ce que vous n’utilisez pas se reporte sur 5 ans.',
        attention: 'L’argent reste bloqué jusqu’à la retraite, sauf achat de la résidence principale ou accident de la vie.',
      },
      {
        id: 'frais', icon: 'car', tone: 'sun', name: 'Frais réels', sub: 'Au lieu de la déduction automatique de 10 %', pill: 'au choix',
        principe: 'Par défaut, 10 % de votre salaire est retiré pour vos frais de travail. Si vos vrais frais (trajets, repas) dépassent, vous pouvez les déclarer à la place.',
        vous: 'Intéressant si vous faites beaucoup de kilomètres pour aller travailler.',
        attention: 'Gardez tous les justificatifs. Vos cotisations syndicales passent alors dans les frais réels.',
      },
    ],
  },
  {
    title: 'Réductions et crédits d’impôt',
    rows: [
      {
        id: 'dons', icon: 'heart', tone: 'peach', name: 'Dons aux associations', sub: 'Réduction d’impôt', pill: '66 à 75 %', slider: 'don',
        principe: 'Une partie de votre don vous revient en impôt en moins : 66 % en général, 75 % pour l’aide aux personnes en difficulté (Restos du Cœur, Croix-Rouge…).',
        plafond: '66 % dans la limite de 20 % du revenu imposable. 75 % jusqu’à 2 000 € de dons par an depuis 2026.',
        attention: 'Gardez le reçu fiscal de l’association.',
      },
      {
        id: 'dom', icon: 'house', tone: 'mint', name: 'Emploi à domicile', sub: 'Ménage, jardinage, soutien scolaire…', pill: '50 % rendu',
        principe: 'La moitié de ce que vous payez vous est rendue, même si vous ne payez pas d’impôt (c’est un crédit).',
        vous: 'Une aide ménagère à 200 € par mois vous coûte en réalité 100 €.',
        plafond: '12 000 € de dépenses par an, plus 1 500 € par enfant, jusqu’à 15 000 €.',
      },
      {
        id: 'garde', icon: 'child', tone: 'lav', name: 'Garde d’enfant de moins de 6 ans', sub: 'Crèche, assistante maternelle, garderie', pill: 'jusqu’à 1 750 €',
        principe: 'La moitié des frais de garde hors de chez vous est rendue, même sans impôt à payer.',
        plafond: '3 500 € de frais par enfant (1 750 € en garde alternée).',
        attention: 'Les aides de la Caf sont retirées avant le calcul.',
      },
      {
        id: 'scol', icon: 'cap', tone: 'blue', name: 'Enfant au collège, lycée ou en études', sub: 'Montant fixe, sans justificatif', pill: '61 à 183 €',
        principe: 'Un montant fixe par enfant à charge : 61 € au collège, 153 € au lycée, 183 € dans le supérieur.',
        attention: 'C’est une réduction : elle ne sert que si vous payez de l’impôt.',
      },
      {
        id: 'synd', icon: 'people', tone: 'sun', name: 'Cotisations syndicales', sub: 'Crédit d’impôt', pill: '66 % rendu',
        principe: '66 % de votre cotisation vous est rendue, même si vous n’êtes pas imposable.',
        vous: 'Avec votre salaire, jusqu’à 432 € de cotisation comptent, soit 285 € rendus.',
        plafond: '1 % de votre salaire brut imposable.',
      },
      {
        id: 'ehpad', icon: 'person', tone: 'gray', name: 'Proche en Ehpad', sub: 'Hébergement et dépendance', pill: '25 %',
        principe: '25 % des frais d’hébergement et de dépendance viennent en moins sur l’impôt de la personne hébergée.',
        plafond: '10 000 € de frais par personne, soit 2 500 € de réduction au plus.',
        attention: 'Les frais d’hébergement seuls, sans dépendance, ne comptent pas.',
      },
    ],
  },
  {
    title: 'Bon à savoir',
    rows: [
      {
        id: 'diff', icon: 'info', tone: 'gray', name: 'Réduction ou crédit ?', sub: 'La différence qui compte',
        principe: 'Une réduction baisse votre impôt, jusqu’à zéro. Un crédit va plus loin : si vous ne payez pas d’impôt, l’État vous verse la différence.',
      },
      {
        id: 'acpt', icon: 'info', tone: 'gray', name: 'L’avance de janvier', sub: '60 % versés mi-janvier',
        principe: 'Mi-janvier, l’État vous verse 60 % des crédits et réductions de l’an dernier. Le reste arrive à l’été, après votre déclaration.',
        attention: 'Si vous avez arrêté une dépense (ex. aide à domicile), signalez-le avant mi-décembre, sinon il faudra rembourser en septembre.',
      },
      {
        id: 'plaf', icon: 'info', tone: 'gray', name: 'Le plafond de 10 000 €', sub: 'Pour l’ensemble des avantages',
        principe: 'La plupart des réductions et crédits additionnés ne peuvent pas dépasser 10 000 € par foyer et par an. Le PER et les dons n’en font pas partie.',
      },
    ],
  },
];
