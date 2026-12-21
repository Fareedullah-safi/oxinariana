"use client";

import { useSyncExternalStore } from "react";
import { MotionConfig } from "motion/react";
import WowAnimation from "@/app/Components/WowAnimation";
import MotionWrapper from "@/app/Components/MotionWrapper";

const query =
  "(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

function subscribe(update) {
  const media = window.matchMedia(query);

  media.addEventListener("change", update);

  return () => media.removeEventListener("change", update);
}

const getDesktop = () => window.matchMedia(query).matches;
const getServer = () => false;

export default function DesktopMotion({ children }) {
  const desktop = useSyncExternalStore(subscribe, getDesktop, getServer);

  return (
    <MotionConfig
      skipAnimations={!desktop}
      reducedMotion={desktop ? "user" : "always"}
    >
      {desktop ? (
        <>
          <WowAnimation />

          <MotionWrapper>{children}</MotionWrapper>
        </>
      ) : (
        <>
          <style>{`
            .wow,
            .animate__animated {
              visibility: visible !important;
              opacity: 1 !important;
              animation: none !important;
            }
          `}</style>

          {children}
        </>
      )}
    </MotionConfig>
  );
}
