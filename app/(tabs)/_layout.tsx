import React from 'react';
import { Tabs } from 'expo-router';
import { MetasBottomNav } from '@/components/ui/MetasBottomNav';

// Navegação inferior fixa com 4 abas conforme o Design System (Hoje, Metas, Relatórios, Ajustes)
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <MetasBottomNav {...props} />}
    >
      <Tabs.Screen name="index" options={{ title: 'Hoje' }} />
      <Tabs.Screen name="metas" options={{ title: 'Metas' }} />
      <Tabs.Screen name="relatorios" options={{ title: 'Relatórios' }} />
      <Tabs.Screen name="ajustes" options={{ title: 'Ajustes' }} />
    </Tabs>
  );
}
