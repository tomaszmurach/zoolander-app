import { cn } from "../lib/cn";

export interface MockQrCodeProps {
  /** Seed for the pattern: the same value always renders the same code. */
  value: string;
  /** Modules per side (odd number, ≥ 21). */
  modules?: number;
  /** Accessible label. */
  label?: string;
  /** Character shown in the centre badge. */
  centerMark?: string;
  className?: string;
}

/* Small deterministic PRNG (mulberry32) seeded from a string hash. */
function seededRandom(seedText: string): () => number {
  let h = 1779033703 ^ seedText.length;
  for (let i = 0; i < seedText.length; i++) {
    h = Math.imul(h ^ seedText.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Visual QR-code placeholder: finder patterns, timing lines and a seeded
 * module pattern. It looks like a QR code but encodes nothing.
 */
export function MockQrCode({ value, modules = 29, label, centerMark = "Z", className }: MockQrCodeProps) {
  const n = Math.max(21, modules | 1);
  const random = seededRandom(value);
  const center = Math.floor(n / 2);
  const logoHalf = 3;

  const isFinderZone = (x: number, y: number) =>
    (x < 8 && y < 8) || (x >= n - 8 && y < 8) || (x < 8 && y >= n - 8);
  const isLogoZone = (x: number, y: number) =>
    Math.abs(x - center) <= logoHalf && Math.abs(y - center) <= logoHalf;

  let path = "";
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (isFinderZone(x, y) || isLogoZone(x, y)) continue;
      const timing = x === 6 || y === 6;
      const dark = timing ? (x + y) % 2 === 0 : random() < 0.48;
      if (dark) path += `M${x} ${y}h1v1h-1z`;
    }
  }

  const finders = [
    [0, 0],
    [n - 7, 0],
    [0, n - 7],
  ] as const;

  return (
    <svg
      viewBox={`-2 -2 ${n + 4} ${n + 4}`}
      role="img"
      aria-label={label ?? "Kod QR (makieta)"}
      shapeRendering="crispEdges"
      className={cn("block h-auto w-full", className)}
    >
      <rect x={-2} y={-2} width={n + 4} height={n + 4} rx={1.5} fill="#ffffff" />
      <path d={path} fill="currentColor" />
      {finders.map(([fx, fy]) => (
        <g key={`${fx}-${fy}`} shapeRendering="geometricPrecision">
          <rect x={fx} y={fy} width={7} height={7} rx={1.6} fill="currentColor" />
          <rect x={fx + 1} y={fy + 1} width={5} height={5} rx={1.1} fill="#ffffff" />
          <rect x={fx + 2} y={fy + 2} width={3} height={3} rx={0.8} fill="currentColor" />
        </g>
      ))}
      <g shapeRendering="geometricPrecision">
        <rect
          x={center - logoHalf + 0.5}
          y={center - logoHalf + 0.5}
          width={logoHalf * 2}
          height={logoHalf * 2}
          rx={1.4}
          fill="currentColor"
        />
        <text
          x={center + 0.5}
          y={center + 0.5}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={4.6}
          fontWeight={600}
          fill="#ffffff"
          className="font-serif"
        >
          {centerMark}
        </text>
      </g>
    </svg>
  );
}
