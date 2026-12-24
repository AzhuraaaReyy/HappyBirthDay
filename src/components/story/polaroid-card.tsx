"use client";

import { motion } from "motion/react";
import { place, type Box } from "./layout";
import { Depth } from "./pointer-parallax";
import { Picture } from "./primitives";
import styles from "./polaroid-card.module.css";
import stage from "./stage.module.css";

export type Polaroid = Box & {
  id: string;
  /** Path di dalam public/images. */
  src: string;
  alt: string;
  frame: "polaroid" | "polaroid-wide";
  mirrored?: boolean;
  /** Putaran kartu; x, y, w, h adalah kotak sebelum diputar. */
  rotate: number;
  /** Lubang bingkai dalam persen kartu: kiri, atas, lebar, tinggi. */
  window: [number, number, number, number];
  /** Foto dalam persen lubang: kiri, atas, lebar, tinggi, lalu putaran relatif. */
  photo: [number, number, number, number, number];
  depth: number;
};

export function PolaroidCard({ card, className = "" }: { card: Polaroid; className?: string }) {
  const [windowLeft, windowTop, windowWidth, windowHeight] = card.window;
  const [left, top, width, height, rotate] = card.photo;

  return (
    <div data-card={card.id} className={`${stage.item} ${className}`} style={place(card)}>
      <Depth amount={card.depth} className={stage.fill}>
        {/* scale: 1 wajib ditulis: tanpa itu Motion menebaknya dari matriks yang sudah diputar. */}
        <motion.div
          className={styles.body}
          style={{ rotate: card.rotate, scale: 1 }}
          whileHover={{ scale: 1.08 }}
        >
          <div
            className={styles.window}
            style={{
              left: `${windowLeft}%`,
              top: `${windowTop}%`,
              width: `${windowWidth}%`,
              height: `${windowHeight}%`,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/images/${card.src}`}
              alt={card.alt}
              draggable={false}
              style={{
                left: `${left}%`,
                top: `${top}%`,
                width: `${width}%`,
                height: `${height}%`,
                rotate: `${rotate}deg`,
              }}
            />
          </div>
          <Picture
            src={`memories/${card.frame}.webp`}
            className={`${stage.cover} ${card.mirrored ? styles.mirrored : ""}`}
          />
        </motion.div>
      </Depth>
    </div>
  );
}
