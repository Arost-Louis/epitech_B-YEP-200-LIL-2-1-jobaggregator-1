import { useNavigate } from "react-router-dom";
import { useState, useEffect } from 'react';


interface User {
    email: string;

}


function PInfo() {
    const navigate = useNavigate();
    const [user, setUser] = useState<User | null>(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deletePassword, setDeletePassword] = useState("");
    const [deleteError, setDeleteError] = useState("");
    const [deleteLoading, setDeleteLoading] = useState(false);

    useEffect(() => {
        const token = sessionStorage.getItem("token");
        if (!token) return;

        fetch(`${import.meta.env.VITE_BACKEND_URL}/user`, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => res.ok ? res.json() : null)
            .then(data => { if (data) setUser(data); })
            .catch(() => {});
    }, []);

    const handleDeleteAccount = async () => {
        const token = sessionStorage.getItem("token");
        if (!token) return;
        setDeleteLoading(true);
        setDeleteError("");
        try {
            const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/user`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ password: deletePassword })
            });
            if (!res.ok) {
                const data = await res.json();
                setDeleteError(data.error || "Mot de passe incorrect");
                setDeleteLoading(false);
                return;
            }
            sessionStorage.removeItem("token");
            navigate("/");
        } catch {
            setDeleteError("Erreur serveur");
            setDeleteLoading(false);
        }
    };

    const handleLogout = () => {
        const token = sessionStorage.getItem("token");
        if (token) {
            navigator.sendBeacon(
                `${import.meta.env.VITE_BACKEND_URL}/logout`,
                new Blob([JSON.stringify({ token })], { type: "application/json" })
            );
            sessionStorage.removeItem("token");
        }
        navigate("/");
    };

    return (
        <div className="flex flex-row w-full h-full">
            {/* <section className="flex flex-col bg-[#456745] w-[30%] h-full">
                Menu
            </section> */}
            <section className="flex flex-col w-full h-full gap-[40px] py-[10px] px-[20px]">
                <div className="text-bold text-[48px] text-[#FFFFFF]">
                    Paramètres du Compte
                </div>
                <div className="flex flex-row justify-between">
                    <div className="flex flex-col">
                        <p className="text-[28px] text-[#FFFFFF]">
                            E-mail
                        </p>
                        <p className="text-[18px] text-[#939393]">
                            {user ? user.email : "Chargement..."}
                        </p>
                    </div>
                </div>
                {/* <div className="flex flex-row justify-between">
                    <div className="flex flex-col">
                        <p className="text-[28px] text-[#FFFFFF]">
                            Téléphone
                        </p>
                        <p className="text-[18px] text-[#939393]">
                            06 76 76 76 76
                        </p>
                    </div>
                </div> */}
                    <button type="button" className="flex border-[4px] items-center rounded-[20px] w-fit justify-start p-2 hover:scale-105 hover:border-[5px] duration-500 cursor-pointer" onClick={handleLogout}>
                        <p className="text-bold text-[#3fb950] text-[22px]">
                            Deconnexion
                        </p>
                    </button>
                {/* </div> */}
                <button
                    type="button"
                    className="flex border-[4px] items-center w-fit rounded-[20px] p-2 hover:text-[#d33333] hover:scale-105 hover:bg-[#25292e] duration-400 cursor-pointer"
                    onClick={() => { setShowDeleteModal(true); setDeletePassword(""); setDeleteError(""); }}
                >
                    <p className="text-bold text-[#C80000] text-[22px]">
                        Fermer le Compte
                    </p>
                </button>
            </section>

            {showDeleteModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
                    <div className="flex flex-col gap-[20px] bg-[#1a1a1a] border-[2px] border-[#C80000] rounded-[20px] p-[30px] w-[360px]">
                        <p className="text-[#FFFFFF] text-[22px] text-bold">Confirmer la suppression</p>
                        <p className="text-[#939393] text-[15px]">Cette action est irréversible. Entrez votre mot de passe pour confirmer.</p>
                        <input
                            type="password"
                            placeholder="Mot de passe"
                            value={deletePassword}
                            onChange={e => setDeletePassword(e.target.value)}
                            className="bg-[#25292e] text-[#FFFFFF] rounded-[10px] px-[14px] py-[10px] text-[16px] outline-none border border-[#444]"
                        />
                        {deleteError && <p className="text-[#C80000] text-[14px]">{deleteError}</p>}
                        <div className="flex flex-row gap-[12px] justify-end">
                            <button
                                type="button"
                                className="px-[18px] py-[8px] rounded-[12px] border border-[#555] text-[#939393] hover:text-white cursor-pointer"
                                onClick={() => setShowDeleteModal(false)}
                                disabled={deleteLoading}
                            >
                                Annuler
                            </button>
                            <button
                                type="button"
                                className="px-[18px] py-[8px] rounded-[12px] bg-[#C80000] text-white hover:bg-[#a00000] cursor-pointer disabled:opacity-50"
                                onClick={handleDeleteAccount}
                                disabled={deleteLoading || deletePassword.length === 0}
                            >
                                {deleteLoading ? "Suppression..." : "Supprimer"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default PInfo;