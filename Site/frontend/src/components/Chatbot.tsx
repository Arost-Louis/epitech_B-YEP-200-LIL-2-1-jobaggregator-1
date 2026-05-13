import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Chatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const navigate = useNavigate();
    return (
        <div className={`flex flex-col fixed bottom-5 left-5 overflow-hidden ${isOpen ? "bg-[#FFFFFF] w-80 h-[450px]" : "bg-[#FFFFFF] w-16 h-16 rounded-full items-center justify-center"}`} onClick={() => !isOpen && setIsOpen(true)}>
            {isOpen ? (
                <>
                    <div className="flex flex-row bg-[#000000] w-full h-[10%]">
                        <div className="flex flex-row w-[80%] h-full bg-[#943856] justify-center">
                            EpiBot
                        </div>
                        <button className="flex flex-row w-[20%] h-full bg-[#676869] items-center justify-center" onClick={(e) => { e.stopPropagation(); setIsOpen(false); }}>⬇️</button>
                    </div>
                    <div className="flex-1 flex-col w-full bg-[#123456]">
                        Test
                    </div>
                    <div className="flex w-full h-[15%]">
                        <input type="text" className="flex bg[#FFFFFF] w-full h-full" placeholder="Posez votre question" />
                    </div>
                </>
            ) : (
                <span>💬</span>
            )}
        </div>
    )
}

export default Chatbot