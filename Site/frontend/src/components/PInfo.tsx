import { useNavigate } from "react-router-dom";

function PInfo() {
    const navigate = useNavigate();

    return (
        <div className="flex flex-row w-full h-full">
            {/* <section className="flex flex-col bg-[#456745] w-[30%] h-full">
                Menu
            </section> */}
            <section className="flex flex-col w-full h-full gap-[40px] py-[10px] px-[20px]">
                <div className="text-bold text-[48px] text-[#FFFFFF]">
                    Parametres du Compte
                </div>
                <div className="flex flex-row justify-between">
                    <div className="flex flex-col">
                        <p className="text-[28px] text-[#FFFFFF]">
                            E-mail
                        </p>
                        <p className="text-[18px] text-[#939393]">
                            adressemail@gmail.com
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
                {/* <div className="flex flex-row justify-between">
                    <p className="text-[18px] text-[#939393]">
                        adressemail@gmail.com
                    </p> */}
                    <button type="button" className="flex border-[4px] items-center rounded-[20px] w-fit justify-start p-2 hover:scale-105 hover:border-[5px] duration-500 cursor-pointer" onClick={() => navigate("/login")}>
                        <p className="text-bold text-[#3fb950] text-[22px]">
                            Deconnexion
                        </p>
                    </button>
                {/* </div> */}
                <button type="button" className="flex border-[4px] items-center w-fit rounded-[20px] p-2 hover:text-[#d33333] hover:scale-105 hover:bg-[#25292e] duration-400 cursor-pointer">
                    <p className="text-bold text-[#C80000] text-[22px]">
                        Fermer le Compte
                    </p>
                </button>
            </section>
        </div>
    )
}

export default PInfo;