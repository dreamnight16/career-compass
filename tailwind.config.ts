import type { Config } from 'tailwindcss';

/*
 * 数值来自 public/vendor/dndl/css/dndl.css 的 --sys-* / --ref-* 角色。
 * 这里只建立别名，不复制色值；旧 dn-* 类名保留给尚未重写的模块。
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
          teal: 'var(--ref-mint)',
          cyan: 'var(--ref-moe-sky)',
          emerald: 'var(--ref-mint)',
          violet: 'var(--ref-lilac)',
          amber: 'var(--ref-acid)',
          orange: 'var(--ref-coral)',
          steel: 'var(--ref-moe-cream)',
          crimson: 'var(--ref-coral-deep)',
          canvas: 'var(--sys-bg)',
          surface: 'var(--sys-surface)',
          'surface-2': 'var(--sys-surface-2)',
          ink: 'var(--cc-ink)',
          'ink-secondary': 'var(--sys-muted)',
          'ink-muted': 'var(--sys-muted)',
          divider: 'var(--sys-line)',
          'text-primary': 'var(--sys-ink)',
          'text-secondary': 'var(--sys-muted)',
          'on-color': 'var(--ref-ink)',
          'on-ink': 'var(--cc-on-ink)',
          focus: 'var(--sys-focus)',
        },
      },
      fontFamily: {
        sans: ['var(--type-body)'],
        display: ['var(--type-display)'],
        ui: ['var(--type-ui)'],
        mono: ['var(--type-mono)'],
      },
      borderRadius: {
        sm: 'var(--shape-1)',
        DEFAULT: 'var(--shape-2)',
        md: 'var(--shape-2)',
        lg: 'var(--shape-3)',
        xl: 'var(--shape-4)',
        '2xl': 'var(--shape-4)',
        '3xl': 'var(--shape-5)',
        card: 'var(--shape-4)',
        control: 'var(--shape-2)',
        panel: 'var(--shape-4)',
        dialog: 'var(--shape-4)',
      },
      boxShadow: {
        panel: 'none',
        card: 'var(--elev-1)',
        'card-hover': 'var(--elev-2)',
        popover: 'var(--elev-2)',
        dialog: 'var(--shadow-far)',
      },
      transitionDuration: {
        hover: 'var(--dur-effects-default)',
        press: 'var(--dur-spatial-fast)',
        expand: 'var(--dur-spatial-default)',
        page: 'var(--dur-spatial-slow)',
      },
      transitionTimingFunction: {
        'dn-in': 'var(--spring-expressive-default-effects)',
        'dn-out': 'var(--ease-out)',
        'dn-snap': 'var(--spring-expressive-fast-spatial)',
      },
    },
  },
  plugins: [],
};
export default config;
