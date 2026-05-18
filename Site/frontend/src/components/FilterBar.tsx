import { useState } from "react";
import { FilterChip } from "./FilterChip";

const FILTER_OPTIONS = [
  {
    group: "Contrat & Poste",
    filters: [
      { key: "contractTypes", label: "Contrat", type: "select", options: ["CDI", "CDD", "Stage", "Alternance", "Freelance"] },
      { key: "details.requiredExperience", label: "Expérience (ans)", type: "number" },
      { key: "profession.algoliaKeyword", label: "Métier", type: "text" },
    ],
  },
  {
    group: "Lieu & Remote",
    filters: [
      { key: "formattedPlaces", label: "Lieu", type: "text" },
      { key: "details.remotePolicy", label: "Remote", type: "select", options: ["full_remote", "hybrid", "on_site"] },
    ],
  },
  {
    group: "Salaire",
    filters: [
      { key: "details.salary.min", label: "Salaire min (k€)", type: "number" },
    ],
  },
  {
    group: "Entreprise",
    filters: [
      { key: "smallCompany.companyTypeExplicit", label: "Type entreprise", type: "text" },
      { key: "premium", label: "Premium", type: "select", options: ["true", "false"] },
    ],
  },
  {
    group: "Compétences",
    filters: [
      { key: "skillsList", label: "Compétence", type: "text" },
    ],
  },
] as const;

export type ActiveFilter = { key: string; label: string; value: string };

type Props = {
  onChange: (filters: ActiveFilter[]) => void;
};

export function FilterBar({ onChange }: Props) {
  const [active, setActive] = useState<ActiveFilter[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [inputVal, setInputVal] = useState("");

  const selectedFilter = FILTER_OPTIONS.flatMap(g => g.filters).find(f => f.key === selectedKey);

  const addFilter = (key: string, label: string, value: string) => {
    if (!value.trim()) return;
    const next = [...active, { key, label, value }];
    setActive(next);
    onChange(next);
    setMenuOpen(false);
    setSelectedKey(null);
    setInputVal("");
  };

  const removeFilter = (index: number) => {
    const next = active.filter((_, i) => i !== index);
    setActive(next);
    onChange(next);
  };

  return (
    <div className="flex flex-wrap gap-2 items-center p-3 bg-[#2a2a2a] rounded-xl border border-white/10 relative">
      {active.map((f, i) => (
        <FilterChip key={i} label={f.label} value={f.value} onRemove={() => removeFilter(i)} />
      ))}

      <div className="relative">
        <button
          onClick={() => { setMenuOpen(v => !v); setSelectedKey(null); }}
          className="flex items-center gap-1.5 border border-dashed border-white/30 rounded-full px-4 py-1 text-sm text-white/60 hover:text-white hover:border-white/50 transition-colors"
        >
          + Ajouter un filtre
        </button>

        {menuOpen && !selectedKey && (
          <div className="absolute top-full mt-2 left-0 bg-[#1e1e1e] border border-white/10 rounded-xl min-w-[220px] z-20 overflow-hidden shadow-lg">
            {FILTER_OPTIONS.map(group => (
              <div key={group.group} className="border-b border-white/5 last:border-0">
                <p className="text-[11px] text-white/30 uppercase tracking-wide px-3 py-1.5">{group.group}</p>
                {group.filters.map(f => (
                  <button
                    key={f.key}
                    onClick={() => { setSelectedKey(f.key); setInputVal(""); }}
                    className="w-full text-left px-4 py-2 text-sm text-white/80 hover:bg-white/5 transition-colors"
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            ))}
          </div>
        )}

        {menuOpen && selectedKey && selectedFilter && (
          <div className="absolute top-full mt-2 left-0 bg-[#1e1e1e] border border-white/10 rounded-xl min-w-[200px] z-20 overflow-hidden shadow-lg">
            {"options" in selectedFilter ? (
              selectedFilter.options.map(opt => (
                <button
                  key={opt}
                  onClick={() => addFilter(selectedFilter.key, selectedFilter.label, opt)}
                  className="w-full text-left px-4 py-2 text-sm text-white/80 hover:bg-white/5 transition-colors"
                >
                  {opt}
                </button>
              ))
            ) : (
              <div className="p-3 flex flex-col gap-2">
                <input
                  autoFocus
                  type={selectedFilter.type === "number" ? "number" : "text"}
                  placeholder="Valeur..."
                  value={inputVal}
                  onChange={e => setInputVal(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && addFilter(selectedFilter.key, selectedFilter.label, inputVal)}
                  className="bg-white/10 text-white text-sm rounded-lg px-3 py-1.5 outline-none placeholder:text-white/30"
                />
                <button
                  onClick={() => addFilter(selectedFilter.key, selectedFilter.label, inputVal)}
                  className="bg-[#123739] text-white text-sm rounded-lg py-1.5 hover:bg-[#1a5558] transition-colors"
                >
                  Valider
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}