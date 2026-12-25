// Metas salvas só neste navegador. Usado enquanto config.js não tem o Firebase.

const KEY = 'my-goals';

function read() {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; }
}

export const localGoals = () => Object.entries(read()).map(([id, g]) => ({ ...g, id }));

export function clearLocalGoals() {
  localStorage.removeItem(KEY);
}

export function openLocal({ onChange, onStatus, onWriteError }) {
  const emit = () => onChange(localGoals());
  const write = change => {
    const all = read();
    change(all);
    try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { onWriteError(); }
    emit();
  };
  addEventListener('storage', e => { if (e.key === KEY) emit(); });
  onStatus('local');
  emit();
  return {
    newId: () => crypto.randomUUID(),
    put: ({ id, ...body }) => write(all => { all[id] = body; }),
    remove: id => write(all => { delete all[id]; }),
  };
}
