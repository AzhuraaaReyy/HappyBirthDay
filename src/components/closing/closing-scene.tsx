"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { motion } from "motion/react";
import { useRef } from "react";
import { Depth } from "../story/pointer-parallax";
import { Floating, Picture, Words } from "../story/primitives";
import stage from "../story/stage.module.css";
import styles from "./closing-scene.module.css";
import { PROPS, WALK } from "./props";
import { ENDING, NOTES } from "./text";
import { CRISP, PaperWalk, STITCHES } from "./walk";

/** Hiasan di ujung atas tiap catatan. */
const PINS = ["letter/bow.webp", "letter/pin.webp", "letter/bow.webp"];

/** Saat perjalanannya dimulai dan berakhir di timeline, lalu saat tiap catatan turun. */
const START = 2.5;
const ARRIVE = 11.3;
const NOTE_AT = [3, 5.75, 8.5];
const NOTE_STAY = 1.7;

/** Potongan terjauh digambar lebih dulu. */
const FAR_FIRST = [...PROPS].sort((a, b) => b.z - a.z);

/**
 * Penutup: kertas-kertas dari buku kenangan naik menutupi halaman lagu dan menjadi pemandangan,
 * lalu kalian berjalan melewatinya sampai ke atas bukit terakhir.
 */
export function ClosingScene() {
  const track = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const find = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-anim=${name}]`, scene.current);
      const walk = new PaperWalk({ props: find("prop"), stitches: find("stitch"), couple: find("steps")[0] }, FAR_FIRST);
      const position = { travelled: 0 };
      const render = () => walk.render(position.travelled);
      const live = (on: boolean) => scene.current?.toggleAttribute("data-live", on);
      const resize = () => {
        walk.resize();
        render();
      };
      window.addEventListener("resize", resize);

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: reduce)", () => {
        position.travelled = WALK;
        gsap.set("[data-anim=note]", { autoAlpha: 0 });
        render();
        live(true);
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const unit = () => Math.min(window.innerWidth / 507, window.innerHeight / 876);
        // Lebar lapisan kertasnya; sama dengan --wide di CSS.
        const wide = () => Math.max(window.innerWidth * 1.18, 860 * unit());
        const screen = (part: number) => () => window.innerHeight * part;
        const tl = gsap.timeline({
          defaults: { ease: "power2.out" },
          onUpdate: () => live(tl.time() > 13.4),
          scrollTrigger: {
            id: "closing",
            trigger: track.current,
            start: "top top",
            end: "bottom bottom",
            scrub: 1.1,
            invalidateOnRefresh: true,
          },
        });

        // 1. Koran, kain, lalu kertas merah muda naik menutupi halaman lagu.
        tl.fromTo("[data-anim=sheets]", { y: screen(1.06) }, { y: () => -0.384 * wide(), duration: 1.6, ease: "sine.inOut" }, 0.35);
        tl.fromTo("[data-anim=sheet-gingham]", { y: () => 90 * unit() }, { y: 0, duration: 1.6, ease: "none" }, 0.35);

        // 2. Lapisan kertasnya berdiri satu per satu menjadi bukit, jalan, dan kalian berdua.
        tl.fromTo("[data-anim=hill-news]", { y: screen(0.75) }, { y: 0, duration: 1.1 }, 1.55);
        tl.fromTo("[data-anim=hill-gingham]", { y: screen(0.75) }, { y: 0, duration: 1.1 }, 1.7);
        tl.fromTo("[data-anim=ground]", { y: screen(0.55) }, { y: 0, duration: 1 }, 1.85);
        tl.fromTo("[data-anim=props]", { y: screen(0.55) }, { y: 0, duration: 1.1 }, 1.95);
        tl.fromTo("[data-anim=couple]", { y: screen(0.6) }, { y: 0, duration: 1 }, 2.05);

        // 3. Berjalan. Bukit di kejauhan ikut mendekat, jauh lebih pelan.
        tl.to(position, { travelled: WALK, duration: ARRIVE - START, ease: "sine.inOut", onUpdate: render }, START);
        tl.fromTo("[data-anim=hill-news-inner]", { scale: 1, xPercent: 1.5 }, { scale: 1.16, xPercent: -1.5, duration: ARRIVE - START, ease: "sine.inOut" }, START);
        tl.fromTo("[data-anim=hill-gingham-inner]", { scale: 1, xPercent: -3 }, { scale: 1.34, xPercent: 3, duration: ARRIVE - START, ease: "sine.inOut" }, START);
        tl.fromTo("[data-anim=sky]", { scale: 1.18, yPercent: -4 }, { scale: 1.05, yPercent: 0, duration: ARRIVE - START, ease: "none" }, START);

        find("cloud").forEach((cloud, i) => {
          tl.fromTo(cloud, { x: () => (i % 2 ? 90 : -90) * unit(), y: screen(1.05) }, { y: 0, duration: 1.3 }, 1.3 + i * 0.15);
          tl.to(cloud, { x: () => (i % 2 ? -70 : 70) * unit(), duration: ARRIVE + 1 - START, ease: "none" }, START);
        });

        // 4. Catatannya turun dengan benang, berayun, lalu ditarik lagi.
        find("note").forEach((note, i) => {
          const at = NOTE_AT[i];
          const lean = i % 2 ? 1 : -1;
          tl.fromTo(note, { y: screen(-0.62) }, { y: 0, duration: 0.8, ease: "power2.out" }, at);
          tl.fromTo(note, { rotation: 7 * lean }, { rotation: -2.6 * lean, duration: 0.75, ease: "sine.inOut" }, at);
          tl.to(note, { rotation: 1.4 * lean, duration: 0.7, ease: "sine.inOut" }, at + 0.75);
          tl.to(note, { rotation: -0.8 * lean, duration: 0.8, ease: "sine.inOut" }, at + 1.45);
          note.querySelectorAll("[data-word]").forEach((word, k) => {
            tl.fromTo(word, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "none" }, at + 0.35 + k * 0.045);
          });
          tl.to(note, { y: screen(-0.62), duration: 0.7, ease: "power2.in" }, at + 0.55 + NOTE_STAY);
        });

        // 5. Di atas bukit terakhir: hati digambar di langit, lalu ucapan penutupnya.
        tl.fromTo("[data-anim=front]", { y: screen(0.5) }, { y: 0, duration: 1.2, ease: "sine.out" }, ARRIVE - 0.8);
        tl.to("[data-anim=couple]", { y: () => -196 * unit(), scale: 0.86, duration: 1.3, ease: "sine.inOut" }, ARRIVE - 0.4);
        tl.to("[data-anim=stitches]", { autoAlpha: 0, duration: 0.5, ease: "none" }, ARRIVE - 0.2);
        find("heart").forEach((stroke, i) => {
          tl.set(stroke, { autoAlpha: 1 }, ARRIVE + 0.15 + i * 0.5);
          tl.fromTo(stroke, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1, ease: "sine.inOut" }, ARRIVE + 0.15 + i * 0.5);
        });
        find("letter").forEach((letter, i) => {
          tl.fromTo(
            letter,
            { autoAlpha: 0, y: () => -70 * unit(), rotation: i % 2 ? 16 : -16 },
            { autoAlpha: 1, y: 0, rotation: 0, duration: 0.45, ease: "back.out(1.5)" },
            ARRIVE + 0.35 + i * 0.05,
          );
        });
        tl.fromTo("[data-anim=name]", { autoAlpha: 0, scale: 0.7, rotation: -8 }, { autoAlpha: 1, scale: 1, rotation: -3, duration: 0.6, ease: "back.out(1.6)" }, ARRIVE + 1.25);
        tl.fromTo("[data-anim=last]", { y: screen(0.35), rotation: 7 }, { y: 0, rotation: -1.5, duration: 0.9 }, ARRIVE + 1.1);
        find("last-line").forEach((line, i) => {
          tl.fromTo(line, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.4 }, ARRIVE + 1.7 + i * 0.45);
        });
        tl.addLabel("hold", ARRIVE + 2.7);
        tl.to({}, { duration: 0.1 }, ARRIVE + 2.7);
        render();
      });
      scene.current?.setAttribute("data-ready", "");
      return () => window.removeEventListener("resize", resize);
    },
    { scope: track },
  );

  // Memuat ulang halaman mengembalikan amplop yang masih tertutup.
  const replay = () => {
    gsap.to(scene.current!.querySelector("[data-anim=curtain]"), {
      autoAlpha: 1,
      duration: 0.8,
      onComplete: () => window.location.reload(),
    });
  };

  return (
    <section ref={track} data-scene="closing" className={styles.track}>
      <div ref={scene} className={`${stage.scene} ${styles.scene}`}>
        <div data-anim="sheets" className={styles.sheets}>
          <Picture src="closing/hill-news.webp" className={styles.sheetNews} />
          <div data-anim="sheet-gingham" className={styles.sheetGingham}>
            <Picture src="closing/hill-gingham.webp" className={styles.sheetImage} />
          </div>
          <div className={styles.sheetSky}>
            <Picture src="closing/sky-edge.webp" className={styles.skyEdge} />
            <div className={styles.skyClip}>
              <div data-anim="sky" className={stage.fill}>
                <Picture src="opening/background.webp" className={stage.cover} />
              </div>
            </div>
          </div>
        </div>

        <Depth amount={3} className={stage.fill}>
          {["1", "2", "2"].map((cloud, index) => (
            <div key={index} data-anim="cloud" className={styles.cloud}>
              <Picture src={`closing/cloud-${cloud}.webp`} className={styles.sheetImage} />
            </div>
          ))}
        </Depth>

        <svg viewBox="0 0 400 360" fill="none" aria-hidden className={styles.heart}>
          <path
            data-anim="heart"
            pathLength={1}
            d="M203 92C188 38 120 14 74 44 22 78 30 150 74 204c36 44 82 78 128 122 40-48 92-80 128-126 40-52 48-122 0-154-46-30-112-8-131 50"
          />
          <path
            data-anim="heart"
            pathLength={1}
            d="M196 104C176 54 124 34 84 60 42 90 46 152 88 200c34 40 74 70 116 108 34-40 82-70 114-112 34-46 42-104 4-132-40-28-98-10-120 38"
          />
        </svg>

        <Depth amount={5} className={stage.fill}>
          <div data-anim="hill-news" className={styles.hillNews}>
            <div data-anim="hill-news-inner" className={styles.hillInner}>
              <Picture src="closing/hill-news.webp" className={styles.sheetImage} />
            </div>
          </div>
        </Depth>
        <Depth amount={10} className={stage.fill}>
          <div data-anim="hill-gingham" className={styles.hillGingham}>
            <div data-anim="hill-gingham-inner" className={styles.hillInner}>
              <Picture src="closing/hill-gingham.webp" className={styles.sheetImage} />
            </div>
          </div>
        </Depth>
        <div data-anim="ground" className={styles.ground}>
          <Picture src="closing/ground.webp" className={styles.groundImage} />
          <Picture src="closing/road.webp" className={styles.road} />
        </div>

        <div data-anim="props" className={styles.props}>
          <div data-anim="stitches" className={stage.fill}>
            {Array.from({ length: STITCHES }, (_, index) => (
              <span key={index} data-anim="stitch" className={styles.stitch} />
            ))}
          </div>
          {FAR_FIRST.map((prop) => (
            <div
              key={prop.z}
              data-anim="prop"
              className={styles.prop}
              style={{ "--w": prop.w * CRISP, "--ratio": prop.ratio } as React.CSSProperties}
            >
              {prop.photo ? (
                <div className={styles.sign}>
                  <span className={styles.post} />
                  <div className={styles.polaroid} style={{ rotate: `${prop.rotate}deg` }}>
                    <Picture src={prop.src} className={styles.photo} />
                  </div>
                </div>
              ) : prop.lift ? (
                <Floating rise={4} tilt={3} duration={6} delay={prop.z % 2}>
                  <Picture src={prop.src} className={styles.cutout} />
                </Floating>
              ) : (
                <Picture src={prop.src} className={styles.cutout} />
              )}
            </div>
          ))}
          <div data-anim="couple" className={styles.couple}>
            <Depth amount={12}>
              <div data-anim="steps" className={styles.steps}>
                <Picture src="song/couple-back.webp" className={styles.coupleImage} />
              </div>
            </Depth>
          </div>
        </div>

        <div data-anim="front" className={styles.front}>
          <Picture src="closing/hill-gingham.webp" className={styles.sheetImage} />
        </div>

        {NOTES.map((text, index) => (
          <div key={text} data-anim="note" className={styles.note}>
            <Depth amount={8} className={styles.noteBody}>
              <span className={styles.thread} />
              <span className={`${styles.thread} ${styles.threadRight}`} />
              <Picture src="closing/note.webp" className={styles.notePaper} />
              <Picture src={PINS[index]} className={styles.pin} />
              <p className={styles.noteText}>
                <span>
                  <Words text={text} />
                </span>
              </p>
            </Depth>
          </div>
        ))}

        <div className={styles.ending}>
          <h2 className="sr-only">{`${ENDING.greeting.join(" ")}, ${ENDING.name}`}</h2>
          {ENDING.greeting.map((line, row) => (
            <p key={line} aria-hidden className={row ? styles.titleLarge : styles.titleSmall}>
              {[...line].map((letter, index) => (
                <span key={index} data-anim="letter">
                  {letter}
                </span>
              ))}
            </p>
          ))}
          <p aria-hidden data-anim="name" className={styles.name}>
            {ENDING.name}
          </p>
        </div>

        <div data-anim="last" className={styles.last}>
          <Picture src="closing/note.webp" className={styles.notePaper} />
          <Picture src="letter/clip.webp" className={styles.clip} />
          <div className={styles.lastText}>
            {ENDING.body.map((text, index) => (
              <p key={text} data-anim="last-line" className={index ? styles.lastStrong : undefined}>
                {text}
              </p>
            ))}
            <motion.button
              type="button"
              data-anim="last-line"
              className={styles.replay}
              onClick={replay}
              whileHover={{ letterSpacing: "0.04em" }}
              whileTap={{ opacity: 0.6 }}
            >
              {ENDING.replay}
            </motion.button>
          </div>
        </div>

        <div data-anim="curtain" className={styles.curtain} />
      </div>
    </section>
  );
}
