import { useState, useEffect } from "react";
import type { JobOffer } from "./Offer";
import AITipsButton from './AITipsButton';

const CONTRACT_LABELS: Record<string, string> = {
    apprenticeship: "Alternance",
    fixedTerm: "CDD",
    freelance: "Freelance",
    internship: "Stage",
    partTime: "Temps partiel",
    permanent: "CDI",
};

const REMOTE_LABELS: Record<string, string> = {
    hybrid: "Hybride",
    no: "Présentiel",
    fullTime: "Full remote",
};

interface OfferBigProps {
    job: JobOffer | null;
    standalone?: boolean;
}

function Offer_Big({ job, standalone = false }: OfferBigProps) {
    const [isFavorite, setIsFavorite] = useState(false);
    const [favLoading, setFavLoading] = useState(false);
    const [favMessage, setFavMessage] = useState<string | null>(null);
    const [showLoginPopup, setShowLoginPopup] = useState(false);
    const [resumeText, setResumeText] = useState<string | null>(null);
    const [resumeLoading, setResumeLoading] = useState(false);
    const [resumeError, setResumeError] = useState<string | null>(null);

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
            .catch(() => { });
    }, [job?.id]);

    const toggleFavorite = async () => {
        if (!job) return;
        const token = sessionStorage.getItem("token");
        if (!token) {
            setShowLoginPopup(true);
            return;
        }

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

    if (!job) {
        return (
            <div className="flex flex-col bg-[#2a2a2a] w-full min-h-screen rounded-[10px] items-center justify-center">
                <p className="text-gray-500 text-sm">Sélectionnez une offre pour voir les détails</p>
            </div>
        );
    }

    const companyDisplay = job.companyName || job.companyId || "Entreprise inconnue";
    const contractLabel = job.contractTypes ? (CONTRACT_LABELS[job.contractTypes] ?? job.contractTypes) : null;
    const remoteLabel = job.remotePolicy ? (REMOTE_LABELS[job.remotePolicy] ?? job.remotePolicy) : null;

    const salaryText = (() => {
        if (!job.salaryMin && !job.salaryMax) return null;
        const cur = job.salaryCurrency === "EUR" ? "€" : (job.salaryCurrency ?? "€");
        const fmt = (v: number) => `${v}k${cur}`;
        const rec = job.salaryRecurrence === "yearly" ? "/ an" : job.salaryRecurrence === "monthly" ? "/ mois" : "";
        if (job.salaryMin && job.salaryMax) return `${fmt(job.salaryMin)} – ${fmt(job.salaryMax)} ${rec}`.trim();
        if (job.salaryMin) return `Dès ${fmt(job.salaryMin)} ${rec}`.trim();
        if (job.salaryMax) return `Jusqu'à ${fmt(job.salaryMax)} ${rec}`.trim();
        return null;
    })();

    return (
        <>
        {showLoginPopup && (
            <div
                className="fixed inset-0 bg-black/60 flex items-center justify-center z-50"
                onClick={() => setShowLoginPopup(false)}
            >
                <div
                    className="bg-[#1a1a1a] border border-white/10 rounded-2xl p-8 max-w-sm w-full mx-4 flex flex-col gap-4"
                    onClick={e => e.stopPropagation()}
                >
                    <div className="flex items-start justify-between gap-4">
                        <h2 className="text-white text-lg font-semibold">Connexion requise</h2>
                        <button
                            onClick={() => setShowLoginPopup(false)}
                            className="text-white/40 hover:text-white text-xl leading-none transition-colors"
                            aria-label="Fermer"
                        >
                            
                        </button>
                    </div>
                    <p className="text-gray-400 text-sm">
                        Vous devez être connecté pour ajouter une offre à vos favoris.
                    </p>
                    <div className="flex gap-3 mt-2">
                        <a
                            href="/login"
                            className="flex-1 bg-[#123739] text-white text-sm font-medium py-2 rounded-lg text-center hover:bg-[#1a5558] transition-colors"
                        >
                            Se connecter
                        </a>
                        <button
                            onClick={() => setShowLoginPopup(false)}
                            className="flex-1 bg-white/10 text-white text-sm font-medium py-2 rounded-lg hover:bg-white/15 transition-colors"
                        >
                            Fermer
                        </button>
                    </div>
                </div>
            </div>
        )}
        <div className={`flex flex-col bg-[#2a2a2a] w-full rounded-[10px] ${standalone ? "" : "min-h-screen sticky top-4"}`}>
            <div className="flex flex-col bg-[#111111] w-full rounded-tl-[10px] rounded-tr-[10px] gap-3 p-5">
                <div>
                    <div className="flex items-center gap-2 flex-wrap">
                        <div className="text-xl font-bold text-white">{job.title}</div>
                        {!!job.premium && (
                            <span className="flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-yellow-500/15 text-yellow-400 border border-yellow-500/30">
                                Premium
                            </span>
                        )}
                    </div>
                    <div className="text-gray-400 mt-1">{companyDisplay}</div>
                </div>
                <div className="flex flex-col gap-1">
                    <div className="flex flex-row items-center gap-4 mt-4">
                    <button
                        className={`inline-block w-fit rounded-[10px] px-5 py-2 transition-colors text-sm font-medium disabled:opacity-50 ${isFavorite
                                ? "bg-[#3a1212] text-white hover:bg-[#5a1a1a]"
                                : "bg-[#123739] text-white hover:bg-[#1a5558]"
                            }`}
                        onClick={toggleFavorite}
                        disabled={favLoading}
                    >
                        {favLoading ? "..." : isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
                    </button>
                    {favMessage && (
                        <span className="text-xs text-gray-400">{favMessage}</span>
                    )}

                        <AITipsButton job={job} />

                    </div>
                </div>
            </div>

            <div className="flex flex-wrap gap-2 px-5 py-3 bg-[#1a1a1a]">
                {contractLabel && (
                    <span className="bg-[#123739] text-white text-xs px-3 py-1 rounded-full">{contractLabel}</span>
                )}
                {remoteLabel && (
                    <span className="bg-[#2c4a4b] text-white text-xs px-3 py-1 rounded-full">{remoteLabel}</span>
                )}
                {job.formattedPlaces && (
                    <span className="text-gray-400 text-xs px-3 py-1 border border-gray-600 rounded-full">{job.formattedPlaces}</span>
                )}
            </div>

            {(salaryText || job.requiredExperience) && (
                <div className="flex flex-col gap-2 px-5 py-4 border-b border-gray-700">
                    {salaryText && (
                        <div className="flex items-center gap-2 text-white text-sm">
                            <span className="text-gray-400">Salaire :</span>
                            <span>{salaryText}</span>
                        </div>
                    )}
                    {job.requiredExperience && (
                        <div className="flex items-center gap-2 text-white text-sm">
                            <span className="text-gray-400">Expérience :</span>
                            <span>{job.requiredExperience}</span>
                            <span>ans</span>
                        </div>
                    )}
                </div>
            )}

            <div className={`flex flex-col flex-1 px-5 py-4 ${standalone ? "" : "overflow-y-auto"}`}>
                {job.descriptionPreview ? (
                    <div
                        className="prose prose-invert prose-sm max-w-none
                   prose-p:text-gray-300 prose-p:leading-relaxed
                   prose-h1:text-white prose-h2:text-white prose-h3:text-white
                   prose-strong:text-white
                   prose-li:text-gray-300
                   prose-a:text-[#4ecdc4] prose-a:no-underline hover:prose-a:underline"
                        dangerouslySetInnerHTML={{ __html: job.descriptionPreview }}
                    />
                ) : (
                    <p className="text-gray-500 text-sm italic">Aucune description disponible.</p>
                )}
            </div>

            <div className="border-t border-gray-700 rounded-bl-[10px] rounded-br-[10px] p-5 flex flex-col gap-3">
                {resumeText && (
                    <p className="text-gray-300 text-sm whitespace-pre-wrap">{resumeText}</p>
                )}
                {resumeError && (
                    <p className="text-red-400 text-xs">{resumeError}</p>
                )}
                <div className="flex justify-end">
                    <button
                        disabled={resumeLoading}
                        onClick={async () => {
                            if (!job) return;
                            setResumeLoading(true);
                            setResumeError(null);
                            try {
                                const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/${import.meta.env.RESUM_CACHE_PATH}/${job.id}.txt`);
                                if (res.status === 404) {
                                    setResumeError("Aucun résumé disponible pour cette offre.");
                                    return;
                                }
                                if (!res.ok) throw new Error();
                                setResumeText((await res.text()).trim());
                            } catch {
                                setResumeError("Impossible de récupérer le résumé.");
                            } finally {
                                setResumeLoading(false);
                            }
                        }}
                        className="bg-[#123739] text-white rounded-lg px-4 py-2 text-sm hover:bg-[#1a5558] transition-colors disabled:opacity-50"
                    >
                        {resumeLoading ? "Chargement…" : "Créer un résumé"}
                    </button>
                </div>
            </div>
        </div>
        </>
    );
}

export default Offer_Big;
