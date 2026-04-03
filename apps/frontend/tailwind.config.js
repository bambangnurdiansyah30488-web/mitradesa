/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg:      "#0A0A0A", // Industrial Deep Black
        card:    "#111111", // Card Black
        border:  "#1F1F1F", // Subtle Border
        primary: "#FF7F11", // Mitra Orange
        secondary: "#ACBFA4", // Sage (Tactical)
        accent:  "#22C55E", // Success Green
        text:    "#FFFFFF", // Contrast White
        muted:   "#888888", // Gray Text
      },
      borderRadius: {
        none: "0px",
        DEFAULT: "0px",
        'button': "0px",
      },
      spacing: {
        base: "8px",
        'grid': '20px',
        'safe': '5%',
      },
      backgroundImage: {
        'grid-pattern': 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.05) 1px, transparent 0)',
        'scanline': 'linear-gradient(to bottom, transparent 50%, rgba(0,0,0,0.1) 51%, transparent 51%)',
      },
      transitionTimingFunction: {
        'spring': 'cubic-bezier(0.43, 0.13, 0.23, 0.96)',
        'expo-in': 'cubic-bezier(0.19, 1, 0.22, 1)',
        'industrial': 'cubic-bezier(0.8, 0, 0.2, 1)',
      },
      transitionDuration: {
        '450': '450ms',
      },
      keyframes: {
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      },
      animation: {
        shimmer: 'shimmer 2s infinite',
        float: 'float 3s ease-in-out infinite',
      }
    },
  },
  plugins: [],
};
