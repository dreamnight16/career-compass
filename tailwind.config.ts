import type { Config } from 'tailwindcss';

/*
 * DNDL 3.0（Precision Paper）角色映射。
 * 数值一律来自 public/vendor/dndl3/tokens.css；本文件只建别名，不复制色值。
 */
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        card: { DEFAULT: 'var(--card)', foreground: 'var(--card-foreground)' },
        popover: { DEFAULT: 'var(--popover)', foreground: 'var(--popover-foreground)' },
        primary: { DEFAULT: 'var(--primary)', foreground: 'var(--primary-foreground)' },
        secondary: { DEFAULT: 'var(--secondary)', foreground: 'var(--secondary-foreground)' },
        muted: { DEFAULT: 'var(--muted)', foreground: 'var(--muted-foreground)' },
        accent: { DEFAULT: 'var(--accent)', foreground: 'var(--accent-foreground)' },
        destructive: { DEFAULT: 'var(--destructive)', foreground: 'var(--destructive-foreground)' },
        border: 'var(--border)',
        input: 'var(--input)',
        ring: 'var(--ring)',
        sidebar: {
          background: 'var(--sidebar-background)',
          foreground: 'var(--sidebar-foreground)',
          primary: 'var(--sidebar-primary)',
          'primary-foreground': 'var(--sidebar-primary-foreground)',
          accent: 'var(--sidebar-accent)',
          'accent-foreground': 'var(--sidebar-accent-foreground)',
          border: 'var(--sidebar-border)',
          ring: 'var(--sidebar-ring)',
        },
        dn: {
          teal: 'var(--d3-accent-1)',
          cyan: 'var(--d3-accent-2)',
          emerald: 'var(--d3-accent-3)',
          violet: 'var(--d3-accent-4)',
          amber: 'var(--d3-accent-5)',
          orange: 'var(--d3-accent-6)',
          steel: 'var(--d3-accent-7)',
          crimson: 'var(--d3-accent-8)',
          canvas: 'var(--d3-canvas)',
          surface: 'var(--d3-surface)',
          'surface-2': 'var(--d3-surface-sunken)',
          ink: 'var(--d3-ink)',
          'ink-secondary': 'var(--d3-ink-2)',
          'ink-muted': 'var(--d3-ink-3)',
          divider: 'var(--d3-line)',
          'text-primary': 'var(--d3-ink)',
          'text-secondary': 'var(--d3-ink-2)',
          'on-color': 'var(--d3-on-signal)',
          'on-ink': 'var(--d3-on-ink)',
          focus: 'var(--d3-focus)',
        },
      },
      fontFamily: {
        sans: ['var(--d3-font-sans)'],
        display: ['var(--d3-font-display)'],
        ui: ['var(--d3-font-narrow)'],
        mono: ['var(--d3-font-mono)'],
      },
      borderRadius: {
        sm: '0',
        DEFAULT: '0',
        md: '0',
        lg: '0',
        xl: '0',
        '2xl': '0',
        '3xl': '0',
        card: '0',
        control: '0',
        panel: '0',
        dialog: '0',
      },
      boxShadow: {
        panel: 'none',
        card: 'var(--d3-shadow-1)',
        'card-hover': 'var(--d3-shadow-2)',
        popover: 'var(--d3-shadow-2)',
        dialog: 'var(--d3-shadow-3)',
      },
      transitionDuration: {
        hover: 'var(--d3-dur-3)',
        press: 'var(--d3-dur-1)',
        expand: 'var(--d3-dur-4)',
        page: 'var(--d3-dur-5)',
      },
      transitionTimingFunction: {
        'dn-in': 'var(--d3-ease-standard)',
        'dn-out': 'var(--d3-ease-exit)',
        'dn-snap': 'var(--d3-ease-emphasis)',
      },
    },
  },
  plugins: [],
};
export default config;
