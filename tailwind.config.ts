import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          1200: "#050508",
          900: "#0b0b0f",
          800: "#12121a",
          700: "#1b1b24"
        },
        ember: {
          500: "#ff6b35",
          600: "#f35f2f"
        },
        breeze: {
          50: "#f6f9fb",
          200: "#d8e3ea",
          400: "#8fa7b8"
        }
      },
      fontFamily: {
        display: ["\"Space Grotesk\"", "ui-sans-serif", "system-ui"],
        body: ["\"Sora\"", "ui-sans-serif", "system-ui"]
      }
    }
  },
  plugins: []
};

export default config;
