/**
 * EARTHWORM mark: an earthworm curled into an "S" with a sprouting leaf.
 * Vector redraw of the brand logo so it stays sharp at every size.
 */
const BROWN = '#895a3e';
const LEAF = '#65a844';
const DARK = '#123b2a';

export function LogoMark({ className = 'h-10 w-auto' }) {
  return (
    <svg viewBox="10 20 78 96" className={className} aria-hidden="true">
      {/* worm body */}
      <path d="M47 57C31 54 18 60 22 72C25 81 44 80 62 82C83 84 84 101 62 101L25 101"
        fill="none" stroke={BROWN} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
      {/* collar band */}
      <path d="M14.5 65L31 72L19.5 80.5C16 76 14 70.5 14.5 65Z" fill={DARK} />
      {/* leaf */}
      <path d="M44 66C33 49 50 28 86 24C84 46 72 65 44 66Z" fill={LEAF} />
      {/* stem */}
      <path d="M46 63C52 53 60 46 70 40" fill="none" stroke={DARK} strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="71" cy="39.5" r="4.2" fill={DARK} />
    </svg>
  );
}

export default function Logo({ className = '', light = false }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark />
      <span className={`font-display text-xl font-extrabold tracking-[0.08em] ${light ? 'text-white' : 'text-forest-700'}`}>
        EARTH<span className={light ? 'text-forest-300' : 'text-earth-500'}>WORM</span>
      </span>
    </span>
  );
}
