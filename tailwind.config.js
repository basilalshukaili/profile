/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: "1.25rem", md: "2rem", lg: "3rem" },
    },
    extend: {
      colors: {
        ink: {
          DEFAULT: "#0A0A0B",
          50: "#F5F5F4",
          100: "#E7E7E5",
          200: "#C9C8C5",
          300: "#9A9994",
          400: "#67655F",
          500: "#3F3D38",
          600: "#26241F",
          700: "#15140F",
          800: "#0D0C09",
          900: "#0A0A0B",
        },
        bone: "#EFEAE2",
        cream: "#F4EFE7",
        signal: "#FF4B1F",
        glow: "#7CFFB2",
        plasma: "#7C8BFF",
        amber: "#F5B33D",
      },
      fontFamily: {
        display: ["Fraunces", "Times New Roman", "serif"],
        sans: ["Inter Tight", "Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Menlo", "monospace"],
      },
      fontSize: {
        "display-xl": ["clamp(4rem, 12vw, 14rem)", { lineHeight: "0.9", letterSpacing: "-0.04em" }],
        "display-lg": ["clamp(3rem, 9vw, 9rem)", { lineHeight: "0.92", letterSpacing: "-0.035em" }],
        "display-md": ["clamp(2.25rem, 6vw, 5rem)", { lineHeight: "1", letterSpacing: "-0.03em" }],
      },
      letterSpacing: {
        tightest: "-0.04em",
      },
      animation: {
        "fade-up": "fadeUp .8s cubic-bezier(.22,.61,.36,1) both",
        "marquee": "marquee 38s linear infinite",
      },
      keyframes: {
        fadeUp: {
          from: { opacity: "0", transform: "translateY(28px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
      },
    },
  },
  plugins: [],
};
