import {
  KINDS, startYear, currentIndex, parseTarget, newGoal, setDone, setCurrent, editGoal, summarize,
} from './goals.js';
import { openLocal } from './store.js';
import { firebaseConfig } from './config.js';

const $ = id => document.getElementById(id);
const today = new Date();
const view = { year: startYear(today), kind: 'month', index: 0 };
view.index = currentIndex(view.kind, view.year, today);

const NOTICES = {
  local: 'Suas metas estão salvas só neste navegador.',
  offline: 'Sem conexão. Você pode continuar usando: as alterações serão enviadas quando a internet voltar.',
  unavailable: 'Não foi possível acessar suas metas. Recarregue a página para tentar de novo.',
};
const CAN_ADD = ['ready', 'local', 'offline'];

let goals = [];
let status = 'loading'; // ou 'signed-out', 'ready', 'local', 'offline', 'unavailable'
let email = null;
let signingUp = false;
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
    : status === 'signed-out' ? 'Entre para ver suas metas.'
    : status === 'unavailable' ? 'Metas indisponíveis no momento.'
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
  $('add-submit').disabled = !CAN_ADD.includes(status);
}

function render() {
  $('notice').hidden = !NOTICES[status];
  $('notice').textContent = NOTICES[status] ?? '';
  $('login').hidden = status !== 'signed-out';
  for (const id of ['content', 'pct', 'meters']) $(id).hidden = status === 'signed-out';
  $('account').hidden = !email;
  $('account-email').textContent = email ?? '';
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

const handlers = {
  onChange: next => { goals = next; if (status === 'loading') status = 'ready'; render(); },
  onStatus: next => { status = next; render(); },
  onWriteError: () => toast('Não foi possível salvar a última alteração. Tente de novo.'),
  onUser: next => {
    email = next;
    goals = [];
    status = email ? 'loading' : 'signed-out';
    $('login-password').value = '';
    render();
  },
  onImported: n => toast(`${plural(n, 'meta deste navegador foi levada', 'metas deste navegador foram levadas')} para sua conta.`),
};

function setLoginMode(signUp) {
  signingUp = signUp;
  $('login-heading').textContent = signUp ? 'Crie sua conta' : 'Entre na sua conta';
  $('login-submit').textContent = signUp ? 'Criar conta' : 'Entrar';
  $('login-mode').textContent = signUp ? 'Já tenho uma conta' : 'Criar uma conta';
  $('login-reset').hidden = signUp;
  $('login-password').autocomplete = signUp ? 'new-password' : 'current-password';
  $('login-message').textContent = '';
}

async function startCloud() {
  render();
  const { openCloud, errorText } = await import('./cloud.js');
  const cloud = openCloud(firebaseConfig, handlers);
  store = cloud;

  const attempt = async (action, success = '') => {
    $('login-submit').disabled = true;
    $('login-message').textContent = 'Aguarde…';
    try {
      await action();
      $('login-message').textContent = success;
    } catch (e) {
      $('login-message').textContent = errorText(e);
    }
    $('login-submit').disabled = false;
  };

  $('login').onsubmit = e => {
    e.preventDefault();
    const enter = signingUp ? cloud.signUp : cloud.signIn;
    attempt(() => enter($('login-email').value.trim(), $('login-password').value));
  };
  $('login-mode').onclick = () => setLoginMode(!signingUp);
  $('login-reset').onclick = () => {
    if (!$('login-email').reportValidity()) return;
    attempt(() => cloud.resetPassword($('login-email').value.trim()),
      'Se houver uma conta com este e-mail, você vai receber um link para criar outra senha.');
  };
  $('sign-out').onclick = async () => {
    $('sign-out').disabled = true;
    const left = await cloud.signOut();
    $('sign-out').disabled = false;
    if (!left) toast('Ainda há alterações por enviar. Conecte-se à internet antes de sair.');
  };
}

if (firebaseConfig) {
  startCloud().catch(() => { status = 'unavailable'; render(); });
} else {
  store = openLocal(handlers);
}

navigator.serviceWorker?.register('sw.js').catch(() => {});
