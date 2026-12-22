"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

const HOVER = "a,button,input,textarea,select,label,[role=button],[data-cursor]";

export default function Cursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const [hover, setHover] = useState(false);

  const ballX = useSpring(x, { damping: 45, stiffness: 1000, mass: 0.05 });
  const ballY = useSpring(y, { damping: 45, stiffness: 1000, mass: 0.05 });
  const ringX = useSpring(x, { damping: 24, stiffness: 240, mass: 0.35 });
  const ringY = useSpring(y, { damping: 24, stiffness: 240, mass: 0.35 });

  useEffect(() => {
    const move = (e) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    const over = (e) => setHover(!!e.target?.closest?.(HOVER));
    window.addEventListener("mousemove", move, { passive: true });
    window.addEventListener("mouseover", over, { passive: true });
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseover", over);
    };
  }, [x, y]);

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999] hidden overflow-hidden lg:block">
      <motion.div
        style={{ x: ballX, y: ballY, translateX: "-50%", translateY: "-50%" }}
        className="h-1.5 w-1.5 rounded-full bg-[var(--color-site-accent)] shadow-[0_0_8px_var(--color-site-accent)] will-change-transform"
      />
      <motion.div
        style={{ x: ringX, y: ringY, translateX: "-50%", translateY: "-50%" }}
        animate={{
          scale: hover ? 1.6 : 1,
          opacity: hover ? 0.9 : 0.45,
          borderColor: hover ? "var(--color-site-accent)" : "rgba(180, 150, 100, 0.45)",
        }}
        transition={{ duration: 0.18, ease: "easeOut" }}
        className="h-8 w-8 rounded-full border border-[var(--color-site-accent)] will-change-transform"
      />
    </div>
  );
}
