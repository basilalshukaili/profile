import { brand, footerCopy, nav } from "@/content/copy";
import { useRevealLines } from "@/lib/reveal";
import { scrollTo } from "@/lib/scroll";

const DOT_COUNT = 80;
// Wave duration in seconds; one dot lights ~ duration / count, with overlap.
const WAVE_DURATION = 6;

export default function Footer() {
  const linesRef = useRevealLines("[data-reveal-lines]", { stagger: 0.08 });

  const setRefs = (node: HTMLElement | null) => {
    (linesRef as { current: HTMLElement | null }).current = node;
  };

  const handleNav = (target: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    scrollTo(target, -64);
  };

  return (
    <footer
      ref={setRefs}
      className="relative bg-ink-900 text-bone py-24 md:py-32 overflow-hidden"
    >
      <div className="container-tight">
        {/* Giant closer */}
        <h2
          data-reveal-lines
          className="font-display tracking-tightest leading-[0.85]"
          style={{ fontSize: "clamp(3rem, 12vw, 12rem)" }}
        >
          {footerCopy.big}
        </h2>

        {/* 3-column meta row */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* Contact */}
          <div className="flex flex-col gap-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-bone/40">
              Contact
            </span>
            <a
              href={`mailto:${brand.email}`}
              data-cursor="hover"
              className="text-bone hover:text-signal transition-colors text-sm"
            >
              {brand.email}
            </a>
            <a
              href={`tel:${brand.phoneTel}`}
              data-cursor="hover"
              className="text-bone hover:text-signal transition-colors text-sm"
            >
              {brand.phoneDisplay}
            </a>
          </div>

          {/* Index */}
          <div className="flex flex-col gap-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-bone/40">
              Index
            </span>
            {nav.map((item) => (
              <a
                key={item.target}
                href={item.target}
                onClick={handleNav(item.target)}
                data-cursor="hover"
                className="text-bone hover:text-signal transition-colors text-sm"
              >
                {item.label}
              </a>
            ))}
          </div>

          {/* Crafted */}
          <div className="flex flex-col gap-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-bone/40">
              Crafted
            </span>
            <p className="text-bone/80 text-sm">
              Vite · React · Three.js · GSAP
            </p>
          </div>
        </div>

        {/* Bottom row */}
        <div className="mt-16 pt-10 border-t border-bone/10 flex flex-col md:flex-row justify-between gap-4 md:gap-8">
          <p className="font-mono text-bone/40 text-xs">{footerCopy.meta}</p>
          <p className="font-mono text-bone/40 text-xs">{brand.location}</p>
        </div>

        {/* Wave dots */}
        <div className="mt-12 flex gap-2 justify-between">
          {Array.from({ length: DOT_COUNT }).map((_, i) => {
            const delay =
              ((i / DOT_COUNT) * WAVE_DURATION).toFixed(3) + "s";
            return (
              <span
                key={i}
                aria-hidden="true"
                className="footer-dot block w-1 h-1 rounded-full bg-bone/20"
                style={{ animationDelay: delay }}
              />
            );
          })}
        </div>
      </div>

      {/* Local CSS for the wave animation. */}
      <style>{`
        @keyframes footerDotWave {
          0%, 100% { background-color: rgba(239, 234, 226, 0.2); transform: scale(1); }
          8%       { background-color: rgb(255, 75, 31); transform: scale(1.6); }
          20%      { background-color: rgba(239, 234, 226, 0.2); transform: scale(1); }
        }
        .footer-dot {
          animation: footerDotWave ${WAVE_DURATION}s linear infinite;
        }
      `}</style>
    </footer>
  );
}
