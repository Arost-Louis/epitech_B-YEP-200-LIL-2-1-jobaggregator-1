import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Logo from "../assets/Logo_Yep.svg"

function Header() {
    const navigate = useNavigate();
    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        const token = sessionStorage.getItem("token");
        if (!token) return;

        fetch(`${import.meta.env.VITE_BACKEND_URL}/user`, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => res.ok ? res.json() : null)
            .then(data => { if (data?.role === 'admin') setIsAdmin(true); })
            .catch(() => {});
    }, []);

    return (
        <div className="flex flex-col h-[100px] w-full justify-between items-center">
            <div className="flex h-[99%] w-full">
                <div
                className="flex h-[99%] w-[15%] justify-start p-1
                           md:w-[25%] md:p-4
                           lg:w-[40%] lg:p-4">
                    <img src={Logo} alt="Logo" />
                </div>
                <div className="flex flex-row h-[99%] w-[85%] p-5 gap-10 justify-end">
                    {isAdmin && (
                        <button
                            className="bg-[#012ec9] w-[25%] h-full rounded-[20px] hover:scale-105 transition-all duration-300"
                            onClick={() => navigate("/admin")}
                        >
                            DASHBOARD
                        </button>
                    )}
                    <button className="bg-[#242424] w-[25%] h-full rounded-[20px]">
                        TROUVER UNE ENTREPRISE
                    </button>
                    <button className="bg-[#242424] w-[25%] h-full rounded-[20px]">
                        TROUVER UN EMPLOI
                    </button>
                    <button className="bg-[#242424] w-[25%] h-full rounded-[20px]">
                        CONNEXION
                    </button>
                </div>
            </div>
            <div className="flex h-[1%] w-[98%] bg-[#434343]">

            </div>
        </div>

    )
}

export default Header