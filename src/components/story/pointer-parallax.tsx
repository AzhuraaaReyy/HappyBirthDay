"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { createContext, useContext, useEffect, type ReactNode } from "react";

type Pointer = { x: MotionValue<number>; y: MotionValue<number> };

const PointerContext = createContext<Pointer | null>(null);

const spring = { stiffness: 60, damping: 18, mass: 0.6 };

/** Menyediakan posisi mouse (-1..1) yang sudah dihaluskan untuk semua <Depth>. */
export function PointerProvider({ children }: { children: ReactNode }) {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, spring);
  const y = useSpring(rawY, spring);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      rawX.set((event.clientX / window.innerWidth) * 2 - 1);
      rawY.set((event.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [rawX, rawY, reduced]);

  return <PointerContext value={{ x, y }}>{children}</PointerContext>;
}

/** Menggeser isinya mengikuti mouse. `amount` dalam px: makin besar, makin dekat. */
export function Depth({
  amount,
  className,
  children,
}: {
  amount: number;
  className?: string;
  children: ReactNode;
}) {
  const pointer = useContext(PointerContext);
  if (!pointer) throw new Error("<Depth> harus berada di dalam <PointerProvider>");
  const x = useTransform(pointer.x, (value) => value * -amount);
  const y = useTransform(pointer.y, (value) => value * -amount * 0.6);

  return (
    <motion.div className={className} style={{ x, y }}>
      {children}
    </motion.div>
  );
}
