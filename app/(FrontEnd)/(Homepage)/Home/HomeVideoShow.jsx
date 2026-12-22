// Fullscreen looping hero video. Server component, no JavaScript sent to the browser.
export default function HomeVideoShow({ src = "/videos/home-hero.mp4" }) {
  return (
    <section className="relative h-[100svh] min-h-[560px] w-full overflow-hidden">
      <video
        key={src}
        src={src}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
        className="h-full w-full scale-105 object-cover contrast-[1.03] brightness-[0.92] will-change-transform dark:brightness-[0.82]"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/35 dark:from-[#111214]/85 dark:via-black/20 dark:to-[#111214]/75" />
    </section>
  );
}
