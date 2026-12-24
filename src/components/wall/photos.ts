export type WallPhoto = {
  /** Nomor berkas: public/images/wall/photo-<src>.webp */
  src: string;
  alt: string;
  /** Titik tengah, lebar, dan putaran kartu di frame Figma (507 x 876). */
  x: number;
  y: number;
  w: number;
  rotate: number;
  /** Desktop: jarak dari tengah layar (-1 kiri .. 1 kanan) dan titik tengah vertikal. */
  desk: [number, number];
  /** Foto kedua di balik kartu, supaya semua foto kebagian tempat. */
  back?: { src: string; alt: string };
};

/** Kartu sebelum urutan ini ada di belakang pasangan di tengah, sisanya menutupi tepi bawah fotonya. */
export const COUPLE_INDEX = 12;

/** Dua kartu yang menutup tepi bawah foto pasangan, jadi harus datang bersamaan dengannya. */
export const HEM = ["04", "20"];

/**
 * Urutan = urutan tumpukan (terakhir paling atas) sekaligus urutan muncul. Mengikuti Figma, kecuali
 * kartu di sisi kanan: semuanya di belakang pasangan supaya tidak menutupinya.
 */
export const PHOTOS: WallPhoto[] = [
  { src: "09", alt: "Kita berdua di kafe penuh bambu", x: 85.2, y: 97.8, w: 203.1, rotate: -10.73, desk: [-0.88, 125] },
  { src: "01", alt: "Buket bunga di tangga kampus", x: 68.9, y: 240.7, w: 175.9, rotate: 3.2, desk: [-0.61, 150], back: { src: "11", alt: "Makan bersama di kaki gunung" } },
  { src: "05", alt: "Menatap laut berdua", x: 362.9, y: 251.7, w: 175.9, rotate: -14.27, desk: [0.33, 120] },
  { src: "02", alt: "Swafoto berdua di kafe", x: 219.9, y: 235.7, w: 175.9, rotate: 3.2, desk: [0, 95] },
  { src: "16", alt: "Kejutan buket bunga matahari", x: 444.6, y: 93, w: 224.8, rotate: -10.73, desk: [0.88, 125] },
  { src: "12", alt: "Tersenyum di bawah lampu ungu", x: 254.4, y: 97.6, w: 203.1, rotate: -10.73, desk: [-0.33, 120] },
  { src: "21", alt: "Swafoto malam hari", x: 447, y: 300.1, w: 175.9, rotate: -2.15, desk: [0.61, 145] },
  { src: "00", alt: "Menari di bawah langit biru", x: 56.9, y: 425.7, w: 175.9, rotate: 3.2, desk: [-0.9, 430], back: { src: "08", alt: "Siluet kita di ruangan merah" } },
  { src: "13", alt: "Berdampingan di hari wisuda", x: 68.9, y: 606.7, w: 175.9, rotate: 3.2, desk: [-0.62, 455], back: { src: "15", alt: "Bergandengan di tepi pantai" } },
  { src: "06", alt: "Kita berdua di museum", x: 75.9, y: 794.7, w: 175.9, rotate: 3.2, desk: [-0.84, 745], back: { src: "07", alt: "Bercanda di museum" } },
  { src: "18", alt: "Berjalan bersama setelah wisuda", x: 448.9, y: 469.7, w: 175.9, rotate: 3.2, desk: [0.63, 440] },
  { src: "14", alt: "Potret wisuda berdua", x: 458, y: 644.7, w: 175.9, rotate: 3.2, desk: [0.9, 435] },
  { src: "04", alt: "Saling menatap di pantai", x: 300, y: 679.7, w: 175.9, rotate: 3.2, desk: [0.38, 450] },
  { src: "20", alt: "Memandang lampu kota", x: 208.9, y: 704.7, w: 175.9, rotate: 3.2, desk: [-0.52, 770] },
  { src: "03", alt: "Foto cermin di taman", x: 220.9, y: 818.7, w: 175.9, rotate: 3.2, desk: [-0.37, 450] },
  { src: "10", alt: "Merayakan kelulusan", x: 366.9, y: 794.7, w: 175.9, rotate: 3.2, desk: [0.54, 765] },
  { src: "17", alt: "Berputar di lorong kampus", x: 519.9, y: 809.7, w: 175.9, rotate: 3.2, desk: [0.86, 755] },
];
