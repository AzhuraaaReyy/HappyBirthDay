"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef, type CSSProperties } from "react";
import { Depth } from "../story/pointer-parallax";
import { Picture } from "../story/primitives";
import stage from "../story/stage.module.css";
import { COUPLE_INDEX, HEM, PHOTOS, type WallPhoto } from "./photos";
import styles from "./wall-scene.module.css";

const HEARTS = 14;

/** Foto latar dan letak potongan pasangannya di dalam foto itu (px foto asli). */
const PHOTO = { width: 2319, height: 3480, focus: 0.48, bleed: 0.04 };
const CUTOUT = { x: 86, y: 1214, width: 1812, height: 2266 };

function Face({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  return (
    <div className={`${styles.face} ${className}`}>
      <div className={styles.window}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/images/wall/photo-${src}.webp`} alt={alt} draggable={false} className={stage.cover} />
        <div data-develop className={styles.develop} />
      </div>
      <Picture src="memories/polaroid.webp" className={stage.cover} />
    </div>
  );
}

function Card({ photo, index }: { photo: WallPhoto; index: number }) {
  const [k, deskY] = photo.desk;
  const style = {
    "--x": photo.x,
    "--y": photo.y,
    "--w": photo.w,
    "--k": k,
    "--desk-y": deskY,
    // z-index pasangan di tengah: 50 (lihat .couple).
    "--z": index < COUPLE_INDEX ? index + 1 : index + 39,
  } as CSSProperties;

  return (
    <div data-photo={index} className={styles.card} style={style}>
      <Depth amount={5 + (index % 4) * 4} className={stage.fill}>
        <div className={styles.tilt} style={{ rotate: `${photo.rotate}deg` }}>
          <div data-flip={photo.back ? "" : undefined} className={styles.flipper}>
            <Face src={photo.src} alt={photo.alt} />
            {photo.back && <Face {...photo.back} className={styles.back} />}
          </div>
        </div>
      </Depth>
    </div>
  );
}

export function WallScene() {
  const track = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const vh = (ratio: number) => () => window.innerHeight * ratio;

        const tl = gsap.timeline({
          defaults: { ease: "power2.out" },
          scrollTrigger: {
            id: "wall",
            trigger: track.current,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });

        // 1. Foto wisuda melayang masuk sebagai polaroid besar sementara halaman surat terbuka,
        // lalu kita "masuk" ke dalamnya sampai bingkainya keluar dari layar.
        tl.fromTo(
          "[data-anim=photo]",
          { x: () => window.innerWidth * -0.3, y: vh(1.25), scale: 0.4, rotation: -40 },
          { x: 0, y: () => window.innerHeight * -0.03, scale: 0.56, rotation: -6, duration: 1.3 },
          0.35,
        );
        tl.fromTo("[data-anim=photo-develop]", { opacity: 1 }, { opacity: 0, duration: 0.8, ease: "none" }, 0.9);
        tl.to("[data-anim=photo]", { rotation: 4, scale: 0.6, duration: 0.6, ease: "sine.inOut" }, 1.65);
        tl.to("[data-anim=photo]", { y: 0, scale: 1, rotation: 0, duration: 0.9, ease: "power2.inOut" }, 2.25);
        tl.fromTo("[data-anim=background]", { scale: 1.25 }, { scale: 1, duration: 2.6, ease: "power1.inOut" }, 0.5);

        // 2. Pasangannya keluar dari foto: potongannya mulai tepat di atas foto latar, lalu latarnya meredup.
        const couple = gsap.utils.toArray<HTMLElement>("[data-anim=couple]")[0];
        const inPhoto = () => {
          const width = window.innerWidth * (1 + 2 * PHOTO.bleed);
          const height = window.innerHeight * (1 + 2 * PHOTO.bleed);
          const ratio = Math.max(width / PHOTO.width, height / PHOTO.height);
          const left = -window.innerWidth * PHOTO.bleed + (width - PHOTO.width * ratio) / 2;
          const top = -window.innerHeight * PHOTO.bleed + (height - PHOTO.height * ratio) * PHOTO.focus;
          return {
            scale: (CUTOUT.width * ratio) / couple.offsetWidth,
            x: left + (CUTOUT.x + CUTOUT.width / 2) * ratio - couple.offsetLeft - couple.offsetWidth / 2,
            y: top + (CUTOUT.y + CUTOUT.height / 2) * ratio - couple.offsetTop - couple.offsetHeight / 2,
          };
        };
        tl.fromTo(couple, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, ease: "none" }, 3.2);
        tl.fromTo("[data-anim=shade]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.7, ease: "none" }, 3.4);
        tl.fromTo("[data-anim=blur]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.7, ease: "none" }, 3.4);
        tl.fromTo(
          couple,
          { x: () => inPhoto().x, y: () => inPhoto().y, scale: () => inPhoto().scale },
          { x: 0, y: 0, scale: 1, duration: 1, ease: "power2.inOut" },
          4.3,
        );
        gsap.utils.toArray<HTMLElement>("[data-anim=burst]").forEach((heart, i) => {
          const side = i % 2 ? 1 : -1;
          const spread = 0.12 + ((i * 7) % HEARTS) / HEARTS / 2.6;
          tl.fromTo(
            heart,
            { x: 0, y: vh(0.2), scale: 0, rotation: 0, autoAlpha: 1 },
            { x: () => side * spread * window.innerWidth, y: vh(-0.75), scale: 0.8 + (i % 4) * 0.35, rotation: side * 50, duration: 1.3, ease: "power1.out" },
            4.9 + (i % 5) * 0.1,
          );
        });

        // 3. Tiap polaroid tampil besar di depan semuanya supaya fotonya jelas, digeser keluar sampai lepas
        // dari pasangannya, lalu diselipkan ke belakang mereka. Makin lama makin cepat.
        // `hem`: kartu penutup tepi bawah foto pasangan, cukup membesar di dekat tempatnya.
        const arrive = (card: HTMLElement, i: number, start: number, gap: number, hem = false) => {
          const flipper = card.querySelector("[data-flip]");
          const enter = Math.min(0.45, gap * 0.6);
          const leave = start + gap * 0.95;
          const lift = hem ? 20 : 100 + i;
          const centerX = () => card.offsetLeft + card.offsetWidth / 2;
          const centerY = () => card.offsetTop + card.offsetHeight / 2;
          const show = hem
            ? { x: 0, y: 0, scale: 1.3 }
            : {
                x: () => window.innerWidth / 2 - centerX(),
                y: () => window.innerHeight * 0.52 - centerY(),
                scale: () =>
                  Math.min((window.innerWidth * 0.8) / (card.offsetWidth * 0.88), (window.innerHeight * 0.66) / (card.offsetHeight * 0.84)),
              };
          const outside = (axis: "x" | "y") => () => {
            const dx = centerX() - window.innerWidth / 2;
            const dy = centerY() - window.innerHeight / 2;
            const reach = Math.max(window.innerWidth, window.innerHeight) * 1.1;
            return ((axis === "x" ? dx : dy) / Math.hypot(dx, dy)) * reach;
          };
          // Geseran terpendek (kiri, kanan, atau atas) supaya kartunya tidak lagi menimpa pasangannya.
          const clear = () => {
            const halfWidth = card.offsetWidth * 0.5;
            const halfHeight = card.offsetHeight * 0.5;
            const left = couple.offsetLeft - halfWidth - centerX();
            const right = couple.offsetLeft + couple.offsetWidth + halfWidth - centerX();
            const up = couple.offsetTop - halfHeight - centerY();
            if (left >= 0 || right <= 0 || up >= 0) return { x: 0, y: 0 };
            const nearest = Math.min(-left, right, -up);
            if (nearest === -up) return { x: 0, y: up };
            return { x: nearest === right ? right : left, y: 0 };
          };
          const straighten = -PHOTOS[i].rotate + (i % 2 ? 3 : -3);

          tl.fromTo(
            card,
            { x: outside("x"), y: outside("y"), scale: show.scale, rotation: straighten + (i % 2 ? 50 : -50), "--lift": lift },
            { ...show, rotation: straighten, "--lift": lift, duration: enter },
            start,
          );
          tl.fromTo(card.querySelectorAll("[data-develop]"), { opacity: 1 }, { opacity: 0, duration: Math.max(0.2, gap * 0.35), ease: "none" }, start + enter * 0.3);
          if (flipper) tl.fromTo(flipper, { rotationY: 0 }, { rotationY: 180, duration: 0.4, ease: "power2.inOut" }, start + gap * 0.5);

          if (hem || i >= COUPLE_INDEX) {
            tl.to(card, { x: 0, y: 0, scale: 1, rotation: 0, duration: 0.5, ease: "power2.inOut" }, leave);
            tl.set(card, { "--lift": 0 }, leave + 0.45);
            return;
          }
          tl.to(card, { x: () => clear().x, y: () => clear().y, scale: 1, rotation: 0, duration: 0.45, ease: "power2.inOut" }, leave);
          tl.set(card, { "--lift": 0 }, leave + 0.45);
          tl.to(card, { x: 0, y: 0, duration: 0.35, ease: "power2.out" }, leave + 0.46);
        };

        const cards = gsap.utils.toArray<HTMLElement>("[data-photo]");
        const isHem = (i: number) => HEM.includes(PHOTOS[i].src);
        cards.forEach((card, i) => {
          if (isHem(i)) arrive(card, i, 4.55, 0.45, true);
        });
        let at = 6.1;
        let order = 0;
        cards.forEach((card, i) => {
          if (isHem(i)) return;
          const gap = Math.max(0.45, 0.95 - order * 0.09) + (PHOTOS[i].back ? 0.65 : 0);
          arrive(card, i, at, gap);
          // Beri jeda supaya pasangannya terlihat lagi di antara kartu, terutama di awal.
          at += gap + (order < 3 ? 0.55 : 0.1);
          order += 1;
        });

        // 4. Kartu dua sisi dibalik lagi, dan pasangannya berdenyut sekali sebagai penutup.
        const finale = at + 0.5;
        gsap.utils.toArray<HTMLElement>("[data-flip]").forEach((flipper, i) => {
          tl.to(flipper, { rotationY: 360, duration: 0.6, ease: "power2.inOut" }, finale + i * 0.12);
        });
        tl.to(couple, { scale: 1.05, duration: 0.3, repeat: 1, yoyo: true, ease: "sine.inOut" }, finale + 0.8);

        tl.addLabel("hold", finale + 1.5);

        // 5. Lampu padam, semua polaroid berpusar dan tersedot ke tengah, disusul pasangannya.
        // Adegan berikutnya menangkapnya sebagai satu hati.
        const exit = finale + 1.8;
        tl.fromTo("[data-anim=night]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 1, ease: "none" }, exit);
        cards.forEach((card, i) => {
          const start = exit + ((i * 7) % cards.length) * 0.045;
          const swirl = i % 2 ? "power3.in" : "power1.in";
          tl.to(card, { x: () => window.innerWidth / 2 - card.offsetLeft - card.offsetWidth / 2, duration: 0.95, ease: swirl }, start);
          tl.to(card, { y: () => window.innerHeight / 2 - card.offsetTop - card.offsetHeight / 2, duration: 0.95, ease: i % 2 ? "power1.in" : "power3.in" }, start);
          tl.to(card, { scale: 0.04, rotation: i % 2 ? 420 : -420, duration: 0.95, ease: "power2.in" }, start);
          tl.set(card, { autoAlpha: 0 }, start + 0.95);
        });
        tl.to(
          couple,
          { y: () => window.innerHeight / 2 - couple.offsetTop - couple.offsetHeight / 2, x: () => window.innerWidth / 2 - couple.offsetLeft - couple.offsetWidth / 2, scale: 0, duration: 0.7, ease: "back.in(1.3)" },
          exit + 1,
        );
        tl.to({}, { duration: 0.2 }, exit + 1.9);
      });

      scene.current?.setAttribute("data-ready", "");
    },
    { scope: track },
  );

  return (
    <section ref={track} data-scene="wall" className={styles.track}>
      <div ref={scene} className={`${stage.scene} ${styles.scene}`}>
        <div data-anim="photo" className={stage.fill}>
          <div className={styles.photoFrame} />
          <div className={styles.photoWindow}>
            <div data-anim="background" className={styles.background}>
              <Picture src="wall/background.webp" className={stage.cover} />
            </div>
            <div data-anim="blur" className={styles.blur}>
              <Picture src="wall/background-blur.webp" className={stage.cover} />
            </div>
            <div data-anim="photo-develop" className={styles.develop} />
          </div>
        </div>
        <div data-anim="shade" className={styles.shade} />
        <div data-anim="night" className={styles.night} />

        {PHOTOS.map((photo, index) => (
          <Card key={photo.src} photo={photo} index={index} />
        ))}

        <div data-anim="couple" className={styles.couple}>
          <Depth amount={16} className={stage.fill}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/wall/couple.webp" alt="Kita berdua di hari wisuda" draggable={false} className={stage.cover} />
          </Depth>
        </div>
        {Array.from({ length: HEARTS }, (_, index) => (
          <div key={index} data-anim="burst" className={styles.heart}>
            <Picture src="opening/heart.webp" className={stage.cover} />
          </div>
        ))}
      </div>
    </section>
  );
}
