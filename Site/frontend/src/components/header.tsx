import { useNavigate } from "react-router-dom";

import Logo from "../assets/Logo_Yep.svg"

function Header() {
    const navigate = useNavigate();

    return (
        <div className="flex flex-col h-[100px] w-full justify-between items-center">
            <div className="flex h-[99%] w-full">
                <div 
                className="flex h-[99%] w-[15%] justify-start p-1 bg-[#444444]
                           md:w-[25%] md:p-4
                           lg:w-[40%] lg:p-4">
                    <img src={Logo} alt="Logo" />
                </div>
                <div className="flex flex-row h-[99%] w-[85%] p-5 gap-10 justify-end">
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