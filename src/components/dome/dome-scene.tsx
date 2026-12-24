"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { AnimatePresence } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Picture } from "../story/primitives";
import stage from "../story/stage.module.css";
import { ClipViewer } from "./clip-viewer";
import styles from "./dome-scene.module.css";
import { createDome, type Dome, type TileRect } from "./sphere";

/** Putaran pelan saat tidak disentuh, dalam radian per detik. */
const DRIFT = 0.07;

export function DomeScene() {
  const track = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const dome = useRef<Dome | null>(null);
  /** Bentuk kubah menurut animasi scroll; disimpan di sini supaya kanvas yang siap belakangan tetap mendapatkannya. */
  const pose = useRef({ form: 0, zoom: 0, spin: -5 });
  const paused = useRef(false);
  const [opened, setOpened] = useState<{ clip: number; rect: TileRect } | null>(null);
  const close = useCallback(() => setOpened(null), []);

  useEffect(() => {
    paused.current = opened !== null;
    const player = video.current;
    if (opened) player?.pause();
    else if (player?.dataset.active) player.play().catch(() => {});
  }, [opened]);

  // Kanvas, video gabungan, dan gerakan jari. Semuanya baru bekerja saat adegannya dekat atau terlihat.
  useEffect(() => {
    const surface = canvas.current!;
    const player = video.current!;
    const sphere = createDome(surface);
    if (!sphere) return;
    dome.current = sphere;
    Object.assign(sphere.state, pose.current);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let frame = 0;
    let last = 0;
    let shownTime = -1;
    let triedAt = 0;
    let drag: { id: number; x: number; y: number; moved: number } | null = null;
    let velocity = { x: 0, y: 0 };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const delta = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (paused.current) return;
      // Peramban kadang menolak atau menghentikan putar otomatis; coba lagi sampai berhasil.
      if (player.dataset.active && player.paused && now - triedAt > 1000) {
        triedAt = now;
        player.play().catch(() => {});
      }
      if (!drag) {
        const friction = Math.exp(-delta * 2.6);
        velocity = { x: velocity.x * friction, y: velocity.y * friction };
        sphere.turn(velocity.x * delta + (reduced ? 0 : DRIFT * delta), velocity.y * delta);
      }
      // Tekstur hanya dikirim ulang saat gambar videonya berganti (15 kali per detik).
      if (player.readyState >= 2 && Math.abs(player.currentTime - shownTime) > 1 / 16) {
        shownTime = player.currentTime;
        sphere.upload(player);
      }
      sphere.render();
    };

    const poster = new Image();
    poster.onload = () => {
      if (shownTime < 0) sphere.upload(poster);
    };
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        poster.src = "/videos/dome.webp";
        player.preload = "auto";
        player.load();
      },
      { rootMargin: "400% 0px" },
    );
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
        if (reduced) return;
        player.dataset.active = "true";
        player.play().catch(() => {});
      } else {
        delete player.dataset.active;
        player.pause();
      }
    });
    near.observe(track.current!);
    visible.observe(track.current!);
    const resizer = new ResizeObserver(sphere.resize);
    resizer.observe(surface);

    const radiansPerPixel = () => 2.2 / Math.max(surface.clientWidth, surface.clientHeight);
    const onDown = (event: PointerEvent) => {
      if (drag || sphere.state.form < 1) return;
      // Mode hemat daya di iPhone menolak putar otomatis; sentuhan pertama mengizinkannya.
      if (player.paused && !reduced) player.play().catch(() => {});
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: 0 };
      velocity = { x: 0, y: 0 };
      surface.setPointerCapture(event.pointerId);
    };
    let movedAt = 0;
    let tapped = false;
    const onMove = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      const [dx, dy] = [event.clientX - drag.x, event.clientY - drag.y];
      drag = { ...drag, x: event.clientX, y: event.clientY, moved: drag.moved + Math.hypot(dx, dy) };
      const step = radiansPerPixel();
      sphere.turn(dx * step, dy * step);
      const elapsed = Math.max(0.008, (event.timeStamp - movedAt) / 1000);
      movedAt = event.timeStamp;
      velocity = { x: velocity.x * 0.6 + ((dx * step) / elapsed) * 0.4, y: velocity.y * 0.6 + ((dy * step) / elapsed) * 0.4 };
    };
    const openAt = (x: number, y: number) => {
      const bounds = surface.getBoundingClientRect();
      const hit = sphere.pick(x - bounds.left, y - bounds.top);
      if (hit) setOpened(hit);
    };
    const onUp = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      tapped = drag.moved < 8 && event.type === "pointerup";
      drag = null;
      if (event.timeStamp - movedAt > 90) velocity = { x: 0, y: 0 };
      velocity = { x: gsap.utils.clamp(-4, 4, velocity.x), y: gsap.utils.clamp(-4, 4, velocity.y) };
    };
    // Dibuka lewat `click`, bukan `pointerup`: kalau tidak, klik susulannya mengenai pemutar dan menutupnya lagi.
    const onClick = (event: MouseEvent) => {
      if (tapped) openAt(event.clientX, event.clientY);
      tapped = false;
    };
    const onKey = (event: KeyboardEvent) => {
      const push = { ArrowLeft: 1.2, ArrowRight: -1.2 }[event.key];
      if (push) velocity = { x: push, y: 0 };
      if (event.key === "Enter") {
        const bounds = surface.getBoundingClientRect();
        openAt(bounds.left + bounds.width / 2, bounds.top + bounds.height * 0.36);
      }
    };
    surface.addEventListener("pointerdown", onDown);
    surface.addEventListener("pointermove", onMove);
    surface.addEventListener("pointerup", onUp);
    surface.addEventListener("pointercancel", onUp);
    surface.addEventListener("click", onClick);
    surface.addEventListener("keydown", onKey);

    return () => {
      cancelAnimationFrame(frame);
      near.disconnect();
      visible.disconnect();
      resizer.disconnect();
      surface.removeEventListener("pointerdown", onDown);
      surface.removeEventListener("pointermove", onMove);
      surface.removeEventListener("pointerup", onUp);
      surface.removeEventListener("pointercancel", onUp);
      surface.removeEventListener("click", onClick);
      surface.removeEventListener("keydown", onKey);
      dome.current = null;
    };
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const shape = pose.current;
      const apply = () => {
        if (dome.current) Object.assign(dome.current.state, shape);
        // Kanvas baru bisa disentuh setelah kubahnya penuh; sebelum itu adegan lain masih di bawahnya.
        scene.current?.toggleAttribute("data-live", shape.zoom > 0.9);
      };

      mm.add("(prefers-reduced-motion: reduce)", () => {
        Object.assign(shape, { form: 1, zoom: 1, spin: 0 });
        apply();
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          defaults: { ease: "power2.out" },
          onUpdate: apply,
          scrollTrigger: {
            id: "dome",
            trigger: track.current,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });

        // 1. Semua polaroid tersedot ke tengah (di adegan sebelumnya) dan menjadi satu hati yang berdetak.
        tl.fromTo("[data-anim=heart]", { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.7, ease: "back.out(2)" }, 1.2);
        tl.fromTo("[data-anim=night]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05, ease: "none" }, 1.98);
        tl.to("[data-anim=heart]", { scale: 1.3, duration: 0.14, repeat: 3, yoyo: true, ease: "sine.inOut" }, 2.05);

        // 2. Hatinya pecah menjadi ratusan video yang membentuk bola.
        tl.to("[data-anim=heart]", { scale: 4.5, autoAlpha: 0, duration: 0.45, ease: "power2.in" }, 2.65);
        tl.fromTo("[data-anim=glow]", { autoAlpha: 0, scale: 0.2 }, { autoAlpha: 1, scale: 1, duration: 0.4 }, 2.75);
        tl.to("[data-anim=glow]", { autoAlpha: 0, scale: 1.6, duration: 0.7, ease: "none" }, 3.15);
        tl.to(shape, { form: 1, duration: 1.5, ease: "power1.out" }, 2.95);
        tl.to(shape, { spin: 0, duration: 3, ease: "power2.out" }, 2.95);

        // 3. Kamera mendekat sampai bolanya menjadi kubah yang memenuhi layar.
        tl.to(shape, { zoom: 1, duration: 1.4, ease: "power2.inOut" }, 4.4);
        tl.fromTo("[data-anim=vignette]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.7, ease: "none" }, 5.1);

        // 4. Ucapannya dulu, lalu tanggalnya.
        gsap.utils.toArray<HTMLElement>("[data-letter]").forEach((letter, i) => {
          tl.fromTo(
            letter,
            { autoAlpha: 0, scale: 2.6, rotation: i % 2 ? 24 : -24 },
            { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.4, ease: "back.out(1.6)" },
            5.6 + i * 0.05,
          );
        });
        tl.fromTo("[data-anim=date]", { autoAlpha: 0, yPercent: 60, scale: 0.7 }, { autoAlpha: 1, yPercent: 0, scale: 1, duration: 0.45, ease: "back.out(1.8)" }, 6.6);
        tl.fromTo("[data-anim=tip]", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.3 }, 7.1);

        tl.addLabel("hold", 7.5);

        // 5. Setelah jeda untuk bermain, kubahnya kembali menjadi bola lalu mengecil jadi piringan hitam (di adegan berikutnya).
        tl.to("[data-anim=title], [data-anim=tip], [data-anim=vignette]", { autoAlpha: 0, duration: 0.4 }, 8.6);
        tl.to(shape, { zoom: 0, spin: 4, duration: 1.4, ease: "power2.inOut" }, 8.7);
        tl.to(canvas.current, { scale: 0.45, duration: 0.7, ease: "power2.in" }, 10);
        tl.to(canvas.current, { autoAlpha: 0, duration: 0.15, ease: "none" }, 10.65);
        tl.to({}, { duration: 0.1 }, 10.9);
      });

      scene.current?.setAttribute("data-ready", "");
    },
    { scope: track },
  );

  return (
    <section ref={track} data-scene="dome" className={styles.track}>
      <div ref={scene} className={`${stage.scene} ${styles.scene}`}>
        <div data-anim="night" className={styles.night} />
        <video ref={video} className={styles.source} src="/videos/dome.mp4" muted loop playsInline preload="none" aria-hidden tabIndex={-1} />
        <div data-anim="glow" className={styles.glow} />
        <canvas
          ref={canvas}
          className={styles.canvas}
          role="application"
          tabIndex={0}
          aria-label="Kubah berisi 36 video kenangan. Panah kiri dan kanan untuk memutar, Enter untuk membuka video."
        />
        <div data-anim="vignette" className={styles.vignette} />
        <div data-anim="heart" className={styles.heart}>
          <Picture src="opening/heart.webp" className={stage.cover} />
        </div>

        <div data-anim="title" className={styles.title}>
          <h2 className="sr-only">Happy Birthday, 25 September 2026</h2>
          <p aria-hidden className={styles.greeting}>
            {["Happy", "Birthday"].map((word) => (
              <span key={word} className={styles.word}>
                {[...word].map((letter, index) => (
                  <span key={index} data-letter>
                    {letter}
                  </span>
                ))}
              </span>
            ))}
          </p>
          <p aria-hidden data-anim="date" className={styles.date}>
            25 September 2026
          </p>
        </div>

        <p data-anim="tip" className={styles.tip}>
          <span>Geser untuk memutar, ketuk untuk membuka video</span>
        </p>
      </div>

      <AnimatePresence>
        {opened && <ClipViewer key="viewer" clip={opened.clip} rect={opened.rect} onClose={close} />}
      </AnimatePresence>
    </section>
  );
}
