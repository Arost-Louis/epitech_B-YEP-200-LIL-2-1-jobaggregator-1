import { useState } from 'react';
import type { JobOffer } from './Offer';

export default function AITipsButton({ job }: { job: JobOffer }) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [tips, setTips] = useState<string[]>([]);

  const handleGetTips = async () => {
    setIsOpen(true);
    setLoading(true);
    setTips([]);

    const AI_URL = import.meta.env.VITE_AI_URL

    try {
      const res = await fetch(`${AI_URL}/api/tips`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: job.title,
          descriptionPreview: job.descriptionPreview,
        }),
      });

      if (!res.ok) throw new Error("Erreur serveur");
      
      const data = await res.json();
      setTips(data.tips);
    } catch (error) {
      console.error(error);
      setTips(["Désolé, l'IA est indisponible pour le moment. Veuillez réessayer plus tard."]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button 
        onClick={handleGetTips}
        className="flex w-fit items-center gap-2 bg-purple-600/20 border border-purple-500/50 hover:bg-purple-600/40 text-purple-200 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
      >
        Conseils IA
      </button>

      {isOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setIsOpen(false)}
        >
          <div 
            className="bg-[#1a1a1a] border border-white/10 rounded-2xl w-full max-w-lg p-6 shadow-2xl relative flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            
            <button 
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors text-2xl leading-none"
              aria-label="Fermer"
            >
              &times;
            </button>

            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              Stratégie de candidature
            </h3>

            <div className="overflow-y-auto pr-2 custom-scrollbar">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-8">
                  <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-white/50 mt-4 text-sm">L'IA analyse l'offre...</p>
                </div>
              ) : (
                <ul className="space-y-3">
                  {tips.map((tip, index) => (
                    <li key={index} className="bg-white/5 border border-white/10 rounded-lg p-4 text-white/80 text-sm leading-relaxed">
                      {tip}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {!loading && (
              <div className="mt-6 flex justify-end border-t border-white/10 pt-4">
                <button
                  onClick={() => setIsOpen(false)}
                  className="bg-white/10 hover:bg-white/20 text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  Fermer
                </button>
              </div>
            )}

          </div>
        </div>
      )}
    </>
  );
}