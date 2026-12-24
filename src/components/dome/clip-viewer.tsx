"use client";

import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import { CLIPS, isPortrait } from "./clips";
import styles from "./dome-scene.module.css";
import type { TileRect } from "./sphere";

/** Satu klip utuh dengan suara, membesar dari ubin yang diketuk. */
export function ClipViewer({ clip, rect, onClose }: { clip: number; rect: TileRect; onClose: () => void }) {
  const close = useRef<HTMLButtonElement>(null);
  const portrait = isPortrait(CLIPS[clip]);
  const from = {
    x: rect.x + rect.width / 2 - window.innerWidth / 2,
    y: rect.y + rect.height / 2 - window.innerHeight / 2,
    scale: 0.25,
    opacity: 0,
  };

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    close.current?.focus({ preventScroll: true });
    // Jangan sampai suara klip bertabrakan dengan lagunya.
    document.querySelector<HTMLAudioElement>("[data-scene=song] audio")?.pause();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      previous?.focus({ preventScroll: true });
    };
  }, [onClose]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Video kenangan"
      className={styles.viewer}
      initial={{ backgroundColor: "rgba(8, 4, 6, 0)" }}
      animate={{ backgroundColor: "rgba(8, 4, 6, 0.82)" }}
      exit={{ backgroundColor: "rgba(8, 4, 6, 0)" }}
      onClick={onClose}
    >
      <motion.div
        className={`${styles.player} ${portrait ? styles.playerPortrait : ""}`}
        initial={from}
        animate={{ x: 0, y: 0, scale: 1, opacity: 1 }}
        exit={from}
        transition={{ type: "spring", stiffness: 210, damping: 25 }}
        onClick={(event) => event.stopPropagation()}
      >
        <video src={`/videos/clips/${CLIPS[clip].id}.mp4`} autoPlay loop playsInline controls />
      </motion.div>
      <button ref={close} type="button" className={styles.close} onClick={onClose} aria-label="Tutup video">
        <span aria-hidden>×</span>
      </button>
    </motion.div>
  );
}
