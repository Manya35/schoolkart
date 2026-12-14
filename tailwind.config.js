/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#29205B", 600: "#342a70", 700: "#211a4a", 900: "#17123a" },
        brand: { DEFAULT: "#6037C7", 50: "#F4F0FF", 100: "#EAE2FF", 200: "#D6C8FF", 400: "#8562DE", 600: "#5130AE", 700: "#432791" },
        lav: "#EAE2FF",
        sun: { DEFAULT: "#F6B93B", 50: "#FFF6E3", 100: "#FDEBC4", 600: "#D99A17" },
        canvas: "#F7F7FB",
        ink: { DEFAULT: "#252438", soft: "#77758A", faint: "#A9A7B8" },
        line: "#E7E5EF",
        ok: { DEFAULT: "#219653", 50: "#E8F6EE" },
        warn: { DEFAULT: "#F2994A", 50: "#FEF1E6" },
        bad: { DEFAULT: "#D64545", 50: "#FCEBEB" },
        info: { DEFAULT: "#2878D0", 50: "#E8F1FB" },
      },
      fontFamily: {
        display: ["Poppins", "Noto Sans Devanagari", "system-ui", "sans-serif"],
        sans: ["Inter", "Noto Sans Devanagari", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(41,32,91,0.06), 0 4px 14px -6px rgba(41,32,91,0.10)",
        lift: "0 10px 30px -10px rgba(41,32,91,0.35)",
        phone: "0 50px 100px -30px rgba(23,18,58,0.55), 0 0 0 1px rgba(255,255,255,0.06) inset",
      },
      keyframes: {
        "sheet-up": { from: { transform: "translateY(100%)" }, to: { transform: "translateY(0)" } },
        "fade-in": { from: { opacity: 0 }, to: { opacity: 1 } },
        "toast-in": { from: { opacity: 0, transform: "translateY(-12px) scale(.97)" }, to: { opacity: 1, transform: "translateY(0) scale(1)" } },
        "pop": { "0%": { transform: "scale(1)" }, "40%": { transform: "scale(1.25)" }, "100%": { transform: "scale(1)" } },
        "draw": { from: { strokeDashoffset: 60 }, to: { strokeDashoffset: 0 } },
        "rise": { from: { opacity: 0, transform: "translateY(14px)" }, to: { opacity: 1, transform: "translateY(0)" } },
      },
      animation: {
        "sheet-up": "sheet-up .32s cubic-bezier(.2,.9,.3,1)",
        "fade-in": "fade-in .2s ease-out",
        "toast-in": "toast-in .28s cubic-bezier(.2,.9,.3,1)",
        pop: "pop .35s ease-out",
        draw: "draw .6s .15s ease-out both",
        rise: "rise .5s cubic-bezier(.2,.9,.3,1) both",
      },
    },
  },
  plugins: [],
};
