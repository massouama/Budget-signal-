/**
 * Données de démonstration (fictives) : un foyer, « Camille », célibataire.
 * L'équipe data peut remplacer ce fichier par des données réelles
 * en respectant les mêmes types.
 */
import { fmt, nbsp, rep, type Tone } from '../lib/format';

export type AlertKind = 'bolt' | 'copy' | 'trend' | 'bag';
export type AlertId = 'energie' | 'assurance' | 'abos' | 'rentree';

export interface Alert {
  kind: AlertKind;
  tone: Tone;
  valTone: Tone | 'text';
  name: string;
  sub: string;
  val: string;
  tag: string;
  title: string;
  body: string;
  series: number[];
  hi: number[];
  from: string;
  to: string;
  chartLabel: string;
  checks: string[];
  verify: string;
}

export const ALERTS: Record<AlertId, Alert> = {
  energie: {
    kind: 'bolt', tone: 'peach', valTone: 'peach', name: 'Énergie', sub: 'Régularisation annuelle', val: '+222 €',
    tag: 'Écart · 8 novembre', title: 'Énergie : 318 €\nau lieu de 96 €', body: "Votre régularisation annuelle. Elle explique presque tout l'écart du mois.",
    series: rep(96, 11).concat([318]), hi: [11], from: 'Déc · 96 € / mois', to: 'Nov · 318 €', chartLabel: 'Onze mois à 96 euros, puis 318 euros en novembre',
    checks: ['Libellé « REGUL ANNUELLE »', "Même mois qu'en 2025"], verify: 'À vérifier : votre index de compteur',
  },
  assurance: {
    kind: 'copy', tone: 'lav', valTone: 'text', name: 'Assurance habitation', sub: 'Prélevée deux fois', val: '38,40 €',
    tag: 'Anomalie · 5 et 6 novembre', title: 'Assurance habitation\ndébitée deux fois', body: "Deux prélèvements identiques à un jour d'écart. D'habitude, un seul par mois.",
    series: rep(38.4, 11).concat([76.8]), hi: [11], from: 'Déc · 38,40 € / mois', to: 'Nov · 76,80 €', chartLabel: 'Onze mois à 38,40 euros, puis le double en novembre',
    checks: ['Même montant, même libellé', "Un jour d'écart seulement"], verify: 'À vérifier : votre espace assuré',
  },
  abos: {
    kind: 'trend', tone: 'blue', valTone: 'blue', name: 'Abonnements', sub: 'Hausse lente depuis mars', val: '+23 €',
    tag: 'Signal faible · depuis mars', title: 'Abonnements :\n+23 € par mois', body: 'Trois hausses de prix discrètes, sans nouvel abonnement.',
    series: [71, 71, 71, 71, 71, 79, 79, 79, 86, 86, 94, 94], hi: [5, 8, 10], from: 'Mars · 71 €', to: 'Nov · 94 €', chartLabel: 'Abonnements passés de 71 à 94 euros en trois hausses',
    checks: ['3 hausses de prix détectées', 'Aucun nouvel abonnement'], verify: 'À vérifier : ceux que vous utilisez encore',
  },
  rentree: {
    kind: 'bag', tone: 'lav', valTone: 'peach', name: 'Rentrée', sub: 'Fournitures et vêtements', val: '+260 €',
    tag: 'Écart · septembre', title: 'Shopping : 620 €\nau lieu de 360 €', body: "Comme chaque année en septembre. L'écart est saisonnier.",
    series: [350, 360, 520, 330, 340, 360, 350, 370, 360, 380, 360, 620], hi: [11], from: 'Oct 2025 · 350 €', to: 'Sep · 620 €', chartLabel: 'Shopping stable autour de 360 euros, puis 620 euros en septembre',
    checks: ['Même période que la rentrée 2025', 'Achats concentrés sur 2 semaines'], verify: 'À vérifier : rien de particulier, c’est saisonnier',
  },
};

/** Montant habituel par catégorie (moyenne des 12 derniers mois). */
export const HAB: Record<string, number> = {
  Logement: 1250, Courses: 430, Shopping: 360, 'Énergie': 96, Loisirs: 250, Restaurants: 210,
  Transports: 190, Assurances: 77, Abonnements: 80, 'Santé': 75,
};

export interface Month {
  label: string;
  spent: number;
  statement: string;
  tickets: number;
  alerts: AlertId[];
  cats: Record<string, number>;
  /** Synthèse en langage naturel ; dépend du budget choisi. */
  syn: (budget: number) => string[];
}

function vsBudget(spent: number, budget: number) {
  const d = spent - budget;
  if (d > 0) return `soit ${fmt(d)} € de plus que votre budget de ${fmt(budget)} €`;
  if (d < 0) return `soit ${fmt(-d)} € de moins que votre budget de ${fmt(budget)} €`;
  return 'exactement votre budget';
}

export const MONTHS: Month[] = [
  {
    label: 'Septembre', spent: 3690, statement: 'La rentrée a pesé,\ncomme chaque année.', tickets: 5, alerts: ['rentree'],
    cats: { Logement: 1250, Courses: 460, Shopping: 620, 'Énergie': 96, Loisirs: 250, Restaurants: 200, Transports: 210, Assurances: 77, Abonnements: 86, 'Santé': 90, Divers: 351 },
    syn: (b) => ([
      `En septembre, vous avez dépensé 3 690 €, ${vsBudget(3690, b)}.`,
      "L'écart vient surtout de la rentrée : 620 € de shopping au lieu de 360 € habituellement. C'est saisonnier : septembre 2025 avait suivi le même schéma.",
      'Vos abonnements augmentent discrètement : 86 € ce mois-ci, contre 71 € en mars, sans nouvel abonnement.',
      'Le reste de vos dépenses est dans vos habitudes, et votre épargne progresse de 150 €.',
    ]).map(nbsp),
  },
  {
    label: 'Octobre', spent: 3380, statement: 'Un mois calme,\ndans vos habitudes.', tickets: 7, alerts: [],
    cats: { Logement: 1250, Courses: 425, Shopping: 350, 'Énergie': 96, Loisirs: 240, Restaurants: 230, Transports: 190, Assurances: 77, Abonnements: 94, 'Santé': 70, Divers: 358 },
    syn: (b) => ([
      `En octobre, vous avez dépensé 3 380 €, ${vsBudget(3380, b)}.`,
      'Aucun écart notable : vos grandes catégories sont proches de leurs habitudes.',
      'Seul point discret : vos abonnements passent de 86 € à 94 €. Une hausse de prix, pas un nouvel abonnement.',
      "Votre épargne progresse de 150 €. À venir en novembre : la régularisation annuelle d'énergie.",
    ]).map(nbsp),
  },
  {
    label: 'Novembre', spent: 3512, statement: "Un mois normal,\nsauf l'énergie.", tickets: 6, alerts: ['energie', 'assurance', 'abos'],
    cats: { Logement: 1250, Courses: 412, Shopping: 380, 'Énergie': 318, Loisirs: 240, Restaurants: 210, Transports: 186, Assurances: 115, Abonnements: 94, 'Santé': 65, Divers: 242 },
    syn: (b) => ([
      `En novembre, vous avez dépensé 3 512 €, ${vsBudget(3512, b)}.`,
      "Presque tout l'écart vient d'une seule ligne : la régularisation annuelle d'énergie, 318 € au lieu de 96 €. Sans elle, vous auriez dépensé 3 290 €.",
      "Deux points méritent un regard : votre assurance habitation semble prélevée deux fois (38,40 €), et vos abonnements coûtent 23 € de plus par mois qu'en mars, sans nouvel abonnement.",
      "Bonne nouvelle : vos courses baissent légèrement (412 € contre 430 € d'habitude) et votre épargne progresse de 150 €.",
      "À venir : les fêtes. L'an dernier, décembre avait dépassé le budget de 820 €.",
    ]).map(nbsp),
  },
];

export interface CalEvent { top: string; bottom: string; title: string; sub: string; tone: Tone }

/** Calendrier budgétaire français. */
export const CAL: CalEvent[] = [
  { top: '15', bottom: 'DÉC.', title: 'Assurance auto', sub: 'Échéance annuelle · 412 €', tone: 'lav' },
  { top: '24', bottom: 'DÉC.', title: "Fêtes de fin d'année", sub: "L'an dernier : +820 € au-dessus du budget", tone: 'peach' },
  { top: 'Janv.', bottom: '2027', title: "Soldes d'hiver", sub: "L'an dernier : dans le budget", tone: 'mint' },
  { top: 'Avr.', bottom: '2027', title: 'Déclaration des revenus 2026', sub: 'Budget Signal prépare votre estimation', tone: 'blue' },
  { top: 'Sept.', bottom: '2027', title: 'Rentrée', sub: "L'an dernier : +390 € au-dessus du budget", tone: 'peach' },
  { top: 'Sept.', bottom: '2027', title: 'Nouveau taux de prélèvement', sub: 'Issu de votre déclaration de printemps', tone: 'blue' },
  { top: 'Nov.', bottom: '2027', title: "Régularisation d'énergie", sub: 'Cette année : 318 €', tone: 'peach' },
];

export const PROFILE = { name: 'Camille', initial: 'C', situation: 'Célibataire · 1 part fiscale', income: 3840 };

export const SAVINGS = { label: 'Livret A', balance: 8420, goal: 10000, monthly: 150, start: 6770, rate: 0.017 };
