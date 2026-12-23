"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { useSite } from "@/app/components/site/SiteProvider";
import RichContent from "@/app/components/RichContent";

const DELAY = 2000; // auto-slide every 2 seconds
const SPEED = 700; // slide animation (ms)

export default function Businesses({ cards = [] }) {
  const { t, ui, dir } = useSite();
  const rtl = dir === "rtl";
  const n = cards.length;

  const [visible, setVisible] = useState(3); // cards per row (same as the CSS --v below)
  const [pos, setPos] = useState(0); // 0 = first card at the start edge
  const [anim, setAnim] = useState(true);
  const touchX = useRef(null);

  useEffect(() => {
    const calc = () => {
      const w = window.innerWidth;
      setVisible(w >= 1024 ? 3 : w >= 640 ? 2 : 1);
    };
    calc();
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, []);

  const slide = n > visible; // only slide when some cards are hidden
  const B = slide ? Math.min(n, 3) : 0; // cloned cards at each end
  const items = slide ? [...cards.slice(-B), ...cards, ...cards.slice(0, B)] : cards;
  const total = items.length;

  const go = (d) => setPos((p) => Math.max(-B, Math.min(n, p + d)));

  // auto slide (restarts after every move, so arrow clicks never double-jump)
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
  const x = slide ? ((pos + B) * 100) / total : 0;
  const active = ((pos % n) + n) % n;
  const edge = "clamp(4px,1.1vw,28px)";

  return (
    <section
      id="businesses"
      dir={dir}
      className="bg-site-bg"
      style={{
        "--g": "clamp(6px, .71vw, 16px)", // half of the gap between cards
        "paddingTop": "clamp(28px, 3.5vw, 80px)",
        "paddingBottom": "clamp(16px, 1.5vw, 36px)",
      }}
    >
      <div className="relative px-3 lg:px-[2px]">
        {/* arrows */}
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
              className="absolute top-1/2 z-10 -translate-y-1/2 cursor-pointer text-white drop-shadow-[0_1px_4px_rgba(0,0,0,.6)] transition-transform duration-300 hover:scale-125"
              style={{ [side]: edge }}
            >
              <Icon
                strokeWidth={3}
                style={{ width: "clamp(22px,1.25vw,32px)", height: "clamp(22px,1.25vw,32px)" }}
              />
            </button>
          ))}

        {/* viewport: pulled out by --g so the first/last card touch the row edges */}
        <div
          className="touch-pan-y overflow-hidden [--v:1] sm:[--v:2] lg:[--v:3]"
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
              const img = c.image || c.photo || "";
              const name = label(c.name ?? c.title);
              const body = (
                <div className="group relative aspect-[4/3] w-full overflow-hidden bg-site-surface lg:aspect-[1.6]">
                  {img && (
                    <img
                      src={img}
                      alt={name}
                      draggable={false}
                      loading="lazy"
                      className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10" />

                  <div
                    className="absolute inset-x-0 flex flex-col items-center text-center"
                    style={{ bottom: "clamp(12px,.53vw,16px)" }}
                  >
                    <h3
                      className="px-3 font-semibold leading-[1.1] text-white"
                      style={{ fontSize: "clamp(26px,2.75vw,64px)" }}
                    >
                      <RichContent value={name} inline />
                    </h3>
                    <span
                      className="rounded-[4px] bg-site-button font-medium leading-none text-white transition-colors duration-300 group-hover:bg-site-button-hover"
                      style={{
                        marginTop: "clamp(10px,1.15vw,28px)",
                        padding: "clamp(9px,.5vw,12px) clamp(18px,1.1vw,28px)",
                        fontSize: "clamp(14px,.85vw,22px)",
                      }}
                    >
                      {ui("readMore")}
                    </span>
                  </div>
                </div>
              );
              return (
                <div
                  key={`${i}-${c.id}`}
                  className="shrink-0"
                  style={{ width: `${100 / total}%`, paddingInline: "var(--g)" }}
                >
                  {c.href ? (
                    <Link href={c.href} aria-label={name} className="block" draggable={false}>
                      {body}
                    </Link>
                  ) : (
                    body
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* dots */}
        <div
          className="flex justify-center"
          style={{ marginTop: "clamp(12px,1.05vw,26px)", gap: "clamp(2px,.3vw,8px)" }}
        >
          {cards.map((c, i) => (
            <button
              key={c.id}
              type="button"
              aria-label={`${i + 1}`}
              onClick={() => setPos(i)}
              className={`grid cursor-pointer place-items-center rounded-full border transition-colors duration-300 ${
                i === active ? "border-site-accent" : "border-transparent"
              }`}
              style={{ width: "clamp(20px,1.2vw,30px)", height: "clamp(20px,1.2vw,30px)" }}
            >
              <span
                className={`rounded-full transition-colors duration-300 ${i === active ? "bg-site-accent" : "bg-site-text/50"}`}
                style={{ width: "clamp(7px,.47vw,10px)", height: "clamp(7px,.47vw,10px)" }}
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
