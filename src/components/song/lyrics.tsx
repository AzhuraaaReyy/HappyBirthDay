"use client";

import { useEffect, useRef } from "react";
import { typedLetters, type Line } from "./song";
import styles from "./song-scene.module.css";

/** Letak kursor di layar, dalam pecahan lebar. Kameranya sedikit tertinggal, jadi kursornya terlihat di kanan tengah. */
const ANCHOR = 0.52;

/** Tempo lagunya (81 ketuk per menit). Satu ayunan kiri dan kanan berlangsung empat ketuk. */
const BEAT = 60 / 81;
const FIRST_BEAT = 0.58;

/** Pegas: nilai yang mengejar tujuannya dengan halus. */
type Spring = { value: number; speed: number };
function follow(spring: Spring, target: number, pace: number, delta: number) {
  // Redaman kritis: tiba secepat mungkin tanpa memantul.
  spring.speed += ((target - spring.value) * pace * pace - spring.speed * 2 * pace) * delta;
  spring.value += spring.speed * delta;
}

/**
 * Lirik yang terketik mengikuti lagu, dengan kamera yang menempel pada kursornya: kata-katanya bergeser
 * ke kiri selama diketik, lalu semuanya berayun ke kanan saat baris baru dimulai. Selama lagunya
 * berjalan, semuanya mengayun pelan ke kiri dan kanan mengikuti tempo. Setelah barisnya selesai, kamera mundur supaya terbaca utuh.
 */
export function Lyrics({
  lines,
  index,
  time,
  playing,
}: {
  lines: Line[];
  index: number;
  time: () => number;
  playing: boolean;
}) {
  const view = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const sung = useRef<HTMLSpanElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const rest = useRef<HTMLSpanElement>(null);
  const camera = useRef<Record<"aimX" | "aimY" | "x" | "y" | "scale" | "sway", Spring> | null>(null);

  useEffect(() => {
    const line = lines[index] as Line | undefined;
    const row = list.current?.querySelector<HTMLElement>("[data-current]");
    if (!view.current || !list.current || !row) return;
    const box = view.current;
    const layer = list.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let frame = 0;
    let last = performance.now();
    let shown = -1;
    let finishedAt = 0;

    const draw = (now: number) => {
      const delta = Math.min(0.04, (now - last) / 1000);
      last = now;

      let typing = false;
      if (line) {
        const count = Math.max(0, typedLetters(line, lines[index + 1], time()));
        typing = count < line.text.length;
        if (count !== shown && sung.current && word.current && rest.current) {
          const start = typing ? line.text.lastIndexOf(" ", count - 1) + 1 : count;
          sung.current.textContent = line.text.slice(0, start);
          word.current.textContent = line.text.slice(start, count);
          rest.current.textContent = line.text.slice(count);
          if (!typing) finishedAt = now;
          shown = count;
        }
      }

      // Tujuan kamera: menempel pada kursor, atau mundur ke seluruh baris kalau sudah selesai diketik.
      const [width, height] = [box.clientWidth, box.clientHeight];
      const whole = reduced || !line || (!typing && now - finishedAt > 450);
      const fit = Math.min(1, (width * 0.9) / Math.max(1, row.offsetWidth));
      const scale = whole ? fit : 1;
      const cursor = (sung.current?.offsetWidth ?? 0) + (word.current?.offsetWidth ?? 0);
      const x = whole ? (width - row.offsetWidth * fit) / 2 : width * ANCHOR - cursor;
      const y = -(row.offsetTop + row.offsetHeight / 2) * scale;

      if (!camera.current || reduced) {
        const at = (value: number): Spring => ({ value, speed: 0 });
        camera.current = { aimX: at(x), aimY: at(y), x: at(x), y: at(y), scale: at(scale), sway: at(0) };
      }
      const { current: cam } = camera;
      const swing = playing && !reduced ? Math.sin(((time() - FIRST_BEAT) / (4 * BEAT)) * 2 * Math.PI) : 0;
      // Langkah kecil supaya pegasnya tetap stabil di layar yang lambat.
      for (let i = 0; i < 4; i++) {
        // Dua pegas berurutan: kameranya berangkat dan berhenti dengan pelan.
        follow(cam.aimX, x, 8, delta / 4);
        follow(cam.aimY, y, 8, delta / 4);
        follow(cam.x, cam.aimX.value, 8, delta / 4);
        follow(cam.y, cam.aimY.value, 8, delta / 4);
        follow(cam.scale, scale, 4, delta / 4);
        follow(cam.sway, swing, 5, delta / 4);
      }
      const sway = cam.sway.value;
      const left = cam.x.value + sway * width * 0.03;
      // Miringnya berporos di titik fokus, bukan di ujung kiri baris.
      layer.style.transformOrigin = `${(width / 2 - cam.x.value) / cam.scale.value}px ${-cam.y.value / cam.scale.value}px`;
      const [ox, oy] = [width / 2 - cam.x.value, -cam.y.value].map((offset) => offset * (1 - 1 / cam.scale.value));
      layer.style.transform = `translate(${left + ox}px, ${height * 0.5 + cam.y.value + oy}px) rotate(${sway * 0.9}deg) scale(${cam.scale.value})`;

      const moving = Math.abs(cam.x.speed) + Math.abs(cam.y.speed) + Math.abs(cam.sway.speed) * 20 > 0.5 || Math.abs(cam.x.value - x) > 0.5;
      if (playing || moving) frame = requestAnimationFrame(draw);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      last = performance.now();
      frame = requestAnimationFrame(draw);
    };
    start();
    const resizer = new ResizeObserver(start);
    resizer.observe(box);
    return () => {
      cancelAnimationFrame(frame);
      resizer.disconnect();
    };
  }, [lines, index, time, playing]);

  return (
    <div ref={view} className={styles.lyrics}>
      <div ref={list} className={styles.lines}>
        {index < 0 ? (
          <p data-current className={`${styles.line} ${styles.current}`}>
            Lagu untuk kita
            <span className={styles.cursor} />
          </p>
        ) : (
          lines.slice(0, index + 1).map((line, i) => (
            <p
              key={i}
              data-current={i === index ? "" : undefined}
              className={`${styles.line} ${i === index ? styles.current : ""}`}
              style={{ opacity: i === index ? 1 : Math.max(0, 0.5 - (index - i) * 0.13) }}
            >
              {i < index ? (
                line.text
              ) : (
                <>
                  <span ref={sung} />
                  <span ref={word} className={styles.word} />
                  <span className={styles.cursor} />
                  <span ref={rest} className={styles.rest} />
                </>
              )}
            </p>
          ))
        )}
      </div>
    </div>
  );
}
