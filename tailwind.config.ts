import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      colors: {
        border: "hsl(var(--border))",
        hairline: "hsl(var(--hairline))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        "background-darker": "hsl(var(--background-darker))",
        foreground: "hsl(var(--foreground))",
        rail: "hsl(var(--rail))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // ── Surface ladder ──
        surface: {
          0: "hsl(var(--surface-0))",
          1: "hsl(var(--surface-1))",
          2: "hsl(var(--surface-2))",
          3: "hsl(var(--surface-3))",
        },
        // ── Brand pair ──
        "brand-cyan": "hsl(var(--brand-cyan))",
        "brand-violet": "hsl(var(--brand-violet))",
        // ── Semantic ──
        "accent-success": "hsl(var(--accent-success))",
        "accent-warning": "hsl(var(--accent-warning))",
        "accent-danger": "hsl(var(--accent-danger))",
        "accent-info": "hsl(var(--accent-info))",
        // ── The window around Specrails Desktop ──
        app: {
          bg: "hsl(var(--app-bg))",
          chrome: "hsl(var(--app-chrome))",
          card: "hsl(var(--app-card))",
          fg: "hsl(var(--app-fg))",
          muted: "hsl(var(--app-muted))",
          line: "hsl(var(--app-line))",
          primary: "hsl(var(--app-primary))",
          success: "hsl(var(--app-success))",
          // macOS window controls in the title bar
          traffic: { red: "#ff5f57", yellow: "#febc2e", green: "#28c840" },
        },
        // ── The phone around Specrails Companion ──
        companion: {
          bg: "hsl(var(--companion-bg))",
          fg: "hsl(var(--companion-fg))",
          muted: "hsl(var(--companion-muted))",
          bezel: "hsl(var(--companion-bezel))",
          "bezel-edge": "hsl(var(--companion-bezel-edge))",
          island: "hsl(var(--companion-island))",
        },
        // ── Learn films: warm graphite paper, and a felt-tip on it ──
        film: { page: "#131211", end: "#141414", card: "#1c1b19", rule: "#2e2c29", ink: "#ece7df", soft: "#a39d93", pencil: "#e58f65" },
        // ── Deprecated dracula aliases (still referenced widely) ──
        "dracula-bg": "hsl(var(--dracula-bg))",
        "dracula-darker": "hsl(var(--dracula-darker))",
        "dracula-current": "hsl(var(--dracula-current))",
        "dracula-fg": "hsl(var(--dracula-fg))",
        "dracula-comment": "hsl(var(--dracula-comment))",
        "dracula-cyan": "hsl(var(--dracula-cyan))",
        "dracula-green": "hsl(var(--dracula-green))",
        "dracula-orange": "hsl(var(--dracula-orange))",
        "dracula-pink": "hsl(var(--dracula-pink))",
        "dracula-purple": "hsl(var(--dracula-purple))",
        "dracula-red": "hsl(var(--dracula-red))",
        "dracula-yellow": "hsl(var(--dracula-yellow))",
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      borderRadius: {
        // Each step reads an override first: the app window sets the Desktop
        // client's own radius scale (6 / 6 / 10 / 14) on it, so the
        // same utilities give the app's corners inside it.
        sm: "var(--app-radius-sm, calc(var(--radius) - 4px))",
        md: "var(--app-radius-md, calc(var(--radius) - 2px))",
        lg: "var(--app-radius-lg, var(--radius))",
        xl: "var(--app-radius-xl, 0.75rem)",
        "2xl": "var(--app-radius-xl, 1rem)",
        "3xl": "var(--app-radius-xl, 1.5rem)",
        card: "var(--radius-card)",
        frame: "var(--radius-frame)",
        pill: "9999px",
      },
      boxShadow: {
        "glow-brand": "var(--glow-brand)",
        "glow-violet": "var(--glow-violet)",
        "glow-elevated": "var(--glow-elevated)",
      },
      backgroundImage: {
        "gradient-brand": "var(--gradient-primary)",
        "gradient-brand-soft": "var(--gradient-brand-soft)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        // Landing stage: the app window comes up into place on load.
        "stage-rise": {
          "0%": { opacity: "0", transform: "translateY(18px) scale(0.985)" },
          "100%": { opacity: "1", transform: "none" },
        },
        // Cloud's figure: the mark crosses a stretch of rail, and what it brings is locked away.
        "rail-run": {
          "0%": { transform: "translateX(-100%)", animationTimingFunction: "cubic-bezier(0.4, 0.2, 0.5, 0.9)" },
          "20%, 100%": { transform: "translateX(100%)" },
        },
        sealed: {
          "0%, 26%, 100%": { opacity: "0.55" },
          "4%, 14%": { opacity: "1" },
        },
        // A film opening its apps.
        "film-wait": { from: { transform: "translateX(0)" }, to: { transform: "translateX(100%)" } },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    require("tailwindcss-animate"),
    // `short:` — a wide but low window (a laptop): the landing stage goes side
    // by side so the app window keeps a window's proportions above the fold.
    // A variant and not a `screens` entry: a raw screen turns off every `max-*`
    // variant. `:root` gives it the weight to win over `lg:` / `xl:`.
    plugin(({ addVariant }) => addVariant("short", "@media (min-width: 1024px) and (max-height: 999px) { :root & }")),
  ],
} satisfies Config;
