# Quasar Estoque

Painel de controle de estoque: visão geral do inventário, alerta de reposição e lista completa de produtos.

## O que ele faz

- **Visão geral** — total de produtos, valor em estoque, itens críticos e quantidade de categorias.
- **Reposição** — tabela dos produtos que precisam de reposição, com nível de criticidade.
- **Catálogo** — lista de todos os produtos, com busca, ordenação por coluna e paginação.

Os produtos são dados de exemplo definidos em `src/lib/inventory.ts`. Troque essa lista pelos seus produtos reais.

## Stack

- [TanStack Start](https://tanstack.com/start) (React 19 + Vite 7)
- TypeScript
- Tailwind CSS v4
- [shadcn/ui](https://ui.shadcn.com)

## Rodando localmente

Pré-requisito: [Node.js](https://nodejs.org) 20 ou superior.

```sh
npm install
npm run dev
```

Abra http://localhost:8080 no navegador.

Para gerar a versão de produção:

```sh
npm run build
npm run preview
```

## Estrutura

```text
src/
  routes/        páginas (TanStack Router, arquivo por rota)
  components/ui/ componentes de interface (shadcn/ui)
  lib/           dados de exemplo e utilidades
  styles.css     tema e variáveis de cor
public/          favicon, robots.txt
```

## Testes

```sh
npx vitest run
```
