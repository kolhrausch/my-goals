# Minhas metas

App de metas mensais, trimestrais e anuais, com porcentagem de conclusão e gráficos. Funciona no navegador do PC, do iPhone e do Android.

## Onde os dados ficam

- **Publicado no Claude (Artifact):** cada pessoa tem sua lista privada, sincronizada entre os aparelhos em que entrar com a mesma conta.
- **Rodando localmente:** as metas ficam só no `localStorage` daquele navegador, sem sincronização.

## Rodar e testar

```sh
npm start   # http://localhost:8000
npm test
```

Não há dependências nem etapa de build.

## Arquivos

- `goals.js`: regras das metas e cálculos
- `store.js`: armazenamento (sincronizado ou local)
- `app.js`, `index.html`, `styles.css`: tela
