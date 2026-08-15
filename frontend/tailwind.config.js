/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Base surfaces — deep graphite, not pure black, so elevation reads clearly
        canvas: "#0B0D10",
        surface: "#12151A",
        "surface-raised": "#181C23",
        border: "#242933",
        "border-subtle": "#1B1F27",

        // Signal accent: a scanning-line cyan, evokes oscilloscope/schematic
        // readouts rather than a generic brand color.
        signal: {
          DEFAULT: "#3DDC97",
          dim: "#2AA876",
          glow: "#7FFFD4",
        },

        // Confidence-tier colors — used consistently everywhere a Detection renders
        tier: {
          verified: "#3DDC97",
          high: "#5EA8FF",
          estimated: "#E8B54B",
          unknown: "#5B6470",
        },

        ink: {
          primary: "#EDEFF2",
          secondary: "#9AA3AF",
          muted: "#5B6470",
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "system-ui", "sans-serif"],
        body: ["'Inter'", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "monospace"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(61,220,151,0.25), 0 0 24px rgba(61,220,151,0.08)",
      },
      backgroundImage: {
        grid: "linear-gradient(rgba(61,220,151,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(61,220,151,0.04) 1px, transparent 1px)",
      },
      backgroundSize: {
        grid: "24px 24px",
      },
    },
  },
  plugins: [],
};
