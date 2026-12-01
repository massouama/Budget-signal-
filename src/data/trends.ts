import { fmt, rep, sum, type Tone } from '../lib/format';

export type Period = '3m' | '12m' | '3a';
export type TrendCat = 'total' | 'courses' | 'energie' | 'abos' | 'loisirs';

const M12 = ['Déc', 'Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov'];
const M12F = ['décembre 2025', 'janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre'];
const QL = ['2024', '', '', '', '2025', '', '', '', '2026', '', '', ''];
const QF = ['T1 2024', 'T2 2024', 'T3 2024', 'T4 2024', 'T1 2025', 'T2 2025', 'T3 2025', 'T4 2025', 'T1 2026', 'T2 2026', 'T3 2026', 'T4 2026'];

/** Dépenses mensuelles, décembre 2025 → novembre 2026. */
const S12: Record<TrendCat, number[]> = {
  total: [4120, 3210, 3080, 3150, 3240, 3190, 3330, 3620, 3410, 3690, 3380, 3512],
  courses: [520, 430, 410, 425, 430, 420, 445, 470, 440, 460, 425, 412],
  energie: rep(96, 11).concat([318]),
  abos: [71, 71, 71, 71, 71, 79, 79, 79, 86, 86, 94, 94],
  loisirs: [380, 210, 190, 220, 240, 260, 310, 420, 330, 250, 240, 240],
};
/** Moyennes mensuelles par trimestre, 2024 → 2026. */
const SQ: Record<TrendCat, number[]> = {
  total: [3150, 3180, 3420, 3610, 3190, 3240, 3490, 3760, 3147, 3253, 3573, 3446],
  courses: [400, 405, 420, 450, 415, 420, 430, 470, 422, 432, 457, 419],
  energie: [92, 92, 92, 148, 94, 94, 94, 160, 96, 96, 96, 207],
  abos: [62, 62, 64, 64, 66, 66, 68, 71, 71, 76, 81, 94],
  loisirs: [230, 250, 330, 320, 240, 260, 350, 340, 207, 250, 333, 240],
};

export const PERIODS: { id: Period; label: string }[] = [
  { id: '3m', label: '3 mois' }, { id: '12m', label: '12 mois' }, { id: '3a', label: '3 ans' },
];
export const CATS: { id: TrendCat; label: string }[] = [
  { id: 'total', label: 'Total' }, { id: 'courses', label: 'Courses' }, { id: 'energie', label: 'Énergie' },
  { id: 'abos', label: 'Abonnements' }, { id: 'loisirs', label: 'Loisirs' },
];
const SUBJ: Record<TrendCat, string> = {
  total: 'vous dépensez', courses: 'vos courses vous coûtent', energie: "l'énergie vous coûte",
  abos: 'vos abonnements vous coûtent', loisirs: 'vos loisirs vous coûtent',
};
const RANGE: Record<Period, string> = {
  '3m': 'septembre – novembre 2026', '12m': 'décembre 2025 – novembre 2026', '3a': '2024 – 2026, par trimestre',
};
const PLABEL: Record<Period, string> = { '3m': '3 mois', '12m': '12 mois', '3a': '3 ans' };

export type HlKind = 'up' | 'down' | 'flat' | 'peak' | 'target';
export interface Highlight { kind: HlKind; tone: Tone; title: string; text: string }
export interface Bar { value: number; h: number; hot: boolean; label: string; full: string }

export interface Trend {
  bars: Bar[];
  grid: { b: number; label: string }[];
  lineB: number;
  lineLabel: string;
  cap: string;
  big: string;
  sub: string;
  aria: string;
  highlights: Highlight[];
}

/**
 * Analyse une série : moyenne, pic, tendance (hausse, baisse, stabilité),
 * dépassements du budget. Tout est explicable en une phrase.
 */
export function computeTrend(period: Period, cat: TrendCat, budget: number, selected: number | null, height: number): Trend {
  let vals: number[], labs: string[], full: string[];
  if (period === '3a') { vals = SQ[cat]; labs = QL; full = QF; }
  else if (period === '3m') { vals = S12[cat].slice(9); labs = M12.slice(9); full = M12F.slice(9); }
  else { vals = S12[cat]; labs = M12; full = M12F; }

  const isTot = cat === 'total';
  const avg = sum(vals) / vals.length;
  const line = isTot ? budget : avg;
  let mx = 0, mn = 0;
  vals.forEach((v, i) => { if (v > vals[mx]) mx = i; if (v < vals[mn]) mn = i; });

  const steps = [25, 50, 100, 200, 250, 500, 1000, 1500, 2000];
  const step = steps.find((s) => s * 3 >= Math.max(vals[mx], line) * 1.05) ?? 2000;
  const scaleMax = step * 3;
  const sel = selected !== null && selected < vals.length ? selected : -1;

  const bars = vals.map((v, i) => ({
    value: v, label: labs[i], full: full[i],
    h: Math.max(4, Math.round((v / scaleMax) * height)),
    hot: isTot ? v > line * 1.03 : v > avg * 1.15,
  }));

  const ponct = vals[mx] > avg * 1.6;
  const kq = Math.max(1, Math.floor(vals.length / 3));
  const b0 = sum(vals.slice(0, kq)) / kq, b1 = sum(vals.slice(-kq)) / kq, chg = ((b1 - b0) / b0) * 100;

  let txt = `Sur ${PLABEL[period]}, ${SUBJ[cat]} en moyenne ${fmt(avg)} € par mois. Le plus haut : ${full[mx]} (${fmt(vals[mx])} €). `;
  txt += ponct ? `Ce pic est ponctuel : hors ${full[mx]}, la dépense reste stable.`
    : chg > 8 ? `Tendance à la hausse : +${Math.round(chg)} % sur la période.`
    : chg < -8 ? `Tendance à la baisse : −${Math.round(-chg)} % sur la période.` : 'Plutôt stable sur la période.';

  const highlights: Highlight[] = [];
  if (ponct) {
    const rest = vals.filter((_, i) => i !== mx);
    highlights.push({ kind: 'flat', tone: 'blue', title: 'Stable, hors un pic', text: `Hors ${full[mx]}, la dépense reste autour de ${fmt(sum(rest) / rest.length)} € par mois.` });
  } else if (chg > 8) highlights.push({ kind: 'up', tone: 'peach', title: 'Tendance à la hausse', text: `+${Math.round(chg)} % entre le début et la fin de la période.` });
  else if (chg < -8) highlights.push({ kind: 'down', tone: 'mint', title: 'Tendance à la baisse', text: `−${Math.round(-chg)} % entre le début et la fin de la période.` });
  else highlights.push({ kind: 'flat', tone: 'blue', title: 'Plutôt stable', text: 'Moins de 8 % d’écart entre le début et la fin de la période.' });

  highlights.push({ kind: 'peak', tone: 'peach', title: `Plus haut : ${full[mx]}`, text: `${fmt(vals[mx])} €` + (ponct ? ', un pic ponctuel.' : `. Plus bas : ${full[mn]} (${fmt(vals[mn])} €).`) });

  if (isTot) {
    const nOver = vals.filter((v) => v > budget).length;
    txt += nOver === 0 ? ' Jamais au-dessus de votre budget.' : ` ${nOver} ${nOver > 1 ? 'périodes' : 'période'} au-dessus de votre budget.`;
    highlights.push({ kind: 'target', tone: nOver ? 'peach' : 'mint', title: nOver === 0 ? 'Toujours dans le budget' : `${nOver} ${nOver > 1 ? 'périodes' : 'période'} au-dessus du budget`, text: `Votre budget : ${fmt(budget)} € par mois.` });
  } else {
    highlights.push({ kind: 'target', tone: 'blue', title: `Moyenne : ${fmt(avg)} € par mois`, text: 'La ligne pointillée du graphique.' });
  }

  const refName = isTot ? 'budget' : 'moyenne';
  let sub = RANGE[period];
  if (sel >= 0) {
    const dd = vals[sel] - line;
    sub = Math.abs(dd) < 1 ? `Pile dans la ${refName}` : `${dd > 0 ? '+' : '−'}${fmt(Math.abs(dd))} € par rapport à votre ${refName}`;
  }

  return {
    bars,
    grid: [1, 2, 3].map((k) => ({ b: Math.round(((step * k) / scaleMax) * height), label: fmt(step * k) })),
    lineB: Math.round((line / scaleMax) * height),
    lineLabel: `${isTot ? 'Budget' : 'Moyenne'} ${fmt(line)} €`,
    cap: sel >= 0 ? (period === '3a' ? `MOYENNE MENSUELLE · ${full[sel].toUpperCase()}` : full[sel].toUpperCase()) : 'MOYENNE MENSUELLE',
    big: fmt(sel >= 0 ? vals[sel] : avg),
    sub,
    aria: 'Graphique en barres. ' + txt,
    highlights,
  };
}
