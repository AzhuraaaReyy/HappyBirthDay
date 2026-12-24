import type { Polaroid } from "../story/polaroid-card";

const LEFT_WINDOW: Polaroid["window"] = [10.66, 8.74, 78.96, 63.5];
const RIGHT_WINDOW: Polaroid["window"] = [10.38, 8.74, 78.96, 63.5];

/**
 * Urutan = urutan tumpukan di Figma (terakhir paling atas).
 * Setelah digeser `wide` di desktop, kartu yang bertetangga harus tetap bertumpuk.
 */
export const POLAROIDS: Polaroid[] = [
  { id: "photo-1", src: "memories/photo-1.webp", alt: "Ia terkejut melihat buket bunga", frame: "polaroid", x: 22.6, y: 213.5, w: 164.9, h: 206.2, rotate: 8.06, window: LEFT_WINDOW, photo: [-2.47, -6.76, 105.3, 157.41, 1.24], wide: [-255, 33], depth: 14 },
  { id: "photo-4", src: "memories/photo-4.webp", alt: "Ia tersenyum menerima buket bunga", frame: "polaroid", mirrored: true, x: 323.7, y: 220, w: 161, h: 201, rotate: -14.59, window: RIGHT_WINDOW, photo: [-0.34, -4.06, 103.57, 155.07, -0.75], wide: [253, 30], depth: 14 },
  { id: "photo-7", src: "memories/photo-7.webp", alt: "Kita berdua di kafe dengan pemandangan gunung", frame: "polaroid-wide", x: 148.2, y: 559.1, w: 211.4, h: 375.8, rotate: -89.01, window: [14.79, 20.15, 70.58, 52.7], photo: [-4.24, -12.61, 113.84, 114.34, -2.9], wide: [0, 0], depth: 22 },
  { id: "photo-5", src: "memories/photo-5.webp", alt: "Merapikan topi wisudanya", frame: "polaroid", mirrored: true, x: 338.1, y: 367.7, w: 161, h: 201, rotate: 4.91, window: RIGHT_WINDOW, photo: [-0.77, -4.82, 106.07, 158.81, -1.79], wide: [113, 22], depth: 18 },
  { id: "photo-6", src: "memories/photo-6.webp", alt: "Kita berdua di hari wisuda", frame: "polaroid", mirrored: true, x: 301.1, y: 516.9, w: 161, h: 201, rotate: 17.96, window: RIGHT_WINDOW, photo: [-0.23, -9.75, 104.31, 156.23, 0.19], wide: [13, 11], depth: 24 },
  { id: "photo-3", src: "memories/photo-3.webp", alt: "Kita berdua di tangga dengan buket bunga", frame: "polaroid", x: 41.9, y: 528.4, w: 161, h: 201, rotate: -11.83, window: LEFT_WINDOW, photo: [-0.04, -19.37, 104.89, 139.31, 0.04], wide: [-10, 0], depth: 24 },
  { id: "photo-2", src: "memories/photo-2.webp", alt: "Berdiri berdampingan di hari wisuda", frame: "polaroid", x: 16.7, y: 369, w: 161, h: 201, rotate: -6.47, window: LEFT_WINDOW, photo: [-0.25, -10.19, 102.63, 153.71, -0.43], wide: [-122, 20], depth: 18 },
];
