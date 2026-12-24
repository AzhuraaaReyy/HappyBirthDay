"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";
import { Picture } from "../story/primitives";
import styles from "./song-scene.module.css";

const PHOTOS = ["front", "back"] as const;
const PETALS = 14;
/** Foto yang sedang tidak disorot sedikit lebih pucat, tetapi tidak tembus pandang. */
const BRIGHT = "contrast(1) brightness(1)";
const PALE = "contrast(0.6) brightness(1.3)";
const WIDE = "(min-aspect-ratio: 6/5)";

/**
 * Kedua foto kalian. Di ponsel, buket lili menyapu layar dan fotonya berganti di balik bunganya.
 * Di desktop keduanya tetap tampil, dan sorotannya berpindah bersama kelopak yang terbang.
 */
export function Couple({ photo, beat }: { photo: number; beat: number }) {
  const root = useRef<HTMLDivElement>(null);
  const shown = useRef(photo);

  useGSAP(
    () => {
      const cut = (index: number) => root.current!.querySelector(`[data-cut=${PHOTOS[index]}]`);
      const rest = (active = photo) => {
        const wide = window.matchMedia(WIDE).matches;
        gsap.set([cut(0), cut(1)], { xPercent: 0, rotation: 0, "--wipe-in": 1, "--wipe-out": 0 });
        gsap.set(cut(active), { autoAlpha: 1, scale: 1, filter: BRIGHT });
        gsap.set(cut(1 - active), wide ? { autoAlpha: 1, scale: 0.88, filter: PALE } : { autoAlpha: 0, scale: 1, filter: BRIGHT });
        gsap.set("[data-sweep], [data-petal]", { autoAlpha: 0 });
      };
      const layout = window.matchMedia(WIDE);
      const onLayout = () => rest();
      layout.addEventListener("change", onLayout);
      const cleanup = () => layout.removeEventListener("change", onLayout);

      const changed = shown.current !== photo;
      shown.current = photo;
      if (!changed || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        rest();
        return cleanup;
      }

      rest(1 - photo);
      const [incoming, outgoing] = [cut(photo), cut(1 - photo)];
      const tl = gsap.timeline({ onComplete: onLayout });
      const petals = gsap.utils.toArray<HTMLElement>("[data-petal]", root.current);
      const spread = (i: number, step: number) => ((i * step) % PETALS) / PETALS;

      if (layout.matches) {
        const from = photo === 0 ? 14 : 84;
        tl.to(outgoing, { scale: 0.88, filter: PALE, duration: 1.5, ease: "sine.inOut" }, 0);
        tl.to(incoming, { scale: 1.04, filter: BRIGHT, duration: 1.1, ease: "sine.inOut" }, 0.35);
        tl.to(incoming, { scale: 1, duration: 0.8, ease: "sine.inOut" }, 1.45);
        petals.forEach((petal, i) => {
          tl.fromTo(
            petal,
            { left: `${from + spread(i, 5) * 8 - 4}%`, bottom: `${22 + spread(i, 3) * 34}%`, x: 0, y: 0, rotation: i * 40, scale: 0.5 + spread(i, 9) * 0.7 },
            { x: () => (photo === 0 ? 1 : -1) * window.innerWidth * 0.68, rotation: `+=${260 + i * 20}`, duration: 1.9 + spread(i, 9) * 0.7, ease: "sine.inOut" },
            i * 0.05,
          );
          tl.to(petal, { y: () => -window.innerHeight * (0.08 + spread(i, 3) * 0.12), duration: 1, ease: "sine.out", yoyo: true, repeat: 1 }, i * 0.05);
          tl.to(petal, { autoAlpha: 1, duration: 0.3 }, i * 0.05);
          tl.to(petal, { autoAlpha: 0, duration: 0.5 }, 1.5 + i * 0.05 + spread(i, 9) * 0.6);
        });
        return cleanup;
      }

      // Ponsel: tepi pergantiannya mengikuti buket yang lewat, bergantian arah tiap kali.
      const way = photo === 0 ? -1 : 1;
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
    { scope: root, dependencies: [photo], revertOnUpdate: true },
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
      {(["back", "front"] as const).map((name) => (
        <div key={name} data-anim={name} className={`${styles.photo} ${name === "back" ? styles.photoBack : styles.photoFront}`}>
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
