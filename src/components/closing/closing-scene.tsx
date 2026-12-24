"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import { Picture, Words } from "../story/primitives";
import stage from "../story/stage.module.css";
import styles from "./closing-scene.module.css";
import { NightSky } from "./night-sky";
import { ENDING, LINES, WISH } from "./text";

/**
 * Foto yang terbang seperti lentera: posisi mendatar (persen layar), ukuran (px Figma), lama terbang
 * (detik), dan titik mulainya di perjalanan itu. Kebanyakan di tepi supaya tulisannya tetap terbaca.
 */
const LANTERNS = [
  { photo: "09", left: 14, size: 104, time: 21, start: 0 },
  { photo: "20", left: 86, size: 112, time: 23, start: 0.05 },
  { photo: "12", left: 30, size: 66, time: 30, start: 0.02 },
  { photo: "03", left: 73, size: 74, time: 28, start: 0.12 },
  { photo: "05", left: 9, size: 84, time: 25, start: 0.27 },
  { photo: "02", left: 91, size: 88, time: 26, start: 0.3 },
  { photo: "11", left: 22, size: 92, time: 22, start: 0.5 },
  { photo: "18", left: 80, size: 100, time: 21, start: 0.55 },
  { photo: "00", left: 50, size: 58, time: 34, start: 0.4 },
  { photo: "21", left: 12, size: 78, time: 27, start: 0.72 },
  { photo: "15", left: 89, size: 82, time: 25, start: 0.78 },
];

const REDUCED = "(prefers-reduced-motion: reduce)";

/** Lama tiap kalimat setelah lilinnya padam (detik). */
const LINE_TIME = 5;

/** Penutup: satu permintaan, lilin yang ditiup, lalu langit penuh foto dan kembang api. */
export function ClosingScene() {
  const track = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const sky = useRef<NightSky>(null);
  const [blown, setBlown] = useState(false);

  // Langitnya hanya digambar selama terlihat.
  useEffect(() => {
    const night = new NightSky(canvas.current!);
    sky.current = night;
    const still = window.matchMedia(REDUCED).matches;
    let frame = 0;
    let last = 0;
    const draw = (now: number) => {
      night.draw(Math.min(0.05, (now - last) / 1000), now / 1000);
      last = now;
      if (!still) frame = requestAnimationFrame(draw);
    };
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(draw);
    });
    visible.observe(scene.current!);
    const resizer = new ResizeObserver(() => {
      night.resize();
      if (still) night.draw(0, 0);
    });
    resizer.observe(canvas.current!);
    return () => {
      cancelAnimationFrame(frame);
      visible.disconnect();
      resizer.disconnect();
    };
  }, []);

  // Scroll: halaman lagu menyusut menjadi nyala lilin (di adegan sebelumnya), lalu kuenya terlihat.
  useGSAP(
    () => {
      const live = (on: boolean) => scene.current?.toggleAttribute("data-live", on);
      const mm = gsap.matchMedia();
      mm.add(REDUCED, () => live(true));
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          defaults: { ease: "power2.out" },
          onUpdate: () => live(tl.time() > 3.5),
          scrollTrigger: {
            id: "closing",
            trigger: track.current,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
        tl.fromTo("[data-anim=flame]", { autoAlpha: 0, scale: 0.3 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, 1.75);
        tl.fromTo("[data-anim=night]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05, ease: "none" }, 1.98);
        tl.fromTo("[data-anim=sky]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8, ease: "none" }, 2.1);
        tl.fromTo("[data-anim=cake]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.7, ease: "none" }, 2.2);
        tl.fromTo("[data-anim=wish]", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.4 }, 2.8);
        gsap.utils.toArray<HTMLElement>("[data-anim=wish-body] [data-word]").forEach((word, i) => {
          tl.fromTo(word, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, ease: "none" }, 3 + i * 0.07);
        });
        tl.fromTo("[data-anim=blow]", { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, 3.6);
        tl.addLabel("candle", 4.2);
        tl.to({}, { duration: 0.1 }, 4.2);
      });
      scene.current?.setAttribute("data-ready", "");
    },
    { scope: track },
  );

  // Setelah ditiup, ceritanya berjalan sendiri tanpa scroll.
  useGSAP(
    () => {
      if (!blown) return;
      if (window.matchMedia(REDUCED).matches) {
        gsap.set("[data-final=candle]", { autoAlpha: 0 });
        gsap.set("[data-final=couple], [data-final=ending]", { autoAlpha: 1 });
        return;
      }

      const tl = gsap.timeline({ defaults: { ease: "power2.out" } });

      // 1. Apinya bergoyang lalu padam, asapnya naik, dan semuanya gelap sejenak.
      tl.to("[data-final=fire]", { skewX: 32, scaleY: 0.6, x: 10, duration: 0.22, ease: "sine.inOut" }, 0);
      tl.to("[data-final=fire]", { skewX: -18, scaleY: 0.8, x: -4, duration: 0.18, ease: "sine.inOut" }, 0.22);
      tl.to("[data-final=fire]", { skewX: 48, scale: 0, duration: 0.2, ease: "power2.in" }, 0.4);
      tl.to("[data-final=glow]", { autoAlpha: 0, duration: 0.35 }, 0.4);
      tl.to("[data-final=wish]", { autoAlpha: 0, duration: 0.4 }, 0.1);
      tl.to("[data-final=cake]", { filter: "brightness(0.28)", duration: 0.5 }, 0.4);
      gsap.utils.toArray<HTMLElement>("[data-final=smoke]").forEach((puff, i) => {
        tl.fromTo(puff, { autoAlpha: 0.55, scale: 0.3, y: 0 }, { autoAlpha: 0, scale: 2.4, y: -170, x: i % 2 ? 26 : -22, duration: 2.2, ease: "sine.out" }, 0.6 + i * 0.22);
      });
      tl.to("[data-final=candle]", { autoAlpha: 0, yPercent: 12, duration: 1, ease: "power2.in" }, 1.6);

      // 2. Foto-foto naik seperti lentera, dan kalian berdiri di bawahnya.
      tl.to("[data-final=lanterns]", { autoAlpha: 1, duration: 1.5, ease: "none" }, 2);
      gsap.utils.toArray<HTMLElement>("[data-lantern]").forEach((lantern, i) => {
        const { time, start } = LANTERNS[i];
        const flight = gsap.fromTo(
          lantern,
          { y: () => window.innerHeight * 1.05 },
          { y: () => -lantern.offsetHeight * 1.3, duration: time, ease: "none", repeat: -1, paused: true },
        );
        gsap.to(lantern, { rotation: i % 2 ? 7 : -7, xPercent: i % 2 ? 14 : -14, duration: 3 + (i % 3), ease: "sine.inOut", repeat: -1, yoyo: true });
        // Yang pertama berangkat dari bawah, sisanya menyusul satu per satu.
        tl.call(() => void flight.play(), undefined, 2 + start * time);
      });
      tl.fromTo("[data-final=couple]", { autoAlpha: 0, yPercent: 40 }, { autoAlpha: 1, yPercent: 0, duration: 2 }, 3);

      // 3. Kalimatnya bergantian, lalu ucapan terakhir bersama kembang api.
      const first = 2.8;
      gsap.utils.toArray<HTMLElement>("[data-final=line]").forEach((line, i) => {
        const at = first + i * LINE_TIME;
        tl.set(line, { autoAlpha: 1 }, at);
        tl.fromTo(
          line.querySelectorAll("[data-word]"),
          { autoAlpha: 0, y: 14, filter: "blur(6px)" },
          { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.6, stagger: 0.13, immediateRender: true },
          at,
        );
        tl.to(line, { autoAlpha: 0, y: -24, duration: 0.6, ease: "power2.in" }, at + LINE_TIME - 0.6);
      });

      const end = first + LINES.length * LINE_TIME;
      tl.call(() => {
        if (sky.current) sky.current.celebrating = true;
      }, undefined, end - 0.6);
      tl.set("[data-final=ending]", { autoAlpha: 1 }, end);
      tl.fromTo("[data-end=greeting]", { autoAlpha: 0, scale: 0.7 }, { autoAlpha: 1, scale: 1, duration: 0.9, ease: "back.out(1.6)", stagger: 0.45, immediateRender: true }, end + 0.2);
      tl.fromTo("[data-end=body]", { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 1.5, immediateRender: true }, end + 2);
      tl.fromTo("[data-end=replay]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8, immediateRender: true }, end + 5);
    },
    { scope: track, dependencies: [blown] },
  );

  // Memuat ulang halaman mengembalikan amplop yang masih tertutup.
  const replay = () => {
    gsap.to("[data-final=curtain]", { autoAlpha: 1, duration: 0.8, onComplete: () => window.location.reload() });
  };

  return (
    <section ref={track} data-scene="closing" className={styles.track}>
      <div ref={scene} className={`${stage.scene} ${styles.scene}`} data-blown={blown ? "" : undefined}>
        <div data-anim="night" className={styles.night} />
        <div data-anim="sky" className={styles.sky}>
          <canvas ref={canvas} aria-hidden className={styles.canvas} />
        </div>

        <div data-final="lanterns" aria-hidden className={styles.lanterns}>
          {LANTERNS.map(({ photo, left, size }) => (
            <div key={photo} data-lantern className={styles.lantern} style={{ left: `${left}%`, "--size": size } as React.CSSProperties}>
              <Picture src={`wall/photo-${photo}.webp`} className={styles.photo} />
            </div>
          ))}
        </div>

        <div data-final="candle" className={styles.candleLayer}>
          <div data-final="wish" className={styles.wish}>
            <h2 data-anim="wish" className={styles.wishTitle}>
              {WISH.title}
            </h2>
            <p data-anim="wish-body" className={styles.wishBody}>
              <Words text={WISH.body} />
            </p>
          </div>

          <div data-anim="cake" className={styles.cakeLayer}>
            <div data-final="cake" className={styles.cake} onClick={() => setBlown(true)}>
              <div className={styles.stick} />
              <Picture src="memories/cake.webp" className={styles.cakeImage} />
            </div>
          </div>

          <div data-anim="flame" className={styles.flame}>
            <div data-final="glow" className={styles.glow} />
            <div data-final="fire" className={styles.fire}>
              <div className={styles.fireShape} />
            </div>
            {[0, 1, 2, 3].map((puff) => (
              <span key={puff} data-final="smoke" className={styles.smoke} />
            ))}
          </div>

          <div data-final="wish" className={styles.blowLayer}>
            <button type="button" data-anim="blow" className={styles.button} onClick={() => setBlown(true)} disabled={blown}>
              {WISH.button}
            </button>
          </div>
        </div>

        <div data-final="couple" className={styles.couple}>
          <Picture src="song/couple-back.webp" className={styles.coupleImage} />
        </div>

        <div className={styles.words} role="status">
          {blown &&
            LINES.map((line) => (
              <p key={line} data-final="line" className={styles.line}>
                <span>
                  <Words text={line} />
                </span>
              </p>
            ))}
        </div>
        <div data-final="ending" className={styles.ending}>
          <h2 className={styles.greeting}>
            <span data-end="greeting" className={styles.greetingSmall}>
              {ENDING.greeting[0]}{" "}
            </span>
            <span data-end="greeting" className={styles.greetingName}>
              {ENDING.greeting[1]}
            </span>
          </h2>
          {ENDING.body.map((text) => (
            <p key={text} data-end="body" className={styles.endingBody}>
              {text}
            </p>
          ))}
          <button type="button" data-end="replay" className={`${styles.button} ${styles.replay}`} onClick={replay}>
            {ENDING.replay}
          </button>
        </div>
        <div data-final="curtain" className={styles.curtain} />
      </div>
    </section>
  );
}
