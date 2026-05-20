import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Logo from "../assets/Logo_Yep.svg"

function Header() {
    const navigate = useNavigate();
    const [isAdmin, setIsAdmin] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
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
                    <button className="bg-[#242424] w-fit h-full rounded-[20px] p-2 hover:scale-105 duration-300">
                        TROUVER UNE ENTREPRISE
                    </button>
                    <button className="bg-[#242424] w-fit h-full rounded-[20px] p-2 hover:scale-105 duration-300">
                        TROUVER UN EMPLOI
                    </button>
                    {isLoggedIn ? (
                        <div className="relative">
                            <button
                                className="bg-[#242424] w-fit h-full rounded-[20px] p-2 hover:scale-105 duration-300"
                                onClick={() => setIsOpen(!isOpen)}
                            >
                                👤
                            </button>
                            {isOpen && (
                                <div className="flex flex-col bg-[#242424] p-2 rounded-[10px] z-50 absolute top-full right-0">
                                    <button onClick={() => navigate("/account")}>
                                        Mon Profil
                                    </button>
                                    <button onClick={handleLogout}>
                                        Deconnexion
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
