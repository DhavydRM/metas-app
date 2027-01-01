import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { GoalDetailScreen } from '@/features/metas/screens/GoalDetailScreen';

export default function GoalDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <GoalDetailScreen goalId={Array.isArray(id) ? id[0] : id ?? ''} />;
}
