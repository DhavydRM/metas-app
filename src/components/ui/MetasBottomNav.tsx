import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Tabs } from 'expo-router';
import { BarChart3, CalendarCheck2, Settings, Target } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing } from '@/theme/tokens';

type MetasBottomNavProps = Parameters<
  NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>
>[0];

const TAB_CONFIG: Record<
  string,
  { label: string; icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }> }
> = {
  index: { label: 'Hoje', icon: CalendarCheck2 },
  metas: { label: 'Metas', icon: Target },
  relatorios: { label: 'Relatórios', icon: BarChart3 },
  ajustes: { label: 'Ajustes', icon: Settings },
};

// Barra inferior fixa de 4 abas (72px + safe area), sempre com ícone e rótulo visíveis
export function MetasBottomNav({
  state,
  emitter,
  navigateToTab,
  insets: tabInsets,
}: MetasBottomNavProps) {
  const { colors } = useTheme();
  const safeInsets = useSafeAreaInsets();
  const bottomInset = Math.max(tabInsets?.bottom ?? 0, safeInsets.bottom);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.bg,
          borderTopColor: colors.border,
          paddingBottom: Math.max(spacing[2], bottomInset),
        },
      ]}
    >
      {state.routes.map((route, index) => {
        const config = TAB_CONFIG[route.name];
        if (!config) return null;

        const isFocused = state.index === index;
        const Icon = config.icon;
        const tint = isFocused ? colors.primary : colors.textMuted;

        const handlePress = () => {
          const event = emitter.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigateToTab(route.key);
          }
        };

        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: isFocused }}
            accessibilityLabel={config.label}
            onPress={handlePress}
            style={[
              styles.tabItem,
              isFocused && { backgroundColor: colors.primarySoft },
            ]}
          >
            <Icon size={22} color={tint} strokeWidth={isFocused ? 2.2 : 1.9} />
            <Text
              style={[
                styles.tabLabel,
                {
                  color: tint,
                  fontFamily: isFocused ? fontFamilies.bold : fontFamilies.medium,
                },
              ]}
            >
              {config.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    minHeight: 72,
    paddingTop: spacing[2],
    paddingHorizontal: spacing[2],
    borderTopWidth: 1,
    gap: spacing[1],
  },
  tabItem: {
    flex: 1,
    minHeight: 54,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 6,
  },
  tabLabel: {
    fontSize: fontSizes.xs,
    lineHeight: 15,
  },
});
