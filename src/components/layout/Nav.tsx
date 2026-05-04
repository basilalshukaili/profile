import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { brand, nav } from "@/content/copy";
import { scrollTo } from "@/lib/scroll";
import { useIsAbove } from "@/lib/breakpoints";
import Button from "@/components/ui/Button";

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const isDesktop = useIsAbove("md");
  const rafId = useRef<number | null>(null);
  const ticking = useRef(false);

  // Throttled scroll listener — toggles "scrolled" state when y >= 80.
  useEffect(() => {
    const onScroll = () => {
      if (ticking.current) return;
      ticking.current = true;
      rafId.current = requestAnimationFrame(() => {
        setScrolled(window.scrollY >= 80);
        ticking.current = false;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, []);

  // Close mobile menu when crossing into desktop.
  useEffect(() => {
    if (isDesktop && open) setOpen(false);
  }, [isDesktop, open]);

  // Lock scroll while overlay open.
  useEffect(() => {
    if (open) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [open]);

  const goto = (target: string) => {
    setOpen(false);
    // Defer slightly so the menu closes first if needed.
    requestAnimationFrame(() => scrollTo(target, -64));
  };

  const headerCls = [
    "fixed top-0 left-0 right-0 z-40 transition-all duration-300",
    scrolled
      ? "bg-bone/85 backdrop-blur-md border-b border-ink-100"
      : "bg-transparent border-b border-transparent",
  ].join(" ");

  return (
    <>
      <header className={headerCls}>
        <div className="container-tight flex items-center justify-between h-16 md:h-20">
          {/* Wordmark */}
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              goto("#hero");
            }}
            data-cursor="hover"
            className="font-display text-xl tracking-tighter text-ink-900"
            aria-label={`${brand.name} — home`}
          >
            {brand.name} <span className="text-signal">⟡</span>
          </a>

          {/* Desktop center nav */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-1"
          >
            {nav.map((item) => (
              <button
                key={item.target}
                type="button"
                onClick={() => goto(item.target)}
                data-cursor="hover"
                className="text-sm text-ink-700 hover:text-ink-900 px-3 py-2 transition-colors"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right: desktop CTA / mobile hamburger */}
          <div className="flex items-center">
            <div className="hidden md:block">
              <Button
                variant="primary"
                onClick={() => goto("#contact")}
                aria-label="Start a project"
              >
                Start a project
              </Button>
            </div>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              data-cursor="hover"
              className="md:hidden relative w-10 h-10 inline-flex items-center justify-center text-ink-900"
            >
              <span
                className={[
                  "block absolute left-2 right-2 h-px bg-current transition-transform duration-300",
                  open ? "translate-y-0 rotate-45" : "-translate-y-1.5",
                ].join(" ")}
              />
              <span
                className={[
                  "block absolute left-2 right-2 h-px bg-current transition-transform duration-300",
                  open ? "translate-y-0 -rotate-45" : "translate-y-1.5",
                ].join(" ")}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile overlay */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 0.61, 0.36, 1] }}
            className="fixed inset-0 z-30 bg-bone md:hidden"
          >
            <div className="absolute inset-0 flex flex-col justify-between pt-24 pb-10 px-6">
              <nav
                aria-label="Mobile primary"
                className="flex-1 flex flex-col justify-center gap-6"
              >
                {nav.map((item, i) => (
                  <motion.button
                    key={item.target}
                    type="button"
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: 0.06 * i + 0.05,
                      duration: 0.5,
                      ease: [0.22, 0.61, 0.36, 1],
                    }}
                    onClick={() => goto(item.target)}
                    className="text-left font-display text-display-md text-ink-900 tracking-tightest leading-[0.95]"
                  >
                    {item.label}
                  </motion.button>
                ))}
              </nav>
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.4 }}
                className="flex"
              >
                <Button
                  variant="primary"
                  onClick={() => goto("#contact")}
                  aria-label="Start a project"
                  className="w-full justify-center"
                >
                  Start a project
                </Button>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
