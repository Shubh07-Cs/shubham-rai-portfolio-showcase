/*
 * Tailwind theme (from the Stitch design system).
 * After using new Tailwind classes in a page, rebuild assets/tailwind.css:
 *   npm --prefix tools run build:css
 * (first time on a machine: cd tools, then npm install)
 */
const path = require('path');
const root = path.join(__dirname, '..').replace(/\\/g, '/');

module.exports = {
  content: [root + '/*.html', root + '/assets/projects.js'],
  plugins: [require('@tailwindcss/forms'), require('@tailwindcss/container-queries')],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'void-black': '#070709',
        'on-void-black': '#E5E1E5',
        'dark-primary': '#C6BFFF',
        'dark-on-primary': '#29009F',
        'dark-primary-container': '#8D7FFF',
        'dark-on-primary-container': '#14005E',
        'dark-secondary': '#7BD0FF',
        'dark-on-secondary': '#00354A',
        'dark-secondary-container': '#00A6E0',
        'dark-on-secondary-container': '#00374D',
        'dark-tertiary': '#FFB876',
        'dark-on-tertiary': '#4B2800',
        'dark-tertiary-container': '#D27C18',
        'dark-on-tertiary-container': '#291300',
        'dark-error': '#FFB4AB',
        'dark-on-error': '#690005',
        'dark-error-container': '#93000A',
        'dark-on-error-container': '#FFDAD6',
        'dark-background': '#070709',
        'dark-on-background': '#E5E1E5',
        'dark-surface': '#131316',
        'dark-surface-dim': '#131316',
        'dark-surface-bright': '#39393B',
        'dark-surface-container-lowest': '#0E0E10',
        'dark-surface-container-low': '#1C1B1E',
        'dark-surface-container': '#201F22',
        'dark-surface-container-high': '#2A2A2C',
        'dark-surface-container-highest': '#353437',
        'dark-on-surface': '#E5E1E5',
        'dark-surface-variant': '#474555',
        'dark-on-surface-variant': '#C8C4D7',
        'dark-outline': '#928EA0',
        'dark-outline-variant': '#474555',
        'dark-inverse-surface': '#E5E1E5',
        'dark-inverse-on-surface': '#313033',
        'dark-inverse-primary': '#5844D9',
        'dark-shadow': '#000000',
        'dark-scrim': '#000000',
      },
      borderRadius: {
        'none': '0px', 'xs': '2px', 'sm': '4px', 'DEFAULT': '6px',
        'md': '8px', 'lg': '12px', 'full': '9999px',
      },
      spacing: {
        'gutter-xs': '4px', 'gutter-sm': '8px', 'gutter-md': '16px',
        'gutter-lg': '24px', 'gutter-xl': '32px', 'section': '64px', 'page-margin': '32px',
      },
      fontFamily: {
        'display': ['"Syne"', 'sans-serif'],
        'headline': ['"Syne"', 'sans-serif'],
        'title': ['"Commissioner"', 'sans-serif'],
        'body': ['"Commissioner"', 'sans-serif'],
        'label': ['"Commissioner"', 'sans-serif'],
        'mono': ['"Spline Sans Mono"', 'monospace'],
      },
      fontSize: {
        'display-xl': ['72px', { lineHeight: '74px', letterSpacing: '-2px', fontWeight: '800' }],
        'display-xl-mobile': ['32px', { lineHeight: '36px', letterSpacing: '-0.75px', fontWeight: '800' }],
        'display-lg': ['56px', { lineHeight: '60px', letterSpacing: '-1.5px', fontWeight: '800' }],
        'display-lg-mobile': ['32px', { lineHeight: '36px', letterSpacing: '-0.5px', fontWeight: '800' }],
        'headline-lg': ['36px', { lineHeight: '42px', letterSpacing: '-0.75px', fontWeight: '700' }],
        'headline-lg-mobile': ['24px', { lineHeight: '30px', letterSpacing: '-0.25px', fontWeight: '700' }],
        'headline-md': ['24px', { lineHeight: '30px', letterSpacing: '-0.25px', fontWeight: '700' }],
        'title-lg': ['20px', { lineHeight: '28px', letterSpacing: '-0.1px', fontWeight: '600' }],
        'title-md': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '600' }],
        'body-lg': ['16px', { lineHeight: '26px', letterSpacing: '0px', fontWeight: '400' }],
        'body-md': ['14px', { lineHeight: '22px', letterSpacing: '0px', fontWeight: '400' }],
        'label-lg': ['13px', { lineHeight: '18px', letterSpacing: '0.2px', fontWeight: '500' }],
        'mono-sm': ['11px', { lineHeight: '16px', letterSpacing: '0.8px', fontWeight: '500' }],
        'mono-xs': ['10px', { lineHeight: '14px', letterSpacing: '1.2px', fontWeight: '500' }],
      },
      transitionDuration: {
        'state-change': '120ms', 'text-reveal': '650ms', 'drawer-slide': '420ms', 'camera-glide': '900ms',
      },
      transitionTimingFunction: {
        'state-change': 'cubic-bezier(0.2, 0, 0, 1)',
        'text-reveal': 'cubic-bezier(0.16, 1, 0.3, 1)',
        'drawer-slide': 'cubic-bezier(0.16, 1, 0.3, 1)',
        'camera-glide': 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
};
