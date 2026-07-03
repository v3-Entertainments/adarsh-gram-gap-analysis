import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        saffron: "#FF9933",
        navy: "#000080",
        indiagreen: "#138808",
      },
    },
  },
  plugins: [],
};
export default config;
