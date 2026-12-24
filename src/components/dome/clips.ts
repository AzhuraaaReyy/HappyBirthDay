/**
 * Semua klip digabung jadi satu video (public/videos/dome.mp4), jadi ponsel cukup memutar satu video
 * untuk seluruh kubah. Versi utuh dengan suara ada di public/videos/clips/<id>.mp4.
 */
export const SHEET = { width: 1536, height: 1216 };

export type Clip = {
  id: string;
  /** Kotak klip di dalam video gabungan: kiri, atas, lebar, tinggi (px). */
  cell: [number, number, number, number];
  /** Klip dengan isi mirip punya grup yang sama supaya tidak ditaruh berdekatan. */
  group: number;
};

export const CLIPS: Clip[] = [
  { id: "00", cell: [0, 0, 256, 192], group: 0 },
  { id: "01", cell: [256, 0, 256, 192], group: 1 },
  { id: "02", cell: [512, 0, 256, 192], group: 2 },
  { id: "03", cell: [768, 0, 256, 192], group: 3 },
  { id: "04", cell: [0, 960, 192, 256], group: 4 },
  { id: "05", cell: [1024, 0, 256, 192], group: 5 },
  { id: "06", cell: [384, 960, 192, 256], group: 6 },
  { id: "07", cell: [1280, 0, 256, 192], group: 7 },
  { id: "08", cell: [0, 192, 256, 192], group: 10 },
  { id: "09", cell: [192, 960, 192, 256], group: 4 },
  { id: "10", cell: [256, 192, 256, 192], group: 10 },
  { id: "11", cell: [512, 192, 256, 192], group: 11 },
  { id: "12", cell: [768, 192, 256, 192], group: 12 },
  { id: "13", cell: [1024, 192, 256, 192], group: 0 },
  { id: "14", cell: [1280, 192, 256, 192], group: 14 },
  { id: "15", cell: [0, 384, 256, 192], group: 2 },
  { id: "16", cell: [256, 384, 256, 192], group: 10 },
  { id: "17", cell: [512, 384, 256, 192], group: 1 },
  { id: "18", cell: [768, 384, 256, 192], group: 14 },
  { id: "19", cell: [1024, 384, 256, 192], group: 19 },
  { id: "20", cell: [1280, 384, 256, 192], group: 20 },
  { id: "21", cell: [0, 576, 256, 192], group: 21 },
  { id: "22", cell: [256, 576, 256, 192], group: 5 },
  { id: "23", cell: [512, 576, 256, 192], group: 31 },
  { id: "24", cell: [768, 576, 256, 192], group: 24 },
  { id: "25", cell: [1024, 576, 256, 192], group: 3 },
  { id: "26", cell: [1280, 576, 256, 192], group: 26 },
  { id: "27", cell: [0, 768, 256, 192], group: 27 },
  { id: "28", cell: [256, 768, 256, 192], group: 19 },
  { id: "29", cell: [512, 768, 256, 192], group: 29 },
  { id: "30", cell: [768, 768, 256, 192], group: 30 },
  { id: "31", cell: [1024, 768, 256, 192], group: 31 },
  { id: "32", cell: [576, 960, 192, 256], group: 32 },
  { id: "33", cell: [1280, 768, 256, 192], group: 33 },
  { id: "34", cell: [768, 960, 192, 256], group: 34 },
  { id: "35", cell: [960, 960, 256, 192], group: 1 },
];

export const isPortrait = (clip: Clip) => clip.cell[3] > clip.cell[2];
