import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        black: "#000000",
        deep: "#050705",
        darkGreen: "#071407",
        green: {
          DEFAULT: "#5ce848",
          bright: "#5ce848",
          muted: "#4F7F4F",
        },
        white: "#ecf4ec",
        gray: "#777777",
        // Animation-page tokens (see README "Restyle"): ink/muted/faint
        // are the text greys, toxic is the green accent.
        ink: "#ecf4ec",
        muted: "#97ab9c",
        faint: "#5f7263",
        toxic: {
          DEFAULT: "#5ce848",
          ink: "#06130a",
          disabled: "#33502c",
          "disabled-text": "#a9c4a4",
        },
        rarity: {
          common: "#5ce848",
          rare: "#38b6ff",
          epic: "#b45cff",
          legendary: "#ffc63a",
          mythic: "#ff3b30",
        },
      },
      fontFamily: {
        display: ["var(--font-anton)", "Archivo", "sans-serif"],
        sans: ["var(--font-archivo)", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        mono: ["ui-monospace", "SF Mono", "Menlo", "Consolas", "monospace"],
      },
      backgroundImage: {
        'scanline': 'linear-gradient(to bottom, rgba(255,255,255,0), rgba(255,255,255,0) 50%, rgba(92,232,72,0.02) 50%, rgba(92,232,72,0.02))',
      },
      backgroundSize: {
        'scanline': '100% 4px',
      }
    },
  },
  plugins: [],
};
export default config;
