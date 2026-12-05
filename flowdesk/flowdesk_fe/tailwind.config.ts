import type { Config } from "tailwindcss";

/** Màu đọc từ CSS variable dạng "r g b" (assets/css/main.css), hỗ trợ /<alpha>. */
const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

/** Thang 50–950 trỏ về thang trung tính ám rêu (tự đảo chiều khi .dark). */
const neutral = Object.fromEntries(
  [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].map((k) => [
    k,
    v(`fd-n-${k}`),
  ]),
);

/** Thang trạng thái: 50–200 là nền, 300–400 là viền, 500+ là chữ/icon. */
const tone = (name: string) => ({
  50: v(`fd-${name}-bg`),
  100: v(`fd-${name}-bg`),
  200: v(`fd-${name}-bg`),
  300: `rgb(var(--fd-${name}) / 0.35)`,
  400: v(`fd-${name}`),
  500: v(`fd-${name}`),
  600: v(`fd-${name}`),
  700: v(`fd-${name}`),
  800: v(`fd-${name}`),
  900: v(`fd-${name}`),
  950: v(`fd-${name}`),
});

export default {
  content: [
    "./components/**/*.{js,vue,ts}",
    "./layouts/**/*.vue",
    "./pages/**/*.vue",
    "./plugins/**/*.{js,ts}",
    "./app.vue",
    "./error.vue",
  ],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--fd-font-sans)"],
        serif: ["var(--fd-font-serif)"],
      },
      fontSize: {
        "2xs": ["12px", "16px"],
        xs: ["12px", "16px"],
        "13": ["13px", "18px"],
        sm: ["14px", "20px"],
        base: ["16px", "24px"],
        lg: ["20px", "28px"],
        xl: ["20px", "28px"],
        "2xl": ["24px", "32px"],
        "3xl": ["32px", "38px"],
      },
      colors: {
        // Palette cũ được tái ánh xạ sang tông Sage — code cũ tự đổi màu
        slate: neutral,
        gray: neutral,
        surface: { 0: v("fd-surface"), ...neutral },
        red: tone("danger"),
        green: tone("success"),
        emerald: tone("success"),
        amber: tone("warning"),
        orange: tone("warning"),
        blue: tone("info"),
        sky: tone("info"),

        fd: {
          bg: v("fd-bg"),
          surface: v("fd-surface"),
          subtle: v("fd-surface-subtle"),
          sunken: v("fd-surface-sunken"),
          "sage-200": v("fd-sage-200"),
          "sage-300": v("fd-sage-300"),
          primary: v("fd-primary"),
          "primary-hover": v("fd-primary-hover"),
          "primary-pressed": v("fd-primary-pressed"),
          "primary-soft": v("fd-primary-soft"),
          "on-primary": v("fd-on-primary"),
          ink: v("fd-ink"),
          "ink-2": v("fd-ink-secondary"),
          muted: v("fd-ink-muted"),
          disabled: v("fd-ink-disabled"),
          border: v("fd-border"),
          "border-strong": v("fd-border-strong"),
          success: v("fd-success"),
          "success-bg": v("fd-success-bg"),
          warning: v("fd-warning"),
          "warning-bg": v("fd-warning-bg"),
          danger: v("fd-danger"),
          "danger-bg": v("fd-danger-bg"),
          info: v("fd-info"),
          "info-bg": v("fd-info-bg"),
          champagne: v("fd-champagne"),
          "champagne-ink": v("fd-champagne-ink"),
          "champagne-bg": v("fd-champagne-bg"),
        },
      },
      borderRadius: {
        "fd-sm": "var(--fd-radius-sm)",
        "fd-md": "var(--fd-radius-md)",
        "fd-lg": "var(--fd-radius-lg)",
        "fd-xl": "var(--fd-radius-xl)",
      },
      boxShadow: {
        "fd-sm": "var(--fd-shadow-sm)",
        "fd-md": "var(--fd-shadow-md)",
        "fd-lg": "var(--fd-shadow-lg)",
        // giữ tên cũ để code cũ không vỡ
        fd: "var(--fd-shadow-md)",
        "fd-card": "var(--fd-shadow-sm)",
      },
      transitionTimingFunction: {
        fd: "cubic-bezier(.2,0,0,1)",
      },
      transitionDuration: {
        fast: "150ms",
        base: "220ms",
      },
    },
  },
  plugins: [],
} satisfies Config;
