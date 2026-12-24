import { WALK, type Prop } from "./props";

/** Jarak saat sebuah potongan mulai berdiri dari kertas, seperti buku pop-up. */
const FAR = 7;
/** Lebih dekat dari ini, potongannya sudah melewati kita. */
const NEAR = 0.32;
/** Garis cakrawala, dalam bagian tinggi layar. Sama dengan --horizon di CSS. */
const HORIZON = 0.56;
/** Gambar dibuat lebih besar dari ukuran dasarnya supaya tetap tajam saat mendekat. */
export const CRISP = 1.6;

const STITCH_GAP = 0.62;
const STITCH_ROWS = 11;
export const STITCHES = STITCH_ROWS * 2;
/** Jarak jahitan dari tengah jalan. */
const SEAM = 196;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
/** Sedikit melewati tegak lalu kembali. */
const spring = (t: number) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;

type Elements = { props: HTMLElement[]; stitches: HTMLElement[]; couple: HTMLElement };

/**
 * Panggung kertas berlapis: posisi, ukuran, dan kemiringan tiap potongan dihitung dari seberapa jauh
 * pasangannya sudah berjalan. Hanya transform dan opacity yang berubah, supaya tetap mulus di ponsel.
 */
export class PaperWalk {
  private unit = 1;
  private spread = 1;
  private width = 0;
  private height = 0;
  private front: boolean[] = [];

  constructor(
    private elements: Elements,
    private props: Prop[],
  ) {
    this.resize();
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.unit = Math.min(this.width / 507, this.height / 876);
    // Di layar lebar, pinggir jalannya ikut melebar.
    this.spread = 1 + Math.max(0, this.width / (507 * this.unit) - 1) * 0.3;
  }

  /** `travelled` dari 0 sampai WALK. */
  render(travelled: number) {
    const { unit, width, height, spread } = this;
    const horizon = height * HORIZON;
    const ground = height - horizon;

    this.props.forEach((prop, i) => {
      const element = this.elements.props[i];
      const distance = prop.z - travelled;
      if (distance <= NEAR || distance >= FAR) {
        element.style.visibility = "hidden";
        return;
      }
      const scale = 1 / distance;
      const rise = clamp((FAR - distance) / 1.3);
      const x = width / 2 + prop.x * spread * unit * scale;
      const y = horizon + ground * scale - (prop.lift ?? 0) * unit * scale;
      element.style.visibility = "visible";
      element.style.opacity = String(clamp(rise * 4) * clamp((distance - NEAR) / 0.16));
      element.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -100%) scale(${scale / CRISP}, ${(scale / CRISP) * spring(rise)})`;

      // Yang sudah lebih dekat daripada pasangannya lewat di depan mereka.
      const front = distance < 1;
      if (this.front[i] !== front) {
        this.front[i] = front;
        element.style.zIndex = front ? "60" : "10";
      }
    });

    this.elements.stitches.forEach((stitch, i) => {
      const length = STITCH_ROWS * STITCH_GAP;
      const distance = ((((Math.floor(i / 2) * STITCH_GAP - travelled) % length) + length) % length) + 0.5;
      const scale = 1 / distance;
      const x = width / 2 + (i % 2 ? SEAM : -SEAM) * unit * scale;
      stitch.style.opacity = String(clamp((length + 0.5 - distance) / 1.5));
      stitch.style.transform = `translate3d(${x}px, ${horizon + ground * scale}px, 0) rotate(${i % 2 ? -34 : 34}deg) scale(${scale})`;
    });

    // Langkah kaki: naik turun dan condong sedikit, makin pelan di awal dan akhir perjalanan.
    const pace = clamp(travelled / 0.8) * clamp((WALK - travelled) / 0.8);
    const step = travelled * Math.PI * 1.15;
    this.elements.couple.style.transform = `translate3d(${Math.sin(step) * 5 * unit * pace}px, ${-Math.abs(Math.sin(step)) * 9 * unit * pace}px, 0) rotate(${Math.sin(step) * 1.3 * pace}deg)`;
  }
}
