export type Prop = {
  /** Path di dalam public/images. */
  src: string;
  /** Jarak di sepanjang jalan; pasangannya berjalan dari 0 sampai WALK. */
  z: number;
  /** Jarak dari tengah jalan dan lebar, dalam px Figma saat sejajar dengan pasangannya. */
  x: number;
  w: number;
  /** Tinggi gambar dibagi lebarnya. */
  ratio: number;
  /** Ketinggian dari tanah, dalam px Figma. */
  lift?: number;
  rotate?: number;
  /** Foto dipasang sebagai polaroid di atas tiang. */
  photo?: boolean;
};

/** Panjang perjalanannya. */
export const WALK = 14;

const cake = { src: "memories/cake.webp", ratio: 1 };
const balloons = { src: "memories/balloons.webp", ratio: 1.39 };
const sunflowers = { src: "memories/sunflowers.webp", ratio: 1 };
const carnations = { src: "letter/carnations.webp", ratio: 1.406 };
const hibiscus = { src: "letter/hibiscus.webp", ratio: 1.205 };
const lilies = { src: "song/lilies.webp", ratio: 0.6625 };
const photo = (id: string) => ({ src: `wall/photo-${id}.webp`, ratio: 1.22, photo: true });

/** Urut dari yang paling dekat: ulang tahun, foto-foto kalian, lalu kebun bunga. Yang |x|-nya besar mengisi tepi layar lebar. */
export const PROPS: Prop[] = [
  { ...sunflowers, z: 1.7, x: 320, w: 230 },
  { ...sunflowers, z: 1.9, x: -560, w: 240 },
  { ...balloons, z: 2.3, x: -320, w: 250, lift: 150 },
  { ...cake, z: 2.8, x: 330, w: 330 },
  { ...lilies, z: 3, x: 640, w: 320 },
  { ...sunflowers, z: 3.4, x: -330, w: 240 },
  { ...balloons, z: 3.9, x: 370, w: 240, lift: 190 },
  { ...carnations, z: 4.1, x: -610, w: 200 },

  { ...photo("05"), z: 4.6, x: -320, w: 235, rotate: -5 },
  { ...photo("12"), z: 5.2, x: 320, w: 240, rotate: 4 },
  { ...photo("16"), z: 5.5, x: -640, w: 230, rotate: 4 },
  { ...photo("20"), z: 5.9, x: -325, w: 240, rotate: 3 },
  { ...photo("21"), z: 6.2, x: 640, w: 230, rotate: -4 },
  { ...photo("09"), z: 6.6, x: 325, w: 235, rotate: -4 },
  { ...photo("00"), z: 7, x: -640, w: 230, rotate: -3 },
  { ...photo("18"), z: 7.3, x: -320, w: 240, rotate: -3 },
  { ...photo("11"), z: 7.7, x: 650, w: 230, rotate: 3 },
  { ...photo("02"), z: 8, x: 325, w: 235, rotate: 5 },

  { ...carnations, z: 8.7, x: -330, w: 215 },
  { ...lilies, z: 9.1, x: 350, w: 330 },
  { ...sunflowers, z: 9.4, x: -620, w: 250 },
  { ...hibiscus, z: 9.9, x: -330, w: 225 },
  { ...hibiscus, z: 10.2, x: 640, w: 230 },
  { ...carnations, z: 10.5, x: 330, w: 215 },
  { ...lilies, z: 11.1, x: -360, w: 330 },
  { ...carnations, z: 11.3, x: 620, w: 215 },
  { ...sunflowers, z: 11.8, x: 330, w: 245 },
  { ...lilies, z: 12.1, x: -650, w: 330 },
  { ...hibiscus, z: 12.5, x: -330, w: 220 },
  { ...carnations, z: 13, x: 330, w: 215 },

  // Yang masih terlihat di akhir perjalanan.
  { ...sunflowers, z: 15.3, x: -300, w: 270 },
  { ...lilies, z: 15.4, x: 320, w: 340 },
  { ...hibiscus, z: 15.7, x: 640, w: 280 },
  { ...carnations, z: 15.8, x: -620, w: 270 },
  { ...balloons, z: 16.3, x: 400, w: 330, lift: 330 },
  { ...balloons, z: 16.5, x: -690, w: 330, lift: 380 },
  { ...carnations, z: 16.6, x: -400, w: 270 },
];
