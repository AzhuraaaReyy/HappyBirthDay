import { Picture, Words } from "../story/primitives";
import styles from "./message.module.css";

/** Ucapan di layar gelap antara kubah video dan halaman lagu. */
const MESSAGE = {
  to: "Untuk sayangku,",
  greeting: ["Selamat", "ulang tahun"],
  song: "Selamat mendengarkan lagu yang diputar khusus untuk sayangku",
};

/** Hati yang naik dari piringan: arah dalam px Figma, ukuran dalam px Figma. */
const HEARTS = [
  { x: -190, size: 61, tilt: -24 },
  { x: 150, size: 46, tilt: 20 },
  { x: -95, size: 39, tilt: 14 },
  { x: 205, size: 68, tilt: 28 },
  { x: -230, size: 43, tilt: -12 },
  { x: 85, size: 54, tilt: -18 },
];

export function Message() {
  return (
    <div data-anim="message" className={styles.message}>
      {HEARTS.map(({ x, size, tilt }, index) => (
        <span
          key={index}
          data-anim="message-heart"
          className={styles.heart}
          style={{ "--x": x, "--size": size, rotate: `${tilt}deg` } as React.CSSProperties}
        >
          <Picture src="opening/heart.webp" className={styles.picture} />
        </span>
      ))}

      <div data-anim="message-text" className={styles.text}>
        <p data-anim="message-to" className={styles.to}>
          {MESSAGE.to}
        </p>
        <h2 className="sr-only">{MESSAGE.greeting.join(" ")}</h2>
        <p aria-hidden className={styles.greeting}>
          {MESSAGE.greeting.map((line) => (
            <span key={line} className={styles.row}>
              {[...line].map((letter, index) => (
                <span key={index} data-message-letter>
                  {letter}
                </span>
              ))}
            </span>
          ))}
        </p>
        <p data-anim="message-song" className={styles.song}>
          <Words text={MESSAGE.song} />
        </p>
      </div>
    </div>
  );
}
