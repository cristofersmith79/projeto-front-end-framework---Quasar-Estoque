import { createFileRoute } from "@tanstack/react-router";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { brl, categorySummary, products } from "@/lib/inventory";
import { useSettings } from "@/lib/settings";
import { PageHeader, chartTooltipStyle } from "@/components/AppLayout";

export const Route = createFileRoute("/relatorios")({
  head: () => ({
    meta: [
      { title: "Relatórios — Quasar Estoque" },
      { name: "description", content: "Relatórios por categoria, fornecedor e produtos de maior valor." },
      { property: "og:title", content: "Relatórios — Quasar Estoque" },
      { property: "og:description", content: "Relatórios por categoria, fornecedor e produtos de maior valor." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RelatoriosPage,
});

function RelatoriosPage() {
  const { settings } = useSettings();
  const byCategory = categorySummary(settings.criticalLimit);
  const total = byCategory.reduce((s, c) => s + c.value, 0) || 1;
  const suppliers = [...new Set(products.map((p) => p.supplier))]
    .map((supplier) => {
      const items = products.filter((p) => p.supplier === supplier);
      return { supplier, count: items.length, value: items.reduce((s, p) => s + p.price * p.qty, 0) };
    })
    .sort((a, b) => b.value - a.value);
  const top = [...products].sort((a, b) => b.price * b.qty - a.price * a.qty).slice(0, 10);
  const maxSupplier = suppliers[0]?.value || 1;

  return (
    <>
      <PageHeader title="Relatórios" subtitle="Análises do inventário por categoria e fornecedor" />
      <section className="rounded border bg-card p-5 shadow-xs">
        <h2 className="mb-4 font-display text-lg font-semibold">Quantidade por categoria</h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byCategory}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="category" stroke="var(--muted-foreground)" fontSize={12} />
              <YAxis stroke="var(--muted-foreground)" fontSize={12} />
              <Tooltip contentStyle={chartTooltipStyle} cursor={{ fill: "var(--muted)" }} />
              <Bar isAnimationActive={false} dataKey="qty" name="Unidades" fill="var(--primary)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="overflow-x-auto rounded border bg-card shadow-xs">
          <h2 className="border-b px-5 py-4 font-display text-lg font-semibold">Resumo por categoria</h2>
          <table className="w-full text-sm">
            <thead className="text-muted-foreground">
              <tr className="border-b">
                <th className="px-4 py-3 text-left font-medium">Categoria</th>
                <th className="px-4 py-3 text-right font-medium">Itens</th>
                <th className="px-4 py-3 text-right font-medium">Críticos</th>
                <th className="px-4 py-3 text-right font-medium">Valor</th>
                <th className="px-4 py-3 text-right font-medium">%</th>
              </tr>
            </thead>
            <tbody>
              {byCategory.map((c) => (
                <tr key={c.category} className="border-b last:border-0">
                  <td className="px-4 py-3 font-medium">{c.category}</td>
                  <td className="px-4 py-3 text-right">{c.count}</td>
                  <td className="px-4 py-3 text-right text-warning">{c.critical}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{brl(c.value)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{((c.value / total) * 100).toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className="rounded border bg-card shadow-xs">
          <h2 className="border-b px-5 py-4 font-display text-lg font-semibold">Fornecedores</h2>
          <ul className="space-y-4 p-5">
            {suppliers.map((s) => (
              <li key={s.supplier}>
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{s.supplier}</span>
                  <span className="tabular-nums text-muted-foreground">{brl(s.value)}</span>
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-muted">
                  <div className="h-2 rounded-full bg-primary" style={{ width: `${(s.value / maxSupplier) * 100}%` }} />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{s.count} produtos</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <section className="overflow-x-auto rounded border bg-card shadow-xs">
        <h2 className="border-b px-5 py-4 font-display text-lg font-semibold">Top 10 produtos por valor em estoque</h2>
        <table className="w-full text-sm">
          <tbody>
            {top.map((p, i) => (
              <tr key={p.id} className="border-b last:border-0">
                <td className="w-10 px-4 py-3 text-muted-foreground">{i + 1}</td>
                <td className="px-4 py-3 font-medium">{p.name}</td>
                <td className="px-4 py-3 text-muted-foreground">{p.category}</td>
                <td className="px-4 py-3 text-right tabular-nums">{brl(p.price * p.qty)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
