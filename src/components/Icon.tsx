import type { CSSProperties, ReactNode } from 'react';

type Def = { body: ReactNode; fill?: boolean; sw?: number };

const D: Record<string, Def> = {
  chevR: { body: <path d="M9 18l6-6-6-6" />, sw: 3 },
  chevL: { body: <path d="M15 18l-6-6 6-6" />, sw: 3 },
  chevD: { body: <path d="M6 9l6 6 6-6" />, sw: 3 },
  close: { body: <path d="M6 6l12 12M18 6L6 18" />, sw: 3 },
  check: { body: <path d="M5 12l5 5 9-10" />, sw: 2.8 },
  minus: { body: <path d="M5 12h14" />, sw: 2.8 },
  plus: { body: <path d="M12 5v14M5 12h14" />, sw: 2.8 },
  lines: { body: <path d="M4 6h16M4 12h16M4 18h10" />, sw: 2.4 },
  bolt: { body: <path d="M13 2L4 14h7l-1 8 9-12h-7z" />, fill: true },
  copy: { body: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></>, sw: 2.2 },
  trend: { body: <><path d="M3 17l6-6 4 4 8-8" /><path d="M15 7h6v6" /></>, sw: 2.4 },
  down: { body: <><path d="M3 7l6 6 4-4 8 8" /><path d="M15 17h6v-6" /></>, sw: 2.6 },
  flat: { body: <path d="M4 12h16" />, sw: 2.6 },
  peak: { body: <path d="M3 20l6-10 4 6 3-4 5 8z" />, sw: 2.4 },
  target: { body: <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3" /></>, sw: 2.4 },
  bag: { body: <><path d="M5 8h14l-1 12H6z" /><path d="M9 8a3 3 0 0 1 6 0" /></>, sw: 2.2 },
  arrowUp: { body: <path d="M12 19V5M5 12l7-7 7 7" />, sw: 3.4 },
  arrowDown: { body: <path d="M12 5v14M5 12l7 7 7-7" />, sw: 3.4 },
  sun: { body: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>, sw: 2 },
  moon: { body: <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />, sw: 2 },
  scan: { body: <path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 9h8M8 12h8M8 15h5" />, sw: 2 },
  tabMois: { body: <><path d="M12 3a9 9 0 1 0 9 9h-9z" /><path d="M15 3.5A9 9 0 0 1 20.5 9H15z" /></>, sw: 2 },
  tabTend: { body: <path d="M4 20V11M10 20V5M16 20v-6M22 20H2" />, sw: 2 },
  tabImp: { body: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" /><path d="M9 8h6M9 12h6" /></>, sw: 2 },
  tabEco: { body: <><path d="M3 21h18" /><path d="M4 10h16" /><path d="M12 3l8 4H4z" /><path d="M6 10v8M10 10v8M14 10v8M18 10v8" /></>, sw: 2 },
  info: { body: <><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5h.01" /></>, sw: 2.4 },
  warn: { body: <><circle cx="12" cy="12" r="8" /><path d="M12 8v5M12 16h.01" /></>, sw: 2.4 },
  calendar: { body: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /></>, sw: 2.2 },
  pulse: { body: <path d="M3 12h4l3-7 4 14 3-7h4" />, sw: 2.4 },
  hour: { body: <path d="M6 3h12M6 21h12M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9" />, sw: 2.2 },
  heart: { body: <path d="M12 21s-7.5-4.6-9.6-9.2A5.3 5.3 0 0 1 12 6.1a5.3 5.3 0 0 1 9.6 5.7C19.5 16.4 12 21 12 21z" />, fill: true },
  house: { body: <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />, sw: 2.2 },
  people: { body: <><circle cx="9" cy="8" r="3" /><path d="M3 20a6 6 0 0 1 12 0" /><path d="M16 5a3 3 0 0 1 0 6M21 20a6 6 0 0 0-4-5.7" /></>, sw: 2.2 },
  car: { body: <><path d="M3 13l2-5h14l2 5v5h-3v-2H6v2H3z" /><path d="M7 13h.01M17 13h.01" /></>, sw: 2.2 },
  child: { body: <><circle cx="12" cy="7" r="3" /><path d="M6 21v-2a6 6 0 0 1 12 0v2" /></>, sw: 2.2 },
  cap: { body: <><path d="M2 9l10-5 10 5-10 5z" /><path d="M6 11v5c3 2 9 2 12 0v-5" /></>, sw: 2.2 },
  person: { body: <><circle cx="11" cy="5" r="2.5" /><path d="M8 21l2-8-2-2v-1a3 3 0 0 1 6 0v4l2 7" /><path d="M17 13v8" /></>, sw: 2.2 },
};

export type IconName = keyof typeof D;

export function Icon({ name, size = 17, sw, style, label }: { name: IconName; size?: number; sw?: number; style?: CSSProperties; label?: string }) {
  const d = D[name];
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={style} {...a11y}
      fill={d.fill ? 'currentColor' : 'none'} stroke={d.fill ? 'none' : 'currentColor'}
      strokeWidth={sw ?? d.sw ?? 2.2} strokeLinecap="round" strokeLinejoin="round">
      {d.body}
    </svg>
  );
}
