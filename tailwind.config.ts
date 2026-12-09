import type { Config } from "tailwindcss";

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
          highlight: "hsl(var(--app-highlight))",
          rail: "hsl(var(--app-rail))",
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
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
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
        // RailMark `rail-travel`: the pill fades in and glides along the rail.
        // Same glide on the compositor: a track-wide carrier slides, the pill rides at its left.
        "demo-rail-x": {
          "0%": { transform: "translateX(0)", opacity: "0" },
          "12%": { opacity: "1" },
          "100%": { transform: "translateX(calc(100% - 2.5rem))", opacity: "1" },
        },
        "demo-rail": {
          "0%": { left: "0%", opacity: "0" },
          "12%": { opacity: "1" },
          "100%": { left: "calc(100% - 2.5rem)", opacity: "1" },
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
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
