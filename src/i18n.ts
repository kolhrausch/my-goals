import type { Kind, Tally } from './goals.ts';

export type Language = 'en' | 'pt';

const en = {
  goals: 'Goals',
  progress: 'Progress',
  settings: 'Settings',
  kinds: { month: 'Monthly', quarter: 'Quarterly', year: 'Yearly' } as Record<Kind, string>,
  months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August',
    'September', 'October', 'November', 'December'],
  quarter: (n: number) => `Quarter ${n}`,
  quarterShort: (n: number) => `Q${n}`,
  wholeYear: 'Whole year',
  goalsFor: (period: string, year: number) => `${period} ${year}`,
  previousYear: 'Previous year',
  nextYear: 'Next year',
  empty: 'No goals here yet.',
  addGoal: 'Add goal',
  newGoal: 'New goal',
  editGoal: 'Edit goal',
  title: 'Goal',
  titleHint: 'Read 2 books',
  type: 'Type',
  period: 'Period',
  amount: 'Amount to reach (optional)',
  amountHint: '2',
  repeat: { month: 'Repeat every month until December', quarter: 'Repeat every quarter until the end of the year', year: '' } as Record<Kind, string>,
  save: 'Save',
  cancel: 'Cancel',
  delete: 'Delete goal',
  deleteQuestion: 'Delete this goal?',
  deleteConfirm: 'Delete',
  increase: 'Increase',
  decrease: 'Decrease',
  count: (a: number, b: number) => `${a} of ${b}`,
  yearSummary: (t: Tally, year: number) => t.total
    ? `${t.done} of ${t.total} ${t.total === 1 ? 'goal' : 'goals'} completed in ${year}`
    : `No goals in ${year} yet`,
  noGoals: 'No goals',
  monthlyChart: 'Monthly goals completed',
  quarterlyChart: 'Quarterly goals completed',
  completed: 'Completed',
  pending: 'Pending',
  periodSummary: (name: string, t: Tally) => t.total
    ? `${name}: ${t.done} of ${t.total} completed (${t.pct}%)` : `${name}: no goals`,
  language: 'Language',
  storageNote: 'Your goals are saved only on this iPhone. Deleting the app deletes them.',
  installHint: 'To install, tap Share in Safari, then Add to Home Screen. Open the app from its new icon before adding goals: goals added here do not move to it.',
  saveFailed: 'Your last change could not be saved.',
};

const pt: typeof en = {
  goals: 'Metas',
  progress: 'Progresso',
  settings: 'Ajustes',
  kinds: { month: 'Mensais', quarter: 'Trimestrais', year: 'Anuais' },
  months: ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto',
    'Setembro', 'Outubro', 'Novembro', 'Dezembro'],
  quarter: n => `${n}º trimestre`,
  quarterShort: n => `${n}º tri`,
  wholeYear: 'Ano todo',
  goalsFor: (period, year) => `${period} de ${year}`,
  previousYear: 'Ano anterior',
  nextYear: 'Próximo ano',
  empty: 'Nenhuma meta aqui ainda.',
  addGoal: 'Adicionar meta',
  newGoal: 'Nova meta',
  editGoal: 'Editar meta',
  title: 'Meta',
  titleHint: 'Ler 2 livros',
  type: 'Tipo',
  period: 'Período',
  amount: 'Quantidade a alcançar (opcional)',
  amountHint: '2',
  repeat: { month: 'Repetir todo mês até dezembro', quarter: 'Repetir todo trimestre até o fim do ano', year: '' },
  save: 'Salvar',
  cancel: 'Cancelar',
  delete: 'Excluir meta',
  deleteQuestion: 'Excluir esta meta?',
  deleteConfirm: 'Excluir',
  increase: 'Aumentar',
  decrease: 'Diminuir',
  count: (a, b) => `${a} de ${b}`,
  yearSummary: (t, year) => t.total
    ? `${t.done} de ${t.total} ${t.total === 1 ? 'meta concluída' : 'metas concluídas'} em ${year}`
    : `Nenhuma meta em ${year} ainda`,
  noGoals: 'Nenhuma meta',
  monthlyChart: 'Metas mensais concluídas',
  quarterlyChart: 'Metas trimestrais concluídas',
  completed: 'Concluídas',
  pending: 'Pendentes',
  periodSummary: (name, t) => t.total
    ? `${name}: ${t.done} de ${t.total} ${t.total === 1 ? 'concluída' : 'concluídas'} (${t.pct}%)` : `${name}: nenhuma meta`,
  language: 'Idioma',
  storageNote: 'Suas metas ficam salvas só neste iPhone. Apagar o app apaga as metas.',
  installHint: 'Para instalar, toque em Compartilhar no Safari e depois em Adicionar à Tela de Início. Abra o app pelo novo ícone antes de criar metas: as metas criadas aqui não vão para ele.',
  saveFailed: 'Não foi possível salvar a última alteração.',
};

export const STRINGS = { en, pt };
export type Strings = typeof en;

export function periodName(t: Strings, kind: Kind, index: number): string {
  if (kind === 'month') return t.months[index];
  return kind === 'quarter' ? t.quarter(index + 1) : t.wholeYear;
}

export function periodShort(t: Strings, kind: Kind, index: number): string {
  if (kind === 'month') return t.months[index].slice(0, 3);
  return kind === 'quarter' ? t.quarterShort(index + 1) : t.wholeYear;
}
