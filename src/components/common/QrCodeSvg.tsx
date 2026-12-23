import React from 'react';

interface QrCodeSvgProps {
  value: string;
  size?: number;
  label?: string;
}

export const QrCodeSvg: React.FC<QrCodeSvgProps> = ({ value, size = 112, label }) => {
  const grid = 21;
  // Simple deterministic pseudo-hash from value string
  let seed = 2166136261;
  for (let i = 0; i < value.length; i++) {
    seed ^= value.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }

  const isFinderCell = (r: number, c: number) => {
    const inTopLeft = r < 7 && c < 7;
    const inTopRight = r < 7 && c >= grid - 7;
    const inBottomLeft = r >= grid - 7 && c < 7;
    if (!inTopLeft && !inTopRight && !inBottomLeft) return null;

    const lr = r >= grid - 7 ? r - (grid - 7) : r;
    const lc = c >= grid - 7 ? c - (grid - 7) : c;
    if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
    if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
    return false;
  };

  const cells: React.ReactNode[] = [];
  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      const finder = isFinderCell(r, c);
      let dark = false;
      if (finder !== null) {
        dark = finder;
      } else if (
        (r === 7 && c < 8) ||
        (c === 7 && r < 8) ||
        (r === 7 && c >= grid - 8) ||
        (c === grid - 8 && r < 8) ||
        (r === grid - 8 && c < 8) ||
        (c === 7 && r >= grid - 8)
      ) {
        dark = false;
      } else {
        const h = Math.imul(seed ^ (r * 31 + c * 17), 2654435761) >>> 0;
        dark = (h & 1) === 1 || (r === 6 && c % 2 === 0) || (c === 6 && r % 2 === 0);
      }
      if (dark) {
        cells.push(
          <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#07377F" />
        );
      }
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`-1 -1 ${grid + 2} ${grid + 2}`}
      className="rounded-lg border border-slate-200 bg-white p-1"
      role="img"
      aria-label={label || `QR code for ${value}`}
    >
      <rect x={-1} y={-1} width={grid + 2} height={grid + 2} fill="#FFFFFF" />
      {cells}
    </svg>
  );
};
