/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./templates/**/*.html",
    "./frontend/src/**/*.ts",
    "./frontend/src/**/*.css"
  ],
  theme: {
    extend: {
      colors: {
        "bg-page": "#EEF0F3",
        "bg-surface": "#FFFFFF",
        "bg-sidebar": "#F7F8FA",
        "border": "#E5E7EB",
        "text-primary": "#111827",
        "text-secondary": "#6B7280",
        "brand-green": "#2E9E52",
        "status-occupied-bg": "#DDF3E4",
        "status-occupied-text": "#23783F",
        "status-vacant-bg": "#FCEBC8",
        "status-vacant-text": "#B26A0B",
        "btn-dark": "#1F2023",
        "btn-dark-hover": "#000000",
        "ring-track": "#E5E7EB"
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "sans-serif"]
      },
      borderRadius: {
        "frame": "20px",
        "card": "14px",
        "control": "10px",
        "thumb": "10px",
        "pill": "999px"
      },
      fontSize: {
        "title": ["28px", { lineHeight: "1.2", fontWeight: "600" }],
        "row-name": ["15px", { lineHeight: "1.4", fontWeight: "600" }],
        "body": ["14px", { lineHeight: "1.5" }],
        "table-head": ["13px", { lineHeight: "1.4", fontWeight: "500" }],
        "label": ["11px", { lineHeight: "1.4", fontWeight: "600", letterSpacing: "0.04em" }]
      },
      spacing: {
        "frame": "24px",
        "sidebar": "264px",
        "row-h": "76px",
        "thumb": "48px"
      },
      boxShadow: {
        "frame": "0 1px 2px rgba(16,24,40,.04), 0 8px 24px rgba(16,24,40,.06)"
      }
    }
  },
  plugins: []
};
