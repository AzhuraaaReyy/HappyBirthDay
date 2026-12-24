"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useCallback, useEffect, useRef, useState } from "react";
import { Floating, Picture } from "../story/primitives";
import stage from "../story/stage.module.css";
import { AudioBar } from "./audio-bar";
import { Couple } from "./couple";
import { Lyrics } from "./lyrics";
import { parseLyrics, SONG, type Line } from "./song";
import { Message } from "./message";
import styles from "./song-scene.module.css";
import { useAutoplay } from "./use-autoplay";

/** Kedua foto bergantian setiap sekian baris lirik. */
const LINES_PER_PHOTO = 4;

/** Saat halaman lagunya mulai terbuka di timeline, setelah ucapannya selesai dibaca. */
const PAGE = 7.4;

/** Saat halaman lagunya mulai menyusut menjadi nyala lilin di section penutup. */
const EXIT = 11.8;

export function SongScene() {
  const track = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const [near, setNear] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  const [index, setIndex] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const { active, start, nudges } = useAutoplay(audio);
  const time = useCallback(() => audio.current?.currentTime ?? 0, []);
  const toggle = useCallback(() => {
    const player = audio.current!;
    if (player.paused) player.play().catch(() => {});
    else player.pause();
  }, []);
  const seek = useCallback((seconds: number) => {
    audio.current!.currentTime = seconds;
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setNear(true);
        fetch(SONG.lyrics)
          .then((response) => (response.ok ? response.text() : ""))
          .then((source) => setLines(parseLyrics(source)))
          .catch(() => {});
      },
      { rootMargin: "300% 0px" },
    );
    observer.observe(track.current!);
    return () => observer.disconnect();
  }, []);

  // Baris mana yang sedang dinyanyikan.
  useEffect(() => {
    const update = () => {
      const now = time();
      setIndex(now > 0 ? lines.findLastIndex((line) => line.time <= now) : -1);
    };
    const timer = setInterval(update, 60);
    return () => clearInterval(timer);
  }, [lines, time]);

  useGSAP(
    () => {
      const live = (on: boolean, startable = on) => {
        scene.current?.toggleAttribute("data-live", on);
        scene.current?.toggleAttribute("data-startable", startable);
      };
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: reduce)", () => live(true));
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          defaults: { ease: "power2.out" },
          onUpdate: () => {
            const now = tl.time();
            const open = now < EXIT + 0.3;
            live(open && now > PAGE + 2.7, open && now > PAGE + 0.65);
            // Lagunya berhenti saat halamannya ditinggalkan, supaya lagu pengiring kembali.
            if (now > EXIT + 0.8 && !audio.current?.paused) audio.current?.pause();
          },
          scrollTrigger: {
            id: "song",
            trigger: track.current,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });

        // 1. Bola videonya mengecil (di adegan sebelumnya) dan menjadi piringan hitam.
        const disc = scene.current!.querySelector<HTMLElement>("[data-anim=disc]")!;
        // 1px Figma di layar.
        const unit = () => Math.min(window.innerWidth / 507, window.innerHeight / 876);
        const centre = {
          x: () => window.innerWidth / 2 - disc.offsetLeft - disc.offsetWidth / 2,
          y: () => window.innerHeight / 2 - disc.offsetTop - disc.offsetHeight / 2,
        };
        tl.fromTo(disc, { ...centre, autoAlpha: 0, scale: 0.9, rotation: -200 }, { autoAlpha: 1, scale: 2, rotation: 0, duration: 0.6 }, 1.65);

        tl.fromTo("[data-anim=night]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05, ease: "none" }, 1.98);

        // 2. Piringannya naik, lalu ucapannya muncul di bawahnya dan terserap ke dalam piringan.
        const lifted = {
          y: () => centre.y() - 210 * unit(),
          scale: () => (160 * unit()) / disc.offsetWidth,
        };
        tl.to(disc, { ...lifted, rotation: 120, duration: 0.6, ease: "power2.inOut" }, 2.3);
        tl.fromTo("[data-anim=message-to]", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.4 }, 2.75);
        gsap.utils.toArray<HTMLElement>("[data-message-letter]").forEach((letter, i) => {
          tl.fromTo(
            letter,
            { autoAlpha: 0, y: () => -120 * unit(), scale: 0.4, rotation: i % 2 ? 30 : -30 },
            { autoAlpha: 1, y: 0, scale: 1, rotation: 0, duration: 0.4, ease: "back.out(1.7)" },
            3.15 + i * 0.045,
          );
        });
        gsap.utils.toArray<HTMLElement>("[data-anim=message-heart]").forEach((heart, i) => {
          const at = 3.1 + i * 0.4;
          tl.fromTo(heart, { x: (_, el) => window.innerWidth / 2 - el.offsetLeft - el.offsetWidth / 2, y: 0, scale: 0 }, { x: 0, y: () => -60 * unit(), scale: 1, duration: 0.6 }, at);
          tl.to(heart, { y: () => -300 * unit(), autoAlpha: 0, duration: 1.2, ease: "power1.in" }, at + 0.6);
        });
        gsap.utils.toArray<HTMLElement>("[data-anim=message-song] [data-word]").forEach((word, i) => {
          tl.fromTo(word, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, ease: "none" }, 4.3 + i * 0.12);
        });
        tl.addLabel("message", 5.7);
        tl.to(disc, { rotation: 480, duration: PAGE - 3.4, ease: "none" }, 2.9);
        tl.to("[data-anim=message-text]", { y: () => -240 * unit(), scale: 0.05, autoAlpha: 0, duration: 0.5, ease: "power2.in" }, PAGE - 0.8);
        tl.to(disc, { y: centre.y, scale: 2, duration: 0.5, ease: "power2.inOut" }, PAGE - 0.4);

        // 3. Halaman lagunya terbuka dari balik piringan, lalu piringannya pindah ke pojok.
        tl.fromTo(
          "[data-anim=page]",
          { autoAlpha: 0, clipPath: "circle(0% at 50% 50%)" },
          { clipPath: "circle(75% at 50% 50%)", duration: 1.1, ease: "power2.in" },
          PAGE,
        );
        tl.set("[data-anim=page]", { autoAlpha: 1 }, PAGE);
        tl.to(disc, { x: 0, y: 0, scale: 1, rotation: 720, duration: 1, ease: "power2.inOut" }, PAGE + 0.9);

        // Tombolnya muncul di bawah piringan, lalu ikut turun ke tempatnya di bawah lirik.
        const button = scene.current!.querySelector<HTMLElement>("[data-anim=start]")!;
        tl.fromTo(
          button,
          { y: () => window.innerHeight / 2 + disc.offsetHeight * 1.3 - button.offsetTop, autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.25 },
          PAGE + 0.55,
        );
        tl.to(button, { y: 0, duration: 1, ease: "power2.inOut" }, PAGE + 1);

        // 4. Isi halaman, bunga, lalu foto kalian.
        tl.fromTo("[data-anim=heading]", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.5 }, PAGE + 1.4);
        gsap.utils.toArray<HTMLElement>("[data-anim=lilies]").forEach((lilies, i) => {
          tl.fromTo(lilies, { autoAlpha: 0, scale: 0.3, rotation: i ? 40 : -40 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.9, ease: "back.out(1.3)" }, PAGE + 1.5 + i * 0.15);
        });
        tl.fromTo("[data-anim=back]", { yPercent: 105 }, { yPercent: 0, duration: 0.8 }, PAGE + 1.8);
        tl.fromTo("[data-anim=front]", { yPercent: 105 }, { yPercent: 0, duration: 0.8 }, PAGE + 2);
        tl.fromTo("[data-anim=bubble]", { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, PAGE + 2.6);
        tl.fromTo("[data-anim=player]", { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.4 }, PAGE + 2.4);
        tl.fromTo("[data-anim=lyrics]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, PAGE + 2.5);
        tl.addLabel("hold", PAGE + 3.2);

        // 5. Halamannya menyusut sampai menjadi nyala lilin; titiknya sama dengan --flame di section penutup.
        tl.to([disc, button, "[data-anim=hint]"], { autoAlpha: 0, duration: 0.3 }, EXIT);
        tl.to("[data-anim=player]", { y: 90, autoAlpha: 0, duration: 0.4, ease: "power2.in" }, EXIT);
        tl.to("[data-anim=heading], [data-anim=lyrics], [data-anim=bubble]", { autoAlpha: 0, duration: 0.4 }, EXIT + 0.1);
        tl.to("[data-anim=page]", { clipPath: "circle(0% at 50% 40%)", duration: 1.4, ease: "power2.inOut" }, EXIT + 0.15);
        tl.to("[data-anim=page]", { backgroundColor: "#ffd9a0", duration: 0.7, ease: "none" }, EXIT + 0.7);
        tl.to({}, { duration: 0.1 }, EXIT + 1.6);
      });
      scene.current?.setAttribute("data-ready", "");
    },
    { scope: track },
  );

  const photo = index < 0 ? 0 : Math.floor(index / LINES_PER_PHOTO) % 2;

  return (
    <section ref={track} data-scene="song" className={styles.track}>
      <audio
        ref={audio}
        src={SONG.audio}
        preload={near ? "auto" : "none"}
        onPlay={() => {
          setPlaying(true);
          setEnded(false);
        }}
        onPause={() => setPlaying(false)}
        onEnded={() => setEnded(true)}
      />
      <div ref={scene} className={`${stage.scene} ${styles.scene}`} data-playing={playing ? "" : undefined}>
        <div data-anim="night" className={styles.night} />
        <Message />
        <div data-anim="page" className={styles.page}>
          {["left", "right"].map((side) => (
            <div key={side} data-anim="lilies" className={`${styles.lilies} ${side === "left" ? styles.liliesLeft : styles.liliesRight}`}>
              <Floating rise={2} tilt={side === "left" ? -2.5 : 2.5} duration={7}>
                <Picture src="song/lilies.webp" className={styles.contain} />
              </Floating>
            </div>
          ))}

          <div data-anim="heading" className={styles.heading}>
            <h2 className={styles.title}>{SONG.title}</h2>
            <p className={styles.artist}>Lagu oleh {SONG.artist}</p>
            <p aria-hidden className={styles.tabs}>
              <span>Kita</span>
              <span className={styles.tabActive}>Lirik</span>
            </p>
          </div>

          <div data-anim="lyrics" className={styles.lyricsLayer}>
            <Lyrics lines={lines} index={index} time={time} playing={playing} />
          </div>

          <Couple photo={photo} beat={index} />
          <p data-anim="bubble" className={styles.bubble}>
            Lagu kesukaan kita berdua
          </p>

          <div data-anim="player" className={styles.player}>
            <AudioBar audio={audio} playing={playing} onToggle={toggle} onSeek={seek} />
          </div>
        </div>

        <div data-anim="start" className={styles.start}>
          <button type="button" className={styles.startButton} onClick={start} disabled={playing}>
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M8 4.5v15l12-7.5z" fill="currentColor" />
            </svg>
            {index < 0 ? "Putar otomatis" : "Lanjutkan otomatis"}
          </button>
        </div>
        <div data-anim="hint">
          {active && nudges > 0 && (
            <p key={nudges > 3 ? Math.floor(nudges / 40) : 0} role="status" className={styles.hint}>
              Jeda lagunya untuk scroll lagi
            </p>
          )}
          {ended && (
            <p role="status" className={`${styles.hint} ${styles.hintStay}`}>
              Masih ada satu kejutan, scroll ke bawah
            </p>
          )}
        </div>

        <button type="button" data-anim="disc" className={styles.disc} onClick={toggle} aria-label={playing ? "Jeda lagu" : "Putar lagu"}>
          <span className={styles.vinyl}>
            <Picture src="opening/heart.webp" className={styles.label} />
          </span>
        </button>
      </div>
    </section>
  );
}
