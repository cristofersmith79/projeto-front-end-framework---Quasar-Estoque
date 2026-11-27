import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { brl, CRITICAL_LIMIT, products, stockStatus, type Product } from "@/lib/inventory";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Quasar Estoque — Dashboard de Indicadores" },
      { name: "description", content: "Visão geral do estoque em tempo real: valor, itens críticos e categorias." },
      { property: "og:title", content: "Quasar Estoque — Dashboard de Indicadores" },
      { property: "og:description", content: "Visão geral do estoque em tempo real." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type SortKey = "name" | "category" | "qty";

function StatusBadge({ qty }: { qty: number }) {
  const s = stockStatus(qty);
  const cls =
    s === "Sem Estoque"
      ? "bg-destructive/15 text-destructive"
      : s === "Crítico"
        ? "bg-warning/15 text-warning"
        : "bg-success/15 text-success";
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${cls}`}>{s}</span>;
}

function ProductTable({ rows, title, subtitle }: { rows: Product[]; title: string; subtitle: string }) {
  const [sort, setSort] = useState<{ key: SortKey; asc: boolean }>({ key: "qty", asc: true });
  const [perPage, setPerPage] = useState(5);
  const [page, setPage] = useState(0);
  const sorted = useMemo(() => {
    const r = [...rows].sort((a, b) => {
      const v = sort.key === "qty" ? a.qty - b.qty : a[sort.key].localeCompare(b[sort.key]);
      return sort.asc ? v : -v;
    });
    return r;
  }, [rows, sort]);
  const pages = Math.max(1, Math.ceil(sorted.length / perPage));
  const p = Math.min(page, pages - 1);
  const slice = sorted.slice(p * perPage, p * perPage + perPage);
  const head = (key: SortKey, label: string, right = false) => (
    <th className={`px-4 py-3 font-medium ${right ? "text-right" : "text-left"}`}>
      <button
        onClick={() => setSort((s) => ({ key, asc: s.key === key ? !s.asc : true }))}
        className="inline-flex items-center gap-1 hover:text-foreground"
      >
        {label}
        <span className={sort.key === key ? "text-primary" : "opacity-30"}>
          {sort.key === key && !sort.asc ? "↓" : "↑"}
        </span>
      </button>
    </th>
  );
  return (
    <section className="rounded-2xl border bg-card">
      <div className="border-b px-5 py-4">
        <h2 className="font-display text-lg font-semibold">{title}</h2>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-muted-foreground">
            <tr className="border-b">
              {head("name", "Produto")}
              <th className="px-4 py-3 text-left font-medium">SKU</th>
              {head("category", "Categoria")}
              {head("qty", "Qtd", true)}
              <th className="px-4 py-3 text-left font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {slice.map((r) => (
              <tr key={r.id} className="border-b last:border-0 hover:bg-muted/40">
                <td className="px-4 py-3 font-medium">{r.name}</td>
                <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{r.sku}</td>
                <td className="px-4 py-3">{r.category}</td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {r.qty} {r.unit}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge qty={r.qty} />
                </td>
              </tr>
            ))}
            {slice.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                  Nenhum produto encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-4 px-5 py-3 text-sm text-muted-foreground">
        <label className="flex items-center gap-2">
          Itens por página:
          <select
            value={perPage}
            onChange={(e) => {
              setPerPage(Number(e.target.value));
              setPage(0);
            }}
            className="rounded-md border bg-background px-2 py-1 text-foreground"
          >
            {[5, 10, 25].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <span className="tabular-nums">
          {sorted.length === 0 ? 0 : p * perPage + 1}–{Math.min(sorted.length, (p + 1) * perPage)} de {sorted.length}
        </span>
        <div className="flex gap-1">
          <button aria-label="Página anterior" disabled={p === 0} onClick={() => setPage(p - 1)} className="rounded-md px-2 py-1 hover:bg-muted disabled:opacity-30">‹</button>
          <button aria-label="Próxima página" disabled={p >= pages - 1} onClick={() => setPage(p + 1)} className="rounded-md px-2 py-1 hover:bg-muted disabled:opacity-30">›</button>
        </div>
      </div>
    </section>
  );
}

function Index() {
  const [query, setQuery] = useState("");
  const total = products.length;
  const value = products.reduce((s, p) => s + p.price * p.qty, 0);
  const critical = products.filter((p) => p.qty < CRITICAL_LIMIT);
  const categories = new Set(products.map((p) => p.category)).size;
  const filtered = products.filter((p) =>
    `${p.name} ${p.sku} ${p.category}`.toLowerCase().includes(query.toLowerCase()),
  );
  const kpis = [
    { label: "Total de Produtos", value: String(total), hint: "Produtos cadastrados no sistema", icon: "▦" },
    { label: "Valor Total em Estoque", value: brl(value), hint: "Soma de preço x quantidade", icon: "$" },
    { label: "Itens em Estoque Crítico", value: String(critical.length), hint: `Produtos com menos de ${CRITICAL_LIMIT} unidades`, icon: "!", alert: true },
    { label: "Total de Categorias", value: String(categories), hint: "Categorias distintas cadastradas", icon: "◈" },
  ];
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b bg-card/60 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-6 py-4">
          <div className="grid size-9 place-items-center rounded-lg bg-primary font-display font-bold text-primary-foreground">Q</div>
          <span className="font-display text-lg font-semibold">Quasar Estoque</span>
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-8 px-6 py-10">
        <div>
          <h1 className="font-display text-3xl font-bold">Dashboard de Indicadores</h1>
          <p className="mt-1 text-muted-foreground">Visão geral do estoque em tempo real</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((k) => (
            <div key={k.label} className="rounded-2xl border bg-card p-5">
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm text-muted-foreground">{k.label}</p>
                <span className={`grid size-9 shrink-0 place-items-center rounded-lg font-bold ${k.alert ? "bg-warning/15 text-warning" : "bg-primary/15 text-primary"}`}>{k.icon}</span>
              </div>
              <p className="mt-3 font-display text-2xl font-bold tabular-nums">{k.value}</p>
              <p className="mt-1 text-xs text-muted-foreground">{k.hint}</p>
            </div>
          ))}
        </div>
        <ProductTable rows={critical} title="⚠ Produtos em Alerta de Reposição" subtitle={`Itens com estoque crítico (menos de ${CRITICAL_LIMIT} unidades)`} />
        <div className="space-y-3">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nome, SKU ou categoria…"
            aria-label="Buscar produtos"
            className="w-full rounded-xl border bg-card px-4 py-3 text-sm outline-hidden focus:ring-2 focus:ring-ring"
          />
          <ProductTable rows={filtered} title="Todos os Produtos" subtitle="Inventário completo" />
        </div>
      </main>
    </div>
  );
}
