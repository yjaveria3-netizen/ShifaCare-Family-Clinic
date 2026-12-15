"use client";

import React from "react";

interface TokenQrMatrixProps {
  seed: string;
  size?: number;
}

/**
 * Deterministic 11x11 crisp monochrome verification matrix for printable token slips.
 */
export function TokenQrMatrix({ seed, size = 68 }: TokenQrMatrixProps) {
  const grid = 11;
  const hash = seed
    .split("")
    .reduce((acc, ch, idx) => (acc * 31 + ch.charCodeAt(0) * (idx + 7)) >>> 0, 7);

  const cells: boolean[][] = Array.from({ length: grid }, (_, r) =>
    Array.from({ length: grid }, (_, c) => {
      // Standard 3x3 finder squares in top-left, top-right, bottom-left
      const inTopLeft = r < 3 && c < 3;
      const inTopRight = r < 3 && c >= grid - 3;
      const inBottomLeft = r >= grid - 3 && c < 3;

      if (inTopLeft || inTopRight || inBottomLeft) {
        const lr = r < 3 ? r : r - (grid - 3);
        const lc = c < 3 ? c : c - (grid - 3);
        return lr === 0 || lr === 2 || lc === 0 || lc === 2 || (lr === 1 && lc === 1);
      }

      // Quiet margin next to finder squares
      if (
        (r === 3 && (c <= 3 || c >= grid - 4)) ||
        (c === 3 && (r <= 3 || r >= grid - 4)) ||
        (r === grid - 4 && c <= 3) ||
        (c === grid - 4 && r <= 3)
      ) {
        return false;
      }

      const bitIndex = (r * grid + c) % 29;
      const mixed = ((hash ^ (r * 2654435761) ^ (c * 2246822519)) >>> bitIndex) & 1;
      return mixed === 1;
    })
  );

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${grid} ${grid}`}
      role="img"
      aria-label={`Verification code ${seed}`}
      className="shrink-0 rounded-[4px] border border-[#E2E8F0] bg-white p-1"
      shapeRendering="crispEdges"
    >
      {cells.map((row, r) =>
        row.map((filled, c) =>
          filled ? (
            <rect
              key={`${r}-${c}`}
              x={c}
              y={r}
              width={1}
              height={1}
              fill="#0F172A"
            />
          ) : null
        )
      )}
    </svg>
  );
}
