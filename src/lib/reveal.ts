import { useEffect, useRef } from "react";
import SplitType from "split-type";
import { gsap, ScrollTrigger, registerGsap } from "./gsap";

export function useRevealLines(
  selector: string = "[data-reveal-lines]",
  options: { stagger?: number; duration?: number; trigger?: string; start?: string } = {}
) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    registerGsap();
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      const targets = ref.current!.querySelectorAll<HTMLElement>(selector);
      targets.forEach((el) => {
        const split = new SplitType(el, { types: "lines" });
        const lines = split.lines ?? [];
        lines.forEach((line) => {
          const wrap = document.createElement("span");
          wrap.style.display = "block";
          wrap.style.overflow = "hidden";
          line.parentNode?.insertBefore(wrap, line);
          wrap.appendChild(line);
          (line as HTMLElement).style.display = "inline-block";
          (line as HTMLElement).style.willChange = "transform";
        });

        gsap.from(lines, {
          yPercent: 110,
          duration: options.duration ?? 0.95,
          ease: "expo.out",
          stagger: options.stagger ?? 0.08,
          scrollTrigger: {
            trigger: options.trigger ? ref.current!.querySelector(options.trigger) : el,
            start: options.start ?? "top 85%",
            once: true,
          },
        });

        el.setAttribute("data-reveal-ready", "true");
      });
    }, ref);

    return () => {
      ctx.revert();
    };
  }, [selector, options.stagger, options.duration, options.trigger, options.start]);

  return ref;
}

export function useFadeUp(
  selector: string = "[data-reveal]",
  options: { stagger?: number; duration?: number; start?: string } = {}
) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    registerGsap();
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      const targets = ref.current!.querySelectorAll<HTMLElement>(selector);
      targets.forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: options.duration ?? 0.8,
          ease: "expo.out",
          scrollTrigger: {
            trigger: el,
            start: options.start ?? "top 85%",
            once: true,
          },
        });
        el.setAttribute("data-reveal-ready", "true");
      });
    }, ref);

    return () => ctx.revert();
  }, [selector, options.stagger, options.duration, options.start]);

  return ref;
}
