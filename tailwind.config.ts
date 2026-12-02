import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: { colors: { ink: "#15243b", navy: "#102b50", accent: "#2463eb", paper: "#f5f7fa" }, boxShadow: { soft: "0 12px 40px rgba(18,38,63,.07)" } } },
  plugins: []
};
export default config;