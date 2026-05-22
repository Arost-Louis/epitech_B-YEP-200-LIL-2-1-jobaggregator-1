import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import Logo from "../assets/Logo_Yep.svg"

function Header() {
    const navigate = useNavigate();
    const [isAdmin, setIsAdmin] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        const token = sessionStorage.getItem("token");
        if (!token) return;

        fetch(`${import.meta.env.VITE_BACKEND_URL}/user`, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => res.ok ? res.json() : null)
            .then(data => {
                if (!data) return;
                setIsLoggedIn(true);
                if (data.role === 'admin') setIsAdmin(true);
            })
            .catch(() => {});
    }, []);

    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                setMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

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
        <div className="flex flex-col h-[100px] w-full justify-between items-center">
            <div className="flex h-[99%] w-full">
                <button onClick={() => navigate("/homepage")} className="flex h-[99%] w-[15%] justify-start p-1
                            md:w-[25%] md:p-4
                            lg:w-[40%] lg:p-4">
                        <img src={Logo} alt="Logo" />                    
                </button>
                
                <div className="flex flex-row h-[99%] w-[85%] p-5 gap-10 justify-end">
                    {isAdmin && (
                        <button
                            className="bg-[#012ec9] w-fit h-full p-2 rounded-[20px] hover:scale-105 transition-all duration-300"
                            onClick={() => navigate("/admin")}
                        >
                            DASHBOARD
                        </button>
                    )}
                    {isLoggedIn ? (
                        <div ref={menuRef} className="relative h-full">
                            <button
                                onClick={() => setMenuOpen(v => !v)}
                                className="flex items-center gap-2 bg-[#1e1e1e] border border-white/10 hover:border-white/20 rounded-[20px] px-6 py-2 h-full text-sm text-white/70 hover:text-white transition-all"
                            >
                                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                    <circle cx="12" cy="8" r="4" />
                                    <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
                                </svg>
                                Mon compte
                                <svg
                                    className={`w-3 h-3 transition-transform duration-200 ${menuOpen ? "rotate-180" : ""}`}
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <path d="M6 9l6 6 6-6" />
                                </svg>
                            </button>

                            {menuOpen && (
                                <div className="absolute top-full right-0 mt-1.5 bg-[#18181b] border border-white/10 rounded-xl overflow-hidden shadow-2xl min-w-[160px]">
                                    <button
                                        onClick={() => { navigate("/account"); setMenuOpen(false); }}
                                        className="w-full text-left px-4 py-2.5 text-sm text-white/70 hover:bg-white/5 hover:text-white transition-colors"
                                    >
                                        Mon profil
                                    </button>
                                    <div className="border-t border-white/5 mx-2" />
                                    <button
                                        onClick={handleLogout}
                                        className="w-full text-left px-4 py-2.5 text-sm text-red-400/70 hover:bg-red-500/5 hover:text-red-400 transition-colors"
                                    >
                                        Déconnexion
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <button
                            className="bg-[#242424] w-fit h-full rounded-[20px] p-2 hover:scale-105 duration-300"
                            onClick={() => navigate("/login")}
                        >
                            CONNEXION
                        </button>
                    )}
                </div>
            </div>
            <div className="flex h-[1%] w-[98%] bg-[#434343]"></div>
        </div>
    );
}

export default Header
