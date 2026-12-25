// Onde as metas ficam salvas.
// Publicado no Claude: banco sincronizado, privado por pessoa.
// Aberto fora do Claude: localStorage deste navegador.

const KEY = 'my-goals';
const SLOW_MS = 10000;

/**
 * onChange(goals) recebe a lista completa a cada mudança.
 * onStatus(status) recebe 'ready', 'local', 'slow' ou 'unavailable'.
 * onWriteError() avisa que uma alteração não foi salva.
 */
export function openStore(handlers) {
  return window.claude?.use ? openSynced(handlers) : openLocal(handlers);
}

function openLocal({ onChange, onStatus, onWriteError }) {
  const read = () => {
    try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; }
  };
  const emit = () => onChange(Object.entries(read()).map(([id, g]) => ({ ...g, id })));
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

function openSynced({ onChange, onStatus, onWriteError }) {
  let collection = null;
  let saved = new Map();
  const pending = new Map(); // id -> corpo a gravar, ou null para excluir
  const writing = new Set();

  const emit = () => {
    const all = new Map(saved);
    for (const [id, body] of pending) body ? all.set(id, body) : all.delete(id);
    onChange([...all].map(([id, g]) => ({ ...g, id })));
  };

  // Uma gravação por vez em cada meta; toques rápidos viram uma gravação só.
  async function flush(id) {
    if (writing.has(id)) return;
    writing.add(id);
    while (pending.has(id)) {
      const body = pending.get(id);
      const ref = collection.doc(id);
      const send = () => body ? ref.set(body) : ref.delete();
      let ok = true;
      try {
        await send().catch(async e => {
          if (e?.code !== 'unavailable') throw e;
          await new Promise(r => setTimeout(r, 500 + Math.random() * 1000));
          await send();
        });
      } catch { ok = false; }
      if (pending.get(id) !== body) continue;
      pending.delete(id);
      if (ok) body ? saved.set(id, body) : saved.delete(id);
      else onWriteError();
      emit();
    }
    writing.delete(id);
  }

  const queue = (id, body) => { pending.set(id, body); emit(); flush(id); };

  const slow = setTimeout(() => onStatus('slow'), SLOW_MS);
  (async () => {
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    const uid = await user?.id();
    if (!db || !uid) throw new Error('sem acesso ao banco');
    collection = db.collection(`data/users/${uid}`);
    collection.onSnapshot(snap => {
      saved = new Map(snap.docs.map(d => [d.id, d.data()]));
      if (!snap.metadata.fromCache) { clearTimeout(slow); onStatus('ready'); }
      emit();
    }, () => { clearTimeout(slow); onStatus('unavailable'); });
  })().catch(() => { clearTimeout(slow); onStatus('unavailable'); });

  return {
    newId: () => collection.doc().id,
    put: ({ id, ...body }) => queue(id, body),
    remove: id => queue(id, null),
  };
}
