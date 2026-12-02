import { useEffect, useRef, useState } from 'react';

/** Durées de l'animation d'ouverture (ms). */
const DRAW = 3000;   // la ligne traverse l'écran
const LOGO = 1400;   // le logo apparaît
const OUT = 600;     // l'écran d'ouverture s'efface
export const SPLASH_TOTAL = DRAW + LOGO + OUT;

/** Le battement du logo (M3 12h4 l3-7 4 14 3-7h4) placé au centre d'une ligne qui traverse l'écran. */
function signalPath(W: number, y: number, k: number) {
  const pulse = 18 * k;
  const a = W / 2 - pulse / 2;
  return `M0 ${y} H${a + 4 * k} l${3 * k} ${-7 * k} l${4 * k} ${14 * k} l${3 * k} ${-7 * k} H${W}`;
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Animation à l'ouverture de l'app : un signal parcourt l'écran de gauche à droite,
 * puis se transforme en logo Budget Signal.
 */
export function Splash({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState<'draw' | 'logo' | 'out'>('draw');
  const pathRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);
  const [W] = useState(() => window.innerWidth);
  const H = 200, y = 100, k = 7;

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const path = pathRef.current, dot = dotRef.current;
    if (!path || !dot) return;
    const L = path.getTotalLength();
    path.style.strokeDasharray = `${L}`;
    path.style.strokeDashoffset = `${L}`;
    let raf = 0;
    const t0 = performance.now();
    const timers: number[] = [];
    const finish = () => {
      setPhase('logo');
      timers.push(window.setTimeout(() => setPhase('out'), LOGO));
      timers.push(window.setTimeout(onDone, LOGO + OUT));
    };
    if (reduce) {
      path.style.strokeDashoffset = '0';
      finish();
    } else {
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / DRAW);
        const e = ease(t);
        path.style.strokeDashoffset = `${L * (1 - e)}`;
        const p = path.getPointAtLength(L * e);
        dot.setAttribute('cx', `${p.x}`);
        dot.setAttribute('cy', `${p.y}`);
        if (t < 1) raf = requestAnimationFrame(step); else finish();
      };
      raf = requestAnimationFrame(step);
    }
    return () => { cancelAnimationFrame(raf); timers.forEach(clearTimeout); };
  }, [onDone]);

  return (
    <div className={`splash ${phase}`} aria-hidden="true">
      <svg className="splash-line" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <path ref={pathRef} d={signalPath(W, y, k)} fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        <circle ref={dotRef} r="5" cx="0" cy={y} className="splash-dot" />
      </svg>
      <div className="splash-logo">
        <span className="splash-tile">
          <svg width="44" height="44" viewBox="0 0 24 24"><path d="M3 12h4l3-7 4 14 3-7h4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
        <span className="splash-name">Budget Signal</span>
      </div>
    </div>
  );
}
