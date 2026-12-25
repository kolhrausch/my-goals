# Minhas metas

App de metas mensais, trimestrais e anuais, com porcentagem de conclusão e gráficos. Funciona no navegador do PC, do iPhone e do Android, pode ser instalado na tela inicial e abre sem internet.

## Onde os dados ficam

- **Sem Firebase configurado** (`firebaseConfig = null` em `config.js`): só no `localStorage` daquele navegador.
- **Com Firebase:** na conta de cada pessoa, sincronizados entre os aparelhos. Ao entrar, as metas que estavam só naquele navegador vão para a conta.

## Colocar no ar

1. **Site (GitHub Pages):** em Settings > Pages, escolha "Deploy from a branch", a branch principal e a pasta `/ (root)`.
2. **Projeto Firebase:** em <https://console.firebase.google.com>, crie um projeto no plano gratuito.
3. **Login:** em Authentication, ative o provedor "Email/Password".
4. **Banco:** em Firestore Database, crie o banco em modo de produção. Na aba Rules, cole o conteúdo de `firestore.rules` e publique.
5. **Ligação:** na página inicial do projeto, registre um app da Web e copie os valores de `firebaseConfig` para `config.js`. Eles não são secretos.

## Rodar e testar

```sh
npm start   # http://localhost:8000
npm test
```

Não há etapa de build. Para testar o login sem um projeto real, use em `config.js` o valor `{ apiKey: 'demo', projectId: 'demo-metas', emulator: true }` e rode `npx firebase-tools emulators:start --project demo-metas`.

## Arquivos

- `goals.js`: regras das metas e cálculos
- `store.js`: metas salvas só no navegador
- `cloud.js`: conta e sincronização pelo Firebase
- `app.js`, `index.html`, `styles.css`: tela
- `sw.js`, `manifest.webmanifest`, `icons/`: instalação e uso sem internet
- `vendor/firebase/`: SDK do Firebase 13.5.1 (licença Apache 2.0), com os imports apontando para os arquivos locais
