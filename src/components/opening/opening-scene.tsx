"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";
import { Depth } from "../story/pointer-parallax";
import { Floating, Picture, ScrollHint } from "../story/primitives";
import stage from "../story/stage.module.css";
import styles from "./opening-scene.module.css";
import { SearchBar } from "./search-bar";

/*
 * Tiap lapisan punya pembungkus sendiri supaya transform tidak saling menimpa:
 *   .layer  -> posisi dari Figma, digerakkan GSAP mengikuti scroll
 *   Depth   -> parallax mouse (Framer Motion)
 *   Floating-> gerakan melayang terus-menerus (Framer Motion)
 */
function Heart({
  name,
  depth,
  delay,
  flipped = false,
}: {
  name: string;
  depth: number;
  delay: number;
  flipped?: boolean;
}) {
  return (
    <div data-heart={name} className={`${styles.layer} ${styles[name]}`}>
      <Depth amount={depth} className={stage.fill}>
        <Floating delay={delay}>
          <Picture src="opening/heart.webp" className={flipped ? styles.heartFlipped : styles.heart} />
        </Floating>
      </Depth>
    </div>
  );
}

export function OpeningScene({ started, onSearch }: { started: boolean; onSearch: () => void }) {
  const track = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const vh = (ratio: number) => () => window.innerHeight * ratio;
        const vw = (ratio: number) => () => window.innerWidth * ratio;

        // Jarak dari posisi akhir kolom pencarian ke tengah layar.
        const searchToCenter = () => {
          const element = gsap.utils.toArray<HTMLElement>("[data-anim=search]")[0];
          const parent = element.offsetParent as HTMLElement;
          const center = parent.offsetTop + element.offsetTop + element.offsetHeight / 2;
          return window.innerHeight * 0.46 - center;
        };

        const tl = gsap.timeline({
          defaults: { ease: "power2.out" },
          scrollTrigger: {
            id: "opening",
            trigger: track.current,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });

        // 1. "Ada yang ultah nihh": pencarian naik ke atas.
        tl.to("[data-anim=hint]", { autoAlpha: 0, duration: 0.3 }, 0);
        tl.fromTo("[data-anim=search]", { y: searchToCenter }, { y: 0, duration: 1.1, ease: "power2.inOut" }, 0);

        // 2. Hasil pencarian: dua foto melayang masuk.
        tl.fromTo(
          "[data-anim=card-left]",
          { x: vw(-0.9), y: vh(0.5), rotation: -35, rotationY: 70, transformPerspective: 1100 },
          { x: 0, y: 0, rotation: 0, rotationY: 0, duration: 1.3 },
          0.5,
        );
        tl.fromTo(
          "[data-anim=card-right]",
          { x: vw(0.9), y: vh(0.6), rotation: 35, rotationY: -70, transformPerspective: 1100 },
          { x: 0, y: 0, rotation: 0, rotationY: 0, duration: 1.3 },
          0.9,
        );
        // Dibuat satu per satu (bukan `stagger`) supaya semua langsung memakai keadaan awalnya.
        gsap.utils.toArray<HTMLElement>("[data-heart^=heartTop]").forEach((heart, i) => {
          tl.fromTo(heart, { scale: 0, rotation: -90 }, { scale: 1, rotation: 0, duration: 0.7, ease: "back.out(2)" }, 1.5 + i * 0.15);
        });

        // 3. Ia muncul: bayangan hitam-putih dulu, lalu fotonya.
        tl.fromTo("[data-anim=portrait-gray]", { y: vh(0.9), autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.4 }, 1.9);
        tl.fromTo("[data-anim=portrait]", { y: vh(1) }, { y: 0, duration: 1.4 }, 2.2);

        // Lapisan terdekat lewat paling cepat.
        tl.fromTo("[data-heart=heartRight]", { y: vh(1.3), rotation: 120 }, { y: 0, rotation: 0, duration: 1.6 }, 2.2);
        tl.fromTo("[data-heart=heartLeft]", { y: vh(1.5), rotation: -120 }, { y: 0, rotation: 0, duration: 1.7 }, 2.3);

        // 4. Ucapan.
        tl.fromTo("[data-anim=shade]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.7, ease: "none" }, 2.9);
        tl.fromTo("[data-anim=happy]", { autoAlpha: 0, y: vh(0.12), rotation: -14, scale: 0.6 }, { autoAlpha: 1, y: 0, rotation: 0, scale: 1, duration: 0.6, ease: "back.out(1.8)" }, 3.5);
        gsap.utils.toArray<HTMLElement>("[data-letter]").forEach((letter, i) => {
          tl.fromTo(letter, { autoAlpha: 0, yPercent: 90, rotation: i % 2 ? 20 : -20 }, { autoAlpha: 1, yPercent: 0, rotation: 0, duration: 0.6, ease: "back.out(1.8)" }, 3.75 + i * 0.07);
        });
        tl.fromTo("[data-anim=name]", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.4 }, 4.5);

        tl.fromTo("[data-anim=next]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, 4.9);

        // Jeda supaya komposisi akhir sempat dinikmati.
        tl.addLabel("hold", 5.3);

        // 5. Tirai terbuka: bagian atas terbang naik, bagian bawah turun, latarnya tetap.
        const exit = { ease: "power2.in", duration: 1.2 };
        tl.to("[data-anim=next]", { autoAlpha: 0, duration: 0.2 }, 5.9);
        tl.to("[data-anim=search]", { ...exit, y: vh(-0.4) }, 5.9);
        tl.to("[data-anim=card-left]", { ...exit, x: vw(-0.5), y: vh(-1.1), rotation: -30 }, 6);
        tl.to("[data-anim=card-right]", { ...exit, x: vw(0.5), y: vh(-1.1), rotation: 30 }, 6.1);
        tl.to("[data-heart^=heartTop]", { ...exit, y: vh(-1), rotation: 60 }, 5.9);
        tl.to("[data-heart=heartLeft]", { ...exit, y: vh(-1.3), rotation: -90 }, 6);
        tl.to("[data-heart=heartRight]", { ...exit, y: vh(-1.3), rotation: 90 }, 5.9);
        tl.to("[data-anim=greeting]", { ...exit, y: vh(0.6), duration: 0.9 }, 5.9);
        tl.to("[data-anim=portrait]", { ...exit, y: vh(0.9) }, 6);
        tl.to("[data-anim=portrait-gray]", { ...exit, y: vh(1), autoAlpha: 0 }, 6.1);
        tl.to("[data-anim=shade]", { autoAlpha: 0, duration: 0.8, ease: "none" }, 6.4);
      });

      scene.current?.setAttribute("data-ready", "");
    },
    { scope: track },
  );

  return (
    <section ref={track} className={styles.track}>
      <div ref={scene} className={stage.scene}>
        <h1 className="sr-only">Happy Birthday, Khoirotul Istianah Nailal Muna</h1>

        <div className={`${stage.frame} ${styles.upper}`}>
          <Heart name="heartTopRight" depth={14} delay={0.4} />
          <Heart name="heartTopCenter" depth={8} delay={1.1} />
          <Heart name="heartTopLeft" depth={14} delay={0} flipped />

          <div data-anim="card-right" className={`${styles.layer} ${styles.cardRight}`}>
            <Depth amount={9} className={stage.fill}>
              <div className={styles.photoRight}>
                <Picture src="opening/photo-right.webp" className={stage.cover} />
              </div>
              <div className={styles.cardRightCorner} />
              <Picture src="opening/frames.webp" className={`${styles.frames} ${styles.framesRight}`} />
            </Depth>
          </div>

          <div data-anim="card-left" className={`${styles.layer} ${styles.cardLeft}`}>
            <Depth amount={12} className={stage.fill}>
              <div className={styles.photoLeft}>
                <Picture src="opening/photo-left.webp" className={styles.photoLeftImage} />
              </div>
              <Picture src="opening/frames.webp" className={`${styles.frames} ${styles.framesLeft}`} />
            </Depth>
          </div>
        </div>

        <div className={`${stage.frame} ${styles.lower}`}>
          <div data-anim="portrait-gray" className={`${styles.layer} ${styles.portraitGray}`}>
            <Depth amount={16} className={stage.fill}>
              <Picture src="opening/portrait-gray.webp" className={stage.cover} />
            </Depth>
          </div>
          <div data-anim="portrait" className={`${styles.layer} ${styles.portrait}`}>
            <Depth amount={22} className={stage.fill}>
              <Picture src="opening/portrait.webp" className={stage.cover} />
            </Depth>
          </div>

          <Heart name="heartRight" depth={34} delay={0.7} />
          <Heart name="heartLeft" depth={38} delay={0.2} flipped />

          <div data-anim="shade" className={styles.shade}>
            <div className={styles.shadeTop} />
            <div className={styles.shadeMiddle} />
            <div className={styles.shadeBottom} />
          </div>

          <div data-anim="greeting" aria-hidden className={styles.greeting}>
            <p data-anim="happy" className={styles.happy}>
              Happy
            </p>
            <p className={styles.birthday}>
              {[..."BIRTHDAY"].map((letter, index) => (
                <span key={index} data-letter>
                  {letter}
                </span>
              ))}
            </p>
            <p data-anim="name" className={styles.name}>
              Khoirotul Istianah Nailal Muna
            </p>
            <div data-anim="next" className={styles.next}>
              <ScrollHint className={styles.nextChevron} />
            </div>
          </div>
        </div>

        <div className={`${stage.frame} ${styles.searchFrame}`}>
          <div data-anim="search" className={styles.search}>
            <SearchBar started={started} onSearch={onSearch} />
          </div>
        </div>

        <div data-anim="hint" className={styles.hint}>
          <ScrollHint />
        </div>
      </div>
    </section>
  );
}
