import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#FAF8F5",
        foreground: "#1A1A1A",
        card: "#FFFFFF",
        "card-foreground": "#1A1A1A",
        primary: "#000000",
        "primary-foreground": "#FFFFFF",
        secondary: "#F5F0EB",
        "secondary-foreground": "#1A1A1A",
        muted: "#F5F0EB",
        "muted-foreground": "#8A8A8A",
        accent: "#C8A96E",
        "accent-foreground": "#FFFFFF",
        destructive: "#C44536",
        "destructive-foreground": "#FFFFFF",
        border: "#E8E4DF",
        input: "#E8E4DF",
        ring: "#C8A96E",
        success: "#2D5A3D",
        warning: "#D4A017",
      },
      fontFamily: {
        serif: ["Playfair Display", "Georgia", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      maxWidth: {
        content: "1400px",
      },
    },
  },
  plugins: [],
};

export default config;
