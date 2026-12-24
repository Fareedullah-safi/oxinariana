"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useInView } from "framer-motion";
import { useSite } from "@/app/components/site/SiteProvider";
import RichContent from "@/app/components/RichContent";

const GOLD = "#FBC459";

// "300+" -> { to: 300, prefix: "", suffix: "+" }
function parse(c) {
  const raw = String(c.value ?? c.number ?? c.count ?? c.stat ?? "").trim();
  const m = raw.match(/^(\D*)(\d[\d,.]*)(.*)$/);
  if (!m) return { text: raw };
  return {
    prefix: m[1],
    to: parseFloat(m[2].replace(/,/g, "")) || 0,
    suffix: c.suffix ?? m[3],
  };
}

function Counter({ to, prefix = "", suffix = "", run }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!run) return;
    const a = animate(0, to, {
      duration: 2,
      ease: "easeOut",
      onUpdate: (x) => setV(Math.round(x)),
    });
    return () => a.stop();
  }, [run, to]);
  return (
    <span dir="ltr" className="tabular-nums">
      {prefix}
      {v}
      {suffix}
    </span>
  );
}

export default function Numbers({ content = {}, cards = [] }) {
  const { t, dir } = useSite();
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -20% 0px" });

  if (!cards.length) return null;

  const label = (x) => (typeof x === "string" ? x : t(x) || "");
  const bg = content.background;

  return (
    <section
      id="numbers"
      ref={ref}
      dir={dir}
      className="bg-site-bg"
      style={{
        paddingTop: "clamp(40px, 5.1vw, 97px)",
        paddingBottom: "clamp(40px, 5.1vw, 97px)",
      }}
    >
      <div
        className="relative overflow-hidden bg-site-surface"
        style={{
          marginInline: "clamp(16px, 6.48vw, 160px)",
          height: "clamp(320px, 31.5vw, 640px)",
        }}
      >
        {bg && (
          <img
            src={bg}
            alt=""
            loading="lazy"
            draggable={false}
            className="absolute inset-0 size-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-black/40" />

        <div
          className="relative grid h-full items-center text-center"
          style={{ gridTemplateColumns: `repeat(${cards.length}, minmax(0, 1fr))` }}
        >
          {cards.map((c) => {
            const p = parse(c);
            const name = label(c.label ?? c.title ?? c.name ?? c.text);
            return (
              <div key={c.id} className="px-2">
                <div
                  className="font-bold leading-none"
                  style={{ color: GOLD, fontSize: "clamp(40px, 5.48vw, 120px)" }}
                >
                  {p.to === undefined ? p.text : <Counter {...p} run={seen} />}
                </div>
                <div
                  className="font-bold uppercase leading-none text-white"
                  style={{
                    marginTop: "clamp(8px, 1.15vw, 24px)",
                    fontSize: "clamp(13px, 2vw, 44px)",
                  }}
                >
                  <RichContent value={name} inline />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
