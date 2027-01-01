export type GoalStatus = 'active' | 'completed' | 'archived';

export type GoalCategory = 'Saúde' | 'Estudos' | 'Finanças' | 'Trabalho' | 'Pessoal';

export type PeriodOfDay = 'morning' | 'afternoon' | 'night' | 'anytime';

export interface Goal {
  id: string;
  // Ano de inclusão automática da meta (ano em que foi criada)
  year: number;
  title: string;
  description: string | null;
  achievableNote: string | null;
  relevantNote: string | null;
  // Prazo final em formato ISO YYYY-MM-DD (pilar Temporal)
  deadline: string;
  category: GoalCategory | null;
  status: GoalStatus;
  createdAt: string;
}

export interface Subgoal {
  id: string;
  goalId: string;
  title: string;
  // Prazo opcional em formato ISO YYYY-MM-DD
  deadline: string | null;
  position: number;
  isCompleted: boolean;
  completedAt: string | null;
}

export interface LinkedRoutine {
  id: string;
  title: string;
  // Dias da semana no padrão JS Date.getDay(): 0 (Dom) a 6 (Sáb)
  daysOfWeek: number[];
  periodOfDay: PeriodOfDay;
  goalId: string | null;
  isArchived: boolean;
  createdAt: string;
}

export interface GoalProgress {
  completed: number;
  total: number;
  percentage: number;
}

export interface GoalWithDetails extends Goal {
  subgoals: Subgoal[];
  linkedRoutines: LinkedRoutine[];
  progress: GoalProgress;
}

export interface GoalFilters {
  status: GoalStatus;
  category: GoalCategory | null;
  year: number | null;
}

export interface DraftSubgoalInput {
  id?: string;
  title: string;
  deadline: string | null;
}

export interface DraftRoutineInput {
  id?: string;
  title: string;
  daysOfWeek: number[];
  periodOfDay: PeriodOfDay;
}

export interface SaveGoalInput {
  title: string;
  description: string | null;
  achievableNote: string | null;
  relevantNote: string | null;
  deadline: string;
  category: GoalCategory | null;
  subgoals: DraftSubgoalInput[];
  routines: DraftRoutineInput[];
}
