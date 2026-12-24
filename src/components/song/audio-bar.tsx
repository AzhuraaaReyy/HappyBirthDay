"use client";

import { useEffect, useState, type RefObject } from "react";
import styles from "./song-scene.module.css";

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/** Tombol putar dan garis waktu lagunya. */
export function AudioBar({
  audio,
  playing,
  onToggle,
  onSeek,
}: {
  audio: RefObject<HTMLAudioElement | null>;
  playing: boolean;
  onToggle: () => void;
  onSeek: (seconds: number) => void;
}) {
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const player = audio.current!;
    const update = () => {
      setTime(player.currentTime);
      setDuration(player.duration || 0);
    };
    const events = ["timeupdate", "loadedmetadata", "seeked"] as const;
    update();
    events.forEach((event) => player.addEventListener(event, update));
    return () => events.forEach((event) => player.removeEventListener(event, update));
  }, [audio]);

  return (
    <div className={styles.bar}>
      <button type="button" className={styles.toggle} onClick={onToggle} aria-label={playing ? "Jeda" : "Putar"}>
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d={playing ? "M7 5h4v14H7zM13 5h4v14h-4z" : "M8 4.5v15l12-7.5z"} fill="currentColor" />
        </svg>
      </button>
      <span className={styles.time}>{clock(time)}</span>
      <input
        type="range"
        className={styles.seek}
        style={{ "--played": `${duration ? (time / duration) * 100 : 0}%` } as React.CSSProperties}
        min={0}
        max={duration || 1}
        step={0.1}
        value={time}
        onChange={(event) => onSeek(Number(event.target.value))}
        aria-label="Posisi lagu"
        aria-valuetext={clock(time)}
      />
      <span className={styles.time}>{clock(duration)}</span>
    </div>
  );
}
