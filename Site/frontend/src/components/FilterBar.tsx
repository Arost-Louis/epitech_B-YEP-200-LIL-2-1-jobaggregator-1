import { useState, useEffect, useRef } from "react";
import { FilterChip } from "./FilterChip";

// ─── Types ────────────────────────────────────────────────────────────────────

export type ActiveFilter = { key: string; label: string; value: string };

export type Facets = {
  professions: string[];
  places: string[];
  companies: string[];
  skills: string[];
};

type Props = {
  onChange: (filters: ActiveFilter[]) => void;
  facets: Facets;
};

// ─── Config des filtres ───────────────────────────────────────────────────────

const FILTER_OPTIONS = [
  {
    group: "Contrat & Poste",
    filters: [
      {
        key: "contractTypes",
        label: "Contrat",
        type: "select" as const,
        options: ["apprenticeship", "fixedTerm", "freelance", "internship", "partTime", "permanent"],
      },
      { key: "details.requiredExperience", label: "Expérience (ans)", type: "number" as const },
      { key: "profession.algoliaKeyword", label: "Métier", type: "autocomplete" as const, facetKey: "professions" },
    ],
  },
  {
    group: "Lieu & Remote",
    filters: [
      { key: "formattedPlaces", label: "Lieu", type: "autocomplete" as const, facetKey: "places" },
      {
        key: "details.remotePolicy",
        label: "Remote",
        type: "select" as const,
        options: ["fullTime", "hybrid", "no"],
      },
    ],
  },
  {
    group: "Salaire",
    filters: [
      { key: "details.salary.min", label: "Salaire min (k€)", type: "number" as const },
    ],
  },
  {
    group: "Entreprise",
    filters: [
      { key: "smallCompany.companyTypeExplicit", label: "Type entreprise", type: "autocomplete" as const, facetKey: "companies" },
      { key: "premium", label: "Premium", type: "select" as const, options: ["true", "false"] },
    ],
  },
  {
    group: "Compétences",
    filters: [
      { key: "skillsList", label: "Compétence", type: "autocomplete" as const, facetKey: "skills" },
    ],
  },
  {
    group: "Favoris",
    filters: [
      { key: "Favoris", label: "Favoris", type: "select" as const, options: ["true", "false"] },
    ],
  },
];

// ─── AutocompleteInput ────────────────────────────────────────────────────────

function highlightMatch(text: string, query: string) {
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return <span>{text}</span>;
  return (
    <span>
      {text.slice(0, idx)}
      <span className="text-white font-semibold">{text.slice(idx, idx + query.length)}</span>
      {text.slice(idx + query.length)}
    </span>
  );
}

function AutocompleteInput({
  options,
  value,
  onChange,
  onSelect,
}: {
  options: string[];
  value: string;
  onChange: (v: string) => void;
  onSelect: (v: string) => void;
}) {
  const [open, setOpen] = useState(true);

  const suggestions =
    value.trim().length === 0
      ? options.slice(0, 50)
      : options.filter((o) => o.toLowerCase().includes(value.toLowerCase())).slice(0, 50);

  return (
    <div className="flex flex-col gap-2">
      <input
        autoFocus
        type="text"
        placeholder="Rechercher..."
        value={value}
        onChange={(e) => { onChange(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        className="bg-white/10 text-white text-sm rounded-lg px-3 py-1.5 outline-none placeholder:text-white/30 border border-white/10 focus:border-white/30 transition-colors"
      />

      {open && suggestions.length > 0 && (
        <div className="max-h-44 overflow-y-auto rounded-lg border border-white/10 bg-[#161616]">
          {suggestions.map((s) => (
            <button
              key={s}
              onMouseDown={(e) => e.preventDefault()} // garde le focus sur l'input
              onClick={() => { onSelect(s); setOpen(false); }}
              className="w-full text-left px-3 py-2 text-sm text-white/70 hover:bg-white/5 hover:text-white transition-colors"
            >
              {value.trim().length > 0 ? highlightMatch(s, value) : s}
            </button>
          ))}
        </div>
      )}

      {open && suggestions.length === 0 && value.trim().length > 0 && (
        <p className="text-xs text-white/30 px-1">Aucun résultat pour « {value} »</p>
      )}
    </div>
  );
}

// ─── FilterBar ────────────────────────────────────────────────────────────────

export function FilterBar({ onChange, facets }: Props) {
  const [active, setActive] = useState<ActiveFilter[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [inputVal, setInputVal] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  const allFilters = FILTER_OPTIONS.flatMap((g) => g.filters);
  const selectedFilter = allFilters.find((f) => f.key === selectedKey);

  // Ferme le menu si clic extérieur
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setMenuOpen(false);
        setSelectedKey(null);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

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

  function getFacetOptions(facetKey?: string): string[] {
    if (!facetKey) return [];
    return facets[facetKey as keyof Facets] ?? [];
  }

  function renderMainMenu() {
    return (
      <div className="absolute top-full mt-2 left-0 bg-[#1e1e1e] border border-white/10 rounded-xl min-w-[230px] z-30 overflow-hidden shadow-2xl">
        {FILTER_OPTIONS.map((group) => (
          <div key={group.group} className="border-b border-white/5 last:border-0">
            <p className="text-[10px] text-white/30 uppercase tracking-widest px-3 py-2">
              {group.group}
            </p>
            {group.filters.map((f) => (
              <button
                key={f.key}
                onClick={() => { setSelectedKey(f.key); setInputVal(""); }}
                className="w-full text-left px-4 py-2 text-sm text-white/70 hover:bg-white/5 hover:text-white transition-colors flex items-center justify-between"
              >
                {f.label}
                <span className="text-white/20 text-xs">▶</span>
              </button>
            ))}
          </div>
        ))}
      </div>
    );
  }

  function renderSubMenu() {
    if (!selectedFilter) return null;

    return (
      <div className="absolute top-full mt-2 left-0 bg-[#1e1e1e] border border-white/10 rounded-xl min-w-[240px] z-30 overflow-hidden shadow-2xl">
        {/* Retour */}
        <button
          onClick={() => setSelectedKey(null)}
          className="w-full text-left px-3 py-2 text-xs text-white/40 hover:text-white/70 border-b border-white/5 transition-colors"
        >
          ← Retour
        </button>

        {/* SELECT : liste fixe */}
        {"options" in selectedFilter && selectedFilter.options ? (
          (selectedFilter.options as readonly string[]).map((opt) => (
            <button
              key={opt}
              onClick={() => addFilter(selectedFilter.key, selectedFilter.label, opt)}
              className="w-full text-left px-4 py-2 text-sm text-white/70 hover:bg-white/5 hover:text-white transition-colors"
            >
              {opt}
            </button>
          ))
        ) : selectedFilter.type === "autocomplete" ? (
          /* AUTOCOMPLETE */
          <div className="p-3">
            <AutocompleteInput
              options={getFacetOptions("facetKey" in selectedFilter ? selectedFilter.facetKey : undefined)}
              value={inputVal}
              onChange={setInputVal}
              onSelect={(v) => addFilter(selectedFilter.key, selectedFilter.label, v)}
            />
          </div>
        ) : (
          /* NUMBER */
          <div className="p-3 flex flex-col gap-2">
            <input
              autoFocus
              type="number"
              placeholder="Valeur..."
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") addFilter(selectedFilter.key, selectedFilter.label, inputVal);
              }}
              className="bg-white/10 text-white text-sm rounded-lg px-3 py-1.5 outline-none placeholder:text-white/30 border border-white/10 focus:border-white/30 transition-colors"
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
    );
  }

  return (
    <div
      ref={ref}
      className="flex flex-wrap gap-2 items-center p-3 bg-[#2a2a2a] rounded-xl border border-white/10 relative"
    >
      {active.map((f, i) => (
        <FilterChip key={i} label={f.label} value={f.value} onRemove={() => removeFilter(i)} />
      ))}

      <div className="relative">
        <button
          onClick={() => { setMenuOpen((v) => !v); setSelectedKey(null); }}
          className="flex items-center gap-1.5 border border-dashed border-white/30 rounded-full px-4 py-1 text-sm text-white/60 hover:text-white hover:border-white/50 transition-colors"
        >
          + Ajouter un filtre
        </button>

        {menuOpen && !selectedKey && renderMainMenu()}
        {menuOpen && selectedKey && renderSubMenu()}
      </div>

      {active.length > 0 && (
        <button
          onClick={() => { setActive([]); onChange([]); }}
          className="ml-auto text-xs text-white/30 hover:text-white/60 transition-colors"
        >
          Tout effacer
        </button>
      )}
    </div>
  );
}