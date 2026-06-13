import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#08090f",
        panel: "#11131d",
        line: "#25293a",
        accent: "#7dd3fc",
        mint: "#86efac",
        rose: "#fb7185"
      },
      boxShadow: {
        glow: "0 24px 80px rgba(125, 211, 252, 0.16)"
      }
    },
  },
  plugins: [],
};

export default config;
