import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Offer() {
    const navigate = useNavigate();
    return (
        <div className="flex flex-col w-full min-h-[400px] bg-[#FFFFFF] rounded-[10px] break-words">
            <div className="flex flex-row w-full h-[20%] bg-[#000000] rounded-tl-[10px] rounded-tr-[10px] items-center justify-center">
                <div className="flex w-[85%] h-full bg-[#111111] rounded-tl-[10px] items-center justify-center">
                    Nom Entreprise
                </div>
                <div className="flex w-[20%] h-full bg-[#222222] rounded-tr-[10px] items-center justify-center">
                    Fav Button
                </div>
            </div>
            <div className="flex w-full h-[10%] bg[#383838] items-center justify-center">
                Tags
            </div>
            <div className="flex w-full h-[60%] lg:h-full rounded-none lg:rounded-br-[10px] lg:rounded-bl-[10px] bg-[#666666] items-center justify-center">
                Description Offre
            </div>
            <button className="btn flex w-full h-[10%] rounded-bl-[10px] rounded-br-[10px] items-center justify-center lg:hidden" onClick={() => navigate("/offer")}>
                Voir Plus
            </button>
        </div>
    )
}

export default Offer

