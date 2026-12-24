"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";
import { place, type Box } from "../story/layout";
import { Depth } from "../story/pointer-parallax";
import { PolaroidCard } from "../story/polaroid-card";
import { Floating, Picture, Words } from "../story/primitives";
import stage from "../story/stage.module.css";
import styles from "./memories-scene.module.css";
import { POLAROIDS } from "./polaroids";

const MESSAGE =
  "Thank you for being my favorite person and making my days brighter. I hope this new year brings you endless happiness, success, and beautiful memories. May we continue to grow, laugh, and love each other through every season of life.";

/** Kue, potret, dan semua polaroid turun bersama, supaya jarak antar polaroid sama persis dengan Figma. */
const COLLAGE_DROP = 0.55;

const FLOWERS: (Box & { corner: "top" | "bottom" })[] = [
  { x: 274, y: 660, w: 250, h: 250, drop: 1, edge: 1, corner: "bottom" },
  { x: -97, y: 19, w: 220, h: 220, drop: 0, edge: -1, corner: "top" },
  { x: 344, y: 718, w: 220, h: 220, drop: 1, edge: 1, corner: "bottom" },
  { x: -97, y: 85, w: 220, h: 220, drop: 0, edge: -1, corner: "top" },
];

function Letters({ text }: { text: string }) {
  return [...text].map((letter, index) => (
    <span key={index} data-letter>
      {letter}
    </span>
  ));
}

export function MemoriesScene() {
  const track = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const vh = (ratio: number) => () => window.innerHeight * ratio;
        const vw = (ratio: number) => () => window.innerWidth * ratio;
        const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector, track.current);

        const tl = gsap.timeline({
          defaults: { ease: "power2.out" },
          scrollTrigger: {
            id: "memories",
            trigger: track.current,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });

        // 1. Bunga mekar di sudut, balon naik dari bawah layar.
        all("[data-flower=top]").forEach((flower, i) => {
          tl.fromTo(flower, { x: vw(-0.5), rotation: -140, scale: 0.4 }, { x: 0, rotation: 0, scale: 1, duration: 1.2 }, 0.1 + i * 0.15);
        });
        all("[data-flower=bottom]").forEach((flower, i) => {
          tl.fromTo(flower, { x: vw(0.6), rotation: 140, scale: 0.4 }, { x: 0, rotation: 0, scale: 1, duration: 1.2 }, 0.2 + i * 0.15);
        });
        tl.fromTo("[data-anim=balloons-top]", { x: vw(-0.25), y: vh(1.2), rotation: -12 }, { x: 0, y: 0, rotation: 0, duration: 2 }, 0.1);
        tl.fromTo("[data-anim=balloons-bottom]", { y: vh(0.6), rotation: 14 }, { y: 0, rotation: 0, duration: 1.4 }, 0.5);

        // 2. Judul, lalu pesannya menyala kata demi kata.
        all("[data-letter]").forEach((letter, i) => {
          tl.fromTo(letter, { autoAlpha: 0, yPercent: -80, rotation: i % 2 ? 25 : -25 }, { autoAlpha: 1, yPercent: 0, rotation: 0, duration: 0.5, ease: "back.out(2)" }, 0.8 + i * 0.05);
        });
        const words = all("[data-word]");
        tl.fromTo("[data-anim=message]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 1.7);
        words.forEach((word, i) => {
          tl.fromTo(word, { opacity: 0.15 }, { opacity: 1, duration: 0.15, ease: "none" }, 1.9 + (i / words.length) * 1.6);
        });

        // 3. Kue dan tanggal lahirnya.
        tl.fromTo("[data-anim=cake]", { y: vh(-0.6), scale: 0.6, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.8, ease: "bounce.out" }, 3.5);
        tl.fromTo("[data-anim=date]", { autoAlpha: 0, scale: 0.5 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, 4.1);

        // 4. Potret, dikelilingi kenangan yang dijatuhkan satu per satu.
        tl.fromTo("[data-anim=portrait]", { y: vh(0.7), scale: 0.8 }, { y: 0, scale: 1, duration: 1 }, 4.2);
        const order = ["photo-1", "photo-4", "photo-2", "photo-5", "photo-3", "photo-6"];
        order.forEach((id, i) => {
          const from = i % 2 ? 1 : -1;
          const at = 4.9 + i * 0.35;
          tl.fromTo(`[data-card=${id}]`, { x: vw(0.35 * from), y: vh(0.25), scale: 2.1, rotation: 38 * from }, { x: 0, y: 0, scale: 1, rotation: 0, duration: 0.8, ease: "power3.out" }, at);
          tl.fromTo(`[data-card=${id}]`, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, ease: "none" }, at);
        });

        // Foto terakhir datang tegak dulu supaya jelas, baru direbahkan seperti di desain.
        tl.fromTo("[data-card=photo-7]", { y: vh(0.8), scale: 1.35, rotation: 89 }, { y: vh(-0.28), duration: 0.9 }, 7.1);
        tl.fromTo("[data-card=photo-7]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1, ease: "none" }, 7.1);
        tl.to("[data-card=photo-7]", { y: 0, scale: 1, rotation: 0, duration: 0.8, ease: "power2.inOut" }, 8.4);

        tl.addLabel("hold", 9.3);

        // 5. Semua kenangan beterbangan ke segala arah, memberi tempat untuk suratnya.
        const exit = { ease: "power2.in", duration: 1.1 };
        const OUT: Record<string, [number, number]> = {
          "photo-1": [-1, -0.5],
          "photo-4": [1, -0.5],
          "photo-2": [-1.1, 0],
          "photo-5": [1.1, 0],
          "photo-3": [-1, 0.6],
          "photo-6": [1, 0.6],
          "photo-7": [0, 0.9],
        };
        Object.entries(OUT).forEach(([id, [x, y]], i) => {
          tl.to(`[data-card=${id}]`, { ...exit, x: vw(x), y: vh(y), rotation: x * 60 }, 9.9 + i * 0.05);
        });
        tl.to("[data-flower=top]", { ...exit, x: vw(-0.6), rotation: -120 }, 9.9);
        tl.to("[data-flower=bottom]", { ...exit, x: vw(0.7), rotation: 120 }, 9.9);
        tl.to(["[data-anim=balloons-top]", "[data-anim=balloons-bottom]"], { ...exit, y: vh(-1.3) }, 9.9);
        tl.to(["[data-anim=title]", "[data-anim=message]"], { ...exit, y: vh(-0.5) }, 10);
        tl.to("[data-anim=cake]", { ...exit, y: vh(-1), rotation: 30 }, 10);
        tl.to("[data-anim=date]", { autoAlpha: 0, duration: 0.4 }, 9.9);
        tl.to("[data-anim=portrait]", { ...exit, y: vh(0.9) }, 10.1);
      });

      scene.current?.setAttribute("data-ready", "");
    },
    { scope: track },
  );

  const [balloonsBottom, balloonsTop]: Box[] = [
    { x: -35, y: 654, w: 187, h: 261, drop: 1, edge: -1 },
    { x: 384, y: 44, w: 187, h: 261, drop: 0.1, edge: 1 },
  ];

  return (
    <section ref={track} data-scene="memories" className={styles.track}>
      <div ref={scene} className={stage.scene}>
        <div className={stage.frame}>
          {FLOWERS.map(({ corner, ...box }, index) => (
            <div key={index} data-flower={corner} className={stage.item} style={place(box)}>
              <Depth amount={corner === "top" ? 10 : 26} className={stage.fill}>
                <Floating rise={1} tilt={index % 2 ? 5 : -5} duration={6} delay={index * 0.5}>
                  <Picture src="memories/sunflowers.webp" className={stage.cover} />
                </Floating>
              </Depth>
            </div>
          ))}

          <div data-anim="cake" className={stage.item} style={place({ x: 183, y: 231, w: 141, h: 141, drop: COLLAGE_DROP })}>
            <Depth amount={8} className={stage.fill}>
              <Picture src="memories/cake.webp" className={stage.cover} />
            </Depth>
          </div>

          <div data-anim="balloons-bottom" className={stage.item} style={place(balloonsBottom)}>
            <Depth amount={24} className={stage.fill}>
              <Floating rise={4} tilt={-3} duration={6}>
                <Picture src="memories/balloons.webp" className={stage.cover} />
              </Floating>
            </Depth>
          </div>

          <div data-anim="portrait" className={stage.item} style={place({ x: 152, y: 395, w: 203, h: 271, drop: COLLAGE_DROP })}>
            <Depth amount={10} className={stage.fill}>
              <Picture src="memories/portrait-blue.webp" className={stage.cover} />
            </Depth>
          </div>

          <p data-anim="date" className={styles.date}>
            25 / 09 / 2003
          </p>

          {POLAROIDS.map((card) => (
            <PolaroidCard key={card.id} card={{ ...card, drop: COLLAGE_DROP }} className={styles.card} />
          ))}

          <div data-anim="balloons-top" className={stage.item} style={place(balloonsTop)}>
            <Depth amount={30} className={stage.fill}>
              <Floating rise={5} tilt={3} duration={7}>
                <Picture src="memories/balloons.webp" className={stage.cover} />
              </Floating>
            </Depth>
          </div>

          <h2 className="sr-only">Happy Birthday</h2>
          <p data-anim="title" aria-hidden className={`${styles.title} ${styles.happy}`}>
            <Letters text="H a p p y" />
          </p>
          <p data-anim="title" aria-hidden className={`${styles.title} ${styles.birthday}`}>
            <Letters text="B I R T H D A Y" />
          </p>
          <p data-anim="message" lang="en" className={styles.message}>
            <Words text={MESSAGE} />
          </p>
        </div>
      </div>
    </section>
  );
}
