import { useEffect, useState, useRef } from "react";
import SearchBar from "./components/SearchBar";
import Offer from "./components/Offer";
import type { JobOffer } from "./components/Offer";
import Offer_Big from "./components/Offer_Big";
import Chatbot from "./components/Chatbot";
import Header from "./components/header";

const OFFERS_PER_PAGE = 4;

// ─── Types ────────────────────────────────────────────────────────────────────

type Filters = {
    search: string;
    location: string;
    type: string;
};

export type ActiveFilter = {
    key: string;
    label: string;
    value: string;
};

// ─── Config des filtres dynamiques ────────────────────────────────────────────

const FILTER_OPTIONS = [
    {
        group: "Contrat & Poste",
        filters: [
            {
                key: "contractTypes",
                label: "Contrat",
                type: "select",
                options: ["CDI", "CDD", "Stage", "Alternance", "Freelance"],
            },
            {
                key: "details.requiredExperience",
                label: "Expérience min (ans)",
                type: "number",
            },
        ],
    },
    {
        group: "Remote",
        filters: [
            {
                key: "details.remotePolicy",
                label: "politique à distance",
                type: "select",
                options: ["Télétravail", "Hybride", "En présentiel"],
            },
        ],
    },
    {
        group: "Salaire",
        filters: [
            {
                key: "details.salary.min",
                label: "Salaire min (k€)",
                type: "number",
            },
            {
                key: "details.salary.max",
                label: "Salaire max (k€)",
                type: "number",
            },
        ],
    },
    {
        group: "Favoris",
        filters: [{
            key: "Favoris", label: "Favoris", type: "select",
            options: ["true", "false"]
        }],
    },
];

// ─── FilterChip ───────────────────────────────────────────────────────────────

function FilterChip({
    label,
    value,
    onRemove,
}: {
    label: string;
    value: string;
    onRemove: () => void;
}) {
    return (
        <div className="flex items-center gap-1.5 bg-[#1e1e1e] border border-white/15 rounded-full px-3 py-1 text-sm">
            <span className="text-white/40 text-xs">{label}</span>
            <span className="text-white/90">{value}</span>
            <button
                onClick={onRemove}
                className="text-white/40 hover:text-white text-base leading-none ml-1 transition-colors"
                aria-label={`Supprimer le filtre ${label}`}
            >
                ×
            </button>
        </div>
    );
}

// ─── FilterBar ────────────────────────────────────────────────────────────────

function FilterBar({
    activeFilters,
    onChange,
}: {
    activeFilters: ActiveFilter[];
    onChange: (filters: ActiveFilter[]) => void;
}) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [selectedKey, setSelectedKey] = useState<string | null>(null);
    const [inputVal, setInputVal] = useState("");
    const ref = useRef<HTMLDivElement>(null);

    const allFilters = FILTER_OPTIONS.flatMap((g) => g.filters);
    const selectedFilter = allFilters.find((f) => f.key === selectedKey);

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
        const next = [...activeFilters, { key, label, value }];
        onChange(next);
        setMenuOpen(false);
        setSelectedKey(null);
        setInputVal("");
    };

    const removeFilter = (index: number) => {
        onChange(activeFilters.filter((_, i) => i !== index));
    };

    if (activeFilters.length === 0 && !menuOpen) {
        return (
            <div ref={ref} className="relative flex items-center">
                <button
                    onClick={() => setMenuOpen(true)}
                    className="flex items-center gap-1.5 border border-dashed border-white/20 rounded-full px-4 py-1.5 text-sm text-white/50 hover:text-white hover:border-white/40 transition-colors"
                >
                    + Ajouter un filtre
                </button>
                {menuOpen && renderMainMenu()}
            </div>
        );
    }

    function renderMainMenu() {
        return (
            <div className="absolute top-full mt-2 left-0 bg-[#1a1a1a] border border-white/10 rounded-xl min-w-[230px] z-30 overflow-hidden shadow-2xl">
                {FILTER_OPTIONS.map((group) => (
                    <div
                        key={group.group}
                        className="border-b border-white/5 last:border-0"
                    >
                        <p className="text-[10px] text-white/30 uppercase tracking-widest px-3 py-2">
                            {group.group}
                        </p>
                        {group.filters.map((f) => (
                            <button
                                key={f.key}
                                onClick={() => {
                                    setSelectedKey(f.key);
                                    setInputVal("");
                                }}
                                className="w-full text-left px-4 py-2 text-sm text-white/70 hover:bg-white/5 hover:text-white transition-colors flex items-center justify-between"
                            >
                                {f.label}
                                {"options" in f && (
                                    <span className="text-white/20 text-xs">▶</span>
                                )}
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
            <div className="absolute top-full mt-2 left-0 bg-[#1a1a1a] border border-white/10 rounded-xl min-w-[200px] z-30 overflow-hidden shadow-2xl">
                <button
                    onClick={() => setSelectedKey(null)}
                    className="w-full text-left px-3 py-2 text-xs text-white/40 hover:text-white/70 border-b border-white/5 transition-colors"
                >
                    ← Retour
                </button>
                {"options" in selectedFilter && selectedFilter.options ? (
                    selectedFilter.options.map((opt: string) => (
                        <button
                            key={opt}
                            onClick={() =>
                                addFilter(selectedFilter.key, selectedFilter.label, opt)
                            }
                            className="w-full text-left px-4 py-2 text-sm text-white/70 hover:bg-white/5 hover:text-white transition-colors"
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
                            onChange={(e) => setInputVal(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter")
                                    addFilter(
                                        selectedFilter.key,
                                        selectedFilter.label,
                                        inputVal
                                    );
                            }}
                            className="bg-white/10 text-white text-sm rounded-lg px-3 py-1.5 outline-none placeholder:text-white/30 border border-white/10 focus:border-white/30 transition-colors"
                        />
                        <button
                            onClick={() =>
                                addFilter(
                                    selectedFilter.key,
                                    selectedFilter.label,
                                    inputVal
                                )
                            }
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
            {activeFilters.map((f, i) => (
                <FilterChip
                    key={i}
                    label={f.label}
                    value={f.value}
                    onRemove={() => removeFilter(i)}
                />
            ))}

            <div className="relative">
                <button
                    onClick={() => {
                        setMenuOpen((v) => !v);
                        setSelectedKey(null);
                    }}
                    className="flex items-center gap-1.5 border border-dashed border-white/20 rounded-full px-4 py-1 text-sm text-white/50 hover:text-white hover:border-white/40 transition-colors"
                >
                    + Ajouter un filtre
                </button>

                {menuOpen && !selectedKey && renderMainMenu()}
                {menuOpen && selectedKey && renderSubMenu()}
            </div>

            {activeFilters.length > 0 && (
                <button
                    onClick={() => onChange([])}
                    className="ml-auto text-xs text-white/30 hover:text-white/60 transition-colors"
                >
                    Tout effacer
                </button>
            )}
        </div>
    );
}

// ─── Home ─────────────────────────────────────────────────────────────────────

function Home() {
    const [jobs, setJobs] = useState<JobOffer[]>([]);
    const [selectedJob, setSelectedJob] = useState<JobOffer | null>(null);

    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const [loading, setLoading] = useState(true);

    const [filters, setFilters] = useState<Filters>({
        search: "",
        location: "",
        type: "",
    });

    const [activeFilters, setActiveFilters] = useState<ActiveFilter[]>([]);

    useEffect(() => {
        fetchJobs(currentPage, filters, activeFilters);
    }, [currentPage]);

    useEffect(() => {
        setCurrentPage(1);
        fetchJobs(1, filters, activeFilters);
    }, [filters, activeFilters]);

    useEffect(() => {
        fetchJobs(currentPage, filters, activeFilters);
    }, [currentPage]);

    const fetchAbortRef = useRef<AbortController | null>(null);

    const fetchJobs = async (
        page: number,
        filtersParam: Filters,
        dynamicFilters: ActiveFilter[]
    ) => {
        if (fetchAbortRef.current) {
            fetchAbortRef.current.abort();
        }
        const controller = new AbortController();
        fetchAbortRef.current = controller;

        setLoading(true);

        try {
            const token = sessionStorage.getItem("token");

            const query = new URLSearchParams({
                page: String(page),
                limit: String(OFFERS_PER_PAGE),
                search: filtersParam.search,
                location: filtersParam.location,
                type: filtersParam.type,
            });

            dynamicFilters.forEach((f) => {
                query.append(f.key, f.value);
            });

            const res = await fetch(
                `${import.meta.env.VITE_BACKEND_URL}/jobs?${query.toString()}`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                    signal: controller.signal,
                }
            );

            const data = await res.json();
            const list: JobOffer[] = data.data ?? data;

            const sorted = [...list].sort((a, b) => {
                if (a.premium === b.premium) return 0;
                return a.premium ? -1 : 1;
            });

            setJobs(sorted);
            setTotalPages(data.totalPages ?? 1);
            setSelectedJob(sorted.length > 0 ? sorted[0] : null);
        } catch (err: unknown) {
            if (err instanceof Error && err.name === "AbortError") return;
            console.error("Erreur fetch jobs:", err);
        } finally {
            setLoading(false);
        }
    };

    const handlePageChange = (next: number) => {
        setCurrentPage(next);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return (
        <div className="flex flex-col items-center justify-center">
            {/* HEADER */}
            <section className="w-full">
                <Header />
            </section>

            {/* SEARCH + FILTERS */}
            <section className="flex flex-col w-full py-30 items-center gap-4">
                <div className="flex justify-center w-[80%]">
                    <SearchBar filters={filters} setFilters={setFilters} />
                </div>

                {/* FILTRES DYNAMIQUES */}
                <div className="w-[80%]">
                    <FilterBar
                        activeFilters={activeFilters}
                        onChange={setActiveFilters}
                    />
                </div>
            </section>

            {/* MAIN */}
            <section className="flex flex-row flex-1 w-full min-h-screen p-10 gap-6 mx-auto">
                <Chatbot />

                {/* LISTE OFFRES */}
                <div className="flex flex-col w-full lg:w-[45%]">
                    {loading ? (
                        <div className="text-white text-center p-8">
                            Chargement des offres...
                        </div>

                    ) : jobs.length === 0 && activeFilters.length > 1 && activeFilters.some(f => f.key === "Favoris" && f.value === "true") ? (
                        <div className="text-white text-center p-8">
                            Vous n'avez aucune offre en favoris qui correspond à vos critères.
                        </div>
                    ) : jobs.length === 0 && activeFilters.some(f => f.key === "Favoris" && f.value === "true") ? (
                        <div className="text-white text-center p-8">
                            Vous n'avez aucune offre en favoris.
                        </div>
                    ) : jobs.length === 0 && activeFilters.length > 0 ? (
                        <div className="text-white text-center p-8">
                            Aucune offre ne correspond à vos critères.
                        </div>
                    ) : jobs.length === 0 && (filters.search || filters.location) ? (
                        <div className="text-white text-center p-8">
                            Aucune offre ne correspond à "{filters.search || filters.location}".
                        </div>
                    ) : jobs.length === 0 ? (
                        <div className="text-white text-center p-8">
                            Aucune offre disponible.
                        </div>
                    ) :
                        (
                            <>

                                {/* PAGINATION */}
                                {totalPages > 1 && (
                                    <div className="flex justify-center items-center gap-4 pt-6 pb-2">
                                        <button
                                            className="bg-[#123739] text-white px-4 py-2 rounded hover:bg-[#1a5558] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                            onClick={() =>
                                                handlePageChange(currentPage - 1)
                                            }
                                            disabled={currentPage === 1}
                                        >
                                            ← Précédent
                                        </button>

                                        <span className="text-white text-sm">
                                            Page {currentPage} / {totalPages}
                                        </span>

                                        <button
                                            className="bg-[#123739] text-white px-4 py-2 rounded hover:bg-[#1a5558] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                            onClick={() =>
                                                handlePageChange(currentPage + 1)
                                            }
                                            disabled={currentPage === totalPages}
                                        >
                                            Suivant →
                                        </button>
                                    </div>
                                )}
                                <div className="grid grid-cols-1 gap-4 w-full">
                                    {jobs.map((job) => (
                                        <Offer
                                            key={job.id}
                                            job={job}
                                            onSelect={setSelectedJob}
                                            isSelected={selectedJob?.id === job.id}
                                        />
                                    ))}
                                </div>

                                {/* PAGINATION */}
                                {totalPages > 1 && (
                                    <div className="flex justify-center items-center gap-4 pt-6 pb-2">
                                        <button
                                            className="bg-[#123739] text-white px-4 py-2 rounded hover:bg-[#1a5558] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                            onClick={() =>
                                                handlePageChange(currentPage - 1)
                                            }
                                            disabled={currentPage === 1}
                                        >
                                            ← Précédent
                                        </button>

                                        <span className="text-white text-sm">
                                            Page {currentPage} / {totalPages}
                                        </span>

                                        <button
                                            className="bg-[#123739] text-white px-4 py-2 rounded hover:bg-[#1a5558] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                            onClick={() =>
                                                handlePageChange(currentPage + 1)
                                            }
                                            disabled={currentPage === totalPages}
                                        >
                                            Suivant →
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                </div>

                {/* DETAIL JOB */}
                <div className="hidden lg:flex lg:flex-col lg:w-full lg:max-h-screen lg:overflow-y-auto">
                    <Offer_Big job={selectedJob} />
                </div>
            </section>
        </div>
    );
}

export default Home;