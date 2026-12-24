"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { motion } from "motion/react";
import { useRef } from "react";
import { Depth } from "../story/pointer-parallax";
import { Floating, Picture } from "../story/primitives";
import stage from "../story/stage.module.css";
import styles from "./intro.module.css";

/** Hati yang melayang di sekitar amplop: posisi dalam persen layar, ukuran dalam px Figma. */
const HEARTS = [
  { left: "6%", top: "10%", size: 74, tilt: -18, depth: 14 },
  { left: "80%", top: "15%", size: 58, tilt: 16, depth: 10 },
  { left: "3%", top: "74%", size: 96, tilt: 14, depth: 30 },
  { left: "76%", top: "80%", size: 82, tilt: -14, depth: 24 },
];

const BURST = 12;

const REDUCED = "(prefers-reduced-motion: reduce)";

/**
 * Halaman pembuka: amplop yang dibuka dengan ketukan atau keyboard. Scroll tidak
 * membukanya, karena browser baru mengizinkan lagu pengiring berbunyi setelah ketukan.
 * `onReveal` dipanggil saat section pertama mulai terlihat, `onDone` saat amplop boleh dilepas.
 */
export function Intro({ onReveal, onDone }: { onReveal: () => void; onDone: () => void }) {
  const overlay = useRef<HTMLButtonElement>(null);
  const opened = useRef(false);

  useGSAP(
    () => {
      if (!window.matchMedia(REDUCED).matches) {
        gsap
          .timeline({ defaults: { ease: "power2.out" } })
          .from("[data-intro=envelope]", { y: () => -window.innerHeight, rotation: -16, duration: 1.3, ease: "bounce.out" }, 0.2)
          .from("[data-intro=heart]", { scale: 0, duration: 0.8, ease: "back.out(2)", stagger: 0.12 }, 0.7)
          .from("[data-intro=title]", { autoAlpha: 0, y: 24, duration: 0.6 }, 1.3)
          .from("[data-intro=hint]", { autoAlpha: 0, y: 16, duration: 0.6 }, 1.7);
      }
      overlay.current?.setAttribute("data-ready", "");
    },
    { scope: overlay },
  );

  const open = () => {
    if (opened.current) return;
    opened.current = true;

    if (window.matchMedia(REDUCED).matches) {
      onReveal();
      gsap.to(overlay.current, { autoAlpha: 0, duration: 0.4, onComplete: onDone });
      return;
    }

    // 1px Figma di layar; lebar amplop 400px Figma.
    const u = (overlay.current?.querySelector<HTMLElement>("[data-intro=envelope]")?.offsetWidth ?? 400) / 400;
    // Selesaikan animasi masuk kalau diketuk lebih cepat.
    gsap.getTweensOf("[data-intro]").forEach((tween) => tween.progress(1));

    const tl = gsap.timeline({ defaults: { ease: "power2.out" }, onComplete: onDone });
    tl.to("[data-intro=title], [data-intro=hint]", { autoAlpha: 0, duration: 0.3 }, 0);

    // 1. Segel hati lepas dan pecah jadi hati-hati kecil.
    tl.to("[data-intro=seal]", { scale: 1.35, duration: 0.25, ease: "back.out(3)" }, 0);
    tl.to("[data-intro=seal]", { scale: 0, duration: 0.25, ease: "power2.in" }, 0.25);
    gsap.utils.toArray<HTMLElement>("[data-intro=burst]").forEach((heart, i) => {
      const angle = (i / BURST) * Math.PI * 2;
      const reach = (i % 2 ? 230 : 160) * u;
      tl.set(heart, { autoAlpha: 1 }, 0.38);
      tl.fromTo(
        heart,
        { x: 0, y: 0, scale: 0.3 },
        { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach, scale: i % 3 ? 0.8 : 1.3, rotation: i % 2 ? 60 : -60, duration: 1 },
        0.38,
      );
      tl.to(heart, { autoAlpha: 0, duration: 0.4 }, 0.95);
    });

    // 2. Tutup amplop terbuka, lalu kartunya naik.
    tl.fromTo("[data-intro=flap]", { rotationX: 0, transformPerspective: 1100 * u }, { rotationX: 180, duration: 0.8, ease: "power2.inOut" }, 0.5);
    tl.set("[data-intro=flap]", { zIndex: 0 }, 0.95);
    tl.to("[data-intro=card]", { y: -140 * u, duration: 0.9, ease: "back.out(1.3)" }, 1.25);

    // 3. Amplop jatuh, kartunya mendekat, dan section pertama terlihat di baliknya.
    tl.to("[data-intro=shell]", { y: () => window.innerHeight, duration: 0.9, ease: "power2.in" }, 2.8);
    tl.to("[data-intro=flap]", { y: () => window.innerHeight, duration: 0.9, ease: "power2.in" }, 2.8);
    tl.to("[data-intro=heart]", { y: () => -window.innerHeight, duration: 1, ease: "power2.in" }, 2.8);
    tl.to("[data-intro=card]", { y: 0, scale: 1.12, duration: 0.6, ease: "power2.inOut" }, 2.9);
    tl.to("[data-intro=card]", { scale: 5, autoAlpha: 0, duration: 0.8, ease: "power2.in" }, 3.5);
    tl.call(onReveal, undefined, 4);
    tl.to(overlay.current, { autoAlpha: 0, duration: 0.5, ease: "none" }, 4);
  };

  return (
    <button ref={overlay} type="button" className={styles.overlay} onClick={open} aria-label="Buka amplop">
      <span className={styles.background}>
        <Picture src="opening/background.webp" className={stage.cover} />
      </span>

      {HEARTS.map(({ left, top, size, tilt, depth }, index) => (
        <div
          key={index}
          data-intro="heart"
          className={styles.heart}
          style={{ left, top, "--size": size } as React.CSSProperties}
        >
          <Depth amount={depth} className={stage.fill}>
            <Floating delay={index * 0.5}>
              <div className={stage.fill} style={{ rotate: `${tilt}deg` }}>
                <Picture src="opening/heart.webp" className={styles.contain} />
              </div>
            </Floating>
          </Depth>
        </div>
      ))}

      <div className={styles.center}>
        <p data-intro="title" className={styles.title}>
          Ada kiriman untukmu
        </p>

        <div data-intro="envelope" className={styles.envelope}>
          <div data-intro="shell" className={styles.back} />
          <div data-intro="card" className={styles.card}>
            <span className={styles.cardSmall}>untuk</span>
            <span className={styles.cardName}>Sayanggkuu</span>
          </div>
          <div data-intro="shell" className={styles.pocket}>
            <div className={`${styles.fold} ${styles.foldLeft}`} />
            <div className={`${styles.fold} ${styles.foldRight}`} />
            <div className={`${styles.fold} ${styles.foldBottom}`} />
          </div>
          <div data-intro="flap" className={styles.flap}>
            <div className={styles.flapFront} />
            <div className={styles.flapBack} />
          </div>
          <div data-intro="seal" className={styles.seal}>
            <motion.div
              className={stage.fill}
              animate={{ scale: [1, 1.12, 1, 1.12, 1] }}
              transition={{ duration: 1.1, repeat: Infinity, repeatDelay: 0.9, ease: "easeInOut" }}
            >
              <Picture src="opening/heart.webp" className={styles.contain} />
            </motion.div>
          </div>
          {Array.from({ length: BURST }, (_, index) => (
            <div key={index} data-intro="burst" className={styles.burst}>
              <Picture src="opening/heart.webp" className={styles.contain} />
            </div>
          ))}
        </div>

        <span data-intro="hint" className={styles.hint}>
          Ketuk untuk membuka
        </span>
      </div>
    </button>
  );
}
