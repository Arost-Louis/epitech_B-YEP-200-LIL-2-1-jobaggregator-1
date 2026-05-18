import { useEffect, useState } from "react";

import SearchBar from "./components/SearchBar";
import Offer from "./components/Offer";
import type { JobOffer } from "./components/Offer";
import Offer_Big from "./components/Offer_Big";
import Chatbot from "./components/Chatbot";
import Header from "./components/header";
import Footer from "./components/Footer";

const OFFERS_PER_PAGE = 4;

function Home() {
    const [jobs, setJobs] = useState<JobOffer[]>([]);
    const [selectedJob, setSelectedJob] = useState<JobOffer | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchJobs(currentPage);
    }, [currentPage]);

    const fetchJobs = async (page: number) => {
        setLoading(true);
        try {
            const token = localStorage.getItem("token");
            const res = await fetch(
                `${import.meta.env.VITE_BACKEND_URL}/jobs?page=${page}&limit=${OFFERS_PER_PAGE}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            const data = await res.json();
            const list: JobOffer[] = data.data ?? data;
            setJobs(list);
            setTotalPages(data.totalPages ?? 1);
            if (list.length > 0) {
                setSelectedJob(list[0]);
            }
        } catch (err) {
            console.error(err);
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
            <section className="w-full">
                <Header />
            </section>
            <section className="flex w-full py-30 justify-center">
                <div className="flex justify-center w-[80%]">
                    <SearchBar />
                </div>
            </section>
            <section className="flex flex-row flex-1 bg-[#383838] w-full min-h-screen p-10 gap-6 mx-auto">
                <Chatbot />

                <div className="flex flex-col w-full lg:w-[45%]">
                    {loading ? (
                        <div className="text-white text-center p-8">Chargement des offres...</div>
                    ) : jobs.length === 0 ? (
                        <div className="text-white text-center p-8">Aucune offre disponible.</div>
                    ) : (
                        <>
                            <div className="grid grid-cols-1 gap-4 w-full">
                                {jobs.map(job => (
                                    <Offer
                                        key={job.id}
                                        job={job}
                                        onSelect={setSelectedJob}
                                        isSelected={selectedJob?.id === job.id}
                                    />
                                ))}
                            </div>

                            {totalPages > 1 && (
                                <div className="flex justify-center items-center gap-4 pt-6 pb-2">
                                    <button
                                        className="bg-[#123739] text-white px-4 py-2 rounded hover:bg-[#1a5558] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                        onClick={() => handlePageChange(currentPage - 1)}
                                        disabled={currentPage === 1}
                                    >
                                        ← Précédent
                                    </button>
                                    <span className="text-white text-sm">
                                        Page {currentPage} / {totalPages}
                                    </span>
                                    <button
                                        className="bg-[#123739] text-white px-4 py-2 rounded hover:bg-[#1a5558] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                        onClick={() => handlePageChange(currentPage + 1)}
                                        disabled={currentPage === totalPages}
                                    >
                                        Suivant →
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>

                <div className="hidden lg:flex lg:flex-col lg:w-full lg:max-h-screen lg:overflow-y-auto">
                    <Offer_Big job={selectedJob} />
                </div>
            </section>
        </div>
    );
}

export default Home;
