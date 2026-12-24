"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import stage from "./stage.module.css";

export function Picture({ src, className }: { src: string; className?: string }) {
  // Situs diekspor statis, jadi next/image tidak memberi optimasi tambahan.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/images/${src}`} alt="" draggable={false} className={className} />;
}

/** Melayang naik turun terus-menerus. */
export function Floating({
  delay = 0,
  rise = 7,
  tilt = 4,
  duration = 5,
  children,
}: {
  delay?: number;
  /** Tinggi gerakan, dalam persen tinggi elemen. */
  rise?: number;
  /** Kemiringan, dalam derajat. */
  tilt?: number;
  duration?: number;
  children: ReactNode;
}) {
  return (
    <motion.div
      className={stage.fill}
      animate={{ y: ["0%", `-${rise}%`, "0%"], rotate: [0, tilt, 0] }}
      transition={{ duration, delay, repeat: Infinity, ease: "easeInOut" }}
    >
      {children}
    </motion.div>
  );
}

/** Memecah teks jadi kata supaya bisa dimunculkan satu per satu. */
export function Words({ text }: { text: string }) {
  return text.split(" ").map((word, index) => (
    <span key={index} data-word>
      {word}{" "}
    </span>
  ));
}

export function ScrollHint({ className }: { className?: string }) {
  return (
    <motion.span
      aria-hidden
      className={`${stage.chevron} ${className ?? ""}`}
      animate={{ y: ["0%", "50%", "0%"] }}
      transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}
