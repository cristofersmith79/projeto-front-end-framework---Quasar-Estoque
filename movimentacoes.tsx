import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { downloadCsv, formatDate, getProduct, movements, toCsv } from "@/lib/inventory";
import { PageHeader } from "@/components/AppLayout";

export const Route = createFileRoute("/movimentacoes")({
  head: () => ({
    meta: [
      { title: "Movimentações — Quasar Estoque" },
      { name: "description", content: "Histórico de entradas e saídas do estoque." },
      { property: "og:title", content: "Movimentações — Quasar Estoque" },
      { property: "og:description", content: "Histórico de entradas e saídas do estoque." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MovimentacoesPage,
});

const FILTERS = ["Todas", "Entrada", "Saída"] as const;

function MovimentacoesPage() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("Todas");
  const [shown, setShown] = useState(25);
  const rows = movements.filter((m) => filter === "Todas" || m.type === filter);
  const inQty = rows.filter((m) => m.type === "Entrada").reduce((s, m) => s + m.qty, 0);
  const outQty = rows.filter((m) => m.type === "Saída").reduce((s, m) => s + m.qty, 0);
  const exportCsv = () =>
    downloadCsv("movimentacoes.csv", toCsv(rows.map((m) => ({ Data: m.date, Tipo: m.type, Produto: getProduct(m.productId)?.name ?? "", Quantidade: m.qty, Responsavel: m.user }))));

  return (
    <>
      <PageHeader
        title="Movimentações"
        subtitle="Entradas e saídas dos últimos 6 meses"
        action={
          <button onClick={exportCsv} className="inline-flex items-center gap-2 rounded bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
            <Download className="size-4" /> Exportar CSV
          </button>
        }
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded border bg-card p-5 shadow-xs">
          <p className="text-sm text-muted-foreground">Registros</p>
          <p className="mt-2 font-display text-2xl font-bold">{rows.length}</p>
        </div>
        <div className="rounded border bg-card p-5 shadow-xs">
          <p className="text-sm text-muted-foreground">Unidades recebidas</p>
          <p className="mt-2 font-display text-2xl font-bold text-success">+{inQty}</p>
        </div>
        <div className="rounded border bg-card p-5 shadow-xs">
          <p className="text-sm text-muted-foreground">Unidades enviadas</p>
          <p className="mt-2 font-display text-2xl font-bold text-destructive">−{outQty}</p>
        </div>
      </div>
      <div className="flex gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => { setFilter(f); setShown(25); }}
            aria-pressed={filter === f}
            className={`rounded-full border px-4 py-1.5 text-sm ${filter === f ? "border-primary bg-primary/15 text-primary" : "text-muted-foreground hover:bg-muted"}`}
          >
            {f}
          </button>
        ))}
      </div>
      <section className="overflow-x-auto rounded border bg-card shadow-xs">
        <table className="w-full text-sm">
          <thead className="text-muted-foreground">
            <tr className="border-b">
              <th className="px-4 py-3 text-left font-medium">Data</th>
              <th className="px-4 py-3 text-left font-medium">Tipo</th>
              <th className="px-4 py-3 text-left font-medium">Produto</th>
              <th className="px-4 py-3 text-right font-medium">Qtd</th>
              <th className="px-4 py-3 text-left font-medium">Responsável</th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, shown).map((m) => (
              <tr key={m.id} className="border-b last:border-0 hover:bg-muted/40">
                <td className="px-4 py-3 tabular-nums">{formatDate(m.date)}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${m.type === "Entrada" ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"}`}>{m.type}</span>
                </td>
                <td className="px-4 py-3">
                  <Link to="/produtos/$id" params={{ id: String(m.productId) }} className="hover:text-primary hover:underline">{getProduct(m.productId)?.name}</Link>
                </td>
                <td className="px-4 py-3 text-right tabular-nums">{m.qty}</td>
                <td className="px-4 py-3 text-muted-foreground">{m.user}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown < rows.length && (
          <div className="border-t p-3 text-center">
            <button onClick={() => setShown(shown + 25)} className="text-sm text-primary hover:underline">Carregar mais</button>
          </div>
        )}
      </section>
    </>
  );
}
