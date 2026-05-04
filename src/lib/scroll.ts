import Lenis from "lenis";
import { gsap, ScrollTrigger, registerGsap } from "./gsap";

let lenis: Lenis | null = null;

export function initSmoothScroll(): Lenis {
  if (lenis) return lenis;
  registerGsap();

  lenis = new Lenis({
    lerp: 0.085,
    duration: 1.1,
    smoothWheel: true,
    syncTouch: false,
    touchMultiplier: 1,
  });

  lenis.on("scroll", ScrollTrigger.update);

  gsap.ticker.add((time) => {
    lenis?.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  return lenis;
}

export function getLenis(): Lenis | null {
  return lenis;
}

export function scrollTo(target: string | HTMLElement, offset = 0) {
  if (!lenis) return;
  lenis.scrollTo(target, { offset, duration: 1.2 });
}

export function destroyLenis() {
  lenis?.destroy();
  lenis = null;
}
