import { useNavigate } from "react-router-dom";

function Offer_Big() {
    const navigate = useNavigate();
    return (
        <div className="flex flex-col bg-[#FFFFFF]  w-full min-h-screen h-[150%] rounded-[10px]">
            <div className="flex flex-col bg-[#000000] w-full h-[15%] rounded-tr-[10px] rounded-tl-[10px] gap-6 p-4">
                Nom Entreprise et Poste
                <button className="h-[20%] w-[30%] bg-[#123739] rounded-[10px]">
                    Postuler
                </button>
            </div>
            <div className="flex flex-row bg-[#676767] w-full h-[3%]">
                Tags
            </div>
            <div className="flex flex-col bg-[#898956] w-full h-[22%]">
                Détails (Salaire, type de contrat, Lieu)
            </div>
            <div className="flex flex-col bg-[#454567] w-full h-full rounded-bl-[10px] rounded-br-[10px]">
                Descriptiondu poste
            </div>
        </div>
    )
}

export default Offer_Big