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

function Offer({ job, onSelect, isSelected }: OfferProps) {
    const companyDisplay = job.companyName || job.companyId || "Entreprise inconnue";
    const contractLabel = job.contractTypes ? (CONTRACT_LABELS[job.contractTypes] ?? job.contractTypes) : null;

    return (
        <div
            className={`flex flex-col w-full min-h-[180px] bg-[#2a2a2a] rounded-[10px] break-words cursor-pointer transition-all ${
                isSelected ? "ring-2 ring-[#1a6b6e]" : "hover:bg-[#333333]"
            }`}
        >
            <div className="flex flex-row w-full bg-[#111111] rounded-tl-[10px] rounded-tr-[10px] items-center justify-between px-4 py-3">
                <span className="text-white font-semibold truncate flex-1">{companyDisplay}</span>
                {contractLabel && (
                    <span className="ml-2 shrink-0 bg-[#123739] text-white text-xs px-2 py-1 rounded">
                        {contractLabel}
                    </span>
                )}
            </div>

            {job.formattedPlaces && (
                <div className="px-4 py-1 text-gray-400 text-xs">
                    {job.formattedPlaces}
                </div>
            )}

            <div className="flex flex-col flex-1 px-4 py-3">
                <div className="text-white font-semibold text-sm mb-1">{job.title}</div>
                {job.descriptionPreview && (
                    <div className="text-gray-400 text-xs line-clamp-3">{job.descriptionPreview}</div>
                )}
            </div>

            <button
                className="w-full bg-[#123739] text-white py-2 rounded-bl-[10px] rounded-br-[10px] hover:bg-[#1a5558] transition-colors text-sm font-medium"
                onClick={() => onSelect(job)}
            >
                Voir Plus
            </button>
        </div>
    );
}

export default Offer;
