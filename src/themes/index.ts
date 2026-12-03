export interface InvitationTheme {
  readonly id: string;
  readonly name: string;
  readonly pageBg: string;
  readonly surfaceBg: string;
  readonly cardBg: string;
  readonly textPrimary: string;
  readonly textMuted: string;
  readonly accentBg: string;
  readonly accentText: string;
  readonly accentBorder: string;
  readonly badgeBg: string;
  readonly coverGradient: string;
}

const THEMES: Record<string, InvitationTheme> = {
  "cosmic-space": {
    id: "cosmic-space",
    name: "Cosmic Space",
    pageBg: "bg-[#050816]",
    surfaceBg: "bg-slate-950/80",
    cardBg: "bg-slate-950/60 backdrop-blur-xl",
    textPrimary: "text-white",
    textMuted: "text-slate-300",
    accentBg: "bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950",
    accentText: "text-amber-300",
    accentBorder: "border-white/15",
    badgeBg: "bg-white/10",
    coverGradient: "from-[#050816] via-[#0d1536] to-[#17123b]",
  },
  "emerald-gold": {
    id: "emerald-gold",
    name: "Emerald Gold",
    pageBg: "bg-[#050816]",
    surfaceBg: "bg-slate-950/80",
    cardBg: "bg-slate-950/60 backdrop-blur-xl",
    textPrimary: "text-white",
    textMuted: "text-slate-300",
    accentBg: "bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950",
    accentText: "text-amber-300",
    accentBorder: "border-white/15",
    badgeBg: "bg-white/10",
    coverGradient: "from-[#050816] via-[#0d1536] to-[#17123b]",
  },
};

export function getTheme(themeId: string): InvitationTheme {
  return THEMES[themeId] ?? THEMES["cosmic-space"];
}

export function listThemes(): readonly InvitationTheme[] {
  return Object.values(THEMES);
}
