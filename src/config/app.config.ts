// ============================================================================
// KitForge Configuration
// To change the product name or defaults across the entire app, update this file.
// ============================================================================

export const APP_CONFIG = {
  name: "KitForge",
  tagline: "Private Career Digital Product Generator",
  description:
    "AI-powered workspace for engineering, career, and interview digital products, ready for Topmate export.",
  author: "KitForge Studio",
  version: "1.0.0",

  // Allowed fill-in placeholder tokens in customer templates that DO NOT block export.
  // Any token not in this allowlist (e.g. [VERIFY] or generic [PLACEHOLDER]) strictly blocks export.
  allowlistedTokens: [
    "[metric]",
    "[action]",
    "[tool]",
    "[company]",
    "[role]",
    "[X%]",
    "[project_name]",
    "[tech_stack]",
    "[duration]",
    "[number]",
    "[amount]",
    "[team_size]",
    "[skill]",
    "[domain]",
    "[frequency]",
  ],

  // Default generation settings
  defaults: {
    language: "Simple Indian English",
    accentColor: "#4f46e5", // Indigo-600
    theme: "modern", // "modern" | "executive" | "tech"
    model: "gemini-2.5-flash",
  },

  // Document themes for PDF export
  themes: [
    {
      id: "modern",
      name: "Modern Minimal",
      fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
      primaryColor: "#2563eb",
      accentColor: "#3b82f6",
      bgClass: "bg-white",
      textClass: "text-slate-800",
      headerBorder: "border-blue-600",
    },
    {
      id: "executive",
      name: "Executive Serif",
      fontFamily: "Georgia, Cambria, 'Times New Roman', serif",
      primaryColor: "#0f172a",
      accentColor: "#b45309",
      bgClass: "bg-[#fcfbf9]",
      textClass: "text-slate-900",
      headerBorder: "border-amber-700",
    },
    {
      id: "tech",
      name: "Tech Slate",
      fontFamily: "'JetBrains Mono', Menlo, Monaco, Courier, monospace",
      primaryColor: "#0f172a",
      accentColor: "#059669",
      bgClass: "bg-slate-50",
      textClass: "text-slate-900",
      headerBorder: "border-emerald-600",
    },
  ],
} as const;

export type AppConfig = typeof APP_CONFIG;
