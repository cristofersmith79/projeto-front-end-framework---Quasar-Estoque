import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { categories, downloadCsv, products, stockStatus, toCsv } from "@/lib/inventory";
import { useSettings } from "@/lib/settings";
import { PageHeader } from "@/components/AppLayout";
import { ProductTable } from "@/components/ProductTable";

export const Route = createFileRoute("/produtos/")({
  head: () => ({
    meta: [
      { title: "Produtos — Quasar Estoque" },
      { name: "description", content: "Catálogo completo com busca, filtros por categoria e status e exportação CSV." },
      { property: "og:title", content: "Produtos — Quasar Estoque" },
      { property: "og:description", content: "Catálogo completo com busca, filtros por categoria e status e exportação CSV." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProdutosPage,
});

const STATUSES = ["Todos", "Normal", "Crítico", "Sem Estoque"];

function ProdutosPage() {
  const { settings } = useSettings();
  const limit = settings.criticalLimit;
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("Todas");
  const [status, setStatus] = useState("Todos");
  const term = q.trim().toLowerCase();
  const rows = products.filter(
    (p) =>
      `${p.name} ${p.sku} ${p.supplier}`.toLowerCase().includes(term) &&
      (cat === "Todas" || p.category === cat) &&
      (status === "Todos" || stockStatus(p.qty, limit) === status),
  );
  const exportCsv = () =>
    downloadCsv(
      "produtos.csv",
      toCsv(rows.map((p) => ({ SKU: p.sku, Produto: p.name, Categoria: p.category, Fornecedor: p.supplier, Local: p.location, Preco: p.price, Quantidade: p.qty, Status: stockStatus(p.qty, limit) }))),
    );
  const field = "rounded border bg-card px-4 py-2.5 text-sm outline-hidden focus:ring-2 focus:ring-ring";

  return (
    <>
      <PageHeader
        title="Produtos"
        subtitle="Catálogo completo do inventário"
        action={
          <button onClick={exportCsv} className="inline-flex items-center gap-2 rounded bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
            <Download className="size-4" /> Exportar CSV
          </button>
        }
      />
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nome, SKU ou fornecedor…" aria-label="Buscar produtos" className={field} />
        <select aria-label="Categoria" value={cat} onChange={(e) => setCat(e.target.value)} className={field}>
          <option>Todas</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)} className={field}>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <ProductTable rows={rows} title="Todos os Produtos" subtitle={`${rows.length} produtos encontrados`} />
    </>
  );
}
