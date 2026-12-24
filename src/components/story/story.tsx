"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { animate, MotionConfig } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Intro } from "../intro/intro";
import { ClosingScene } from "../closing/closing-scene";
import { DomeScene } from "../dome/dome-scene";
import { LetterScene } from "../letter/letter-scene";
import { MemoriesScene } from "../memories/memories-scene";
import { OpeningScene } from "../opening/opening-scene";
import { SongScene } from "../song/song-scene";
import { WallScene } from "../wall/wall-scene";
import { BackgroundMusic } from "./background-music";
import { PointerProvider } from "./pointer-parallax";
import { Picture } from "./primitives";
import stage from "./stage.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Titik henti putar otomatis: label di timeline adegan, lama bergerak, lalu lama berhenti (detik). */
const PLAYBACK = [
  { id: "opening", label: "hold", duration: 9, pause: 2.5 },
  { id: "memories", label: "hold", duration: 15, pause: 3 },
  { id: "letter", label: "first", duration: 6, pause: 0 },
  { id: "letter", label: "first-end", duration: 15, pause: 1.5 },
  { id: "letter", label: "second", duration: 2, pause: 0 },
  { id: "letter", label: "second-end", duration: 15, pause: 1.5 },
  { id: "letter", label: "hold", duration: 7, pause: 2 },
  { id: "wall", label: "hold", duration: 46, pause: 2.5 },
  { id: "dome", label: "hold", duration: 17, pause: 5 },
  { id: "song", label: "message", duration: 14, pause: 3.5 },
  { id: "song", label: "hold", duration: 9, pause: 0 },
];

export function Story() {
  const root = useRef<HTMLDivElement>(null);
  const [intro, setIntro] = useState<"closed" | "revealing" | "done">("closed");
  const locked = intro === "closed";

  // Selama amplop belum dibuka, cerita menunggu di awal dan belum bisa di-scroll.
  useEffect(() => {
    if (!locked) return;
    ScrollTrigger.clearScrollMemory("manual");
    window.scrollTo(0, 0);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [locked]);

  useGSAP(
    () => {
      gsap.fromTo(
        "[data-backdrop-shade]",
        { autoAlpha: 0 },
        {
          autoAlpha: 1,
          ease: "none",
          scrollTrigger: { trigger: "[data-scene=memories]", start: "top top", end: "+=70%", scrub: true },
        },
      );

      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        // Lapisan terjauh bergerak pelan sepanjang cerita.
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.8 },
          })
          .fromTo("[data-backdrop]", { scale: 1.3, yPercent: 6 }, { scale: 1, yPercent: 0, duration: 2 })
          .to("[data-backdrop]", { scale: 1.12, yPercent: -3, duration: 3 });
      });
    },
    { scope: root },
  );

  // Klik pada pencarian: putar cerita otomatis. Berhenti begitu pengguna scroll sendiri.
  const play = async () => {
    const abort = new AbortController();
    const options = { passive: true, signal: abort.signal };
    let playback: ReturnType<typeof animate> | undefined;
    abort.signal.addEventListener("abort", () => playback?.stop());
    for (const event of ["wheel", "touchstart", "pointerdown", "keydown"] as const) {
      window.addEventListener(event, () => abort.abort(), options);
    }

    for (const { id, label, duration, pause } of PLAYBACK) {
      const trigger = ScrollTrigger.getById(id);
      const target = trigger?.labelToScroll(label) ?? 0;
      if (window.scrollY >= target - 1) continue;
      playback = animate(window.scrollY, target, {
        duration,
        ease: "linear",
        onUpdate: (value) => {
          if (!abort.signal.aborted) window.scrollTo(0, value);
        },
      });
      await playback;
      if (abort.signal.aborted) return;
      await new Promise((resolve) => setTimeout(resolve, pause * 1000));
      if (abort.signal.aborted) return;
    }
    abort.abort();
  };

  return (
    <MotionConfig reducedMotion="user">
      <BackgroundMusic />
      <PointerProvider>
        <div ref={root} inert={locked}>
          <div className={stage.backdrop}>
            <div data-backdrop className={stage.backdropImage}>
              <Picture src="opening/background.webp" className={stage.cover} />
            </div>
            <div data-backdrop-shade className={stage.backdropShade} />
          </div>
          <OpeningScene started={!locked} onSearch={play} />
          <MemoriesScene />
          <LetterScene />
          <WallScene />
          <DomeScene />
          <SongScene />
          <ClosingScene />
        </div>
        {intro !== "done" && <Intro onReveal={() => setIntro("revealing")} onDone={() => setIntro("done")} />}
      </PointerProvider>
    </MotionConfig>
  );
}
