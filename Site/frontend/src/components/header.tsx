import { useNavigate } from "react-router-dom";
import { useState } from "react";

import Logo from "../assets/Logo_Yep.svg"

function Header() {
    const navigate = useNavigate();
    const isLoggedIn = localStorage.getItem("token")
    const [isOpen, setIsOpen] = useState(false);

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
                    <button className="bg-[#242424] w-[20%] h-[80%] rounded-[20px]">
                        TROUVER UNE ENTREPRISE
                    </button>
                    <button className="bg-[#242424] w-[20%] h-[80%] rounded-[20px]">
                        TROUVER UN EMPLOI
                    </button>
                    {isLoggedIn ? (
                        <div className="relative">
                            <button className="bg-[#242424] w-[20%] h-[80%] rounded-[20px]" onClick={() => setIsOpen(!isOpen)}>
                                👤
                            </button>
                            {isOpen && (
                                <div className="flex flex-col bg-[#242424] p-2 rounded-[10px] z-50 absolute top-full right-0">
                                    <button>
                                        Mon Profil
                                    </button>
                                    <button onClick={() => { localStorage.removeItem("token"); navigate("/"); }}>
                                        Deconnexion
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <button className="bg-[#242424] w-[20%] h-[80%] rounded-[20px]" onClick={() => navigate("/login")}>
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