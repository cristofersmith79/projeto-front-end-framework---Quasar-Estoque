export type Product = {
  id: number;
  name: string;
  sku: string;
  category: string;
  unit: string;
  price: number;
  qty: number;
};

const catalog: Record<string, Array<[string, string, number]>> = {
  Eletrônicos: [
    ["Notebook Dell Inspiron 15", "UN", 4299.9],
    ["Monitor LG 27\"", "UN", 1599.0],
    ["Smartphone Samsung A54", "UN", 2199.0],
    ["Tablet Lenovo M10", "UN", 1299.0],
    ["Impressora HP LaserJet", "UN", 1890.0],
    ["Projetor Epson", "UN", 3490.0],
  ],
  Periféricos: [
    ["Suporte para Monitor", "CX", 189.9],
    ["Teclado Mecânico", "UN", 349.0],
    ["Mouse sem Fio", "UN", 129.9],
    ["Headset USB", "UN", 259.0],
    ["Webcam Full HD", "UN", 299.0],
  ],
  Escritório: [
    ["Resma de Papel A4 75g", "PCT", 32.9],
    ["Mesa de Escritório", "M", 899.0],
    ["Cadeira Ergonômica", "UN", 1299.0],
    ["Grampeador Industrial", "UN", 79.9],
    ["Arquivo de Aço", "UN", 749.0],
  ],
  Infraestrutura: [
    ["Switch 8 Portas", "UN", 249.0],
    ["Roteador Wi-Fi 6", "UN", 599.0],
    ["Cabo de Rede Cat6", "CX", 459.0],
    ["Nobreak 1500VA", "UN", 1190.0],
    ["Rack 12U", "UN", 1390.0],
  ],
};

// Deterministic pseudo-random so server and browser render the same data.
function seeded(n: number) {
  const x = Math.sin(n * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

const entries = Object.entries(catalog).flatMap(([category, items]) =>
  items.map((i) => ({ category, item: i })),
);

export const products: Product[] = Array.from({ length: 85 }, (_, idx) => {
  const e = entries[idx % entries.length]!;
  const [base, unit, price] = e.item;
  const series = Math.floor(idx / entries.length);
  const r = seeded(idx + 1);
  const qty = idx === 0 ? 0 : r < 0.26 ? Math.floor(r * 38) : Math.floor(10 + r * 400);
  return {
    id: idx + 1,
    name: series === 0 ? base : `${base} ${["Pro", "Plus", "Max", "Lite"][series - 1] ?? ""}`.trim(),
    sku: `SKU-${String(idx + 1).padStart(4, "0")}`,
    category: e.category,
    unit,
    price: Math.round(price * (1 + series * 0.15) * 100) / 100,
    qty,
  };
});

export const CRITICAL_LIMIT = 10;

export function stockStatus(qty: number) {
  if (qty === 0) return "Sem Estoque" as const;
  if (qty < CRITICAL_LIMIT) return "Crítico" as const;
  return "Normal" as const;
}

export const brl = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
