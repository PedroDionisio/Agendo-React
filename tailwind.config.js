import defaultTheme from "tailwindcss/defaultTheme";

const token = (name) => `rgb(var(--color-${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ["Instrument Sans", ...defaultTheme.fontFamily.sans],
      },
      colors: {
        canvas: token("canvas"),
        surface: token("surface"),
        ink: token("ink"),
        muted: token("muted"),
        line: token("line"),
        control: token("control"),
        panel: token("panel"),
        accent: {
          DEFAULT: token("accent"),
          hover: token("accent-hover"),
          soft: token("accent-soft"),
        },
        "on-accent": token("on-accent"),
        danger: {
          DEFAULT: token("danger"),
          soft: token("danger-soft"),
          solid: token("danger-solid"),
        },
        success: token("success"),
        warning: {
          DEFAULT: token("warning"),
          soft: token("warning-soft"),
        },
        star: {
          DEFAULT: token("star"),
          line: token("star-line"),
        },
        "on-tag-solid": token("on-tag-solid"),
      },
    },
  },
  plugins: [],
};
