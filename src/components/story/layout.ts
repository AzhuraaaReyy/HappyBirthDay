import type { CSSProperties } from "react";

export type Box = {
  /** Posisi dan ukuran di frame Figma. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Bagian sisa tinggi layar yang dipakai untuk turun (0..1), di ponsel jangkung. */
  drop?: number;
  /** Bagian jarak ke tepi layar yang dipakai untuk bergeser (-1..1), di layar lebar. */
  edge?: number;
  /** Geseran tambahan di desktop (x, y), dalam px Figma. */
  wide?: [number, number];
};

/** Style untuk elemen ber-class `stage.item`. */
export const place = ({ x, y, w, h, drop = 0, edge = 0, wide = [0, 0] }: Box) =>
  ({
    "--x": x,
    "--y": y,
    "--w": w,
    "--h": h,
    "--drop": drop,
    "--to-edge": edge,
    "--wide-x": wide[0],
    "--wide-y": wide[1],
  }) as CSSProperties;
