"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";
import { Picture } from "../story/primitives";
import styles from "./song-scene.module.css";

/** Urutan tampil. Di desktop tiap foto punya sisi sendiri, bergantian kanan dan kiri. */
const PHOTOS = [
  { name: "front", side: "right", style: styles.photoFront },
  { name: "back", side: "left", style: styles.photoBack },
  { name: "selfie", side: "right", style: styles.photoSelfie },
  { name: "graduation", side: "left", style: styles.photoGraduation },
] as const;
const photoAt = (turn: number) => turn % PHOTOS.length;
/** Desktop: foto di sisi seberang, yaitu yang tampil sebelumnya (atau berikutnya, di awal lagu). */
const partnerAt = (turn: number) => photoAt(turn > 0 ? turn - 1 : 1);

const PETALS = 14;
/** Foto yang sedang tidak disorot sedikit lebih pucat, tetapi tidak tembus pandang. */
const BRIGHT = "contrast(1) brightness(1)";
const PALE = "contrast(0.6) brightness(1.3)";
const WIDE = "(min-aspect-ratio: 6/5)";

/**
 * Keempat foto kalian, bergantian mengikuti lirik. Di ponsel, buket lili menyapu layar dan fotonya
 * berganti di balik bunganya. Di desktop dua foto tampil berseberangan, dan sorotannya berpindah
 * bersama kelopak yang terbang.
 */
export function Couple({ turn, beat }: { turn: number; beat: number }) {
  const root = useRef<HTMLDivElement>(null);
  const shown = useRef(turn);

  useGSAP(
    () => {
      const cuts = PHOTOS.map(({ name }) => root.current!.querySelector(`[data-cut=${name}]`)!);
      const layout = window.matchMedia(WIDE);
      const rest = (at = turn) => {
        gsap.set(cuts, { xPercent: 0, rotation: 0, scale: 1, autoAlpha: 0, filter: BRIGHT, "--wipe-in": 1, "--wipe-out": 0 });
        if (layout.matches) gsap.set(cuts[partnerAt(at)], { autoAlpha: 1, scale: 0.88, filter: PALE });
        gsap.set(cuts[photoAt(at)], { autoAlpha: 1 });
        gsap.set("[data-sweep], [data-petal]", { autoAlpha: 0 });
      };
      const onLayout = () => rest();
      layout.addEventListener("change", onLayout);
      const cleanup = () => layout.removeEventListener("change", onLayout);

      const before = shown.current;
      shown.current = turn;
      if (photoAt(before) === photoAt(turn) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        rest();
        return cleanup;
      }

      rest(before);
      const incoming = cuts[photoAt(turn)];
      const outgoing = cuts[photoAt(before)];
      const right = PHOTOS[photoAt(turn)].side === "right";
      const tl = gsap.timeline({ onComplete: onLayout });
      const petals = gsap.utils.toArray<HTMLElement>("[data-petal]", root.current);
      const spread = (i: number, step: number) => ((i * step) % PETALS) / PETALS;

      if (layout.matches) {
        const from = right ? 14 : 84;
        const was = [photoAt(before), partnerAt(before)];
        const will = [photoAt(turn), partnerAt(turn)];
        cuts.forEach((cut, i) => {
          const active = i === will[0];
          if (!was.includes(i) && !will.includes(i)) return;
          gsap.set(cut, { "--wipe-angle": right ? "100deg" : "-100deg" });
          if (!will.includes(i)) {
            // Foto lama di sisi itu tersapu keluar.
            tl.to(cut, { "--wipe-out": 1, duration: 1.4, ease: "sine.inOut" }, 0.2);
          } else if (!was.includes(i)) {
            tl.set(cut, { autoAlpha: 1, scale: 0.94, filter: active ? BRIGHT : PALE }, 0);
            tl.fromTo(cut, { "--wipe-in": 0 }, { "--wipe-in": 1, duration: 1.5, ease: "sine.inOut", immediateRender: true }, 0.35);
            tl.to(cut, { scale: active ? 1 : 0.88, duration: 1.7, ease: "sine.inOut" }, 0.35);
          } else {
            tl.to(cut, { scale: active ? 1 : 0.88, filter: active ? BRIGHT : PALE, duration: 1.5, ease: "sine.inOut" }, active ? 0.35 : 0);
          }
        });
        petals.forEach((petal, i) => {
          tl.fromTo(
            petal,
            { left: `${from + spread(i, 5) * 8 - 4}%`, bottom: `${22 + spread(i, 3) * 34}%`, x: 0, y: 0, rotation: i * 40, scale: 0.5 + spread(i, 9) * 0.7 },
            { x: () => (right ? 1 : -1) * window.innerWidth * 0.68, rotation: `+=${260 + i * 20}`, duration: 1.9 + spread(i, 9) * 0.7, ease: "sine.inOut" },
            i * 0.05,
          );
          tl.to(petal, { y: () => -window.innerHeight * (0.08 + spread(i, 3) * 0.12), duration: 1, ease: "sine.out", yoyo: true, repeat: 1 }, i * 0.05);
          tl.to(petal, { autoAlpha: 1, duration: 0.3 }, i * 0.05);
          tl.to(petal, { autoAlpha: 0, duration: 0.5 }, 1.5 + i * 0.05 + spread(i, 9) * 0.6);
        });
        return cleanup;
      }

      // Ponsel: tepi pergantiannya mengikuti buket yang lewat, bergantian arah tiap kali.
      const way = right ? -1 : 1;
      gsap.set([incoming, outgoing], { autoAlpha: 1, "--wipe-angle": way > 0 ? "100deg" : "-100deg" });
      tl.fromTo(outgoing, { "--wipe-out": 0, "--wipe-in": 1 }, { "--wipe-out": 1, duration: 1.5, ease: "sine.inOut" }, 0.35);
      tl.fromTo(incoming, { "--wipe-in": 0, "--wipe-out": 0 }, { "--wipe-in": 1, duration: 1.5, ease: "sine.inOut" }, 0.35);
      tl.to(outgoing, { xPercent: way * 14, rotation: way * 4, scale: 0.95, duration: 1.9, ease: "sine.inOut" }, 0.1);
      tl.fromTo(incoming, { xPercent: way * -16, rotation: way * -5, scale: 0.95 }, { xPercent: 0, rotation: 0, scale: 1, duration: 2.1, ease: "sine.inOut" }, 0.3);
      tl.fromTo(
        "[data-sweep]",
        { xPercent: way * -135, rotation: way * -35, scale: 0.85 },
        { xPercent: way * 135, rotation: way * 30, duration: 2.2, ease: "sine.inOut" },
        0,
      );
      tl.to("[data-sweep]", { scale: 1.1, duration: 1.1, ease: "sine.inOut", yoyo: true, repeat: 1 }, 0);
      tl.set("[data-sweep]", { autoAlpha: 1 }, 0);
      petals.forEach((petal, i) => {
        const along = spread(i, 5);
        const at = 0.45 + (way > 0 ? along : 1 - along) * 1.1;
        tl.fromTo(
          petal,
          { left: `${6 + along * 88}%`, bottom: `${20 + spread(i, 3) * 26}%`, x: 0, y: 0, rotation: i * 40, scale: 0.5 + spread(i, 9) * 0.7 },
          { x: () => way * window.innerWidth * (0.1 + spread(i, 9) * 0.2), y: () => -window.innerHeight * (0.1 + spread(i, 3) * 0.16), rotation: `+=${200 + i * 15}`, duration: 1.7, ease: "sine.out" },
          at,
        );
        tl.to(petal, { autoAlpha: 1, duration: 0.25 }, at);
        tl.to(petal, { autoAlpha: 0, duration: 0.8 }, at + 0.9);
      });
      return cleanup;
    },
    { scope: root, dependencies: [turn], revertOnUpdate: true },
  );

  // Tiap baris baru memberi dorongan kecil pada fotonya.
  useGSAP(
    () => {
      if (beat < 1 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.to("[data-beat]", { keyframes: [{ scale: 1.03, duration: 0.25, ease: "sine.out" }, { scale: 1, duration: 0.9, ease: "sine.inOut" }], overwrite: true });
    },
    { scope: root, dependencies: [beat] },
  );

  return (
    <div ref={root} className={styles.couple}>
      {PHOTOS.map(({ name, side, style }) => (
        <div key={name} data-anim={side === "left" ? "back" : "front"} className={`${styles.photo} ${style}`}>
          <div data-beat className={styles.beat}>
            <div data-cut={name} className={styles.cut}>
              <Picture src={`song/couple-${name}.webp`} className={styles.contain} />
            </div>
          </div>
        </div>
      ))}
      <div data-sweep className={styles.sweep}>
        <Picture src="song/lilies.webp" className={styles.contain} />
      </div>
      {Array.from({ length: PETALS }, (_, i) => (
        <span key={i} data-petal className={styles.petal} />
      ))}
    </div>
  );
}
