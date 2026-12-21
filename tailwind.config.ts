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
        // ── Specrails Desktop replica (interactive demos) ──
        app: {
          bg: "hsl(var(--app-bg))",
          chrome: "hsl(var(--app-chrome))",
          sidebar: "hsl(var(--app-sidebar))",
          card: "hsl(var(--app-card))",
          surface: "hsl(var(--app-surface))",
          fg: "hsl(var(--app-fg))",
          muted: "hsl(var(--app-muted))",
          soft: "hsl(var(--app-soft))",
          line: "hsl(var(--app-line))",
          primary: "hsl(var(--app-primary))",
          intent: "hsl(var(--app-intent))",
          success: "hsl(var(--app-success))",
          info: "hsl(var(--app-info))",
          warning: "hsl(var(--app-warning))",
          danger: "hsl(var(--app-danger))",
          review: "hsl(var(--app-review))",
          violet: "hsl(var(--app-violet))",
          chart: "hsl(var(--app-chart))",
          highlight: "hsl(var(--app-highlight))",
          segment: "hsl(var(--app-segment))",
          claude: "hsl(var(--app-claude))",
          high: "hsl(var(--app-high))",
          // macOS window controls in the replica title bar
          traffic: { red: "#ff5f57", yellow: "#febc2e", green: "#28c840" },
        },
        // ── Specrails Companion replica (phone demo) ──
        companion: {
          bg: "hsl(var(--companion-bg))",
          surface: "hsl(var(--companion-surface))",
          "surface-alt": "hsl(var(--companion-surface-alt))",
          primary: "hsl(var(--companion-primary))",
          "on-primary": "hsl(var(--companion-on-primary))",
          "on-danger": "hsl(var(--companion-on-danger))",
          "bg-deep": "hsl(var(--companion-bg-deep))",
          mark: "hsl(var(--companion-mark))",
          secondary: "hsl(var(--companion-secondary))",
          success: "hsl(var(--companion-success))",
          warning: "hsl(var(--companion-warning))",
          danger: "hsl(var(--companion-danger))",
          info: "hsl(var(--companion-info))",
          fg: "hsl(var(--companion-fg))",
          muted: "hsl(var(--companion-muted))",
          border: "hsl(var(--companion-border))",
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
        // Each step reads an override first: the app replicas set the Desktop
        // client's own radius scale (6 / 6 / 10 / 14) on their window, so the
        // same utilities give the app's corners inside a replica.
        sm: "var(--replica-radius-sm, calc(var(--radius) - 4px))",
        md: "var(--replica-radius-md, calc(var(--radius) - 2px))",
        lg: "var(--replica-radius-lg, var(--radius))",
        xl: "var(--replica-radius-xl, 0.75rem)",
        "2xl": "var(--replica-radius-xl, 1rem)",
        "3xl": "var(--replica-radius-xl, 1.5rem)",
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
        "section-nav-up": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-2px)" },
        },
        "section-nav-down": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(2px)" },
        },
        // Landing stage: the app window comes up into place on load.
        "stage-rise": {
          "0%": { opacity: "0", transform: "translateY(18px) scale(0.985)" },
          "100%": { opacity: "1", transform: "none" },
        },
        // Desktop `lamp-ring`: the soft 2s ring of a live status lamp.
        "lamp-ring": {
          "0%": { opacity: "0.5", transform: "scale(1)" },
          "70%, 100%": { opacity: "0", transform: "scale(2.2)" },
        },
        // Desktop `rail-travel`: the pill fades in and travels the line (container-relative).
        "rail-travel": {
          "0%": { transform: "translateX(0)", opacity: "0" },
          "12%": { opacity: "1" },
          "100%": { transform: "translateX(calc(100cqw - 2rem))", opacity: "1" },
        },
        // Desktop `mark-travel` / `mark-arrive`: the arrow cut runs through the pill
        // (viewBox units), leaves right, re-enters left and settles: no seam.
        "mark-travel": {
          "0%": { transform: "translateX(0)", animationTimingFunction: "cubic-bezier(0.6, 0, 1, 0.5)" },
          "30%": { transform: "translateX(230px)", animationTimingFunction: "steps(1, end)" },
          "30.01%": { transform: "translateX(-280px)", animationTimingFunction: "cubic-bezier(0, 0.5, 0.35, 1)" },
          "62%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(0)" },
        },
        "mark-arrive": {
          "0%": { transform: "translateX(-280px)" },
          "100%": { transform: "translateX(0)" },
        },
        // Companion replica: a short "haptic" nudge when a notification lands.
        "companion-buzz": {
          "0%, 100%": { transform: "translateX(0)" },
          "20%": { transform: "translateX(-2px) rotate(-0.3deg)" },
          "40%": { transform: "translateX(2px) rotate(0.3deg)" },
          "60%": { transform: "translateX(-1.5px)" },
          "80%": { transform: "translateX(1px)" },
        },
        // Companion replica: the QR viewfinder's scan line.
        "companion-scan": {
          "0%": { top: "10%" },
          "100%": { top: "86%" },
        },
      },
      animation: {
        "companion-buzz": "companion-buzz 0.42s ease-in-out",
        "companion-scan": "companion-scan 1.6s ease-in-out infinite alternate",
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "section-nav-up": "section-nav-up 1.5s ease-in-out infinite",
        "section-nav-down": "section-nav-down 1.5s ease-in-out infinite",
      },
    },
  },
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  plugins: [
    require("tailwindcss-animate"),
    // `short:` — a wide but low window (a laptop): the landing stage goes side
    // by side so the app replica keeps a window's proportions above the fold.
    // A variant and not a `screens` entry: a raw screen turns off every `max-*`
    // variant. `:root` gives it the weight to win over `lg:` / `xl:`.
    plugin(({ addVariant }) => addVariant("short", "@media (min-width: 1024px) and (max-height: 999px) { :root & }")),
  ],
} satisfies Config;
