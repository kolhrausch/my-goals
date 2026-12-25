// Regras das metas, sem nada de tela ou de armazenamento.

export const MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

export const KINDS = {
  month: { label: 'Mensais', count: 12, name: i => MONTHS[i], short: i => MONTHS[i].slice(0, 3) },
  quarter: { label: 'Trimestrais', count: 4, name: i => `${i + 1}º trimestre`, short: i => `${i + 1}º tri` },
  year: { label: 'Anuais', count: 1, name: () => 'Ano todo', short: () => 'Ano' },
};

/** Em dezembro a pessoa já está planejando o ano seguinte. */
export function startYear(today) {
  return today.getFullYear() + (today.getMonth() === 11 ? 1 : 0);
}

/** Índice do período atual dentro do ano mostrado, ou 0 se for outro ano. */
export function currentIndex(kind, year, today) {
  if (kind === 'year' || year !== today.getFullYear()) return 0;
  return kind === 'month' ? today.getMonth() : Math.floor(today.getMonth() / 3);
}

/** Texto do campo de quantidade para um inteiro positivo, ou null. */
export function parseTarget(text) {
  const n = Number(text);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export function newGoal({ title, kind, year, index, target }, now = Date.now()) {
  return { title: title.trim(), kind, year, index, target, current: 0, done: false, createdAt: now };
}

export function setDone(goal, done) {
  if (!goal.target) return { ...goal, done };
  const current = done ? goal.target : Math.min(goal.current, goal.target - 1);
  return { ...goal, done, current };
}

export function setCurrent(goal, value) {
  const current = Math.max(0, Math.min(goal.target, value));
  return { ...goal, current, done: current >= goal.target };
}

export function editGoal(goal, { title, index, target }) {
  const next = { ...goal, title: title.trim(), index, target };
  if (target === goal.target) return next;
  if (!target) return { ...next, current: 0 };
  // Uma meta simples já concluída continua concluída ao ganhar uma quantidade.
  if (!goal.target && goal.done) return { ...next, current: target };
  return setCurrent(next, goal.current);
}

export function tally(goals) {
  const total = goals.length;
  const done = goals.filter(g => g.done).length;
  // Arredonda para baixo: 100% só aparece quando tudo foi concluído.
  return { total, done, pct: total ? Math.floor(done / total * 100) : 0 };
}

export function summarize(goals, year) {
  const ofYear = goals.filter(g => g.year === year);
  const kinds = {};
  for (const [kind, { count }] of Object.entries(KINDS)) {
    const ofKind = ofYear.filter(g => g.kind === kind);
    kinds[kind] = {
      ...tally(ofKind),
      periods: Array.from({ length: count }, (_, i) => tally(ofKind.filter(g => g.index === i))),
    };
  }
  return { ...tally(ofYear), kinds };
}
