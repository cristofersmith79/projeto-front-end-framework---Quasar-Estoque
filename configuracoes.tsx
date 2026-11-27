import type { ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Monitor, Moon, RotateCcw, Sun } from "lucide-react";
import { useSettings, type Settings } from "@/lib/settings";
import { PageHeader } from "@/components/AppLayout";

export const Route = createFileRoute("/configuracoes")({
  head: () => ({
    meta: [
      { title: "Configurações — Quasar Estoque" },
      { name: "description", content: "Personalize tema, cores, fonte e regras de estoque." },
      { property: "og:title", content: "Configurações — Quasar Estoque" },
      { property: "og:description", content: "Personalize tema, cores, fonte e regras de estoque." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ConfiguracoesPage,
});

const ACCENTS: { id: Settings["accent"]; label: string; color: string }[] = [
  { id: "blue", label: "Azul", color: "oklch(0.55 0.17 255)" },
  { id: "green", label: "Verde", color: "oklch(0.55 0.15 150)" },
  { id: "purple", label: "Roxo", color: "oklch(0.55 0.18 295)" },
  { id: "orange", label: "Laranja", color: "oklch(0.55 0.17 50)" },
  { id: "red", label: "Vermelho", color: "oklch(0.55 0.19 25)" },
  { id: "teal", label: "Turquesa", color: "oklch(0.55 0.12 195)" },
];

function Card({ title, desc, children }: { title: string; desc: string; children: ReactNode }) {
  return (
    <section className="rounded border bg-card p-5 shadow-xs">
      <h2 className="font-medium">{title}</h2>
      <p className="mb-4 text-sm text-muted-foreground">{desc}</p>
      {children}
    </section>
  );
}

function Choice<T extends string>({ value, options, onChange }: { value: T; options: { id: T; label: string; icon?: ReactNode }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.id}
          onClick={() => onChange(o.id)}
          aria-pressed={value === o.id}
          className={`inline-flex items-center gap-2 rounded border px-4 py-2 text-sm transition-colors ${value === o.id ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted"}`}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  );
}

function ConfiguracoesPage() {
  const { settings, update, reset } = useSettings();
  return (
    <>
      <PageHeader
        title="Configurações"
        subtitle="As alterações são salvas automaticamente neste navegador"
        action={
          <button onClick={reset} className="inline-flex items-center gap-2 rounded border px-4 py-2 text-sm hover:bg-muted">
            <RotateCcw className="size-4" /> Restaurar padrão
          </button>
        }
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Tema" desc="Escolha entre claro, escuro ou seguir o sistema.">
          <Choice
            value={settings.theme}
            onChange={(theme) => update({ theme })}
            options={[
              { id: "light", label: "Claro", icon: <Sun className="size-4" /> },
              { id: "dark", label: "Escuro", icon: <Moon className="size-4" /> },
              { id: "system", label: "Sistema", icon: <Monitor className="size-4" /> },
            ]}
          />
        </Card>
        <Card title="Cor principal" desc="Muda a cor do topo, menu, botões e destaques.">
          <div className="flex flex-wrap gap-3">
            {ACCENTS.map((a) => (
              <button
                key={a.id}
                onClick={() => update({ accent: a.id })}
                aria-label={a.label}
                aria-pressed={settings.accent === a.id}
                title={a.label}
                data-on={settings.accent === a.id}
                style={{ background: a.color }}
                className="grid size-10 place-items-center rounded-full text-primary-foreground ring-offset-2 ring-offset-background data-[on=true]:ring-2 data-[on=true]:ring-foreground"
              >
                {settings.accent === a.id && <Check className="size-5" />}
              </button>
            ))}
          </div>
        </Card>
        <Card title="Tamanho do texto" desc="Deixe o texto menor ou maior para facilitar a leitura.">
          <Choice value={settings.font} onChange={(font) => update({ font })} options={[{ id: "sm", label: "Pequeno" }, { id: "md", label: "Médio" }, { id: "lg", label: "Grande" }]} />
        </Card>
        <Card title="Densidade das tabelas" desc="Modo compacto mostra mais linhas na tela.">
          <Choice value={settings.density} onChange={(density) => update({ density })} options={[{ id: "comfortable", label: "Confortável" }, { id: "compact", label: "Compacto" }]} />
        </Card>
        <Card title="Limite de estoque crítico" desc="Produtos abaixo desta quantidade entram no alerta de reposição.">
          <div className="flex items-center gap-4">
            <input type="range" min={1} max={50} value={settings.criticalLimit} onChange={(e) => update({ criticalLimit: Number(e.target.value) })} aria-label="Limite de estoque crítico" className="flex-1 accent-primary" />
            <span className="w-20 rounded border px-3 py-1.5 text-center text-sm tabular-nums">{settings.criticalLimit} un.</span>
          </div>
        </Card>
        <Card title="Gráficos no Dashboard" desc="Mostrar ou esconder os gráficos da página inicial.">
          <label className="inline-flex cursor-pointer items-center gap-3">
            <input type="checkbox" checked={settings.showCharts} onChange={(e) => update({ showCharts: e.target.checked })} className="size-5 accent-primary" />
            <span className="text-sm">Exibir gráficos</span>
          </label>
        </Card>
      </div>
    </>
  );
}
