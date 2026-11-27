import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export interface Settings {
  theme: "light" | "dark" | "system";
  accent: "blue" | "green" | "purple" | "orange" | "red" | "teal";
  font: "sm" | "md" | "lg";
  density: "comfortable" | "compact";
  criticalLimit: number;
  showCharts: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  theme: "light",
  accent: "blue",
  font: "md",
  density: "comfortable",
  criticalLimit: 10,
  showCharts: true,
};

const KEY = "quasar-settings";

// Runs before paint so the saved theme never flashes.
export const settingsBootScript = `(function(){try{var s=JSON.parse(localStorage.getItem("${KEY}")||"{}");var t=s.theme||"light";var d=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);var h=document.documentElement;h.classList.toggle("dark",d);h.dataset.accent=s.accent||"blue";h.dataset.font=s.font||"md";h.dataset.density=s.density||"comfortable";}catch(e){}})();`;

function apply(s: Settings) {
  const html = document.documentElement;
  const dark = s.theme === "dark" || (s.theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  html.classList.toggle("dark", dark);
  html.dataset["accent"] = s.accent;
  html.dataset["font"] = s.font;
  html.dataset["density"] = s.density;
}

interface Ctx {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
  reset: () => void;
}

const SettingsContext = createContext<Ctx>({ settings: DEFAULT_SETTINGS, update: () => {}, reset: () => {} });

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Settings>;
      setSettings({ ...DEFAULT_SETTINGS, ...saved });
    } catch {
      /* ignore corrupt storage */
    }
  }, []);

  useEffect(() => {
    apply(settings);
    if (settings.theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => apply(settings);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [settings]);

  const save = (s: Settings) => {
    setSettings(s);
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch {
      /* storage full or blocked */
    }
  };

  return (
    <SettingsContext.Provider
      value={{ settings, update: (p) => save({ ...settings, ...p }), reset: () => save(DEFAULT_SETTINGS) }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => useContext(SettingsContext);
