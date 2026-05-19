import type { JobOffer } from "./Offer";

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
}

function Offer_Big({ job }: OfferBigProps) {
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
        const currency = job.salaryCurrency ?? "€";
        const recurrence = job.salaryRecurrence ?? "an";
        if (job.salaryMin && job.salaryMax) return `${job.salaryMin.toLocaleString()} – ${job.salaryMax.toLocaleString()} ${currency} / ${recurrence}`;
        if (job.salaryMaxParYear) return `Jusqu'à ${job.salaryMaxParYear.toLocaleString()} ${currency} / an`;
        return null;
    })();

    return (
        <div className="flex flex-col bg-[#2a2a2a] w-full min-h-screen rounded-[10px] sticky top-4">
            <div className="flex flex-col bg-[#111111] w-full rounded-tl-[10px] rounded-tr-[10px] gap-3 p-5">
                <div>
                    <div className="text-xl font-bold text-white">{job.title}</div>
                    <div className="text-gray-400 mt-1">{companyDisplay}</div>
                </div>
                <a
                    className="inline-block w-fit bg-[#123739] text-white rounded-[10px] px-5 py-2 hover:bg-[#1a5558] transition-colors text-sm font-medium"
                    href="#"
                    onClick={e => e.preventDefault()}
                >
                    Postuler
                </a>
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

            <div className="flex flex-col flex-1 px-5 py-4 rounded-bl-[10px] rounded-br-[10px] overflow-y-auto">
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
        </div>
    );
}

export default Offer_Big;
