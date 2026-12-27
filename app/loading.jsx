// app/loading.jsx — production loader: top progress bar + brand mark. Pure CSS, server component.
const PATHS = [
  "M8 56h48",
  "M14 56V26h14V8h22v48",
  "M36 18h8M36 26h8M36 34h8M36 42h8",
  "M19 34h4M19 42h4",
];

const CSS = `
.ld{--a:var(--color-site-accent,#B8935A);--t:var(--color-site-text,#161616);direction:ltr;position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:var(--color-site-bg,#fff);animation:ld-in .4s ease .15s both}
.ld::before{content:"";position:absolute;left:50%;top:50%;width:min(70vw,440px);aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--a) 14%,transparent),transparent);animation:ld-glow 2.6s ease-in-out infinite}
.ld-top{position:absolute;top:0;left:0;right:0;height:2px;overflow:hidden;background:color-mix(in srgb,var(--t) 8%,transparent)}
.ld-top i{display:block;height:100%;width:40%;background:var(--a);box-shadow:0 0 10px var(--a);animation:ld-bar 1.4s cubic-bezier(.65,0,.35,1) infinite}
.ld-mark{position:relative;width:clamp(76px,7vw,120px);aspect-ratio:1;fill:none;stroke-width:1.6;stroke-linejoin:round}
.ld-ghost{stroke:color-mix(in srgb,var(--t) 16%,transparent)}
.ld-draw{stroke:var(--a);stroke-dasharray:1;stroke-dashoffset:1;animation:ld-draw 2.8s cubic-bezier(.65,0,.35,1) infinite}
@keyframes ld-in{from{opacity:0}to{opacity:1}}
@keyframes ld-bar{from{transform:translateX(-100%)}to{transform:translateX(250%)}}
@keyframes ld-draw{0%{stroke-dashoffset:1;opacity:1}55%,85%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}
@keyframes ld-glow{50%{opacity:.55}}
@media (prefers-reduced-motion:reduce){.ld-top i{animation-duration:2.6s}.ld-draw{animation-duration:5s}.ld::before{animation:none}}
`;

export default function Loading() {
  return (
    <div className="ld" role="status" aria-busy="true" aria-label="Loading">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="ld-top">
        <i />
      </div>
      <svg className="ld-mark" viewBox="0 0 64 64" aria-hidden="true">
        {PATHS.map((d, i) => (
          <path key={`g${i}`} d={d} className="ld-ghost" />
        ))}
        {PATHS.map((d, i) => (
          <path
            key={i}
            d={d}
            pathLength="1"
            className="ld-draw"
            style={{ animationDelay: `${i * 0.18}s` }}
          />
        ))}
      </svg>
    </div>
  );
}
