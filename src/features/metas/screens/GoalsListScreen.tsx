import React, { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ListFilter, Target, X } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MetasButton } from '@/components/ui/MetasButton';
import { MetasSegmentedControl } from '@/components/ui/MetasSegmentedControl';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing, touchTargets } from '@/theme/tokens';
import { FilterGoalsSheet } from '../components/FilterGoalsSheet';
import { MetasGoalCard } from '../components/MetasGoalCard';
import { GOAL_STATUS_OPTIONS } from '../constants';
import { useGoals } from '../hooks/useGoals';

// Telas 01 (Lista Principal) e 04 (Estado Vazio), integradas ao Bottom Sheet 05 (Filtrar)
export function GoalsListScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const {
    goals,
    loading,
    error,
    filters,
    availableYears,
    hasActiveModalFilters,
    refresh,
    setStatus,
    applyFilters,
    clearModalFilters,
  } = useGoals();

  const [filterSheetVisible, setFilterSheetVisible] = useState(false);

  const activeFilterSummary = [
    filters.category,
    filters.year !== null ? String(filters.year) : null,
  ]
    .filter(Boolean)
    .join(' · ');

  const renderEmptyState = () => {
    if (loading) {
      return (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      );
    }

    if (error) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            Não foi possível carregar as metas
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            {error}
          </Text>
          <MetasButton label="Tentar novamente" onPress={refresh} />
        </View>
      );
    }

    if (hasActiveModalFilters) {
      return (
        <View style={styles.emptyContainer}>
          <View
            style={[
              styles.emptyIconBadge,
              {
                backgroundColor: colors.primarySoft,
                borderColor: colors.primaryBorder,
              },
            ]}
          >
            <Target size={34} color={colors.primary} strokeWidth={1.8} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            Nenhuma meta encontrada
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            Nenhuma meta corresponde aos filtros selecionados.
          </Text>
          <MetasButton
            label="Limpar filtros"
            variant="secondary"
            onPress={clearModalFilters}
          />
        </View>
      );
    }

    const emptyCopy =
      filters.status === 'completed'
        ? {
            title: 'Nenhuma meta concluída',
            subtitle: 'Quando concluir suas submetas e confirmar a meta, ela aparecerá aqui.',
            showCreate: false,
          }
        : filters.status === 'archived'
          ? {
              title: 'Nenhuma meta arquivada',
              subtitle: 'Metas arquivadas ficam guardadas aqui sem perder suas submetas.',
              showCreate: false,
            }
          : {
              title: 'Nenhuma meta cadastrada',
              subtitle:
                'Cadastre sua primeira meta no método SMART para acompanhar seu progresso.',
              showCreate: true,
            };

    return (
      <View style={styles.emptyContainer}>
        <View
          style={[
            styles.emptyIconBadge,
            {
              backgroundColor: colors.primarySoft,
              borderColor: colors.primaryBorder,
            },
          ]}
        >
          <Target size={34} color={colors.primary} strokeWidth={1.8} />
        </View>
        <Text style={[styles.emptyTitle, { color: colors.text }]}>
          {emptyCopy.title}
        </Text>
        <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
          {emptyCopy.subtitle}
        </Text>
        {emptyCopy.showCreate ? (
          <MetasButton
            label="Criar primeira meta"
            variant="primary"
            onPress={() => router.push('/metas/nova')}
          />
        ) : null}
      </View>
    );
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safeArea, { backgroundColor: colors.bg }]}
    >
      {/* Cabeçalho limpo sem seletor de ano: apenas Metas, Filtrar e + Nova */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.bg,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <View style={styles.headerTopRow}>
          <Text style={[styles.screenTitle, { color: colors.text }]}>Metas</Text>

          <View style={styles.headerActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Filtrar metas"
              onPress={() => setFilterSheetVisible(true)}
              style={({ pressed }) => [
                styles.filterButton,
                {
                  backgroundColor: hasActiveModalFilters
                    ? colors.primarySoft
                    : pressed
                      ? colors.surface
                      : colors.bg,
                  borderColor: hasActiveModalFilters
                    ? colors.primary
                    : colors.borderStrong,
                },
              ]}
            >
              <ListFilter
                size={16}
                color={hasActiveModalFilters ? colors.primary : colors.text}
                strokeWidth={2}
              />
              <Text
                style={[
                  styles.filterButtonLabel,
                  {
                    color: hasActiveModalFilters ? colors.primary : colors.text,
                  },
                ]}
              >
                Filtrar
              </Text>
            </Pressable>

            <MetasButton
              label="+ Nova"
              size="sm"
              variant="primary"
              onPress={() => router.push('/metas/nova')}
            />
          </View>
        </View>

        <View style={styles.segmentedWrapper}>
          <MetasSegmentedControl
            options={GOAL_STATUS_OPTIONS}
            value={filters.status}
            onChange={setStatus}
          />
        </View>

        {hasActiveModalFilters ? (
          <View style={styles.activeFilterBar}>
            <Text style={[styles.activeFilterText, { color: colors.primary }]}>
              Filtros ativos: {activeFilterSummary}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Limpar filtros ativos"
              onPress={clearModalFilters}
              style={styles.clearInlineButton}
            >
              <X size={16} color={colors.primary} strokeWidth={2.2} />
            </Pressable>
          </View>
        ) : null}
      </View>

      <View style={[styles.body, { backgroundColor: colors.surface }]}>
        <FlatList
          data={goals}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.listContent,
            goals.length === 0 && styles.listContentEmpty,
          ]}
          ItemSeparatorComponent={() => <View style={styles.cardSeparator} />}
          ListEmptyComponent={renderEmptyState}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <MetasGoalCard
              goal={item}
              onPress={() =>
                router.push({ pathname: '/metas/[id]', params: { id: item.id } })
              }
            />
          )}
        />
      </View>

      <FilterGoalsSheet
        visible={filterSheetVisible}
        selectedCategory={filters.category}
        selectedYear={filters.year}
        availableYears={availableYears}
        onClose={() => setFilterSheetVisible(false)}
        onApply={applyFilters}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    borderBottomWidth: 1,
    paddingHorizontal: spacing[4],
    paddingTop: spacing[2],
    paddingBottom: spacing[3],
    gap: spacing[3],
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[2],
  },
  screenTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes['2xl'],
    lineHeight: 34,
    letterSpacing: -0.56,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: touchTargets.headerCompact,
    paddingHorizontal: 12,
    borderRadius: radii.md,
    borderWidth: 1.5,
  },
  filterButtonLabel: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.sm,
    lineHeight: 18,
  },
  segmentedWrapper: {
    width: '100%',
  },
  activeFilterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing[1],
  },
  activeFilterText: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.sm,
    lineHeight: 18,
  },
  clearInlineButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.sm,
  },
  body: {
    flex: 1,
  },
  listContent: {
    padding: spacing[4],
    paddingBottom: spacing[8],
  },
  listContentEmpty: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  cardSeparator: {
    height: spacing[3],
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[8],
  },
  emptyIconBadge: {
    width: 72,
    height: 72,
    borderRadius: radii.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing[5],
  },
  emptyTitle: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.xl,
    lineHeight: 27,
    textAlign: 'center',
    marginBottom: spacing[2],
  },
  emptySubtitle: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.base,
    lineHeight: 24,
    textAlign: 'center',
    maxWidth: 296,
    marginBottom: spacing[6],
  },
});
