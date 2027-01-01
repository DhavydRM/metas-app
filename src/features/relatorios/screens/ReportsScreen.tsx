import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { BarChart2, ListFilter, X } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MetasButton } from '@/components/ui/MetasButton';
import { MetasProgressBar } from '@/components/ui/MetasProgressBar';
import { MetasSegmentedControl } from '@/components/ui/MetasSegmentedControl';
import { MetasTag } from '@/components/ui/MetasTag';
import { PERIOD_OF_DAY_LABELS } from '@/features/metas/constants';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing, touchTargets } from '@/theme/tokens';
import { ConsistencyHeatmapCard } from '../components/ConsistencyHeatmapCard';
import { DayDetailSheet } from '../components/DayDetailSheet';
import { EvolutionChartCard } from '../components/EvolutionChartCard';
import { FilterReportSheet } from '../components/FilterReportSheet';
import { FixedVsOneOffCard } from '../components/FixedVsOneOffCard';
import { MetasInsightCard } from '../components/MetasInsightCard';
import { MetasMetricCard } from '../components/MetasMetricCard';
import { MetasPeriodNavigator } from '../components/MetasPeriodNavigator';
import { MetasReportBarRow } from '../components/MetasReportBarRow';
import { MetasReportModeToggle } from '../components/MetasReportModeToggle';
import { ReasonsAnalysisCard } from '../components/ReasonsAnalysisCard';
import { WeekdayConsistencyCard } from '../components/WeekdayConsistencyCard';
import {
  ENTRY_TYPE_FILTER_OPTIONS,
  REASON_GROUP_FILTER_OPTIONS,
  REPORT_PERIOD_OPTIONS,
} from '../constants';
import { useReports } from '../hooks/useReports';
import { ReportInsight } from '../types';

// Tela principal da aba Relatórios: inicia no modo Simples (Semana, Mês e Ano)
// com alternador para o modo Completo e modais separados para Filtros e Detalhe do Dia.
export function ReportsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const {
    period,
    viewMode,
    range,
    filters,
    activeFiltersCount,
    summary,
    filterGoalOptions,
    loading,
    error,
    selectedDayIso,
    dayDetail,
    refresh,
    setPeriod,
    setViewMode,
    goToPreviousPeriod,
    goToNextPeriod,
    openMonthFromYear,
    applyFilters,
    clearFilters,
    filterByPeriodOfDay,
    filterMissingReasons,
    openDayDetail,
    closeDayDetail,
  } = useReports();

  const [filterSheetVisible, setFilterSheetVisible] = useState(false);

  const hasActiveFilters = activeFiltersCount > 0;

  // Resumo textual dos filtros ativos exibido discretamente abaixo do cabeçalho
  const activeFilterLabels: string[] = [];
  if (filters.entryType !== 'all') {
    const label = ENTRY_TYPE_FILTER_OPTIONS.find(
      (o) => o.value === filters.entryType,
    )?.label;
    if (label) activeFilterLabels.push(label);
  }
  if (filters.periodOfDay !== 'all') {
    activeFilterLabels.push(PERIOD_OF_DAY_LABELS[filters.periodOfDay]);
  }
  if (filters.goalFilter === 'unlinked') {
    activeFilterLabels.push('Sem vínculo');
  } else if (filters.goalFilter !== 'all') {
    const goalTitle = filterGoalOptions.find((g) => g.id === filters.goalFilter)?.title;
    if (goalTitle) activeFilterLabels.push(goalTitle);
  }
  if (filters.reasonGroup !== 'all') {
    const label = REASON_GROUP_FILTER_OPTIONS.find(
      (o) => o.value === filters.reasonGroup,
    )?.label;
    if (label) activeFilterLabels.push(label);
  }

  const handleInsightAction = (insight: ReportInsight) => {
    const target = insight.actionTarget;
    switch (target.type) {
      case 'open_ajustes':
        router.push('/(tabs)/ajustes');
        break;
      case 'open_hoje':
        router.push('/(tabs)');
        break;
      case 'open_metas':
        router.push('/(tabs)/metas');
        break;
      case 'open_goal':
        router.push({ pathname: '/metas/[id]', params: { id: target.goalId } });
        break;
      case 'filter_period_of_day':
        filterByPeriodOfDay(target.periodOfDay);
        break;
      case 'filter_missing_reasons':
        filterMissingReasons();
        break;
    }
  };

  const kpiRateLabel =
    period === 'week'
      ? 'Taxa da semana'
      : period === 'month'
        ? 'Conclusão no mês'
        : 'Conclusão no ano';

  const kpiRateMeta =
    summary.completionDelta === null
      ? 'Primeiro período com dados'
      : `${summary.completionDelta >= 0 ? '+' : ''}${summary.completionDelta}% vs ${
          period === 'week'
            ? 'sem. anterior'
            : period === 'month'
              ? 'mês anterior'
              : 'ano anterior'
        }`;

  const skippedMeta = summary.topSkippedReason
    ? `Principal: ${summary.topSkippedReason.name} (${summary.topSkippedReason.count}x)`
    : 'Nenhum pulo no período';

  const missedMeta = summary.topMissedReason
    ? `Principal: ${summary.topMissedReason.name} (${summary.topMissedReason.count}x)`
    : 'Nenhuma falha no período';

  const improveTitle =
    period === 'year' ? 'O que eu poderia ter melhorado' : 'O que posso melhorar';

  const improveSubtitle =
    period === 'year'
      ? `Retrospectiva dos principais padrões de ${range.year}`
      : period === 'week'
        ? 'Sugestões diretas com base nesta semana'
        : 'Diagnóstico local calculado a partir dos seus registros';

  const renderKpiGrid = () => (
    <View style={styles.kpiGrid}>
      <View style={styles.kpiRow}>
        <MetasMetricCard
          tone="primary"
          label={kpiRateLabel}
          value={`${summary.completionRate}%`}
          meta={kpiRateMeta}
        />
        <MetasMetricCard
          tone="success"
          label="Concluídas"
          value={String(summary.completedCount)}
          meta={`${summary.fixedBreakdown.completed} fixas · ${summary.oneOffBreakdown.completed} pontuais`}
        />
      </View>
      <View style={styles.kpiRow}>
        <MetasMetricCard
          tone="warning"
          label="Puladas"
          value={String(summary.skippedCount)}
          meta={skippedMeta}
        />
        <MetasMetricCard
          tone="danger"
          label="Não feitas"
          value={String(summary.missedCount)}
          meta={missedMeta}
        />
      </View>
    </View>
  );

  // Avanço das Metas SMART exibido nos recortes Mês e Ano (omitido em Semana por definição)
  const renderSmartGoalsCard = () => {
    if (period === 'week' || summary.smartGoalsProgress.length === 0) {
      return null;
    }

    const headerTitle =
      period === 'year' ? `Metas SMART em ${range.year}` : 'Avanço das Metas SMART';
    const headerMeta =
      period === 'year'
        ? `${summary.completedGoalsCount} de ${summary.totalGoalsCount} concluídas`
        : `+${summary.subgoalsCompletedInPeriod} ${
            summary.subgoalsCompletedInPeriod === 1 ? 'submeta' : 'submetas'
          }`;

    return (
      <View
        style={[
          styles.card,
          { backgroundColor: colors.bg, borderColor: colors.border },
        ]}
      >
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            {headerTitle}
          </Text>
          <Text style={[styles.cardMetaSuccess, { color: colors.success }]}>
            {headerMeta}
          </Text>
        </View>

        <View style={styles.stackSm}>
          {summary.smartGoalsProgress.map((goal) => (
            <Pressable
              key={goal.goalId}
              accessibilityRole="button"
              accessibilityLabel={`Abrir meta ${goal.title}`}
              onPress={() =>
                router.push({ pathname: '/metas/[id]', params: { id: goal.goalId } })
              }
              style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
            >
              <MetasProgressBar
                progress={goal.percentage}
                tone={goal.tone}
                label={goal.label}
                value={`${goal.percentage}%`}
              />
            </Pressable>
          ))}
        </View>
      </View>
    );
  };

  const renderInsightsBlock = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeaderColumn}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {improveTitle}
        </Text>
        <Text style={[styles.sectionSubtitle, { color: colors.textMuted }]}>
          {improveSubtitle}
        </Text>
      </View>

      {summary.insights.length > 0 ? (
        <View style={styles.stackSm}>
          {summary.insights.map((insight) => (
            <MetasInsightCard
              key={insight.id}
              insight={insight}
              onAction={handleInsightAction}
            />
          ))}
        </View>
      ) : (
        <View
          style={[
            styles.card,
            { backgroundColor: colors.bg, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.emptyInlineText, { color: colors.textSecondary }]}>
            Ritmo equilibrado neste período! Nenhum ponto crítico de atrito ou meta parada foi detectado pelas regras locais.
          </Text>
        </View>
      )}
    </View>
  );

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
            Não foi possível carregar os relatórios
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            {error}
          </Text>
          <MetasButton label="Tentar novamente" onPress={refresh} />
        </View>
      );
    }

    if (hasActiveFilters) {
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
            <BarChart2 size={30} color={colors.primary} strokeWidth={2} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            Nenhum registro com esses filtros
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            Tente ajustar ou limpar os filtros específicos para visualizar os dados deste período.
          </Text>
          <MetasButton
            label="Limpar filtros"
            variant="secondary"
            onPress={clearFilters}
          />
        </View>
      );
    }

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
          <BarChart2 size={30} color={colors.primary} strokeWidth={2} />
        </View>
        <Text style={[styles.emptyTitle, { color: colors.text }]}>
          Sem registros neste período
        </Text>
        <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
          Marque suas rotinas e tarefas na aba Hoje para acompanhar sua consistência, gráficos e motivos.
        </Text>
        <MetasButton
          label="Ir para Hoje"
          variant="primary"
          onPress={() => router.push('/(tabs)')}
        />
      </View>
    );
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safeArea, { backgroundColor: colors.bg }]}
    >
      {/* Cabeçalho fixo com os filtros principais sempre acessíveis */}
      <View
        style={[
          styles.header,
          { backgroundColor: colors.bg, borderBottomColor: colors.border },
        ]}
      >
        <View style={styles.headerTopRow}>
          <Text style={[styles.screenTitle, { color: colors.text }]}>
            Relatórios
          </Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Abrir filtros específicos do relatório"
            onPress={() => setFilterSheetVisible(true)}
            style={({ pressed }) => [
              styles.filterButton,
              {
                backgroundColor: hasActiveFilters
                  ? colors.primarySoft
                  : pressed
                    ? colors.surface
                    : colors.bg,
                borderColor: hasActiveFilters
                  ? colors.primary
                  : colors.borderStrong,
              },
            ]}
          >
            <ListFilter
              size={16}
              color={hasActiveFilters ? colors.primary : colors.text}
              strokeWidth={2}
            />
            <Text
              style={[
                styles.filterButtonLabel,
                { color: hasActiveFilters ? colors.primary : colors.text },
              ]}
            >
              {hasActiveFilters ? `Filtrar · ${activeFiltersCount}` : 'Filtrar'}
            </Text>
          </Pressable>
        </View>

        <MetasSegmentedControl
          options={REPORT_PERIOD_OPTIONS}
          value={period}
          onChange={setPeriod}
        />

        <MetasPeriodNavigator
          label={range.label}
          sublabel={range.sublabel}
          nextDisabled={range.isCurrentPeriod}
          onPrev={goToPreviousPeriod}
          onNext={goToNextPeriod}
        />

        {hasActiveFilters ? (
          <View style={styles.activeFilterBar}>
            <Text
              numberOfLines={1}
              style={[styles.activeFilterText, { color: colors.primary }]}
            >
              Filtros ativos: {activeFilterLabels.join(' · ')}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Limpar filtros ativos"
              onPress={clearFilters}
              style={styles.clearInlineButton}
            >
              <X size={16} color={colors.primary} strokeWidth={2.2} />
            </Pressable>
          </View>
        ) : null}
      </View>

      {/* Corpo principal */}
      <View style={[styles.body, { backgroundColor: colors.surface }]}>
        {loading || error || summary.totalEntries === 0 ? (
          renderEmptyState()
        ) : (
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Alternador Simples (padrão) / Completo */}
            <MetasReportModeToggle mode={viewMode} onChange={setViewMode} />

            {viewMode === 'simple' ? (
              /* MODO SIMPLES: pontos essenciais por período sem sobrecarga */
              <View style={styles.simpleContainer}>
                {renderKpiGrid()}

                <EvolutionChartCard
                  period={period}
                  averageRate={summary.completionRate}
                  points={summary.evolutionPoints}
                  caption={summary.evolutionCaption}
                />

                {renderSmartGoalsCard()}

                {renderInsightsBlock()}

                <MetasButton
                  label="Ver relatório completo"
                  variant="secondary"
                  fullWidth
                  onPress={() => setViewMode('full')}
                />
              </View>
            ) : (
              /* MODO COMPLETO: 4 blocos analíticos na ordem do plano */
              <View style={styles.fullContainer}>
                {/* Bloco 1: Resumo e Progressão */}
                <View style={styles.section}>
                  <View style={styles.sectionHeaderRow}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>
                      Resumo e progressão
                    </Text>
                    <Text style={[styles.sectionMeta, { color: colors.textMuted }]}>
                      {summary.totalEntries}{' '}
                      {summary.totalEntries === 1 ? 'registro' : 'registros'}
                    </Text>
                  </View>

                  {renderKpiGrid()}

                  <EvolutionChartCard
                    period={period}
                    averageRate={summary.completionRate}
                    points={summary.evolutionPoints}
                    caption={summary.evolutionCaption}
                  />

                  {renderSmartGoalsCard()}
                </View>

                {/* Bloco 2: Feito vs Não feito & Calendário / Mapa */}
                <View style={styles.section}>
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>
                    Feito vs não feito
                  </Text>

                  <FixedVsOneOffCard
                    fixed={summary.fixedBreakdown}
                    oneOff={summary.oneOffBreakdown}
                  />

                  <ConsistencyHeatmapCard
                    period={period}
                    calendarCells={summary.calendarCells}
                    evolutionPoints={summary.evolutionPoints}
                    selectedDayIso={selectedDayIso}
                    onSelectDay={openDayDetail}
                    onSelectMonth={openMonthFromYear}
                  />
                </View>

                {/* Bloco 3: Pontos fortes, pontos fracos e Motivos */}
                <View style={styles.section}>
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>
                    Pontos fortes, fracos e motivos
                  </Text>

                  {/* Ranking de rotinas */}
                  {summary.strongestRoutines.length > 0 ||
                  summary.weakestRoutines.length > 0 ? (
                    <View
                      style={[
                        styles.card,
                        { backgroundColor: colors.bg, borderColor: colors.border },
                      ]}
                    >
                      {summary.strongestRoutines.length > 0 ? (
                        <View style={styles.stackSm}>
                          <View style={styles.cardHeader}>
                            <Text style={[styles.cardTitle, { color: colors.text }]}>
                              {period === 'year'
                                ? 'Mais constantes no ano'
                                : 'Rotinas mais cumpridas'}
                            </Text>
                            <MetasTag tone="success" label="Pontos fortes" />
                          </View>
                          {summary.strongestRoutines.map((routine) => (
                            <MetasReportBarRow
                              key={routine.key}
                              tone="success"
                              percentage={routine.rate}
                              title={routine.title}
                              value={`${routine.rate}%`}
                              meta={`${routine.completed} de ${routine.total} registros${
                                routine.goalTitle ? ` · Meta: ${routine.goalTitle}` : ''
                              }`}
                            />
                          ))}
                        </View>
                      ) : null}

                      {summary.strongestRoutines.length > 0 &&
                      summary.weakestRoutines.length > 0 ? (
                        <View
                          style={[styles.divider, { backgroundColor: colors.border }]}
                        />
                      ) : null}

                      {summary.weakestRoutines.length > 0 ? (
                        <View style={styles.stackSm}>
                          <View style={styles.cardHeader}>
                            <Text style={[styles.cardTitle, { color: colors.text }]}>
                              {period === 'year'
                                ? 'Mais difíceis no ano'
                                : 'Rotinas menos cumpridas'}
                            </Text>
                            <MetasTag tone="danger" label="Pontos fracos" />
                          </View>
                          {summary.weakestRoutines.map((routine) => (
                            <MetasReportBarRow
                              key={routine.key}
                              tone={routine.rate < 45 ? 'danger' : 'warning'}
                              percentage={routine.rate}
                              title={routine.title}
                              value={`${routine.rate}%`}
                              meta={`${routine.completed} de ${routine.total} registros${
                                routine.goalTitle ? ` · Meta: ${routine.goalTitle}` : ''
                              }`}
                            />
                          ))}
                        </View>
                      ) : null}
                    </View>
                  ) : null}

                  {/* Consistência por dia da semana (no mês e no ano) */}
                  {period !== 'week' ? (
                    <WeekdayConsistencyCard
                      items={summary.weekdayConsistency}
                      caption={summary.weekdayCaption}
                    />
                  ) : null}

                  {/* Dedicação por Meta SMART vinculada */}
                  {summary.goalDedication.length > 0 ? (
                    <View
                      style={[
                        styles.card,
                        { backgroundColor: colors.bg, borderColor: colors.border },
                      ]}
                    >
                      <Text style={[styles.cardTitle, { color: colors.text }]}>
                        Dedicação por Meta SMART
                      </Text>
                      <View style={styles.stackSm}>
                        {summary.goalDedication.map((item) => (
                          <MetasReportBarRow
                            key={item.goalId}
                            tone={item.adherenceRate < 60 ? 'warning' : 'primary'}
                            percentage={item.adherenceRate}
                            title={item.title}
                            value={`${item.completedCount} concl.`}
                            meta={`${item.adherenceRate}% de adesão${
                              item.linkedRoutinesCount > 0
                                ? ` · ${item.linkedRoutinesCount} ${
                                    item.linkedRoutinesCount === 1
                                      ? 'rotina vinculada'
                                      : 'rotinas vinculadas'
                                  }`
                                : ''
                            }`}
                          />
                        ))}
                      </View>
                    </View>
                  ) : null}

                  {/* Análise de Motivos */}
                  <ReasonsAnalysisCard
                    breakdown={summary.reasonBreakdown}
                    onPressFillMissing={filterMissingReasons}
                  />
                </View>

                {/* Bloco 4: O que posso melhorar / O que eu poderia ter melhorado */}
                {renderInsightsBlock()}
              </View>
            )}
          </ScrollView>
        )}
      </View>

      {/* Bottom Sheet: Detalhe do Dia */}
      <DayDetailSheet
        visible={selectedDayIso !== null}
        dayDetail={dayDetail}
        onClose={closeDayDetail}
        onOpenInHoje={() => router.push('/(tabs)')}
      />

      {/* Bottom Sheet: Filtrar Relatório */}
      <FilterReportSheet
        visible={filterSheetVisible}
        filters={filters}
        goalOptions={filterGoalOptions}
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
    paddingBottom: spacing[4],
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
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: touchTargets.headerCompact,
    paddingHorizontal: 14,
    borderRadius: radii.md,
    borderWidth: 1.5,
  },
  filterButtonLabel: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.sm,
    lineHeight: 18,
  },
  activeFilterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[2],
  },
  activeFilterText: {
    flex: 1,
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
  scrollContent: {
    padding: spacing[4],
    paddingBottom: spacing[8],
    gap: spacing[5],
  },
  simpleContainer: {
    gap: spacing[5],
  },
  fullContainer: {
    gap: spacing[6],
  },
  section: {
    gap: spacing[3],
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing[2],
  },
  sectionHeaderColumn: {
    gap: 2,
  },
  sectionTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.lg,
    lineHeight: 24,
  },
  sectionSubtitle: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
  sectionMeta: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.xs,
    lineHeight: 16,
  },
  kpiGrid: {
    gap: spacing[3],
  },
  kpiRow: {
    flexDirection: 'row',
    gap: spacing[3],
  },
  card: {
    width: '100%',
    padding: spacing[4],
    borderWidth: 1,
    borderRadius: radii.lg,
    gap: spacing[3],
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[2],
  },
  cardTitle: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.base,
    lineHeight: 22,
  },
  cardMetaSuccess: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.xs,
    lineHeight: 16,
  },
  stackSm: {
    gap: spacing[3],
  },
  divider: {
    height: 1,
    width: '100%',
  },
  emptyInlineText: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    lineHeight: 20,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[8],
  },
  emptyIconBadge: {
    width: 68,
    height: 68,
    borderRadius: radii.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing[4],
  },
  emptyTitle: {
    fontFamily: fontFamilies.bold,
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
    maxWidth: 292,
    marginBottom: spacing[5],
  },
});
