function PInfo() {
    return (
        <div className="flex justify-center items-center flex-col w-[70%] h-[1000px] rounded-[20px]">
            <div className="flex w-full h-[20%] rounded-tr-[20px] rounded-tl-[20px] justify-between bg-[#30363d] text-bold text-[36px] gap-30 px-3">
                Prénom | Nom
                <p></p>
                <div className="flex h-full py-17">
                    <button className="flex h-[10%]">
                        Changer Le Nom et Le Prénom
                    </button>
                </div>
            </div>
            <div className="flex w-full h-[20%] justify-between bg-[#30363d] text-bold text-[36px] gap-30 px-3">
                E-mail
                <p></p>
                <div className="flex h-full py-17">
                    <button className="flex h-[10%]">
                        Changer L'Email
                    </button>
                </div>
            </div>
            <div className="flex w-full h-[20%] justify-between bg-[#30363d] text-bold text-[36px] gap-30 px-3">
                Numéro de Téléphone
                <p></p>
                <div className="flex h-full py-17">
                    <button className="flex h-[10%]">
                        Changer Le Numéro de Téléphone
                    </button>
                </div>
            </div>
            <div className="flex w-full h-[20%] justify-between bg-[#30363d] text-bold text-[36px] gap-30 px-3">
                Adresse
                <p></p>
                <div className="flex h-full py-17">
                    <button className="flex h-[10%]">
                        Changer L'Adresse
                    </button>
                </div>
            </div>
            <div className="flex w-full h-[20%] rounded-br-[20px] rounded-bl-[20px] justify-between bg-[#30363d] text-bold text-[36px] gap-30 px-3">
                Mot de Passe
                <p></p>
                <div className="flex h-full py-17">
                    <button className="flex h-[10%]">
                        Changer Le Mot de Passe
                    </button>
                </div>
            </div>
        </div>
    )
}

export default PInfo