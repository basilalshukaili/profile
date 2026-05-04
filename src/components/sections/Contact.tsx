import { useEffect, useRef, useState } from "react";
import { brand, contact } from "@/content/copy";
import { useRevealLines, useFadeUp } from "@/lib/reveal";

function splitAroundWord(line: string, word: string) {
  const idx = line.toLowerCase().indexOf(word.toLowerCase());
  if (idx === -1) return { before: line, hit: "", after: "" };
  return {
    before: line.slice(0, idx),
    hit: line.slice(idx, idx + word.length),
    after: line.slice(idx + word.length),
  };
}

export default function Contact() {
  const linesRef = useRevealLines("[data-reveal-lines]", { stagger: 0.12 });
  const fadeRef = useFadeUp("[data-reveal]");

  const setRefs = (node: HTMLElement | null) => {
    (linesRef as { current: HTMLElement | null }).current = node;
    (fadeRef as { current: HTMLElement | null }).current = node;
  };

  const line1 = contact.headline[0];
  const line2 = contact.headline[1];
  const { before, hit, after } = splitAroundWord(line2, "redesign");

  // Email copy affordance
  const [copied, setCopied] = useState(false);
  const [hovering, setHovering] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const handleCopyEmail = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    // Allow native mailto on modifier keys, otherwise copy.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    try {
      await navigator.clipboard.writeText(brand.email);
      setCopied(true);
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Fallback: open mailto if clipboard not available.
      window.location.href = `mailto:${brand.email}`;
    }
  };

  return (
    <section
      id="contact"
      ref={setRefs}
      className="relative py-32 md:py-48 bg-bone"
    >
      <div className="container-tight">
        <p className="label" data-reveal>
          {contact.eyebrow}
        </p>

        <div className="mt-10 md:mt-14">
          <h2
            data-reveal-lines
            className="font-display text-display-lg md:text-display-xl text-ink-900 tracking-tightest leading-[0.92]"
          >
            {line1}
          </h2>
          <h2
            data-reveal-lines
            className="font-display text-display-lg md:text-display-xl text-ink-900 tracking-tightest leading-[0.92]"
          >
            {before}
            <em className="italic">{hit || "redesign"}</em>
            {after}
          </h2>
        </div>

        {/* Three-block grid */}
        <div className="mt-20 md:mt-28 grid grid-cols-1 md:grid-cols-3 gap-px bg-ink-100 border border-ink-100">
          {/* Email */}
          <div
            className="bg-bone p-8 flex flex-col gap-3 relative"
            data-reveal
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={() => setHovering(false)}
          >
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-300">
              Email
            </span>
            <a
              href={`mailto:${brand.email}`}
              onClick={handleCopyEmail}
              data-cursor="hover"
              className="font-display text-2xl text-ink-900 hover:text-signal transition-colors break-words"
            >
              {brand.email}
            </a>
            <span
              aria-live="polite"
              className={[
                "font-mono text-[11px] uppercase tracking-[0.18em] transition-opacity duration-200",
                copied
                  ? "opacity-100 text-signal"
                  : hovering
                  ? "opacity-100 text-ink-300"
                  : "opacity-0 text-ink-300",
              ].join(" ")}
            >
              {copied ? "copied ✓" : "click to copy"}
            </span>
          </div>

          {/* Phone */}
          <div className="bg-bone p-8 flex flex-col gap-3" data-reveal>
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-300">
              Phone
            </span>
            <a
              href={`tel:${brand.phoneTel}`}
              data-cursor="hover"
              className="font-display text-2xl text-ink-900 hover:text-signal transition-colors"
            >
              {brand.phoneDisplay}
            </a>
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-300 opacity-0">
              spacer
            </span>
          </div>

          {/* Response time */}
          <div className="bg-bone p-8 flex flex-col gap-3" data-reveal>
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-300">
              Response time
            </span>
            <p className="font-display text-2xl text-ink-900">
              {contact.responseTime}
            </p>
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-300 opacity-0">
              spacer
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
