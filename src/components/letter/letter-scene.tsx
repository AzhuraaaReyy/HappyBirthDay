"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";
import { place, type Box } from "../story/layout";
import { Depth } from "../story/pointer-parallax";
import { PolaroidCard, type Polaroid } from "../story/polaroid-card";
import { Picture, Words } from "../story/primitives";
import stage from "../story/stage.module.css";
import styles from "./letter-scene.module.css";

const FIRST =
  "Happy birthday, Sayanggkuu cintakuu manisskuu, Semoga di usia barumu ini, semua hal baik selalu datang menghampirimu. Semoga setiap langkahmu dipenuhi kebahagiaan, setiap impianmu perlahan menjadi kenyataan, dan kamu selalu diberikan kesehatan serta kekuatan untuk menghadapi apa pun. You deserve all the happiness in this world, and I hope life will always be kind to you.";

const SECOND =
  "Thank you for coming into my life and making everything feel more meaningful. Terima kasih sudah hadir, sudah menjadi bagian dari hari-hariku, dan memberikan begitu banyak warna dalam hidupku. Aku bersyukur bisa mengenalmu, mencintaimu, dan berjalan bersamamu sampai hari ini. I hope I can keep making you smile, loving you, and being by your side through every chapter of life. I love you, always. ❤️";

const WIDE_WINDOW: Polaroid["window"] = [14.79, 20.15, 70.58, 52.7];

const GARDEN: Polaroid = {
  id: "garden",
  src: "letter/photo-garden.webp",
  alt: "Kita berdua di taman kafe",
  frame: "polaroid-wide",
  x: 289,
  y: -153,
  w: 211.4,
  h: 375.8,
  rotate: -89.01,
  window: WIDE_WINDOW,
  photo: [-33.72, 20.47, 139.33, 58.84, 89.01],
  edge: 0.5,
  wide: [140, 80],
  depth: 6,
};

const MOUNTAIN: Polaroid = {
  id: "mountain",
  src: "letter/photo-mountain.webp",
  alt: "Kita berdua di kafe pegunungan",
  frame: "polaroid-wide",
  x: 11,
  y: 654,
  w: 211.4,
  h: 375.8,
  rotate: -89.01,
  window: WIDE_WINDOW,
  photo: [-28.64, 18.63, 170.3, 72.1, 89.01],
  drop: 1,
  edge: -0.4,
  wide: [-140, -92],
  depth: 6,
};

/** Hiasan tempel: kotak sebelum diputar, lalu putarannya. */
function Sticker({
  name,
  src = name,
  rotate = 0,
  depth,
  ...box
}: Box & { name: string; src?: string; rotate?: number; depth: number }) {
  return (
    <div data-anim={name} className={stage.item} style={place(box)}>
      <Depth amount={depth} className={stage.fill}>
        <div className={stage.fill} style={{ rotate: `${rotate}deg` }}>
          <Picture src={`letter/${src}.webp`} className={stage.cover} />
        </div>
      </Depth>
    </div>
  );
}

const SHEET: Box = { x: 57, y: 160, w: 393, h: 555, drop: 0.5 };

export function LetterScene() {
  const track = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const camera = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const vh = (ratio: number) => () => window.innerHeight * ratio;
        const vw = (ratio: number) => () => window.innerWidth * ratio;
        const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector, track.current);

        // Tulisan di desain kecil, jadi "kamera" mendekat ke tiap paragraf supaya nyaman dibaca.
        // Dihitung dari offset (bukan getBoundingClientRect) agar tidak terpengaruh animasi.
        const focusOn = (selector: string) => {
          const text = all(selector)[0];
          const body = text.parentElement as HTMLElement;
          const sheet = body.parentElement as HTMLElement;
          const frame = camera.current!.parentElement as HTMLElement;
          const sheetScale = Number.parseFloat(getComputedStyle(body).scale) || 1;
          const width = text.offsetWidth * sheetScale;
          const height = text.offsetHeight * sheetScale;
          const fontSize = Number.parseFloat(getComputedStyle(text).fontSize) * sheetScale;
          const middle = (offset: number, size: number, sheetSize: number) =>
            sheetSize / 2 + (offset + size / 2 - sheetSize / 2) * sheetScale;
          const centerX = sheet.offsetLeft + middle(text.offsetLeft, text.offsetWidth, sheet.offsetWidth);
          const centerY = sheet.offsetTop + middle(text.offsetTop, text.offsetHeight, sheet.offsetHeight);
          const zoom = Math.max(
            1,
            Math.min((window.innerWidth * 0.86) / width, (window.innerHeight * 0.8) / height, 27 / fontSize),
          );
          return {
            scale: zoom,
            x: window.innerWidth / 2 - frame.offsetLeft - centerX * zoom,
            y: window.innerHeight / 2 - frame.offsetTop - centerY * zoom,
          };
        };
        const cameraTo = (selector: string) => ({
          scale: () => focusOn(selector).scale,
          x: () => focusOn(selector).x,
          y: () => focusOn(selector).y,
          ease: "power2.inOut",
        });
        const write = (selector: string, at: number, duration: number) => {
          const words = all(`${selector} [data-word]`);
          words.forEach((word, i) => {
            tl.fromTo(word, { opacity: 0 }, { opacity: 1, duration: 0.12, ease: "none" }, at + (i / words.length) * (duration - 0.12));
          });
        };

        const tl = gsap.timeline({
          defaults: { ease: "power2.out" },
          scrollTrigger: {
            id: "letter",
            trigger: track.current,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });

        // 1. Kain dan koran digelar, lalu suratnya datang.
        tl.fromTo("[data-anim=fabric]", { xPercent: -105, rotation: -4 }, { xPercent: 0, rotation: 0, duration: 1 }, 0);
        tl.fromTo("[data-anim=newspaper]", { y: vh(-1.15), rotation: 6 }, { y: 0, rotation: 0, duration: 1 }, 0.3);
        tl.fromTo("[data-anim=sheet]", { y: vh(1.1), rotation: -28, rotationX: 60, transformPerspective: 1200 }, { y: 0, rotation: 0, rotationX: 0, duration: 1.2 }, 0.8);
        tl.fromTo("[data-anim=clip]", { x: vw(-0.4), y: vh(-0.3), autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, duration: 0.5 }, 1.8);

        // 2. Kamera mendekat dan suratnya tertulis kata demi kata.
        tl.set(camera.current, { transformOrigin: "0 0" }, 0);
        tl.fromTo(camera.current, { x: 0, y: 0, scale: 1 }, { ...cameraTo("[data-text=first]"), duration: 1 }, 2.3);
        tl.addLabel("first", 3.2);
        write("[data-text=first]", 3.2, 3);
        tl.addLabel("first-end", 6.3);
        tl.to(camera.current, { ...cameraTo("[data-text=second]"), duration: 0.8 }, 6.4);
        tl.addLabel("second", 7.1);
        write("[data-text=second]", 7.1, 3);
        tl.addLabel("second-end", 10.2);
        tl.to(camera.current, { x: 0, y: 0, scale: 1, duration: 1.2, ease: "power2.inOut" }, 10.3);

        // 3. Halaman kenangan dilengkapi satu per satu.
        const drop = { autoAlpha: 1, x: 0, y: 0, scale: 1, rotation: 0, duration: 0.6 };
        tl.fromTo("[data-anim=receipt]", { x: vw(0.7), y: 0, scale: 1, rotation: 50, autoAlpha: 1 }, drop, 10.9);
        tl.fromTo("[data-anim=calendar]", { x: vw(0.5), y: vh(-0.5), scale: 1.8, rotation: 50, autoAlpha: 0 }, drop, 11.2);
        // Lingkaran hati di tanggal 25 "digambar" dari atas ke bawah.
        tl.fromTo("[data-anim=heart]", { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.5, ease: "none" }, 11.9);
        tl.fromTo("[data-anim=heart]", { scale: 1 }, { scale: 1.35, duration: 0.15, repeat: 3, yoyo: true, ease: "sine.inOut" }, 12.4);
        tl.fromTo("[data-anim=bow]", { x: 0, y: 0, scale: 0, rotation: 180, autoAlpha: 1 }, { ...drop, ease: "back.out(1.8)" }, 11.6);
        tl.fromTo("[data-anim=carnations]", { x: vw(0.5), y: vh(0.3), scale: 0.6, rotation: 70, autoAlpha: 1 }, drop, 11.8);
        tl.fromTo("[data-anim=hibiscus]", { x: vw(-0.5), y: vh(0.2), scale: 0.4, rotation: -200, autoAlpha: 1 }, { ...drop, duration: 0.8 }, 11.9);
        tl.fromTo("[data-card=garden]", { y: vh(-0.4), rotation: 14 }, { y: 0, rotation: 0, duration: 0.6 }, 12.3);
        tl.fromTo("[data-card=mountain]", { y: vh(0.4), rotation: -14 }, { y: 0, rotation: 0, duration: 0.6 }, 12.5);
        ["pin-top", "clip-small", "pin-bottom"].forEach((name, i) => {
          tl.fromTo(`[data-anim=${name}]`, { x: 0, y: vh(-0.12), scale: 1.8, rotation: 0, autoAlpha: 0 }, { ...drop, duration: 0.35, ease: "bounce.out" }, 12.9 + i * 0.15);
        });

        tl.addLabel("hold", 13.6);

        // 4. Halamannya dibongkar: hiasan beterbangan ke arah kamera, suratnya terangkat, lalu kain dan
        // koran terbuka seperti tirai. Foto wisuda dari adegan berikutnya sudah masuk di sela-selanya.
        const away = { ease: "power2.in", duration: 0.9 };
        const leave = (name: string, x: number, y: number, spin: number, at: number) =>
          tl.to(name, { ...away, x: vw(x), y: vh(y), rotation: spin, scale: 1.7 }, at);
        leave("[data-anim=pin-top]", 0.9, -0.7, 120, 13.9);
        leave("[data-anim=pin-bottom]", -0.9, 0.6, -120, 13.9);
        leave("[data-anim=clip-small]", 0.8, -0.6, 160, 13.92);
        leave("[data-anim=bow]", 1, 0.1, 200, 13.95);
        leave("[data-card=garden]", 0.9, -0.6, 35, 14);
        leave("[data-card=mountain]", -0.9, 0.6, -35, 14);
        leave("[data-anim=calendar]", 1, -0.4, 50, 14.05);
        tl.to("[data-anim=heart]", { ...away, x: vw(1), y: vh(-0.4), rotation: 50, autoAlpha: 0 }, 14.05);
        leave("[data-anim=receipt]", 1, -0.7, -70, 14.1);
        leave("[data-anim=carnations]", 0.9, 0.6, 80, 14.1);
        leave("[data-anim=hibiscus]", -0.9, 0.5, -140, 14.15);
        tl.to("[data-anim=sheet], [data-anim=sheet-text]", { ...away, y: vh(-1.3), rotation: -14, duration: 1 }, 14.3);
        tl.to("[data-anim=fabric]", { ...away, xPercent: -110, rotation: -8, duration: 1 }, 14.5);
        tl.to("[data-anim=newspaper]", { ...away, x: vw(1.1), rotation: 10, duration: 1 }, 14.5);
      });

      scene.current?.setAttribute("data-ready", "");
    },
    { scope: track },
  );

  return (
    <section ref={track} data-scene="letter" className={styles.track}>
      <div ref={scene} className={stage.scene}>
        <div className={stage.frame}>
          <div ref={camera} className={stage.fill}>
            <div data-anim="fabric" className={styles.fabric}>
              <Picture src="letter/fabric.webp" className={stage.cover} />
            </div>
            <div data-anim="newspaper" className={styles.newspaper}>
              <Picture src="letter/newspaper.webp" className={stage.cover} />
            </div>

            <div data-anim="sheet" className={stage.item} style={place(SHEET)}>
              <div className={styles.sheetBody}>
                <Picture src="letter/paper.webp" className={stage.cover} />
                <div data-anim="clip" className={styles.clip}>
                  <Picture src="letter/clip.webp" className={stage.cover} />
                </div>
              </div>
            </div>

            <Sticker name="receipt" x={361.5} y={82.2} w={96.14} h={176.43} rotate={-79.42} drop={0.42} wide={[230, 40]} depth={10} />
            <Sticker name="bow" x={392.4} y={395.5} w={82.35} h={84.26} rotate={89.42} drop={0.5} wide={[45, 40]} depth={14} />
            <Sticker name="calendar" x={272.3} y={189.3} w={200.67} h={200.67} rotate={-21.98} drop={0.5} wide={[215, 30]} depth={12} />
            <Sticker name="carnations" x={373.1} y={595.8} w={121.92} h={171.44} rotate={22.44} drop={0.55} wide={[75, 0]} depth={20} />
            <Sticker name="heart" x={328.8} y={346.8} w={56.24} h={56.24} rotate={-56.71} drop={0.5} wide={[215, 30]} depth={12} />

            {/* Tulisan ada di atas hiasan, seperti di Figma. */}
            <div data-anim="sheet-text" className={stage.item} style={place(SHEET)}>
              <div className={styles.sheetBody}>
                <p data-text="first" className={`${styles.text} ${styles.first}`}>
                  <Words text={FIRST} />
                </p>
                <p data-text="second" className={`${styles.text} ${styles.second}`}>
                  <Words text={SECOND} />
                </p>
              </div>
            </div>

            <PolaroidCard card={MOUNTAIN} />
            <Sticker name="hibiscus" x={9} y={597} w={154} h={185} drop={0.8} wide={[-90, 10]} depth={24} />
            <PolaroidCard card={GARDEN} />
            <Sticker name="pin-bottom" src="pin" x={85.8} y={713.3} w={78} h={73} rotate={12.05} drop={1} edge={-0.4} wide={[-140, -92]} depth={8} />
            <Sticker name="clip-small" src="clip" x={257.2} y={90.2} w={55.11} h={14.26} rotate={44.11} edge={0.5} wide={[140, 80]} depth={8} />
            <Sticker name="pin-top" src="pin" x={309.8} y={47.3} w={78} h={73} rotate={12.05} edge={0.5} wide={[140, 80]} depth={8} />
          </div>
        </div>
      </div>
    </section>
  );
}
