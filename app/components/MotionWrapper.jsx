"use client";

import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const smoothEasing = [0.22, 1, 0.36, 1];

const pageVariants = {
  initial: {
    opacity: 0,
    y: 14,
    filter: "blur(6px)",
  },
  animate: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.5,
      ease: smoothEasing,
    },
  },
  exit: {
    opacity: 0,
    y: -10,
    filter: "blur(4px)",
    transition: {
      duration: 0.25,
      ease: smoothEasing,
    },
  },
};

export default function MotionWrapper({ children }) {
  const pathname = usePathname();
  const [isMounted, setIsMounted] = useState(false);

  const isAdmin = pathname === "/admin" || pathname?.startsWith("/admin/");

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 right-0 left-0 z-[9999] h-[3px] origin-left bg-gradient-to-r from-[#1D8B8A] via-[#38bdf8] to-[#1D8B8A] shadow-[0_0_12px_rgba(29,139,138,0.7)]"
        style={{ scaleX }}
      />

      {isAdmin ? (
        children
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            variants={pageVariants}
            initial={isMounted ? "initial" : false}
            animate="animate"
            exit="exit"
            className="w-full will-change-transform"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      )}
    </>
  );
}
