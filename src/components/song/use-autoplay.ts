import { ScrollTrigger } from "gsap/ScrollTrigger";
import { animate } from "motion/react";
import { useCallback, useEffect, useState, type RefObject } from "react";

const SCROLL_KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);

/** Setelah lagunya habis, ceritanya lanjut sendiri ke lilin di section penutup, kecuali pengunjung scroll sendiri. */
function glideToClosing() {
  const target = ScrollTrigger.getById("closing")?.labelToScroll("candle");
  if (!target) return;
  const abort = new AbortController();
  const glide = animate(window.scrollY, target, {
    duration: 11,
    delay: 1,
    ease: "easeInOut",
    onUpdate: (value) => window.scrollTo(0, value),
    onComplete: () => abort.abort(),
  });
  for (const event of ["wheel", "touchstart", "pointerdown", "keydown"] as const) {
    window.addEventListener(event, () => (glide.stop(), abort.abort()), { passive: true, signal: abort.signal });
  }
}

/**
 * Memutar section lagu sendiri: animasi pembukanya berjalan sampai selesai dan scroll tidak lagi
 * menggerakkannya. Scroll kembali normal saat lagunya dijeda atau habis.
 */
export function useAutoplay(audio: RefObject<HTMLAudioElement | null>) {
  const [active, setActive] = useState(false);
  /** Naik setiap kali pengunjung mencoba scroll, untuk menampilkan petunjuk. */
  const [nudges, setNudges] = useState(0);

  const start = useCallback(() => {
    const player = audio.current!;
    // Harus langsung di dalam ketukan; kalau tidak, browser menolak suaranya.
    player.play().then(
      () => {
        setNudges(0);
        setActive(true);
      },
      () => {},
    );
  }, [audio]);

  useEffect(() => {
    if (!active) return;
    const player = audio.current!;
    const stop = () => {
      setActive(false);
      if (player.ended) glideToClosing();
    };
    player.addEventListener("pause", stop);

    const trigger = ScrollTrigger.getById("song");
    const target = trigger?.labelToScroll("hold") ?? window.scrollY;
    const distance = Math.max(0, target - window.scrollY);
    const opening = animate(window.scrollY, Math.max(target, window.scrollY), {
      duration: Math.min(6, (distance / window.innerHeight) * 2.6),
      ease: "easeInOut",
      onUpdate: (value) => window.scrollTo(0, value),
    });

    const block = (event: Event) => {
      const onSlider = event.target instanceof HTMLInputElement;
      if (event instanceof KeyboardEvent) {
        const onButton = event.key === " " && event.target instanceof HTMLButtonElement;
        if (!SCROLL_KEYS.has(event.key) || onSlider || onButton) return;
      } else if (onSlider && event.type === "touchmove") return;
      event.preventDefault();
      setNudges((count) => count + 1);
    };
    const events = ["wheel", "touchmove", "keydown"] as const;
    events.forEach((event) => window.addEventListener(event, block, { passive: false }));
    return () => {
      opening.stop();
      player.removeEventListener("pause", stop);
      events.forEach((event) => window.removeEventListener(event, block));
    };
  }, [active, audio]);

  return { active, start, nudges };
}
