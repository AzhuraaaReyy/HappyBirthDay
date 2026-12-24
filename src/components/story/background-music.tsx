"use client";

import { useEffect, useRef } from "react";

/** Volumenya sudah dipelankan di dalam filenya, karena iPhone tidak mengizinkan halaman mengatur volume. */
const MUSIC = "/audio/pengiring.m4a";

/** Lama memudar (detik). */
const FADE = { in: 1.6, out: 0.35 };

/** Seberapa sering memeriksa apakah suara lain sudah selesai (milidetik). */
const CHECK = 400;

/**
 * Lagu pengiring dari halaman pembuka sampai section terakhir. Diam selama video atau lagu lain
 * di halaman ini bersuara, dan selama halamannya tidak terlihat, lalu melanjutkan dari posisi terakhir.
 */
export function BackgroundMusic() {
  const audio = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const music = audio.current!;
    let started = false;
    let frame = 0;
    let timer: ReturnType<typeof setInterval> | undefined;

    music.volume = 0;
    const canFade = music.volume === 0;

    const othersAudible = () =>
      [...document.querySelectorAll<HTMLMediaElement>("audio, video")].some(
        (media) => media !== music && !media.paused && !media.muted,
      );

    const fade = (target: number, seconds: number, done?: () => void) => {
      cancelAnimationFrame(frame);
      if (!canFade) return done?.();
      const from = music.volume;
      const begin = performance.now();
      const step = (now: number) => {
        const progress = Math.min(1, Math.max(0, (now - begin) / (seconds * 1000)));
        music.volume = from + (target - from) * progress;
        if (progress < 1) frame = requestAnimationFrame(step);
        else done?.();
      };
      frame = requestAnimationFrame(step);
    };

    const resume = () => {
      clearInterval(timer);
      timer = undefined;
      music.play().then(
        () => {
          started = true;
          GESTURES.forEach((event) => window.removeEventListener(event, resumeOnGesture, true));
          // Suara lain bisa saja mulai selagi lagunya dimuat.
          if (document.hidden || othersAudible()) yieldNow();
          else fade(1, FADE.in);
        },
        () => {},
      );
    };

    const yieldNow = () => {
      if (document.hidden) {
        // Animasi berhenti di tab yang tersembunyi, jadi langsung dijeda.
        cancelAnimationFrame(frame);
        if (canFade) music.volume = 0;
        music.pause();
      } else fade(0, FADE.out, () => music.pause());
      // Video yang ditutup dilepas dari halaman tanpa kabar, jadi keadaannya diperiksa berkala.
      timer ??= setInterval(() => {
        if (!document.hidden && !othersAudible()) resume();
      }, CHECK);
    };

    const onPlay = (event: Event) => {
      if (started && event.target !== music && othersAudible()) yieldNow();
    };
    const onVisibility = () => {
      if (started && document.hidden) yieldNow();
    };

    // Browser biasanya baru mengizinkan suara setelah ketukan, yaitu saat amplopnya dibuka.
    const GESTURES = ["click", "touchend", "keydown"] as const;
    const resumeOnGesture = () => {
      if (!othersAudible()) resume();
    };
    GESTURES.forEach((event) => window.addEventListener(event, resumeOnGesture, true));
    document.addEventListener("play", onPlay, true);
    document.addEventListener("volumechange", onPlay, true);
    document.addEventListener("visibilitychange", onVisibility);
    resume();

    return () => {
      clearInterval(timer);
      cancelAnimationFrame(frame);
      music.pause();
      GESTURES.forEach((event) => window.removeEventListener(event, resumeOnGesture, true));
      document.removeEventListener("play", onPlay, true);
      document.removeEventListener("volumechange", onPlay, true);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <audio ref={audio} data-music src={MUSIC} preload="auto" loop />;
}
