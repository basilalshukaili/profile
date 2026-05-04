import { motion } from "framer-motion";
import { capabilitiesIntro, capabilities, type Capability } from "@/content/capabilities";
import { useRevealLines } from "@/lib/reveal";
import CapabilityScene, { type CapabilityId } from "@/scenes/CapabilityScene";

type CardProps = {
  capability: Capability;
};

function CapabilityCard({ capability }: CardProps) {
  return (
    <motion.article
      whileHover={{ scale: 1.01 }}
      transition={{ duration: 0.35, ease: [0.22, 0.61, 0.36, 1] }}
      className="group flex flex-col"
    >
      {/* 3D scene */}
      <div className="relative aspect-[4/3] bg-cream rounded-2xl overflow-hidden border border-ink-100 transition-shadow duration-300 group-hover:ring-1 group-hover:ring-ink-200 group-hover:shadow-[0_14px_40px_-20px_rgba(10,10,11,0.18)]">
        <CapabilityScene id={capability.id as CapabilityId} />
      </div>

      {/* Caption block */}
      <div className="mt-6">
        <span className="font-mono text-ink-300 text-xs">{capability.index}</span>
        <h3 className="text-display-md font-display text-ink-900 tracking-tightest mt-2">
          {capability.title}
        </h3>
        <p className="text-ink-900 text-base font-medium mt-2">
          {capability.pitch}
        </p>
      </div>
    </motion.article>
  );
}

export default function Capabilities({ className }: { className?: string }) {
  const headerRef = useRevealLines("[data-reveal-lines]");

  return (
    <section
      id="capabilities"
      className={["relative py-32 md:py-48 bg-bone", className ?? ""].join(" ")}
    >
      <div className="container-tight">
        {/* Header */}
        <div ref={headerRef as React.RefObject<HTMLDivElement>} className="flex flex-col">
          <p className="label">{capabilitiesIntro.eyebrow}</p>
          <h2
            data-reveal-lines
            className="text-display-lg font-display text-ink-900 tracking-tightest mt-4"
          >
            {capabilitiesIntro.headline}
          </h2>
        </div>

        <hr className="hairline my-16 md:my-24" />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {capabilities.map((cap) => (
            <CapabilityCard key={cap.id} capability={cap} />
          ))}
        </div>
      </div>
    </section>
  );
}
