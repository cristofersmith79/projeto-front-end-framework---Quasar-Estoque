Site no ar: <https://quasarestoques.lovable.app>.
# Quasar Estoque

Dashboard de controle de estoque (Projeto Front-end Framework — Desenvolvimento Web).

## Telas
- **Dashboard** — indicadores, gráficos, alerta de reposição e últimas movimentações
- **Produtos** — busca, filtros por categoria e status, ordenação, paginação e exportação CSV
- **Ficha do produto** — dados, margem, valor em estoque e histórico
- **Movimentações** — entradas e saídas, filtros e exportação CSV
- **Relatórios** — por categoria, por fornecedor e top 10 por valor
- **Configurações** — tema claro/escuro/sistema, cor principal, tamanho do texto, densidade, limite crítico e gráficos (salvas no navegador)

## Como rodar
Requer [Bun](https://bun.sh) (ou Node 20+ com npm).

```bash
bun install
bun run dev      # http://localhost:8080
bun run build    # versão de produção
bunx vitest run  # testes
```

Com npm: `npm install`, `npm run dev`, `npm run build`.

## Tecnologias
React 19, TanStack Start/Router, Tailwind CSS v4, Recharts e Lucide.

## Estrutura
- `src/routes/` — uma página por arquivo
- `src/components/` — menu/topo (`AppLayout`) e tabela de produtos
- `src/lib/inventory.ts` — dados de exemplo e cálculos
- `src/lib/settings.tsx` — configurações do usuário
