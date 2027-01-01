import { describe, expect, it } from 'vitest';
import { DEFAULT_REPORT_FILTERS } from '@/features/relatorios/constants';
import {
  applyEntryFilters,
  buildDayDetail,
  buildReportSummary,
  classifyHeatmapLevel,
  countActiveFilters,
  getPeriodRange,
  shiftPeriodAnchor,
} from '@/features/relatorios/logic';
import { ReportEntryRow, ReportGoalRow } from '@/features/relatorios/types';

function makeEntry(overrides: Partial<ReportEntryRow>): ReportEntryRow {
  return {
    id: 'e1',
    entryDate: '2027-01-18',
    entryType: 'routine',
    routineId: 'r1',
    title: 'Praticar 30 min de inglês',
    periodOfDay: 'morning',
    goalId: 'g1',
    goalTitle: 'Inglês B2',
    status: 'done',
    reasonId: null,
    reasonName: null,
    reasonKind: null,
    reasonNote: null,
    ...overrides,
  };
}

function makeGoal(overrides: Partial<ReportGoalRow>): ReportGoalRow {
  return {
    id: 'g1',
    year: 2027,
    title: 'Inglês B2',
    status: 'active',
    createdAt: '2026-11-01',
    totalSubgoals: 5,
    completedSubgoals: 3,
    completedInPeriod: 1,
    lastSubgoalCompletedAt: '2027-01-15',
    linkedRoutinesCount: 2,
    ...overrides,
  };
}

describe('Lógica de Relatórios — Períodos e Navegação Temporal', () => {
  const today = new Date(2027, 0, 20, 12, 0, 0); // 20 Jan 2027 (Quarta)

  it('calcula semana Seg..Dom corretamente e marca semana atual', () => {
    const range = getPeriodRange('week', today, today);
    expect(range.startDate).toBe('2027-01-18');
    expect(range.endDate).toBe('2027-01-24');
    expect(range.previousStartDate).toBe('2027-01-11');
    expect(range.previousEndDate).toBe('2027-01-17');
    expect(range.isCurrentPeriod).toBe(true);
    expect(range.label).toBe('18 a 24 Jan 2027');
  });

  it('calcula mês completo, mês anterior e respeita fevereiro em ano bissexto', () => {
    const leapFeb = new Date(2028, 1, 10, 12, 0, 0);
    const range = getPeriodRange('month', leapFeb, new Date(2028, 5, 1, 12, 0, 0));
    expect(range.startDate).toBe('2028-02-01');
    expect(range.endDate).toBe('2028-02-29');
    expect(range.previousStartDate).toBe('2028-01-01');
    expect(range.previousEndDate).toBe('2028-01-31');
    expect(range.isCurrentPeriod).toBe(false);
    expect(range.label).toBe('Fevereiro 2028');
  });

  it('impede avançar além do período atual ao navegar para frente', () => {
    const clampedMonth = shiftPeriodAnchor('month', today, 1, today);
    expect(clampedMonth.getFullYear()).toBe(2027);
    expect(clampedMonth.getMonth()).toBe(0);

    const prevYear = shiftPeriodAnchor('year', today, -1, today);
    expect(prevYear.getFullYear()).toBe(2026);
  });
});

describe('Lógica de Relatórios — Filtros e Heatmap', () => {
  it('classifica os 5 níveis oficiais do heatmap (0%, 1-49%, 50-89%, 90-100%, Pulado)', () => {
    expect(classifyHeatmapLevel({ total: 0, completed: 0, skipped: 0, missed: 0 })).toBe('empty');
    expect(classifyHeatmapLevel({ total: 3, completed: 0, skipped: 0, missed: 3 })).toBe('zero');
    expect(classifyHeatmapLevel({ total: 4, completed: 1, skipped: 0, missed: 3 })).toBe('low');
    expect(classifyHeatmapLevel({ total: 4, completed: 3, skipped: 0, missed: 1 })).toBe('mid');
    expect(classifyHeatmapLevel({ total: 4, completed: 4, skipped: 0, missed: 0 })).toBe('high');
    expect(classifyHeatmapLevel({ total: 2, completed: 0, skipped: 2, missed: 0 })).toBe('skipped');
  });

  it('aplica filtros específicos do modal (tipo, período do dia, meta, sem motivo) e conta ativos', () => {
    const entries = [
      makeEntry({ id: '1', entryType: 'routine', periodOfDay: 'night', goalId: 'g1', status: 'missed', reasonId: null }),
      makeEntry({ id: '2', entryType: 'one_off', periodOfDay: 'morning', goalId: null, status: 'done' }),
      makeEntry({
        id: '3',
        entryType: 'routine',
        periodOfDay: 'night',
        goalId: 'g1',
        status: 'skipped',
        reasonId: 'reason_viagem',
        reasonName: 'Viagem / Fora da rotina',
        reasonKind: 'exception',
      }),
    ];

    const filters = {
      entryType: 'routine' as const,
      periodOfDay: 'night' as const,
      goalFilter: 'g1',
      reasonGroup: 'missing' as const,
    };

    expect(countActiveFilters(DEFAULT_REPORT_FILTERS)).toBe(0);
    expect(countActiveFilters(filters)).toBe(4);

    const filtered = applyEntryFilters(entries, filters);
    expect(filtered.map((e) => e.id)).toEqual(['1']);

    const unlinked = applyEntryFilters(entries, {
      ...DEFAULT_REPORT_FILTERS,
      goalFilter: 'unlinked',
    });
    expect(unlinked.map((e) => e.id)).toEqual(['2']);
  });
});

describe('Lógica de Relatórios — Agregações e Regras "O que posso melhorar"', () => {
  it('calcula KPIs, variação vs período anterior, rankings, motivos e insights locais', () => {
    const today = new Date(2027, 0, 31, 12, 0, 0);
    const range = getPeriodRange('month', today, today);

    const entries: ReportEntryRow[] = [
      // Rotina forte: 3/3 (100%)
      makeEntry({ id: 'a1', entryDate: '2027-01-05', routineId: 'r_agua', title: 'Beber água', status: 'done' }),
      makeEntry({ id: 'a2', entryDate: '2027-01-06', routineId: 'r_agua', title: 'Beber água', status: 'done' }),
      makeEntry({ id: 'a3', entryDate: '2027-01-07', routineId: 'r_agua', title: 'Beber água', status: 'done' }),
      // Rotina fraca (< 40%): 1/4 (25%), com falhas à noite por Cansaço
      makeEntry({ id: 'b1', entryDate: '2027-01-05', routineId: 'r_ler', title: 'Ler 20 páginas', periodOfDay: 'night', status: 'done' }),
      makeEntry({
        id: 'b2',
        entryDate: '2027-01-10',
        routineId: 'r_ler',
        title: 'Ler 20 páginas',
        periodOfDay: 'night',
        status: 'missed',
        reasonId: 'reason_cansaco',
        reasonName: 'Cansaço / Sem energia',
        reasonKind: 'friction',
      }),
      makeEntry({
        id: 'b3',
        entryDate: '2027-01-17',
        routineId: 'r_ler',
        title: 'Ler 20 páginas',
        periodOfDay: 'night',
        status: 'missed',
        reasonId: 'reason_cansaco',
        reasonName: 'Cansaço / Sem energia',
        reasonKind: 'friction',
      }),
      makeEntry({
        id: 'b4',
        entryDate: '2027-01-24',
        routineId: 'r_ler',
        title: 'Ler 20 páginas',
        periodOfDay: 'night',
        status: 'missed',
        reasonId: null,
        reasonName: null,
        reasonKind: null,
      }),
      // Tarefa pontual pulada por Imprevisto
      makeEntry({
        id: 'p1',
        entryDate: '2027-01-12',
        entryType: 'one_off',
        routineId: null,
        title: 'Varrer a casa',
        goalId: null,
        goalTitle: null,
        status: 'skipped',
        reasonId: 'reason_viagem',
        reasonName: 'Viagem / Fora da rotina',
        reasonKind: 'exception',
      }),
    ];

    const previousEntries: ReportEntryRow[] = [
      makeEntry({ id: 'prev1', entryDate: '2026-12-10', status: 'done' }),
      makeEntry({ id: 'prev2', entryDate: '2026-12-11', status: 'missed' }),
      makeEntry({ id: 'prev3', entryDate: '2026-12-12', status: 'missed' }),
      makeEntry({ id: 'prev4', entryDate: '2026-12-13', status: 'missed' }),
    ];

    const goals: ReportGoalRow[] = [
      makeGoal({ id: 'g1', title: 'Inglês B2', completedSubgoals: 3, totalSubgoals: 5, completedInPeriod: 1 }),
      makeGoal({
        id: 'g2',
        title: 'Reserva de emergência',
        completedSubgoals: 1,
        totalSubgoals: 4,
        completedInPeriod: 0,
        lastSubgoalCompletedAt: '2026-12-01',
      }),
    ];

    const summary = buildReportSummary({
      period: 'month',
      range,
      entries,
      previousEntries,
      goals,
      filters: DEFAULT_REPORT_FILTERS,
      todayDate: today,
    });

    expect(summary.totalEntries).toBe(8);
    expect(summary.completedCount).toBe(4);
    expect(summary.skippedCount).toBe(1);
    expect(summary.missedCount).toBe(3);
    expect(summary.completionRate).toBe(50);
    expect(summary.previousCompletionRate).toBe(25);
    expect(summary.completionDelta).toBe(25);

    // Fixas vs Pontuais
    expect(summary.fixedBreakdown.total).toBe(7);
    expect(summary.fixedBreakdown.completed).toBe(4);
    expect(summary.oneOffBreakdown.total).toBe(1);
    expect(summary.oneOffBreakdown.skipped).toBe(1);

    // Ranking de rotinas
    expect(summary.strongestRoutines[0]?.title).toBe('Beber água');
    expect(summary.weakestRoutines[0]?.title).toBe('Ler 20 páginas');

    // Motivos: 2 Atrito, 1 Imprevisto, 1 Sem motivo
    expect(summary.reasonBreakdown.totalIssues).toBe(4);
    expect(summary.reasonBreakdown.frictionCount).toBe(2);
    expect(summary.reasonBreakdown.exceptionCount).toBe(1);
    expect(summary.reasonBreakdown.missingCount).toBe(1);

    // Insights determinísticos devem detectar rotina < 40% e principal causa de atrito à noite
    expect(summary.insights.some((i) => i.badge === 'Rotina abaixo de 40%')).toBe(true);
    expect(summary.insights.some((i) => i.badge === 'Principal causa de atrito')).toBe(true);
    // Deve detectar Domingo crítico (10, 17 e 24 jan 2027 são domingos — 0/3 concluídas)
    expect(summary.insights.some((i) => i.badge === 'Dia crítico da semana')).toBe(true);
  });

  it('monta detalhe do dia corretamente para o Bottom Sheet', () => {
    const entries: ReportEntryRow[] = [
      makeEntry({ id: '1', entryDate: '2027-01-18', status: 'done' }),
      makeEntry({ id: '2', entryDate: '2027-01-18', status: 'missed', reasonName: 'Cansaço / Sem energia' }),
      makeEntry({ id: '3', entryDate: '2027-01-19', status: 'done' }),
    ];

    const detail = buildDayDetail('2027-01-18', entries);
    expect(detail.formattedTitle).toBe('Seg, 18 de Janeiro');
    expect(detail.totalCount).toBe(2);
    expect(detail.completedCount).toBe(1);
    expect(detail.missedCount).toBe(1);
    expect(detail.completionRate).toBe(50);
  });
});
