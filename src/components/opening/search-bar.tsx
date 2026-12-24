"use client";

import { motion } from "motion/react";
import styles from "./opening-scene.module.css";

const QUERY = "Ada Yang Ultah Nihh";

/** Kolom pencarian yang "mengetik" sendiri begitu `started`. Diklik: cerita berjalan otomatis. */
export function SearchBar({ started, onSearch }: { started: boolean; onSearch: () => void }) {
  return (
    <motion.button
      type="button"
      className={styles.searchButton}
      onClick={onSearch}
      initial={{ opacity: 0, scale: 0.7 }}
      animate={started ? { opacity: 1, scale: 1 } : undefined}
      whileTap={{ scale: 0.96 }}
      transition={{ type: "spring", stiffness: 180, damping: 16 }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={styles.searchImage} src="/images/opening/search-bar.webp" alt="" />
      <span className="sr-only">{QUERY}</span>
      <motion.span
        aria-hidden
        className={styles.searchText}
        initial="hidden"
        animate={started ? "shown" : "hidden"}
        variants={{ shown: { transition: { delayChildren: 0.6, staggerChildren: 0.07 } } }}
      >
        {[...QUERY].map((char, index) => (
          <motion.span
            key={index}
            variants={{ hidden: { opacity: 0 }, shown: { opacity: 1, transition: { duration: 0.01 } } }}
          >
            {char}
          </motion.span>
        ))}
      </motion.span>
    </motion.button>
  );
}
