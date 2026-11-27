import { useMemo, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { brl, stockStatus, type Product } from "@/lib/inventory";
import { useSettings } from "@/lib/settings";

export function StatusBadge({ qty }: { qty: number }) {
  const { settings } = useSettings();
  const s = stockStatus(qty, settings.criticalLimit);
  const cls =
    s === "Sem Estoque"
      ? "bg-destructive text-destructive-foreground"
      : s === "Crítico"
        ? "bg-warning text-primary-foreground"
        : "bg-success text-primary-foreground";
  return <span className={`whitespace-nowrap rounded px-2 py-1 text-xs ${cls}`}>{s}</span>;
}

type SortKey = "name" | "category" | "price" | "qty";

export function ProductTable({
  rows,
  title,
  subtitle,
  action,
}: {
  rows: Product[];
  title: string;
  subtitle: string;
  action?: ReactNode;
}) {
  const [sort, setSort] = useState<{ key: SortKey; asc: boolean }>({ key: "qty", asc: true });
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(0);

  const sorted = useMemo(
    () =>
      [...rows].sort((a, b) => {
        const d =
          sort.key === "qty" || sort.key === "price" ? a[sort.key] - b[sort.key] : a[sort.key].localeCompare(b[sort.key]);
        return sort.asc ? d : -d;
      }),
    [rows, sort],
  );
  const pages = Math.max(1, Math.ceil(sorted.length / perPage));
  const cur = Math.min(page, pages - 1);
  const visible = sorted.slice(cur * perPage, cur * perPage + perPage);

  const th = (key: SortKey, label: string, right = false) => (
    <th className={`px-4 py-3 font-medium ${right ? "text-right" : "text-left"}`}>
      <button
        onClick={() => setSort((s) => ({ key, asc: s.key !== key || !s.asc }))}
        className="inline-flex items-center gap-1 hover:text-foreground"
      >
        {label}
        <span className={sort.key === key ? "text-primary" : "opacity-30"}>{sort.key === key && !sort.asc ? "↓" : "↑"}</span>
      </button>
    </th>
  );

  return (
    <section className="rounded border bg-card shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
        <div className="min-w-0">
          <h2 className="font-display text-lg font-semibold">{title}</h2>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
        {action}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-muted-foreground">
            <tr className="border-b">
              {th("name", "Produto")}
              <th className="px-4 py-3 text-left font-medium">SKU</th>
              {th("category", "Categoria")}
              {th("price", "Preço", true)}
              {th("qty", "Qtd", true)}
              <th className="px-4 py-3 text-left font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((p) => (
              <tr key={p.id} className="border-b last:border-0 hover:bg-muted/40">
                <td className="px-4 py-3 font-medium">
                  <Link to="/produtos/$id" params={{ id: String(p.id) }} className="hover:text-primary hover:underline">
                    {p.name}
                  </Link>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{p.sku}</td>
                <td className="px-4 py-3">{p.category}</td>
                <td className="px-4 py-3 text-right tabular-nums">{brl(p.price)}</td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {p.qty} {p.unit}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge qty={p.qty} />
                </td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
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
            {[5, 10, 25, 50].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <span className="tabular-nums">
          {sorted.length === 0 ? 0 : cur * perPage + 1}–{Math.min(sorted.length, (cur + 1) * perPage)} de {sorted.length}
        </span>
        <div className="flex gap-1">
          <button
            aria-label="Página anterior"
            disabled={cur === 0}
            onClick={() => setPage(cur - 1)}
            className="rounded-md px-2 py-1 hover:bg-muted disabled:opacity-30"
          >
            ‹
          </button>
          <button
            aria-label="Próxima página"
            disabled={cur >= pages - 1}
            onClick={() => setPage(cur + 1)}
            className="rounded-md px-2 py-1 hover:bg-muted disabled:opacity-30"
          >
            ›
          </button>
        </div>
      </div>
    </section>
  );
}
