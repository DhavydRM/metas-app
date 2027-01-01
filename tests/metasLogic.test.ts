import { describe, expect, it } from 'vitest';
import {
  calculateGoalProgress,
  filterGoals,
  formatDateLongBR,
  formatDateShortBR,
  formatIsoToInputBR,
  formatRoutineSchedule,
  getAvailableFilterYears,
  isGoalActiveInYear,
  maskDateInputBR,
  parseDateInputBRToIso,
  reorderSubgoals,
  shouldShowCompleteBanner,
  validateGoalForm,
} from '@/features/metas/logic';
import { GoalWithDetails } from '@/features/metas/types';

function makeGoal(overrides: Partial<GoalWithDetails> = {}): GoalWithDetails {
  return {
    id: 'goal_1',
    year: 2027,
    title: 'Alcançar fluência B2 em inglês',
    description: null,
    achievableNote: null,
    relevantNote: null,
    deadline: '2027-12-20',
    category: 'Estudos',
    status: 'active',
    createdAt: '2027-01-01T10:00:00.000Z',
    subgoals: [],
    linkedRoutines: [],
    progress: { completed: 0, total: 0, percentage: 0 },
    ...overrides,
  };
}

describe('Regras de negócio — Metas SMART', () => {
  it('calcula 0% quando a meta ainda não possui submetas', () => {
    expect(calculateGoalProgress([])).toEqual({
      completed: 0,
      total: 0,
      percentage: 0,
    });
  });

  it('calcula progresso proporcional com peso igual entre submetas', () => {
    expect(
      calculateGoalProgress([
        { isCompleted: true },
        { isCompleted: true },
        { isCompleted: true },
        { isCompleted: false },
        { isCompleted: false },
      ]),
    ).toEqual({ completed: 3, total: 5, percentage: 60 });

    expect(
      calculateGoalProgress([
        { isCompleted: true },
        { isCompleted: false },
        { isCompleted: false },
      ]),
    ).toEqual({ completed: 1, total: 3, percentage: 33 });
  });

  it('exibe banner de conclusão 100% apenas para meta ativa com todas submetas concluídas', () => {
    expect(shouldShowCompleteBanner({ status: 'active' }, [])).toBe(false);
    expect(
      shouldShowCompleteBanner({ status: 'active' }, [
        { isCompleted: true },
        { isCompleted: false },
      ]),
    ).toBe(false);
    expect(
      shouldShowCompleteBanner({ status: 'active' }, [
        { isCompleted: true },
        { isCompleted: true },
      ]),
    ).toBe(true);
    expect(
      shouldShowCompleteBanner({ status: 'completed' }, [{ isCompleted: true }]),
    ).toBe(false);
    expect(
      shouldShowCompleteBanner({ status: 'archived' }, [{ isCompleted: true }]),
    ).toBe(false);
  });

  it('reordena submetas explicitamente para cima/baixo e normaliza position', () => {
    const initial = [
      { id: 'a', position: 0 },
      { id: 'b', position: 1 },
      { id: 'c', position: 2 },
    ];

    const movedUp = reorderSubgoals(initial, 2, 'up');
    expect(movedUp.map((s) => `${s.id}:${s.position}`)).toEqual(['a:0', 'c:1', 'b:2']);

    const movedDown = reorderSubgoals(initial, 0, 'down');
    expect(movedDown.map((s) => `${s.id}:${s.position}`)).toEqual(['b:0', 'a:1', 'c:2']);

    // Limites superior e inferior não alteram a lista
    expect(reorderSubgoals(initial, 0, 'up').map((s) => s.id)).toEqual(['a', 'b', 'c']);
    expect(reorderSubgoals(initial, 2, 'down').map((s) => s.id)).toEqual(['a', 'b', 'c']);
  });

  it('mantém meta multi-ano visível continuamente do ano de criação até o ano do prazo', () => {
    const multiYearGoal = makeGoal({ year: 2027, deadline: '2028-11-30' });

    expect(isGoalActiveInYear(multiYearGoal, 2026)).toBe(false);
    expect(isGoalActiveInYear(multiYearGoal, 2027)).toBe(true);
    expect(isGoalActiveInYear(multiYearGoal, 2028)).toBe(true);
    expect(isGoalActiveInYear(multiYearGoal, 2029)).toBe(false);
  });

  it('filtra metas por status, categoria e ano corretamente', () => {
    const goals = [
      makeGoal({ id: 'g1', status: 'active', category: 'Estudos', year: 2027, deadline: '2028-06-01' }),
      makeGoal({ id: 'g2', status: 'active', category: 'Saúde', year: 2027, deadline: '2027-10-15' }),
      makeGoal({ id: 'g3', status: 'completed', category: 'Estudos', year: 2027, deadline: '2027-05-01' }),
    ];

    expect(
      filterGoals(goals, { status: 'active', category: null, year: null }).map((g) => g.id),
    ).toEqual(['g1', 'g2']);

    expect(
      filterGoals(goals, { status: 'active', category: 'Estudos', year: 2028 }).map((g) => g.id),
    ).toEqual(['g1']);

    expect(
      filterGoals(goals, { status: 'completed', category: null, year: null }).map((g) => g.id),
    ).toEqual(['g3']);
  });

  it('gera anos disponíveis no filtro incluindo anos extremos das metas', () => {
    const years = getAvailableFilterYears(
      [{ year: 2027, deadline: '2029-03-01' }],
      2027,
    );
    expect(years).toEqual([2026, 2027, 2028, 2029]);
  });

  it('formata, mascara e valida datas em pt-BR rejeitando datas inexistentes', () => {
    expect(maskDateInputBR('20122027')).toBe('20/12/2027');
    expect(parseDateInputBRToIso('20/12/2027')).toBe('2027-12-20');
    expect(parseDateInputBRToIso('31/02/2027')).toBeNull();
    expect(parseDateInputBRToIso('99/99/2027')).toBeNull();
    expect(formatDateShortBR('2027-12-20')).toBe('20 Dez 2027');
    expect(formatDateLongBR('2027-12-20')).toBe('20 de dezembro de 2027');
    expect(formatIsoToInputBR('2027-09-30')).toBe('30/09/2027');
  });

  it('formata recorrência e período de rotinas vinculadas', () => {
    expect(formatRoutineSchedule([1, 3, 5], 'morning')).toBe('Seg, Qua, Sex · Manhã');
    expect(formatRoutineSchedule([0, 1, 2, 3, 4, 5, 6], 'anytime')).toBe(
      'Todos os dias · Qualquer hora',
    );
    expect(formatRoutineSchedule([1, 2, 3, 4, 5], 'night')).toBe('Seg a Sex · Noite');
  });

  it('valida campos obrigatórios do formulário SMART', () => {
    const invalid = validateGoalForm({ title: '   ', deadlineInput: '31/02/2027' });
    expect(invalid.isValid).toBe(false);
    expect(invalid.errors.title).toBeDefined();
    expect(invalid.errors.deadline).toBeDefined();

    const valid = validateGoalForm({
      title: 'Ler 12 livros',
      deadlineInput: '31/12/2027',
    });
    expect(valid.isValid).toBe(true);
    expect(valid.deadlineIso).toBe('2027-12-31');
  });
});
