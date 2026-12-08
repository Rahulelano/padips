import type { SVGProps } from 'react';

/** Hand-drawn style botanical line art. All inherit `currentColor`. */
type P = SVGProps<SVGSVGElement>;
const base = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export const LeafMark = (p: P) => (
  <svg viewBox="0 0 32 32" aria-hidden {...p}>
    <path d="M16 28C16 18 21 9.5 28 5c0 11-4.5 19-12 23Z" fill="currentColor" opacity=".9" />
    <path d="M16 28c0-7.5-4-14-10.5-16.5C5.5 20 9.5 26 16 28Z" fill="currentColor" opacity=".45" />
    <path d="M16 29V15" {...base} strokeWidth="1.4" />
  </svg>
);

/** PADIPS emblem — a leafy stem rising from roots. */
export const TreeMark = (p: P) => (
  <svg viewBox="0 0 48 64" aria-hidden {...p}>
    <g fill="currentColor">
      <path d="M24 4c3 4 3.4 8.6 0 13-3.4-4.4-3-9 0-13Z" />
      <path d="M24.6 15c4.2-1 8.4.2 11 3.4-4 1.4-8 .4-11-3.4Z" />
      <path d="M23.4 15c-4.2-1-8.4.2-11 3.4 4 1.4 8 .4 11-3.4Z" />
      <path d="M24.8 23.5c5-.9 9.8.8 12.6 4.6-4.8 1.3-9.4 0-12.6-4.6Z" />
      <path d="M23.2 23.5c-5-.9-9.8.8-12.6 4.6 4.8 1.3 9.4 0 12.6-4.6Z" />
      <path d="M25 32.5c5.6-.6 10.6 1.6 13.4 5.8-5.2 1-10-.8-13.4-5.8Z" />
      <path d="M23 32.5c-5.6-.6-10.6 1.6-13.4 5.8 5.2 1 10-.8 13.4-5.8Z" />
    </g>
    <g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.6">
      <path d="M24 8v40" />
      <path d="M24 46c-2 4-6 6-10 7M24 46c2 4 6 6 10 7M24 48v9M21 51c-2 3-3 6-3 9M27 51c2 3 3 6 3 9" strokeWidth="1.2" />
    </g>
  </svg>
);

export const Sprig = (p: P) => (
  <svg viewBox="0 0 120 220" aria-hidden {...p}>
    <g {...base} strokeWidth="1.3">
      <path d="M60 215C58 160 62 100 74 10" />
      <path d="M61 180c-14-6-26-20-28-38 14 4 25 18 28 38Z" />
      <path d="M62 150c14-8 22-22 22-40-14 6-21 20-22 40Z" />
      <path d="M63 118c-13-6-22-19-23-35 13 4 21 17 23 35Z" />
      <path d="M66 88c12-8 19-21 19-36-12 6-18 19-19 36Z" />
      <path d="M68 58c-10-5-17-15-18-28 10 3 16 13 18 28Z" />
      <path d="M71 34c8-6 12-14 12-24-8 4-12 13-12 24Z" />
      <path d="M48 150c4 2 8 5 10 9M75 115c-4 2-7 4-9 8M51 92c3 2 6 5 8 9" opacity=".6" />
    </g>
  </svg>
);

export const Fern = (p: P) => (
  <svg viewBox="0 0 200 200" aria-hidden {...p}>
    <g {...base} strokeWidth="1.2">
      <path d="M20 190C70 150 120 90 180 20" />
      {Array.from({ length: 9 }).map((_, i) => {
        const t = i / 9;
        const x = 20 + t * 160;
        const y = 190 - t * 170 - Math.sin(t * Math.PI) * 18;
        const s = 26 - i * 2;
        return (
          <g key={i}>
            <path d={`M${x} ${y}c${-s * 0.2} ${-s * 0.9} ${-s * 0.9} ${-s * 1.2} ${-s * 1.3} ${-s * 1.1}`} />
            <path d={`M${x} ${y}c${s * 0.9} ${s * 0.1} ${s * 1.3} ${s * 0.6} ${s * 1.3} ${s * 1.1}`} />
          </g>
        );
      })}
    </g>
  </svg>
);

export const Branch = (p: P) => (
  <svg viewBox="0 0 260 120" aria-hidden {...p}>
    <g {...base} strokeWidth="1.2">
      <path d="M5 100C70 80 150 70 255 30" />
      <path d="M45 90c-6-16-2-32 12-42 4 16 0 30-12 42Z" />
      <path d="M85 82c10-12 26-16 40-10-10 12-25 15-40 10Z" />
      <path d="M120 76c-4-18 4-34 20-40 2 17-6 31-20 40Z" />
      <path d="M160 64c12-10 28-10 40-2-12 10-27 10-40 2Z" />
      <path d="M195 50c-2-16 6-29 20-34 1 15-6 27-20 34Z" />
      <circle cx="232" cy="38" r="3.5" />
      <circle cx="68" cy="94" r="2.5" />
    </g>
  </svg>
);

export const Bloom = (p: P) => (
  <svg viewBox="0 0 120 160" aria-hidden {...p}>
    <g {...base} strokeWidth="1.2">
      <path d="M60 155V70" />
      <path d="M60 70c-10-8-14-22-6-34 6 6 10 14 6 34Z" />
      <path d="M60 70c10-8 14-22 6-34-6 6-10 14-6 34Z" />
      <path d="M60 70c-16 0-28-8-30-22 12-2 24 6 30 22Z" />
      <path d="M60 70c16 0 28-8 30-22-12-2-24 6-30 22Z" />
      <path d="M60 122c-14-2-26-12-28-26 14 2 24 12 28 26ZM60 108c12-4 22-14 22-28-12 4-20 14-22 28Z" />
    </g>
  </svg>
);

/* ---------- Value icons (line art) ---------- */
export const IconMaterials = (p: P) => (
  <svg viewBox="0 0 64 64" aria-hidden {...p}>
    <g {...base} strokeWidth="1.4">
      <path d="M32 56C32 38 38 22 54 10c2 22-6 38-22 46Z" />
      <path d="M32 56c0-12-6-22-18-28-2 14 4 24 18 28Z" />
      <path d="M32 58V34M40 30l-6 8M22 36l6 6" />
    </g>
  </svg>
);
export const IconInnovation = (p: P) => (
  <svg viewBox="0 0 64 64" aria-hidden {...p}>
    <g {...base} strokeWidth="1.4">
      <circle cx="32" cy="32" r="20" />
      <path d="M32 12c-8 6-12 13-12 20s4 14 12 20M32 12c8 6 12 13 12 20s-4 14-12 20M12 32h40" />
      <path d="M44 8c4 0 8 2 10 6-4 1-8 0-10-6Z" />
    </g>
  </svg>
);
export const IconEveryday = (p: P) => (
  <svg viewBox="0 0 64 64" aria-hidden {...p}>
    <g {...base} strokeWidth="1.4">
      <rect x="14" y="10" width="30" height="42" rx="3" />
      <path d="M20 20h18M20 28h18M20 36h11" />
      <path d="M50 14l4 4-16 26-6 2 2-6Z" />
    </g>
  </svg>
);
