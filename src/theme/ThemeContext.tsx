import React, { createContext, useContext, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { ColorTokens, darkColors, lightColors } from './tokens';

export type ThemePreference = 'light' | 'dark' | 'system';

interface ThemeContextValue {
  preference: ThemePreference;
  resolvedScheme: 'light' | 'dark';
  colors: ColorTokens;
  setPreference: (preference: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  preference: 'light',
  resolvedScheme: 'light',
  colors: lightColors,
  setPreference: () => undefined,
});

interface ThemeProviderProps {
  children: React.ReactNode;
  initialPreference?: ThemePreference;
}

// Modo Claro é o padrão principal do MVP, mantendo suporte pronto para Escuro e Sistema
export function ThemeProvider({
  children,
  initialPreference = 'light',
}: ThemeProviderProps) {
  const systemScheme = useColorScheme();
  const [preference, setPreference] = useState<ThemePreference>(initialPreference);

  const resolvedScheme: 'light' | 'dark' =
    preference === 'system'
      ? systemScheme === 'dark'
        ? 'dark'
        : 'light'
      : preference;

  const value = useMemo<ThemeContextValue>(
    () => ({
      preference,
      resolvedScheme,
      colors: resolvedScheme === 'dark' ? darkColors : lightColors,
      setPreference,
    }),
    [preference, resolvedScheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
