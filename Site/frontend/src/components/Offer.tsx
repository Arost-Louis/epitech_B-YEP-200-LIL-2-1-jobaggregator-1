import { useNavigate } from "react-router-dom";

export interface JobOffer {
    id: number;
    title: string;
    companyName?: string;
    companyId?: string;
    contractTypes?: string;
    descriptionPreview?: string;
    formattedPlaces?: string;
    acceptRemote?: string;
    remotePolicy?: string;
    requiredExperience?: string;
    salaryCurrency?: string;
    salaryMax?: number;
    salaryMin?: number;
    salaryRecurrence?: string;
    salaryMaxParYear?: number;
    premium?: boolean; // ← ajout
}

interface OfferProps {
    job: JobOffer;
    onSelect: (job: JobOffer) => void;
    isSelected: boolean;
}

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
};

function formatSalary(min?: number, max?: number, currency?: string, recurrence?: string): string | null {
    if (!min && !max) return null;
    const cur = currency === "EUR" ? "€" : (currency ?? "€");
    const fmt = (v: number) => `${v}k${cur}`;
    const rec = recurrence === "yearly" ? "/ an" : recurrence === "monthly" ? "/ mois" : "";
    if (min && max) return `${fmt(min)} – ${fmt(max)} ${rec}`.trim();
    if (min) return `Dès ${fmt(min)} ${rec}`.trim();
    if (max) return `Jusqu'à ${fmt(max)} ${rec}`.trim();
    return null;
}

function Offer({ job, onSelect, isSelected }: OfferProps) {
    const navigate = useNavigate();
    const companyDisplay = job.companyName || job.companyId || "Entreprise inconnue";
    const contractKey = job.contractTypes ?? "";
    const contractLabel = CONTRACT_LABELS[contractKey] ?? job.contractTypes ?? null;
    const contractColor = CONTRACT_COLORS[contractKey] ?? "bg-[#123739] text-white";
    const remoteLabel = job.remotePolicy ? (REMOTE_LABELS[job.remotePolicy] ?? job.remotePolicy) : null;
    const salary = formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency, job.salaryRecurrence);

    return (
        <div
            onClick={() => onSelect(job)}
            className={`flex flex-col w-full rounded-xl break-words cursor-pointer transition-all duration-200 overflow-hidden ${
                job.premium
                    ? "bg-[#1e1a0e] border border-yellow-500/40 shadow-md shadow-yellow-500/10"
                    : "bg-[#2a2a2a]"
            } ${
                isSelected
                    ? "ring-2 ring-[#1a6b6e] shadow-lg shadow-[#1a6b6e]/10"
                    : "hover:bg-[#303030] hover:shadow-md"
            }`}
        >
            {/* HEADER */}
            <div className={`flex flex-row w-full items-center justify-between px-4 py-3 gap-2 ${
                !!job.premium ? "bg-[#12100a]" : "bg-[#111111]"
            }`}>
                <div className="flex items-center gap-2 min-w-0">
                    <span className="text-white/80 text-sm font-medium truncate">{companyDisplay}</span>
                    {/* BADGE PREMIUM */}
                    {job.premium && (
                        <span className="shrink-0 flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-yellow-500/15 text-yellow-400 border border-yellow-500/30">
                            ★ Premium
                        </span>
                    )}
                </div>

                {contractLabel && (
                    <span className={`shrink-0 text-xs px-2.5 py-0.5 rounded-full font-medium ${contractColor}`}>
                        {contractLabel}
                    </span>
                )}
            </div>

            {/* BODY */}
            <div className="flex flex-col flex-1 px-4 pt-3 pb-2 gap-2">
                <div className="text-white font-semibold text-sm leading-snug">{job.title}</div>

                <div className="flex flex-wrap gap-x-3 gap-y-1">
                    {job.formattedPlaces && (
                        <span className="flex items-center gap-1 text-gray-400 text-xs">
                            <svg className="w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
                                <circle cx="12" cy="9" r="2.5"/>
                            </svg>
                            {job.formattedPlaces}
                        </span>
                    )}
                    {remoteLabel && (
                        <span className="flex items-center gap-1 text-gray-400 text-xs">
                            <svg className="w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <rect x="2" y="3" width="20" height="14" rx="2"/>
                                <path d="M8 21h8M12 17v4"/>
                            </svg>
                            {remoteLabel}
                        </span>
                    )}
                    {job.requiredExperience && (
                        <span className="flex items-center gap-1 text-gray-400 text-xs">
                            <svg className="w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="10"/>
                                <polyline points="12 6 12 12 16 14"/>
                            </svg>
                            {job.requiredExperience} ans
                        </span>
                    )}
                </div>

                {job.descriptionPreview && (
                    <p className="text-gray-400 text-xs line-clamp-2 leading-relaxed">
                        {job.descriptionPreview}
                    </p>
                )}
            </div>

            {/* FOOTER */}
            <div className="flex items-center justify-between px-4 py-2.5 border-t border-white/5 mt-1">
                {salary ? (
                    <span className="text-[#4ecdc4] text-xs font-medium">{salary}</span>
                ) : (
                    <span className="text-gray-600 text-xs">Salaire non précisé</span>
                )}

                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        if (window.innerWidth < 1024) {
                            navigate(`/offer/${job.id}`);
                        } else {
                            onSelect(job);
                        }
                    }}
                    className="bg-[#123739] text-white text-xs font-medium px-3 py-1.5 rounded-lg hover:bg-[#1a5558] transition-colors"
                >
                    Voir Plus
                </button>
            </div>
        </div>
    );
}

export default Offer;