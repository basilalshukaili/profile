import { useEffect, useRef } from "react";
import SplitType from "split-type";
import { manifesto } from "@/content/copy";
import { gsap, ScrollTrigger, registerGsap } from "@/lib/gsap";
import { useRevealLines } from "@/lib/reveal";

export default function Manifesto({ className }: { className?: string }) {
  const containerRef = useRevealLines("[data-reveal-lines]", { stagger: 0.1 });
  const wordParaRef = useRef<HTMLParagraphElement | null>(null);

  // Word-by-word fade-in for the second paragraph.
  useEffect(() => {
    registerGsap();
    const el = wordParaRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const split = new SplitType(el, { types: "words" });
      const words = split.words ?? [];
      gsap.set(words, { opacity: 0.15 });
      gsap.to(words, {
        opacity: 1,
        duration: 0.2,
        ease: "power1.out",
        stagger: 0.02,
        scrollTrigger: {
          trigger: el,
          start: "top 80%",
          once: true,
        },
      });
    }, el);

    return () => {
      ctx.revert();
      ScrollTrigger.refresh();
    };
  }, []);

  // Render headline with the word "coordination" italicized.
  const renderHeadline = () => {
    const text = manifesto.headline;
    const target = "coordination";
    const idx = text.indexOf(target);
    if (idx === -1) return text;
    return (
      <>
        {text.slice(0, idx)}
        <em className="italic font-display">{target}</em>
        {text.slice(idx + target.length)}
      </>
    );
  };

  return (
    <section
      id="manifesto"
      ref={containerRef as React.RefObject<HTMLElement>}
      className={[
        "relative py-32 md:py-48",
        className ?? "",
      ].join(" ")}
    >
      <div className="container-tight">
        <div className="relative rounded-3xl bg-bone/70 backdrop-blur-sm p-8 md:p-14 lg:p-20">
          <hr className="hairline mb-12" />
          <p className="label mb-8">{manifesto.eyebrow}</p>

          <h2
            data-reveal-lines
            className="font-display text-display-md lg:text-display-lg text-ink-900 tracking-tightest mb-16 md:mb-20 max-w-[18ch]"
          >
            {renderHeadline()}
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
            <p className="text-ink-500 text-lg leading-relaxed max-w-prose">
              {manifesto.body[0]}
            </p>
            <p
              ref={wordParaRef}
              className="text-ink-500 text-lg leading-relaxed max-w-prose"
            >
              {manifesto.body[1]}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
