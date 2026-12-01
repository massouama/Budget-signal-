/** Formate un nombre à la française : espaces fines insécables, signe moins typographique. */
export function fmt(n: number): string {
  const t = String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return (n < 0 ? '−' : '') + t;
}

export const sum = (a: number[]) => a.reduce((t, v) => t + v, 0);
export const rep = <T,>(v: T, n: number): T[] => Array.from({ length: n }, () => v);

/** Couleurs pastel disponibles dans le thème (voir styles.css). */
export type Tone = 'peach' | 'blue' | 'mint' | 'lav' | 'sun' | 'gray';
export const fill = (t: Tone) => `var(--${t}F)`;
export const ink = (t: Tone) => `var(--${t})`;
export const soft = (t: Tone) => `var(--${t}S)`;

/** Empêche les retours à la ligne au milieu des montants (« 3 512 € »). */
export const nbsp = (s: string) => s.replace(/(\d) (\d{3})/g, '$1 $2').replace(/ (€|%)/g, ' $1');
