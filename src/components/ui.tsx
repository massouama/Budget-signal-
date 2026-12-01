import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';
import { fill, ink, type Tone } from '../lib/format';

export function Tile({ icon, tone, size = 'sm' }: { icon: IconName; tone: Tone; size?: 'sm' | 'lg' }) {
  return (
    <span aria-hidden="true" className={size === 'lg' ? 'tile lg' : 'tile'} style={{ background: fill(tone), color: ink(tone) }}>
      <Icon name={icon} size={size === 'lg' ? 20 : 17} />
    </span>
  );
}

export function Sep({ inset = 16 }: { inset?: number }) {
  return <div aria-hidden="true" className="sep" style={{ marginLeft: inset }} />;
}

export function Chevron({ open = false }: { open?: boolean }) {
  return <span className="chev" style={{ transform: open ? 'rotate(90deg)' : 'none' }}><Icon name="chevR" size={12} /></span>;
}

export function Label({ children }: { children: ReactNode }) {
  return <p className="label">{children}</p>;
}

export function Amount({ value, unit = '€', className = 'big num' }: { value: string; unit?: string; className?: string }) {
  return <p className={className}>{value}<span className="unit"> {unit}</span></p>;
}

export function Progress({ pct, color = 'var(--mintS)' }: { pct: number; color?: string }) {
  return <div className="bar" aria-hidden="true"><i style={{ width: `${Math.min(100, pct)}%`, background: color }} /></div>;
}

export function Seg<T extends string>({ items, value, onChange, label, style }: { items: { id: T; label: string }[]; value: T; onChange: (v: T) => void; label: string; style?: React.CSSProperties }) {
  return (
    <div role="group" aria-label={label} className="seg" style={style}>
      {items.map((it) => (
        <button key={it.id} aria-pressed={it.id === value} onClick={() => onChange(it.id)}>{it.label}</button>
      ))}
    </div>
  );
}

export function Stepper({ value, onMinus, onPlus, big = false }: { value: string; onMinus: () => void; onPlus: () => void; big?: boolean }) {
  const btn = big ? { width: 52, height: 52 } : { width: 40, height: 40 };
  return (
    <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: big ? 16 : 4 }}>
      <button onClick={onMinus} aria-label="Diminuer le budget" className={big ? 'round glass' : 'round'} style={{ ...btn, background: big ? undefined : 'var(--track)' }}><Icon name="minus" size={big ? 18 : 14} /></button>
      {big ? <p className="big num" style={{ minWidth: 180, textAlign: 'center' }}>{value}<span className="unit"> €</span></p>
        : <span className="hl num" style={{ minWidth: 76, textAlign: 'center' }}>{value} €</span>}
      <button onClick={onPlus} aria-label="Augmenter le budget" className={big ? 'round glass' : 'round'} style={{ ...btn, background: big ? undefined : 'var(--track)' }}><Icon name="plus" size={big ? 18 : 14} /></button>
    </span>
  );
}
