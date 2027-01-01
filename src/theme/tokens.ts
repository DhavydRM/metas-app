// Tokens oficiais do Design System Marítimo (espelhados do canvas Doop bzH1FL_PFt).
// Todas as telas devem consumir estes valores em vez de cores ou medidas literais
// para facilitar o futuro rebranding pós-MVP e garantir consistência Claro/Escuro.

export interface ColorTokens {
  bg: string;
  surface: string;
  surfaceSubtle: string;
  border: string;
  borderStrong: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  textInverse: string;
  primary: string;
  primaryHover: string;
  primarySoft: string;
  primaryBorder: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  heatmapLow: string;
  heatmapMid: string;
  overlay: string;
}

export const lightColors: ColorTokens = {
  bg: '#FFFFFF',
  surface: '#F4F6F8',
  surfaceSubtle: '#EAEEF2',
  border: '#DCE2E8',
  borderStrong: '#B8C4D0',
  text: '#0F172A',
  textSecondary: '#334155',
  textMuted: '#475569',
  textInverse: '#FFFFFF',
  primary: '#1E4E79',
  primaryHover: '#163C5E',
  primarySoft: '#E8F0F7',
  primaryBorder: '#BDD3E8',
  success: '#1B7A56',
  successSoft: '#E6F4EE',
  warning: '#B4690E',
  warningSoft: '#FEF3E2',
  danger: '#C23B3B',
  dangerSoft: '#FCEAEA',
  heatmapLow: '#CBE6D9',
  heatmapMid: '#6AB898',
  overlay: 'rgba(15, 23, 42, 0.6)',
};

export const darkColors: ColorTokens = {
  bg: '#0F1419',
  surface: '#182028',
  surfaceSubtle: '#212C37',
  border: '#2B3846',
  borderStrong: '#3D4E61',
  text: '#F1F5F9',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  textInverse: '#0F1419',
  primary: '#5B9BD5',
  primaryHover: '#76B0E3',
  primarySoft: '#1A2E42',
  primaryBorder: '#2D4D6E',
  success: '#34B383',
  successSoft: '#143328',
  warning: '#E59A38',
  warningSoft: '#332512',
  danger: '#E86B6B',
  dangerSoft: '#381C1F',
  heatmapLow: '#1B4332',
  heatmapMid: '#2D6A4F',
  overlay: 'rgba(0, 0, 0, 0.68)',
};

export const fontFamilies = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
} as const;

export const fontSizes = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  '2xl': 28,
} as const;

export const lineHeights = {
  xs: 16,
  sm: 19,
  base: 24,
  lg: 24,
  xl: 27,
  '2xl': 34,
} as const;

export const spacing = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  12: 48,
  16: 64,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

// Alvos de toque mínimos acessíveis para Android (48dp padrão, 40dp apenas no cabeçalho)
export const touchTargets = {
  min: 48,
  headerCompact: 40,
} as const;
