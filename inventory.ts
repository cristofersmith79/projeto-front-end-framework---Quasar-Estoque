// Inventory demo data, generated deterministically so SSR and the browser agree.
export type StockStatus = "Normal" | "Crítico" | "Sem Estoque";
export type MovementType = "Entrada" | "Saída";

export interface Product {
  id: number;
  name: string;
  sku: string;
  category: string;
  unit: string;
  price: number;
  qty: number;
  supplier: string;
  location: string;
  minStock: number;
  cost: number;
}

export interface Movement {
  id: number;
  date: string;
  productId: number;
  type: MovementType;
  qty: number;
  user: string;
}

type CatalogItem = [name: string, unit: string, price: number];

const CATALOG: Record<string, CatalogItem[]> = {
  Eletrônicos: [
    ["Notebook Dell Inspiron 15", "UN", 4299.9],
    ['Monitor LG 27"', "UN", 1599],
    ["Smartphone Samsung A54", "UN", 2199],
    ["Tablet Lenovo M10", "UN", 1299],
    ["Impressora HP LaserJet", "UN", 1890],
    ["Projetor Epson", "UN", 3490],
  ],
  Periféricos: [
    ["Suporte para Monitor", "CX", 189.9],
    ["Teclado Mecânico", "UN", 349],
    ["Mouse sem Fio", "UN", 129.9],
    ["Headset USB", "UN", 259],
    ["Webcam Full HD", "UN", 299],
  ],
  Escritório: [
    ["Resma de Papel A4 75g", "PCT", 32.9],
    ["Mesa de Escritório", "M", 899],
    ["Cadeira Ergonômica", "UN", 1299],
    ["Grampeador Industrial", "UN", 79.9],
    ["Arquivo de Aço", "UN", 749],
  ],
  Infraestrutura: [
    ["Switch 8 Portas", "UN", 249],
    ["Roteador Wi-Fi 6", "UN", 599],
    ["Cabo de Rede Cat6", "CX", 459],
    ["Nobreak 1500VA", "UN", 1190],
    ["Rack 12U", "UN", 1390],
  ],
};

function seeded(n: number) {
  const x = Math.sin(n * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

const FLAT = Object.entries(CATALOG).flatMap(([category, items]) =>
  items.map((item) => ({ category, item })),
);
const VARIANTS = ["Pro", "Plus", "Max", "Lite"];
const SUPPLIERS = ["TechDistrib Ltda", "Global Supply SA", "Brasil Atacado", "Prime Peças", "Nordeste Comercial"];
const AISLES = ["A", "B", "C", "D", "E"];
const USERS = ["Ana Souza", "Carlos Lima", "Mariana Rocha", "João Pereira"];

export const products: Product[] = Array.from({ length: 85 }, (_, i) => {
  const entry = FLAT[i % FLAT.length]!;
  const [baseName, unit, basePrice] = entry.item;
  const round = Math.floor(i / FLAT.length);
  const r = seeded(i + 1);
  const qty = i === 0 ? 0 : Math.floor(r < 0.26 ? r * 38 : 10 + r * 400);
  const id = i + 1;
  const price = Math.round(basePrice * (1 + round * 0.15) * 100) / 100;
  return {
    id,
    name: round === 0 ? baseName : `${baseName} ${VARIANTS[round - 1] ?? ""}`.trim(),
    sku: `SKU-${String(id).padStart(4, "0")}`,
    category: entry.category,
    unit,
    price,
    qty,
    supplier: SUPPLIERS[id % SUPPLIERS.length]!,
    location: `${AISLES[id % AISLES.length]}-${String(((id * 7) % 40) + 1).padStart(2, "0")}`,
    minStock: 10,
    cost: Math.round(price * 0.62 * 100) / 100,
  };
});

export const movements: Movement[] = Array.from({ length: 160 }, (_, i) => {
  const r = seeded(i + 500);
  const daysAgo = 180 - Math.floor(i * 1.1);
  const date = new Date(Date.UTC(2026, 10, 27) - daysAgo * 86400000);
  return {
    id: i + 1,
    date: date.toISOString().slice(0, 10),
    productId: (Math.floor(r * 1000) % products.length) + 1,
    type: (r < 0.55 ? "Saída" : "Entrada") as MovementType,
    qty: 1 + Math.floor(seeded(i + 900) * 40),
    user: USERS[i % USERS.length]!,
  };
}).reverse();

export const categories = [...new Set(products.map((p) => p.category))].sort();

export function stockStatus(qty: number, limit = 10): StockStatus {
  if (qty === 0) return "Sem Estoque";
  return qty < limit ? "Crítico" : "Normal";
}

export const brl = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const formatDate = (iso: string) => iso.split("-").reverse().join("/");

export const getProduct = (id: number) => products.find((p) => p.id === id);

export function categorySummary(limit = 10) {
  return categories.map((category) => {
    const items = products.filter((p) => p.category === category);
    return {
      category,
      count: items.length,
      qty: items.reduce((s, p) => s + p.qty, 0),
      value: items.reduce((s, p) => s + p.price * p.qty, 0),
      critical: items.filter((p) => p.qty < limit).length,
    };
  });
}

export function movementsByMonth() {
  const map = new Map<string, { month: string; Entrada: number; Saída: number }>();
  for (const m of [...movements].reverse()) {
    const key = m.date.slice(0, 7);
    const row = map.get(key) ?? { month: key, Entrada: 0, Saída: 0 };
    row[m.type] += m.qty;
    map.set(key, row);
  }
  return [...map.values()];
}

export function toCsv(rows: Record<string, string | number>[]) {
  const first = rows[0];
  if (!first) return "";
  const keys = Object.keys(first);
  const cell = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  return [keys.join(";"), ...rows.map((r) => keys.map((k) => cell(r[k] ?? "")).join(";"))].join("\n");
}

export function downloadCsv(filename: string, csv: string) {
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
