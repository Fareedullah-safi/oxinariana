"use client";

import { useState } from "react";
import { FaPlay } from "react-icons/fa6";
import RichContent from "@/app/components/RichContent";
import { useSite } from "@/app/components/site/SiteProvider";

/* works with watch?v=, youtu.be/, /embed/, /shorts/, /live/ links */
function youtubeId(url) {
  const m = String(url || "").match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/
  );
  return m ? m[1] : "";
}

export default function Accomplishment({ content }) {
  const { t } = useSite();
  const [playing, setPlaying] = useState(false);
  const [fallback, setFallback] = useState(false);

  const id = youtubeId(content.youtube);
  if (!id) return null;

  const poster =
    content.cover || `https://i.ytimg.com/vi/${id}/${fallback ? "hqdefault" : "maxresdefault"}.jpg`;

  return (
    <section id="accomplishment" className="py-12 sm:py-16">
      <RichContent
        as="h2"
        inline
        value={t(content.title)}
        className="px-6 text-center text-3xl font-bold sm:text-5xl"
      />

      <div className="mx-auto mt-8 max-w-[1700px] px-4 sm:px-10 lg:px-20">
        <div className="relative aspect-video w-full overflow-hidden bg-black">
          {playing ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`}
              title="YouTube video"
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              className="absolute inset-0 size-full border-0"
            />
          ) : (
            <button
              type="button"
              aria-label="Play video"
              onClick={() => setPlaying(true)}
              className="group absolute inset-0 cursor-pointer"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={poster}
                alt=""
                loading="lazy"
                onError={() => setFallback(true)}
                className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
              />
              <span className="absolute inset-0 bg-black/20" />
              <span className="absolute left-1/2 top-1/2 grid h-14 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-2xl bg-[#FF0000] text-2xl text-white transition-transform group-hover:scale-110">
                <FaPlay className="ms-0.5" />
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
