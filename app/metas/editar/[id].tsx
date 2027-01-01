import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { GoalFormScreen } from '@/features/metas/screens/GoalFormScreen';

export default function EditGoalRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <GoalFormScreen
      mode="edit"
      goalId={Array.isArray(id) ? id[0] : id ?? ''}
    />
  );
}
