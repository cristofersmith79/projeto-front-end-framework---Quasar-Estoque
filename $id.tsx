import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { brl, formatDate, getProduct, movements } from "@/lib/inventory";
import { useSettings } from "@/lib/settings";
import { StatusBadge } from "@/components/ProductTable";

export const Route = createFileRoute("/produtos/$id")({
  loader: ({ params }) => {
    const product = getProduct(Number(params.id));
    if (!product) throw notFound();
    return product;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.name} — Quasar Estoque` },
          { name: "description", content: `Detalhes, estoque e histórico de ${loaderData.name}.` },
          { property: "og:title", content: `${loaderData.name} — Quasar Estoque` },
          { property: "og:description", content: `Detalhes de ${loaderData.name}.` },
          { property: "og:type", content: "website" },
          { name: "twitter:card", content: "summary_large_image" },
        ]
      : [{ title: "Produto — Quasar Estoque" }, { name: "robots", content: "noindex" }],
  }),
  component: ProductPage,
  notFoundComponent: () => (
    <div className="py-20 text-center">
      <p className="text-lg font-semibold">Produto não encontrado</p>
      <Link to="/produtos" className="mt-4 inline-block text-primary hover:underline">Voltar para produtos</Link>
    </div>
  ),
  errorComponent: () => <p className="py-20 text-center">Não foi possível carregar o produto.</p>,
});

function ProductPage() {
  const p = Route.useLoaderData();
  const { settings } = useSettings();
  const history = movements.filter((m) => m.productId === p.id);
  const fill = Math.min(100, (p.qty / 400) * 100);
  const facts: [string, string][] = [
    ["SKU", p.sku],
    ["Categoria", p.category],
    ["Fornecedor", p.supplier],
    ["Localização", p.location],
    ["Preço de venda", brl(p.price)],
    ["Custo", brl(p.cost)],
    ["Margem", `${Math.round(((p.price - p.cost) / p.price) * 100)}%`],
    ["Valor em estoque", brl(p.price * p.qty)],
  ];
  return (
    <>
      <Link to="/produtos" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Produtos
      </Link>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-bold">{p.name}</h1>
        <StatusBadge qty={p.qty} />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded border bg-card p-5 shadow-xs">
          <p className="text-sm text-muted-foreground">Quantidade atual</p>
          <p className="mt-2 font-display text-4xl font-bold tabular-nums">
            {p.qty} <span className="text-lg text-muted-foreground">{p.unit}</span>
          </p>
          <div className="mt-4 h-2 rounded-full bg-muted">
            <div className="h-2 rounded-full bg-primary" style={{ width: `${fill}%` }} />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Estoque mínimo: {settings.criticalLimit} {p.unit}</p>
        </section>
        <section className="rounded border bg-card p-5 shadow-xs lg:col-span-2">
          <dl className="grid gap-4 sm:grid-cols-2">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs text-muted-foreground">{k}</dt>
                <dd className="font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
      <section className="rounded border bg-card shadow-xs">
        <h2 className="border-b px-5 py-4 font-display text-lg font-semibold">Histórico de movimentações</h2>
        {history.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-muted-foreground">Sem movimentações registradas.</p>
        ) : (
          <ul className="divide-y">
            {history.map((m) => (
              <li key={m.id} className="flex items-center justify-between px-5 py-3 text-sm">
                <span>{formatDate(m.date)} · {m.user}</span>
                <span className={`font-semibold tabular-nums ${m.type === "Entrada" ? "text-success" : "text-destructive"}`}>
                  {m.type === "Entrada" ? "+" : "−"}{m.qty}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
