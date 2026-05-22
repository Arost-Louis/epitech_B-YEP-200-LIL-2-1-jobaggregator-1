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

    try {
      const res = await fetch('http://localhost:5001/api/tips', {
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
        className="flex items-center gap-2 bg-purple-600/20 border border-purple-500/50 hover:bg-purple-600/40 text-purple-200 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
      >
        Conseils IA
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-[#1a1a1a] border border-white/10 rounded-2xl w-full max-w-lg p-6 shadow-2xl relative">
            
            <button 
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors text-xl leading-none"
            >
            </button>

            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              Stratégie de candidature
            </h3>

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
        </div>
      )}
    </>
  );
}