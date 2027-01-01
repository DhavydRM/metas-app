import { describe, expect, it } from 'vitest';
import {
  addDays,
  buildMonthGrid,
  formatCompactDatePtBr,
  formatHeaderDatePtBr,
  formatMonthYearPtBr,
  getDayOfWeek,
  getRelativeDayTitle,
  toIsoDate,
} from '@/features/hoje/dateUtils';
import {
  classifyYesterdayPending,
  computeDayProgress,
  formatEntryReasonLabel,
  getVisibleReasonNote,
  groupEntriesByPeriod,
  INTERNAL_NOTE_CARRIED,
  INTERNAL_NOTE_DISMISSED,
  isRoutineScheduledForDate,
} from '@/features/hoje/logic';
import { DailyEntryView, RoutineRecord } from '@/features/hoje/types';

function makeEntry(overrides: Partial<DailyEntryView> = {}): DailyEntryView {
  return {
    id: 'ent_1',
    entryDate: '2027-01-01',
    entryType: 'routine',
    routineId: 'rtn_1',
    title: 'Praticar 30 min de inglês',
    periodOfDay: 'morning',
    goalId: null,
    goalTitle: null,
    status: 'pending',
    reasonId: null,
    reasonName: null,
    reasonKind: null,
    reasonNote: null,
    carriedFromDate: null,
    updatedAt: '2027-01-01T09:00:00.000Z',
    ...overrides,
  };
}

describe('Regras puras e utilitários de data — Jornada Hoje', () => {
  it('formata datas locais e lida com virada de ano sem deslocamento UTC', () => {
    expect(toIsoDate(new Date(2027, 0, 1, 12, 0, 0))).toBe('2027-01-01');
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31');
    expect(addDays('2027-01-01', 1)).toBe('2027-01-02');
    expect(getDayOfWeek('2027-01-01')).toBe(5);
    expect(formatHeaderDatePtBr('2027-01-01')).toBe('Sex, 1 jan 2027');
    expect(formatCompactDatePtBr('2027-01-01')).toBe('Sex, 1 jan');
    expect(formatMonthYearPtBr(2027, 0)).toBe('Janeiro 2027');
  });

  it('gera títulos relativos e grade mensal múltipla de 7 dias', () => {
    expect(getRelativeDayTitle('2027-01-01', '2027-01-01')).toBe('Hoje');
    expect(getRelativeDayTitle('2026-12-31', '2027-01-01')).toBe('Ontem');
    expect(getRelativeDayTitle('2027-01-02', '2027-01-01')).toBe('Amanhã');

    const grid = buildMonthGrid(2027, 0);
    expect(grid.length % 7).toBe(0);
    expect(grid.filter((c) => c.inCurrentMonth)).toHaveLength(31);
  });

  it('verifica recorrência semanal respeitando arquivamento e data de criação', () => {
    const routine: RoutineRecord = {
      id: 'rtn_1',
      title: 'Estudar inglês',
      daysOfWeek: [1, 3, 5],
      periodOfDay: 'morning',
      goalId: null,
      isArchived: false,
      createdAt: '2027-01-01T08:00:00.000Z',
    };

    expect(isRoutineScheduledForDate(routine, '2027-01-01')).toBe(true);
    expect(isRoutineScheduledForDate(routine, '2027-01-02')).toBe(false);
    expect(isRoutineScheduledForDate(routine, '2026-12-25')).toBe(false);
    expect(isRoutineScheduledForDate({ ...routine, isArchived: true }, '2027-01-01')).toBe(
      false,
    );
  });

  it('calcula progresso do dia e agrupa períodos na ordem canônica mantendo concluídas no grupo', () => {
    expect(computeDayProgress([])).toEqual({ completed: 0, total: 0, percentage: 0 });

    const entries = [
      makeEntry({ id: '1', periodOfDay: 'anytime', status: 'pending' }),
      makeEntry({ id: '2', periodOfDay: 'morning', status: 'done' }),
      makeEntry({ id: '3', periodOfDay: 'morning', status: 'pending' }),
      makeEntry({ id: '4', periodOfDay: 'night', status: 'missed' }),
    ];

    expect(computeDayProgress(entries)).toEqual({
      completed: 1,
      total: 4,
      percentage: 25,
    });

    const groups = groupEntriesByPeriod(entries);
    expect(groups.map((g) => g.period)).toEqual(['morning', 'night', 'anytime']);
    expect(groups[0]).toMatchObject({ label: 'Manhã', completedCount: 1, totalCount: 2 });
  });

  it('classifica pendências de ontem e formata legendas de motivo corretamente', () => {
    const yesterdayEntries: DailyEntryView[] = [
      makeEntry({ id: 'r1', entryType: 'routine', status: 'missed', reasonId: null }),
      makeEntry({
        id: 'r2',
        entryType: 'routine',
        status: 'missed',
        reasonId: 'reason_cansaco',
      }),
      makeEntry({ id: 'o1', entryType: 'one_off', routineId: null, status: 'pending' }),
      makeEntry({
        id: 'o2',
        entryType: 'one_off',
        routineId: null,
        status: 'missed',
        reasonNote: INTERNAL_NOTE_CARRIED,
      }),
      makeEntry({
        id: 'o3',
        entryType: 'one_off',
        routineId: null,
        status: 'missed',
        reasonNote: INTERNAL_NOTE_DISMISSED,
      }),
    ];

    const summary = classifyYesterdayPending('2026-12-31', yesterdayEntries);
    expect(summary.totalCount).toBe(2);
    expect(summary.routinesWithoutReason.map((e) => e.id)).toEqual(['r1']);
    expect(summary.unfinishedOneOffs.map((e) => e.id)).toEqual(['o1']);

    expect(getVisibleReasonNote(INTERNAL_NOTE_CARRIED)).toBeNull();
    expect(getVisibleReasonNote('Retornei tarde')).toBe('Retornei tarde');
    expect(
      formatEntryReasonLabel(
        makeEntry({ status: 'skipped', reasonName: 'Viagem / Fora da rotina' }),
      ),
    ).toBe('Pulada · Viagem / Fora da rotina');
    expect(formatEntryReasonLabel(makeEntry({ status: 'missed', reasonName: null }))).toBe(
      'Não feita · Sem motivo informado',
    );
  });
});
