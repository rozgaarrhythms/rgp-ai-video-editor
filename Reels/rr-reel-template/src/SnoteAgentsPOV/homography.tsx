import React from 'react';

export type Point2D = [number, number];
export type Quad2D = [Point2D, Point2D, Point2D, Point2D]; // TL, TR, BR, BL
export type Quad = Quad2D;

/**
 * Solves an 8x8 linear system Ax = b using Gaussian elimination with partial pivoting.
 */
function solve8x8(A: number[][], b: number[]): number[] {
  const n = 8;
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(M[row][col]) > Math.abs(M[pivot][col])) {
        pivot = row;
      }
    }
    const tmp = M[col];
    M[col] = M[pivot];
    M[pivot] = tmp;

    const div = M[col][col] || 1e-12;
    for (let j = col; j <= n; j++) {
      M[col][j] /= div;
    }

    for (let row = 0; row < n; row++) {
      if (row !== col) {
        const factor = M[row][col];
        for (let j = col; j <= n; j++) {
          M[row][j] -= factor * M[col][j];
        }
      }
    }
  }

  return M.map((row) => row[n]);
}

/**
 * Computes the 3x3 homography matrix H mapping (0,0)->(w,0)->(w,h)->(0,h) to quad [TL, TR, BR, BL].
 */
export function computeHomography(w: number, h: number, quad: Quad2D): number[] {
  const src: Point2D[] = [
    [0, 0],
    [w, 0],
    [w, h],
    [0, h],
  ];
  const A: number[][] = [];
  const b: number[] = [];

  for (let i = 0; i < 4; i++) {
    const [u, v] = src[i];
    const [x, y] = quad[i];
    A.push([u, v, 1, 0, 0, 0, -u * x, -v * x]);
    b.push(x);
    A.push([0, 0, 0, u, v, 1, -u * y, -v * y]);
    b.push(y);
  }

  const h8 = solve8x8(A, b);
  return [...h8, 1];
}

/**
 * Converts a 3x3 homography matrix H into a CSS matrix3d() string.
 */
export function computeMatrix3d(w: number, h: number, quad: Quad2D): string {
  const H = computeHomography(w, h, quad);
  const [h00, h01, h02, h10, h11, h12, h20, h21, h22] = H;
  const vals = [
    h00, h10, 0, h20,
    h01, h11, 0, h21,
    0,   0,   1, 0,
    h02, h12, 0, h22,
  ];
  return `matrix3d(${vals.map((v) => v.toFixed(8)).join(',')})`;
}

/**
 * Projects a 2D point (u, v) in [0,w]x[0,h] through homography H into image space (x, y).
 */
export function projectPoint(H: number[], u: number, v: number): Point2D {
  const denom = H[6] * u + H[7] * v + H[8];
  const x = (H[0] * u + H[1] * v + H[2]) / denom;
  const y = (H[3] * u + H[4] * v + H[5]) / denom;
  return [x, y];
}

export const WarpedQuad: React.FC<{
  width: number;
  height: number;
  dst: Quad2D;
  zIndex?: number;
  style?: React.CSSProperties;
  clip?: boolean;
  children: React.ReactNode;
}> = ({ width, height, dst, zIndex, style, clip = false, children }) => {
  const mat = React.useMemo(() => computeMatrix3d(width, height, dst), [width, height, dst]);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width,
        height,
        transformOrigin: '0 0',
        transform: mat,
        overflow: clip ? 'hidden' : 'visible',
        zIndex,
        willChange: 'transform',
        ...style,
      }}
    >
      {children}
    </div>
  );
};
