import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Header from "./components/header";
import type { JobOffer } from "./components/Offer";

const CONTRACT_LABELS: Record<string, string> = {
    apprenticeship: "Alternance",
    fixedTerm: "CDD",
    freelance: "Freelance",
    internship: "Stage",
    partTime: "Temps partiel",
    permanent: "CDI",
};

const CONTRACT_COLORS: Record<string, string> = {
    permanent: "bg-emerald-900/60 text-emerald-300 border border-emerald-700/50",
    fixedTerm: "bg-blue-900/60 text-blue-300 border border-blue-700/50",
    internship: "bg-violet-900/60 text-violet-300 border border-violet-700/50",
    apprenticeship: "bg-amber-900/60 text-amber-300 border border-amber-700/50",
    freelance: "bg-orange-900/60 text-orange-300 border border-orange-700/50",
    partTime: "bg-pink-900/60 text-pink-300 border border-pink-700/50",
};

const REMOTE_LABELS: Record<string, string> = {
    fulltime: "Full remote",
    partial: "Hybride",
    none: "Sur site",
    full_remote: "Full remote",
    hybrid: "Hybride",
    on_site: "Sur site",
    fullTime: "Full remote",
    partTime: "Hybride",
    no: "Présentiel",
};

function formatSalary(min?: number, max?: number, currency?: string, recurrence?: string, maxPerYear?: number): string | null {
    if (!min && !max && !maxPerYear) return null;
    const cur = currency === "EUR" ? "€" : (currency ?? "€");
    const rec = recurrence === "yearly" ? "/ an" : recurrence === "monthly" ? "/ mois" : "/ an";
    if (min && max) return `${min}k${cur} – ${max}k${cur} ${rec}`;
    if (min) return `Dès ${min}k${cur} ${rec}`;
    if (max) return `Jusqu'à ${max}k${cur} ${rec}`;
    if (maxPerYear) return `Jusqu'à ${maxPerYear.toLocaleString()} ${cur} / an`;
    return null;
}

function OfferPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [job, setJob] = useState<JobOffer | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [isFavorite, setIsFavorite] = useState(false);
    const [favLoading, setFavLoading] = useState(false);
    const [favMessage, setFavMessage] = useState<string | null>(null);

    useEffect(() => {
        if (!id) return;
        const token = sessionStorage.getItem("token");
        fetch(`${import.meta.env.VITE_BACKEND_URL}/jobs/${id}`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
        })
            .then(r => r.ok ? r.json() : Promise.reject())
            .then((data: JobOffer) => { setJob(data); setLoading(false); })
            .catch(() => { setError(true); setLoading(false); });
    }, [id]);

    useEffect(() => {
        if (!job) return;
        const token = sessionStorage.getItem("token");
        if (!token) return;
        fetch(`${import.meta.env.VITE_BACKEND_URL}/jobs/favorites`, {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then(r => r.ok ? r.json() : [])
            .then((favorites: { id: number | string }[]) => {
                setIsFavorite(favorites.some(f => String(f.id) === String(job.id)));
            })
            .catch(() => {});
    }, [job?.id]);

    const toggleFavorite = async () => {
        if (!job) return;
        const token = sessionStorage.getItem("token");
        if (!token) { setFavMessage("Connectez-vous pour ajouter aux favoris"); return; }
        setFavLoading(true);
        setFavMessage(null);
        try {
            const method = isFavorite ? "DELETE" : "POST";
            const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/jobs/${job.id}/favorite`, {
                method,
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok || res.status === 409) {
                setIsFavorite(!isFavorite);
                setFavMessage(isFavorite ? "Retiré des favoris" : "Ajouté aux favoris !");
                setTimeout(() => setFavMessage(null), 2000);
            } else {
                setFavMessage("Erreur, réessayez");
            }
        } catch {
            setFavMessage("Erreur réseau");
        } finally {
            setFavLoading(false);
        }
    };

    const contractKey = job?.contractTypes ?? "";
    const contractLabel = CONTRACT_LABELS[contractKey] ?? job?.contractTypes ?? null;
    const contractColor = CONTRACT_COLORS[contractKey] ?? "bg-[#123739] text-white";
    const remoteLabel = job?.remotePolicy ? (REMOTE_LABELS[job.remotePolicy] ?? job.remotePolicy) : null;
    const companyDisplay = job?.companyName || job?.companyId || "Entreprise inconnue";
    const salary = job ? formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency, job.salaryRecurrence, job.salaryMaxParYear) : null;

    return (
        <div className="flex flex-col min-h-screen bg-[#0d1117]">
            <Header />

            <div className="px-4 pt-4 pb-2">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition-colors"
                >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M19 12H5M12 5l-7 7 7 7"/>
                    </svg>
                    Retour
                </button>
            </div>

            {loading && (
                <div className="flex justify-center items-center flex-1">
                    <span className="text-gray-400 text-sm">Chargement…</span>
                </div>
            )}

            {error && (
                <div className="flex justify-center items-center flex-1">
                    <span className="text-red-400 text-sm">Offre introuvable.</span>
                </div>
            )}

            {!loading && !error && job && (
                <div className="flex flex-col mx-4 mb-8 rounded-xl overflow-hidden bg-[#2a2a2a]">

                    {/* En-tête style carte : compagnie + badge contrat */}
                    <div className="flex items-center justify-between px-4 py-3 bg-[#111111]">
                        <span className="text-white/80 text-sm font-medium truncate">{companyDisplay}</span>
                        {contractLabel && (
                            <span className={`shrink-0 text-xs px-2.5 py-0.5 rounded-full font-medium ${contractColor}`}>
                                {contractLabel}
                            </span>
                        )}
                    </div>

                    {/* Titre + icônes (lieu, remote, expérience) */}
                    <div className="flex flex-col px-4 pt-4 pb-3 gap-2">
                        <h1 className="text-white font-bold text-lg leading-snug">{job.title}</h1>
                        <div className="flex flex-wrap gap-x-4 gap-y-1">
                            {job.formattedPlaces && (
                                <span className="flex items-center gap-1 text-gray-400 text-xs">
                                    <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
                                        <circle cx="12" cy="9" r="2.5"/>
                                    </svg>
                                    {job.formattedPlaces}
                                </span>
                            )}
                            {remoteLabel && (
                                <span className="flex items-center gap-1 text-gray-400 text-xs">
                                    <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <rect x="2" y="3" width="20" height="14" rx="2"/>
                                        <path d="M8 21h8M12 17v4"/>
                                    </svg>
                                    {remoteLabel}
                                </span>
                            )}
                            {job.requiredExperience && (
                                <span className="flex items-center gap-1 text-gray-400 text-xs">
                                    <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <circle cx="12" cy="12" r="10"/>
                                        <polyline points="12 6 12 12 16 14"/>
                                    </svg>
                                    {job.requiredExperience} ans d'expérience
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Salaire */}
                    {salary && (
                        <div className="flex items-center gap-2 px-4 py-2 border-t border-white/5">
                            <svg className="w-3.5 h-3.5 text-[#4ecdc4] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="10"/>
                                <path d="M12 6v12M9 9h4.5a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3H15"/>
                            </svg>
                            <span className="text-[#4ecdc4] text-sm font-medium">{salary}</span>
                        </div>
                    )}

                    {/* Bouton favoris */}
                    <div className="flex flex-col px-4 py-3 border-t border-white/5 gap-1">
                        <button
                            onClick={toggleFavorite}
                            disabled={favLoading}
                            className={`w-full rounded-lg py-2.5 text-sm font-medium transition-colors disabled:opacity-50 ${
                                isFavorite
                                    ? "bg-[#3a1212] text-white hover:bg-[#5a1a1a]"
                                    : "bg-[#123739] text-white hover:bg-[#1a5558]"
                            }`}
                        >
                            {favLoading ? "…" : isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
                        </button>
                        {favMessage && <span className="text-xs text-gray-400 text-center">{favMessage}</span>}
                    </div>

                    {/* Description complète */}
                    <div className="px-4 py-4 border-t border-white/5">
                        {job.descriptionPreview ? (
                            <div
                                className="prose prose-invert prose-sm max-w-none
                                    prose-p:text-gray-300 prose-p:leading-relaxed
                                    prose-h1:text-white prose-h2:text-white prose-h3:text-white
                                    prose-strong:text-white prose-li:text-gray-300
                                    prose-a:text-[#4ecdc4] prose-a:no-underline hover:prose-a:underline"
                                dangerouslySetInnerHTML={{ __html: job.descriptionPreview }}
                            />
                        ) : (
                            <p className="text-gray-500 text-sm italic">Aucune description disponible.</p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default OfferPage;
