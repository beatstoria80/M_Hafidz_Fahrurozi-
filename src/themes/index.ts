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
  "emerald-gold": {
    id: "emerald-gold",
    name: "Emerald Gold",
    pageBg: "bg-[#f8f5ef]",
    surfaceBg: "bg-[#0f3d2e]",
    cardBg: "bg-white/90",
    textPrimary: "text-[#143227]",
    textMuted: "text-[#4e695e]",
    accentBg: "bg-[#114b38]",
    accentText: "text-[#b6892d]",
    accentBorder: "border-[#d8c393]",
    badgeBg: "bg-[#ece3cf]",
    coverGradient: "from-[#0b2e23] via-[#124534] to-[#1a5c46]",
  },
  "ivory-sage": {
    id: "ivory-sage",
    name: "Ivory Sage",
    pageBg: "bg-[#faf8f4]",
    surfaceBg: "bg-[#3f5245]",
    cardBg: "bg-white/95",
    textPrimary: "text-[#28362c]",
    textMuted: "text-[#637467]",
    accentBg: "bg-[#4d6654]",
    accentText: "text-[#7a8f74]",
    accentBorder: "border-[#cfd8cc]",
    badgeBg: "bg-[#eaefe8]",
    coverGradient: "from-[#2f3e34] via-[#45594c] to-[#597160]",
  },
  "midnight-amber": {
    id: "midnight-amber",
    name: "Midnight Amber",
    pageBg: "bg-[#111827]",
    surfaceBg: "bg-[#0b1120]",
    cardBg: "bg-[#1f2937]/90",
    textPrimary: "text-[#f9fafb]",
    textMuted: "text-[#cbd5e1]",
    accentBg: "bg-[#d97706]",
    accentText: "text-[#fbbf24]",
    accentBorder: "border-[#4b5563]",
    badgeBg: "bg-[#374151]",
    coverGradient: "from-[#090d16] via-[#131c2e] to-[#1f2c47]",
  },
};

export function getTheme(themeId: string): InvitationTheme {
  return THEMES[themeId] ?? THEMES["emerald-gold"];
}

export function listThemes(): readonly InvitationTheme[] {
  return Object.values(THEMES);
}
