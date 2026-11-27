import { createFileRoute, Link } from "@tanstack/react-router";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Boxes, DollarSign, Layers, TriangleAlert } from "lucide-react";
import { brl, categorySummary, formatDate, getProduct, movements, movementsByMonth, products } from "@/lib/inventory";
import { useSettings } from "@/lib/settings";
import { PageHeader, chartTooltipStyle } from "@/components/AppLayout";
import { ProductTable } from "@/components/ProductTable";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Quasar Estoque — Dashboard de Indicadores" },
      { name: "description", content: "Visão geral do estoque: valor, itens críticos, categorias e movimentações." },
      { property: "og:title", content: "Quasar Estoque — Dashboard de Indicadores" },
      { property: "og:description", content: "Visão geral do estoque: valor, itens críticos, categorias e movimentações." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

const PIE_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)", "var(--primary)"];

function Dashboard() {
  const total = products.reduce((s, p) => s + p.price * p.qty, 0);
  const { settings } = useSettings();
  const limit = settings.criticalLimit;
  const critical = products.filter((p) => p.qty < limit);
  const byCategory = categorySummary(limit);
  const byMonth = movementsByMonth();
  const cards = [
    { label: "Total de Produtos", value: String(products.length), hint: "Produtos cadastrados no sistema", icon: Boxes, box: "bg-primary text-primary-foreground", text: "text-primary" },
    { label: "Valor Total em Estoque", value: brl(total), hint: "Soma de preço x quantidade", icon: DollarSign, box: "bg-success text-primary-foreground", text: "text-success" },
    { label: "Itens em Estoque Crítico", value: String(critical.length), hint: `Produtos com menos de ${limit} unidades`, icon: TriangleAlert, box: "bg-warning text-primary-foreground", text: "text-warning" },
    { label: "Total de Categorias", value: String(byCategory.length), hint: "Categorias distintas cadastradas", icon: Layers, box: "bg-info text-primary-foreground", text: "text-info" },
  ];

  return (
    <>
      <PageHeader title="Dashboard de Indicadores" subtitle="Visão geral do estoque em tempo real" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded border bg-card p-5 shadow-xs">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">{c.label}</p>
                <p className={`mt-1 break-words font-display text-xl font-bold tabular-nums 2xl:text-2xl ${c.text}`}>{c.value}</p>
                <p className="mt-2 text-xs text-muted-foreground">{c.hint}</p>
              </div>
              <span className={`grid size-14 shrink-0 place-items-center rounded ${c.box}`}>
                <c.icon className="size-7" />
              </span>
            </div>
          </div>
        ))}
      </div>
      {settings.showCharts && (
        <div className="grid gap-4 lg:grid-cols-5">
          <section className="rounded border bg-card p-5 shadow-xs lg:col-span-3">
            <h2 className="font-display text-lg font-semibold">Movimentações por mês</h2>
            <p className="mb-4 text-sm text-muted-foreground">Unidades que entraram e saíram</p>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byMonth}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={12} />
                  <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                  <Tooltip contentStyle={chartTooltipStyle} cursor={{ fill: "var(--muted)" }} />
                  <Legend />
                  <Bar isAnimationActive={false} dataKey="Entrada" fill="var(--success)" radius={[4, 4, 0, 0]} />
                  <Bar isAnimationActive={false} dataKey="Saída" fill="var(--chart-1)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
          <section className="rounded border bg-card p-5 shadow-xs lg:col-span-2">
            <h2 className="font-display text-lg font-semibold">Valor por categoria</h2>
            <p className="mb-4 text-sm text-muted-foreground">Distribuição do valor em estoque</p>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie isAnimationActive={false} data={byCategory} dataKey="value" nameKey="category" innerRadius={55} outerRadius={95} paddingAngle={2}>
                    {byCategory.map((c, i) => (
                      <Cell key={c.category} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={chartTooltipStyle} formatter={(v) => brl(Number(v))} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      )}
      <ProductTable rows={critical} title="⚠ Produtos em Alerta de Reposição" subtitle={`Itens com estoque crítico (menos de ${limit} unidades)`} />
      <section className="rounded border bg-card shadow-xs">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <h2 className="font-display text-lg font-semibold">Últimas movimentações</h2>
          <Link to="/movimentacoes" className="text-sm text-primary hover:underline">Ver todas →</Link>
        </div>
        <ul className="divide-y">
          {movements.slice(0, 6).map((m) => (
            <li key={m.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 py-3 text-sm">
              <div className="min-w-0">
                <p className="truncate font-medium">{getProduct(m.productId)?.name}</p>
                <p className="text-xs text-muted-foreground">{formatDate(m.date)} · {m.user}</p>
              </div>
              <span className={`font-semibold tabular-nums ${m.type === "Entrada" ? "text-success" : "text-destructive"}`}>
                {m.type === "Entrada" ? "+" : "−"}{m.qty}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
