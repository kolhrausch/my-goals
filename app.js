import {
  KINDS, startYear, currentIndex, parseTarget, newGoal, setDone, setCurrent, editGoal, summarize,
} from './goals.js';
import { openStore } from './store.js';

const $ = id => document.getElementById(id);
const today = new Date();
const view = { year: startYear(today), kind: 'month', index: 0 };
view.index = currentIndex(view.kind, view.year, today);

const NOTICES = {
  local: 'Suas metas estão salvas só neste navegador.',
  slow: 'Ainda não foi possível carregar suas metas. Verifique sua conexão; vamos continuar tentando.',
  unavailable: 'Não foi possível acessar suas metas. Entre na sua conta do Claude e abra esta página de novo.',
};

let goals = [];
let status = 'loading';
let store;
let editing = null;
let undo = null;
let toastTimer;

// Todo texto digitado entra por textContent, nunca como HTML.
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k in node && k !== 'list') node[k] = v; else node.setAttribute(k, v);
  }
  node.append(...children);
  return node;
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

// Troca os filhos sem perder o foco de quem usa teclado.
function fill(parent, children) {
  const key = parent.contains(document.activeElement) && document.activeElement.dataset.key;
  parent.replaceChildren(...children);
  if (key) [...parent.querySelectorAll('[data-key]')].find(n => n.dataset.key === key)?.focus();
}

function pressable(key, pressed, onclick, props, ...children) {
  const b = el('button', { type: 'button', onclick, 'aria-pressed': String(pressed), ...props }, ...children);
  b.dataset.key = key;
  return b;
}

function show(kind, index) {
  Object.assign(view, { kind, index });
  render();
}

function column(kind, i, { total, done, pct }, max) {
  const name = KINDS[kind].name(i);
  const detail = total ? `${done} de ${plural(total, 'concluída', 'concluídas')} (${pct}%)` : 'Nenhuma meta';
  const bar = el('span', { className: 'bar' });
  const part = (n, cls) => {
    if (!n) return;
    const block = el('i', { className: cls });
    block.style.height = `calc((var(--h) - 34px) * ${n / max})`;
    bar.append(block);
  };
  part(total - done, 'k-left');
  part(done, 'k-done');
  return pressable(`${kind}-${i}`, view.kind === kind && view.index === i, () => show(kind, i),
    { className: 'col', 'aria-label': `${name}: ${detail}` },
    el('span', { className: 'plot' }, total ? `${done}/${total}` : '', bar),
    el('span', { className: 'tick' }, KINDS[kind].short(i)),
    el('span', { className: 'tip' }, el('b', {}, detail), name));
}

function renderSummary() {
  const sum = summarize(goals, view.year);
  $('year').textContent = view.year;
  $('pct').textContent = `${sum.pct}%`;
  $('water').style.height = `${sum.pct}%`;
  $('lead').textContent = status === 'loading' ? 'Carregando suas metas…'
    : sum.total ? `${sum.done} de ${plural(sum.total, 'meta concluída', 'metas concluídas')} em ${view.year}`
    : `Nenhuma meta em ${view.year} ainda. Adicione a primeira abaixo.`;

  $('meters').replaceChildren(...Object.entries(KINDS).map(([kind, { label }]) => {
    const k = sum.kinds[kind];
    const fillBar = el('i');
    fillBar.style.width = `${k.pct}%`;
    return el('div', {},
      el('div', { className: 'meter-label' }, el('b', {}, label),
        el('span', {}, k.total ? `${k.done} de ${k.total} · ${k.pct}%` : 'Nenhuma meta')),
      el('div', { className: 'meter', 'aria-hidden': 'true' }, fillBar));
  }));

  // Uma escala só para os dois gráficos, para as alturas serem comparáveis.
  const max = Math.max(1, ...['month', 'quarter'].flatMap(k => sum.kinds[k].periods.map(p => p.total)));
  for (const kind of ['month', 'quarter']) {
    fill($(`chart-${kind}`), sum.kinds[kind].periods.map((p, i) => column(kind, i, p, max)));
  }
}

function goalRow(goal) {
  const button = (key, label, name, onclick, disabled = false) => {
    const b = el('button', { type: 'button', onclick, disabled, 'aria-label': `${name}: ${goal.title}` }, label);
    b.dataset.key = `${key}-${goal.id}`;
    return b;
  };
  const box = el('input', { type: 'checkbox', checked: goal.done, onchange: e => store.put(setDone(goal, e.target.checked)) });
  box.dataset.key = `done-${goal.id}`;
  const row = el('li', { className: goal.done ? 'is-done' : '' },
    el('label', { className: 'goal' }, box, el('span', {}, goal.title)));
  if (goal.target) {
    row.append(el('div', { className: 'count' },
      button('minus', '−', 'Diminuir', () => store.put(setCurrent(goal, goal.current - 1)), goal.current <= 0),
      el('span', {}, `${goal.current} de ${goal.target}`),
      button('plus', '+', 'Aumentar', () => store.put(setCurrent(goal, goal.current + 1)), goal.current >= goal.target)));
  }
  row.append(el('div', { className: 'row-actions' },
    button('edit', 'Editar', 'Editar', () => openEdit(goal)),
    button('delete', 'Excluir', 'Excluir', () => removeGoal(goal))));
  return row;
}

function renderList() {
  const kind = KINDS[view.kind];
  fill($('tabs'), Object.entries(KINDS).map(([k, { label }]) =>
    pressable(k, k === view.kind, () => show(k, currentIndex(k, view.year, today)), {}, label)));

  $('periods').hidden = kind.count === 1;
  $('periods').classList.toggle('few', kind.count === 4);
  fill($('periods'), Array.from({ length: kind.count }, (_, i) =>
    pressable(String(i), i === view.index, () => show(view.kind, i), { 'aria-label': kind.name(i) }, kind.short(i))));

  $('list-title').textContent = view.kind === 'year' ? `Metas para ${view.year}`
    : `Metas de ${kind.name(view.index).toLowerCase()} de ${view.year}`;

  const shown = goals
    .filter(g => g.year === view.year && g.kind === view.kind && g.index === view.index)
    .sort((a, b) => a.createdAt - b.createdAt || a.id.localeCompare(b.id));
  fill($('list'), shown.length ? shown.map(goalRow)
    : [el('li', { className: 'empty' }, status === 'loading' ? 'Carregando…' : 'Nenhuma meta neste período.')]);

  const last = view.index >= kind.count - 1;
  $('repeat-row').hidden = last;
  $('repeat-label').textContent = view.kind === 'month'
    ? 'Repetir em todos os meses até dezembro' : 'Repetir em todos os trimestres até o fim do ano';
  $('add-submit').disabled = status !== 'ready' && status !== 'local';
}

function render() {
  $('notice').hidden = !NOTICES[status];
  $('notice').textContent = NOTICES[status] ?? '';
  renderSummary();
  renderList();
}

function toast(text, onUndo = null) {
  undo = onUndo;
  $('toast-text').textContent = text;
  $('toast-undo').hidden = !onUndo;
  $('toast').hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('toast').hidden = true; }, 7000);
}

function removeGoal(goal) {
  store.remove(goal.id);
  toast('Meta excluída.', () => store.put(goal));
}

function openEdit(goal) {
  editing = goal.id;
  const kind = KINDS[goal.kind];
  $('edit-title').value = goal.title;
  $('edit-target').value = goal.target ?? '';
  $('edit-period').replaceChildren(...Array.from({ length: kind.count }, (_, i) =>
    el('option', { value: i, selected: i === goal.index }, kind.name(i))));
  $('edit').showModal();
}

function changeYear(step) {
  view.year += step;
  view.index = currentIndex(view.kind, view.year, today);
  render();
}

$('year-prev').onclick = () => changeYear(-1);
$('year-next').onclick = () => changeYear(1);
$('toast-undo').onclick = () => { undo?.(); $('toast').hidden = true; };
$('edit-cancel').onclick = () => $('edit').close();

$('add').onsubmit = e => {
  e.preventDefault();
  const title = $('add-title').value;
  if (!title.trim() || $('add-submit').disabled) return;
  const target = parseTarget($('add-target').value);
  const repeat = $('add-repeat').checked && !$('repeat-row').hidden;
  const end = repeat ? KINDS[view.kind].count - 1 : view.index;
  for (let index = view.index; index <= end; index++) {
    store.put({ ...newGoal({ title, target, index, kind: view.kind, year: view.year }), id: store.newId() });
  }
  if (repeat) toast(`Meta criada em ${end - view.index + 1} períodos.`);
  $('add').reset();
  $('add-title').focus();
};

$('edit-form').onsubmit = e => {
  e.preventDefault();
  const goal = goals.find(g => g.id === editing);
  const title = $('edit-title').value;
  if (!title.trim()) return;
  if (goal) {
    store.put(editGoal(goal, {
      title, index: Number($('edit-period').value), target: parseTarget($('edit-target').value),
    }));
  } else {
    toast('Esta meta foi excluída em outro aparelho.');
  }
  $('edit').close();
};

// Quando uma versão nova da página é publicada, a tela volta como estava.
const DRAFT = ['add-title', 'add-target'];
const hot = window.claude?.hot;
hot?.snapshot(() => ({ view, draft: DRAFT.map(id => $(id).value), repeat: $('add-repeat').checked }));

function start(state) {
  if (state?.view) Object.assign(view, state.view);
  state?.draft?.forEach((value, i) => { $(DRAFT[i]).value = value; });
  if (state?.repeat) $('add-repeat').checked = true;
  render();
  store = openStore({
    onChange: next => { goals = next; render(); },
    onStatus: next => { status = next; render(); },
    onWriteError: () => toast('Não foi possível salvar a última alteração. Tente de novo.'),
  });
}
if (hot?.ready) hot.ready(start); else start(hot?.data);
