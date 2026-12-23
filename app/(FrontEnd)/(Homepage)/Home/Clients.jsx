"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { useSite } from "@/app/components/site/SiteProvider";
import RichContent from "@/app/components/RichContent";

const DELAY = 2000; // auto-slide every 2 seconds
const SPEED = 600; // slide animation (ms)

export default function Clients({ content = {}, cards = [] }) {
  const { t, ui, dir } = useSite();
  const rtl = dir === "rtl";
  const n = cards.length;

  const [visible, setVisible] = useState(5); // cards per row (kept in sync with CSS below)
  const [pos, setPos] = useState(0); // 0 = first card at the start edge
  const [anim, setAnim] = useState(true);
  const touchX = useRef(null);

  useEffect(() => {
    const calc = () => {
      const w = window.innerWidth;
      setVisible(w >= 1024 ? 5 : w >= 768 ? 4 : w >= 640 ? 3 : 2);
    };
    calc();
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, []);

  const slide = n > visible; // only slide when some cards are hidden
  const B = slide ? Math.min(n, 5) : 0; // cloned cards at each end
  const items = slide ? [...cards.slice(-B), ...cards, ...cards.slice(0, B)] : cards;
  const total = items.length;

  const go = (d) => setPos((p) => Math.max(-B, Math.min(n, p + d)));

  // auto slide (restarts after every move, so arrow clicks don't double-jump)
  useEffect(() => {
    if (!slide) return;
    const id = setTimeout(() => go(1), DELAY);
    return () => clearTimeout(id);
  }, [slide, pos]); // eslint-disable-line react-hooks/exhaustive-deps

  // after reaching a clone, jump back to the real card without animation
  const settle = (e) => {
    if (e.target !== e.currentTarget) return;
    const to = pos >= n ? pos - n : pos < 0 ? pos + n : null;
    if (to === null) return;
    setAnim(false);
    setPos(to);
    requestAnimationFrame(() => requestAnimationFrame(() => setAnim(true)));
  };

  const onTouchEnd = (e) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) < 40) return;
    go((dx < 0 ? 1 : -1) * (rtl ? -1 : 1));
  };

  if (!n) return null;

  const label = (x) => (typeof x === "string" ? x : t(x) || "");
  const title = label(content.title) || ui("ourClients");
  const x = slide ? ((pos + B) * 100) / total : 0;

  return (
    <section
      id="clients"
      dir={dir}
      className="bg-site-bg text-site-text"
      style={{ "--g": "clamp(2px, .21vw, 4px)" }} // half of the gap between cards
    >
      <div
        className="px-4 sm:px-10 lg:px-[clamp(100px,7.27vw,138px)]"
        style={{ paddingTop: "clamp(40px, 5.7vw, 109px)" }}
      >
        <RichContent
          as="h2"
          inline
          value={title}
          className="text-center font-bold leading-[1.1] tracking-[-0.02em]"
        />
        <style>{`#clients h2{font-size:clamp(30px,3.16vw,60px)}`}</style>

        <div className="relative" style={{ marginTop: "clamp(28px, 6vw, 116px)" }}>
          {slide &&
            [
              ["left", rtl ? 1 : -1, FiChevronLeft, rtl ? "Next" : "Previous"],
              ["right", rtl ? -1 : 1, FiChevronRight, rtl ? "Previous" : "Next"],
            ].map(([side, d, Icon, name]) => (
              <button
                key={side}
                type="button"
                aria-label={name}
                onClick={() => go(d)}
                className={`absolute top-1/2 z-10 -translate-y-1/2 cursor-pointer text-black ${
                  side === "left" ? "left-[clamp(4px,1.1vw,22px)]" : "right-[clamp(4px,1.1vw,22px)]"
                }`}
              >
                <Icon
                  strokeWidth={3}
                  style={{ width: "clamp(20px,1.7vw,32px)", height: "clamp(20px,1.7vw,32px)" }}
                />
              </button>
            ))}

          {/* viewport: pulled out by --g so the first/last card touch the row edges */}
          <div
            className="touch-pan-y overflow-hidden [--v:2] sm:[--v:3] md:[--v:4] lg:[--v:5]"
            style={{ marginInline: "calc(var(--g) * -1)" }}
            onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
            onTouchEnd={onTouchEnd}
          >
            <div
              className="flex"
              onTransitionEnd={settle}
              style={{
                width: `calc(${total} * 100% / var(--v))`,
                transform: `translateX(${rtl ? x : -x}%)`,
                transition: anim ? `transform ${SPEED}ms cubic-bezier(.22,1,.36,1)` : "none",
              }}
            >
              {items.map((c, i) => {
                const logo = c.logo || c.image;
                const name = label(c.name);
                const card = (
                  <div
                    className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-white text-center font-semibold text-black"
                    style={{ borderRadius: "clamp(6px, .53vw, 10px)" }}
                  >
                    {logo ? (
                      <img
                        src={logo}
                        alt={name}
                        draggable={false}
                        loading="lazy"
                        className="size-full object-contain"
                      />
                    ) : (
                      name
                    )}
                  </div>
                );
                return (
                  <div
                    key={`${i}-${c.id}`}
                    className="shrink-0"
                    style={{ width: `${100 / total}%`, paddingInline: "var(--g)" }}
                  >
                    {c.href ? (
                      <Link
                        href={c.href}
                        target={/^https?:/.test(c.href) ? "_blank" : undefined}
                        rel="noopener noreferrer"
                        className="block"
                      >
                        {card}
                      </Link>
                    ) : (
                      card
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
