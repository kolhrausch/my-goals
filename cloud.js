// Conta e metas sincronizadas pelo Firebase.
// O Firestore guarda uma cópia no aparelho e envia as alterações quando a internet volta.

import { initializeApp } from './vendor/firebase/firebase-app.js';
import {
  initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, connectAuthEmulator,
  onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  sendPasswordResetEmail, signOut,
} from './vendor/firebase/firebase-auth.js';
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager, connectFirestoreEmulator,
  collection, doc, setDoc, deleteDoc, onSnapshot, waitForPendingWrites, terminate, clearIndexedDbPersistence,
} from './vendor/firebase/firebase-firestore.js';
import { localGoals, clearLocalGoals } from './store.js';

const OFFLINE_AFTER_MS = 4000;

const ERRORS = {
  'auth/invalid-credential': 'E-mail ou senha incorretos.',
  'auth/wrong-password': 'E-mail ou senha incorretos.',
  'auth/user-not-found': 'E-mail ou senha incorretos.',
  'auth/invalid-email': 'Digite um e-mail válido.',
  'auth/email-already-in-use': 'Já existe uma conta com este e-mail. Use Entrar.',
  'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.',
  'auth/password-does-not-meet-requirements': 'Escolha uma senha mais forte.',
  'auth/too-many-requests': 'Muitas tentativas. Espere alguns minutos e tente de novo.',
  'auth/network-request-failed': 'Sem conexão com a internet.',
  'auth/admin-restricted-operation': 'Este app não aceita contas novas.',
};

export const errorText = e => ERRORS[e?.code] ?? 'Não foi possível concluir. Tente de novo.';

/**
 * onUser(email | null) avisa quando alguém entra ou sai.
 * onStatus(status) recebe 'ready', 'offline' ou 'unavailable'.
 * onImported(n) avisa que n metas deste navegador foram para a conta.
 */
export function openCloud({ emulator, ...config }, { onUser, onChange, onStatus, onWriteError, onImported }) {
  const app = initializeApp(config);
  const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
  auth.languageCode = 'pt-BR';
  const db = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  });
  if (emulator) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
  }

  let goals = null;
  let stop = () => {};

  function follow() {
    let timer;
    const unsubscribe = onSnapshot(goals, { includeMetadataChanges: true }, snap => {
      const { fromCache } = snap.metadata;
      if (!fromCache) {
        clearTimeout(timer);
        timer = null;
        onStatus('ready');
      } else {
        timer ??= setTimeout(() => onStatus('offline'), OFFLINE_AFTER_MS);
      }
      // Um cache vazio não quer dizer que a conta não tem metas.
      if (!fromCache || !snap.empty) onChange(snap.docs.map(d => ({ ...d.data(), id: d.id })));
    }, () => { clearTimeout(timer); onStatus('unavailable'); });
    stop = () => { clearTimeout(timer); unsubscribe(); };
  }

  async function importLocal() {
    const local = localGoals();
    if (!local.length) return;
    try {
      await Promise.all(local.map(({ id, ...body }) => setDoc(doc(goals, id), body)));
      clearLocalGoals();
      onImported(local.length);
    } catch { onWriteError(); }
  }

  onAuthStateChanged(auth, user => {
    stop();
    goals = user && collection(db, 'users', user.uid, 'goals');
    onUser(user?.email ?? null);
    if (!user) return;
    follow();
    importLocal();
  });

  return {
    signIn: (email, password) => signInWithEmailAndPassword(auth, email, password),
    signUp: (email, password) => createUserWithEmailAndPassword(auth, email, password),
    resetPassword: email => sendPasswordResetEmail(auth, email),

    /** Sai e apaga a cópia deste aparelho. Resolve false se ainda há alterações por enviar. */
    async signOut() {
      const sent = await Promise.race([
        waitForPendingWrites(db).then(() => true),
        new Promise(r => setTimeout(r, 5000, false)),
      ]);
      if (!sent) return false;
      stop();
      await signOut(auth);
      await terminate(db);
      await clearIndexedDbPersistence(db).catch(() => {}); // outra aba ainda aberta
      location.reload();
      return true;
    },

    newId: () => doc(goals).id,
    put: ({ id, ...body }) => { setDoc(doc(goals, id), body).catch(onWriteError); },
    remove: id => { deleteDoc(doc(goals, id)).catch(onWriteError); },
  };
}
