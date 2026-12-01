/**
 * Indicateurs économiques réels au 1er décembre 2026
 * (Insee, Banque de France, BCE, CRE, ministère de l'Économie, Crédit Logement/CSA).
 * Dans la version réelle, ces valeurs seraient mises à jour automatiquement.
 */
export type EcoTone = 'bad' | 'good' | 'neutral';
export type Arrow = 'up' | 'down' | 'none';
export interface EcoRow { name: string; sub: string; val: string; tone: EcoTone; arrow: Arrow; why?: string }
export interface EcoGroup { title: string; rows: EcoRow[] }
export type EcoSeg = 'prix' | 'taux' | 'etat' | 'avenir';

export const ECO_SEGS: { id: EcoSeg; label: string }[] = [
  { id: 'prix', label: 'Prix' }, { id: 'taux', label: 'Taux' }, { id: 'etat', label: 'État' }, { id: 'avenir', label: 'À venir' },
];

export const ECODATA: Record<Exclude<EcoSeg, 'etat'>, EcoGroup[]> = {
  prix: [
    {
      title: 'Les prix sur un an', rows: [
        { name: 'Énergie', sub: 'Électricité, gaz, carburants · novembre', val: '+19,2 %', tone: 'bad', arrow: 'up', why: 'Le choc énergétique lié au conflit au Moyen-Orient pèse depuis février. La hausse ralentit : +24,1 % en octobre.' },
        { name: 'Produits frais', sub: 'Fruits, légumes, poisson · octobre', val: '+8,0 %', tone: 'bad', arrow: 'up' },
        { name: 'Services', sub: 'Transports, santé, loisirs · octobre', val: '+2,7 %', tone: 'bad', arrow: 'up' },
        { name: 'Loyers (IRL)', sub: 'Hausse maximale autorisée · 3e trimestre', val: '+1,57 %', tone: 'bad', arrow: 'up', why: 'Si votre bail se réfère au 3e trimestre, votre loyer peut être révisé de 1,57 % au plus.' },
        { name: 'Alimentation', sub: 'Ensemble · octobre', val: '+1,2 %', tone: 'bad', arrow: 'up' },
        { name: 'Produits manufacturés', sub: 'Vêtements, équipement · octobre', val: '−0,2 %', tone: 'good', arrow: 'down' },
      ],
    },
    {
      title: 'À la pompe et au compteur', rows: [
        { name: 'Gazole', sub: 'Prix moyen au litre · 18 novembre', val: '2,16 €', tone: 'good', arrow: 'down', why: '2,39 € fin octobre. L’État vend du gazole des stocks stratégiques à prix coûtant depuis le 1er novembre.' },
        { name: 'SP95-E10', sub: 'Prix moyen au litre · 18 novembre', val: '1,99 €', tone: 'good', arrow: 'down', why: '2,13 € fin octobre.' },
        { name: 'Gaz (prix repère)', sub: 'Au 1er décembre', val: '+5,8 %', tone: 'bad', arrow: 'up', why: '206,26 €/MWh : +51 % en un an. Les offres à prix fixe ne sont pas concernées.' },
        { name: 'Électricité (tarif Bleu)', sub: 'Depuis le 1er août', val: '+2,5 %', tone: 'bad', arrow: 'up', why: 'Prochain changement le 1er février 2027, avec un rattrapage de coûts déjà prévu par la CRE.' },
      ],
    },
  ],
  taux: [
    {
      title: 'Épargne et crédit', rows: [
        { name: 'Livret A', sub: 'Depuis le 1er août 2026', val: '1,7 %', tone: 'good', arrow: 'up', why: 'Il était à 1,5 % de février à juillet. Sur vos 8 420 €, cela fait ≈ 143 € d’intérêts par an.' },
        { name: 'LEP', sub: 'Sous conditions de revenus', val: '2,5 %', tone: 'neutral', arrow: 'none' },
        { name: 'Crédit immobilier', sub: 'Taux moyen · octobre', val: '3,49 %', tone: 'bad', arrow: 'up', why: '3,16 % en décembre 2025. Emprunter coûte plus cher depuis l’été.' },
        { name: 'Taux de la BCE', sub: 'Taux de dépôt', val: '2,50 %', tone: 'neutral', arrow: 'up', why: 'Relevé en septembre 2026 face à l’inflation, inchangé en octobre.' },
      ],
    },
    {
      title: 'Travail', rows: [
        { name: 'SMIC net', sub: 'Temps plein · depuis le 1er juin', val: '1 478 €', tone: 'good', arrow: 'up', why: '1 477,93 € net : +2,41 %, déclenché automatiquement par l’inflation.' },
        { name: 'Chômage', sub: '3e trimestre 2026', val: '8,2 %', tone: 'bad', arrow: 'up', why: '+0,4 point sur un an, mais −0,1 point sur le trimestre.' },
      ],
    },
  ],
  avenir: [
    {
      title: 'Prévisions · Banque de France', rows: [
        { name: 'Inflation 2026', sub: 'Moyenne annuelle', val: '2,3 %', tone: 'bad', arrow: 'up' },
        { name: 'Inflation 2027', sub: 'Retour sous les 2 %', val: '1,9 %', tone: 'good', arrow: 'down', why: 'La Banque de France prévoit un retour des gains de pouvoir d’achat à partir de 2027.' },
        { name: 'Inflation 2028', sub: 'Moyenne annuelle', val: '1,6 %', tone: 'good', arrow: 'down' },
        { name: 'Croissance 2026', sub: 'PIB', val: '0,4 %', tone: 'bad', arrow: 'down' },
        { name: 'Croissance 2027', sub: 'PIB', val: '0,9 %', tone: 'good', arrow: 'up' },
      ],
    },
    {
      title: 'Déjà annoncé', rows: [
        { name: 'Électricité', sub: 'Au 1er février 2027', val: 'Hausse', tone: 'bad', arrow: 'up', why: 'La CRE a prévu d’y intégrer un rattrapage de coûts de 2026. Le montant n’est pas encore connu.' },
        { name: 'Déficit public 2027', sub: 'Objectif du budget 2027', val: '5,0 %', tone: 'good', arrow: 'down', why: 'Contre 5,4 % du PIB prévus pour 2026, avec 54 Md€ d’effort annoncé.' },
        { name: 'Dette publique 2027', sub: 'Prévision du gouvernement', val: '121,7 %', tone: 'bad', arrow: 'up' },
      ],
    },
  ],
};

/** Où vont 1 000 € d'impôts (en euros). */
export const MILLE: [string, number, string][] = [
  ['Protection sociale', 561, 'blueS'], ['Éducation', 88, 'mintS'], ['Fonctionnement', 66, 'lavS'], ['Économie', 59, 'sunS'],
  ['Transports', 50, 'peachS'], ['Charge de la dette', 31, 'peach'], ['Défense', 31, 'gray'], ['Autres', 114, 'barN'],
];

export const ETAT = {
  dette: '3 595', dettePib: '119,0 % du PIB · 121,7 % prévus en 2027',
  deficit: '5,4 %', deficitObj: 'Objectif 2027 : 5,0 %',
  interets: '79,2', interetsObj: '91,2 Md€ prévus en 2027',
};
