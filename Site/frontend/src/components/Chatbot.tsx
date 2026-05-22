import { useState, useRef, useEffect } from "react";

type Message = {
    text: string;
    sender: "user" | "bot";
};

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
const COOLDOWN_MS = 3000;

function Chatbot() {
    if (import.meta.env.VITE_ENABLE_CHATBOT !== "true") {
        return (null)
    }


    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { text: "Bonjour 👋 Je suis EpiBot ! Dis-moi quel type de poste tu cherches.", sender: "bot" },
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [cooldown, setCooldown] = useState(false);
    const [countdown, setCountdown] = useState(0);
    const bottomRef = useRef<HTMLDivElement>(null);
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);


    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);


    useEffect(() => {
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, []);

    function startCooldown() {
        setCooldown(true);
        setCountdown(COOLDOWN_MS / 1000);

        timerRef.current = setInterval(() => {
            setCountdown((prev) => {
                if (prev <= 1) {
                    clearInterval(timerRef.current!);
                    setCooldown(false);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
    }

    const sendMessage = async () => {
        const text = input.trim();
        if (!text || loading || cooldown) return;

        setMessages((prev) => [...prev, { text, sender: "user" }]);
        setInput("");
        setLoading(true);

        try {
            const response = await fetch(`${API_URL}/chatbot`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: text }),
            });

            const data = await response.json();

            if (response.status === 429) {
                setMessages((prev) => [
                    ...prev,
                    { text: "⏳ Tu envoies trop de messages ! Attends 1 minute avant de réessayer.", sender: "bot" },
                ]);
                return;
            }

            setMessages((prev) => [
                ...prev,
                { text: data.response || data.error || "Pas de réponse.", sender: "bot" },
            ]);

        } catch (err) {
            console.error(err);
            setMessages((prev) => [
                ...prev,
                { text: "❌ Erreur de connexion au serveur.", sender: "bot" },
            ]);
        } finally {
            setLoading(false);
            startCooldown();
        }
    };

    return (
        <div
            className={`flex flex-col fixed bottom-5 left-5 overflow-hidden shadow-lg transition-all duration-300 z-50
            ${isOpen
                    ? "bg-white w-80 h-[500px] rounded-2xl"
                    : "bg-white w-16 h-16 rounded-full items-center justify-center cursor-pointer"
                }`}
            onClick={() => !isOpen && setIsOpen(true)}
        >
            {isOpen ? (
                <>
                    {/* Header */}
                    <div className="flex flex-row bg-[#0d1117] w-full h-[10%] min-h-[48px] text-white">
                        <div className="flex flex-1 items-center justify-center font-bold">
                            💼 EpiBot
                        </div>
                        <button
                            className="w-[20%] hover:bg-[#25292e] transition-colors cursor-pointer"
                            onClick={(e) => { e.stopPropagation(); setIsOpen(false); }}
                        >
                            ⬇️
                        </button>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 flex flex-col gap-2 p-3 overflow-y-auto bg-gray-100">
                        {messages.map((msg, index) => (
                            <div
                                key={index}
                                className={`max-w-[75%] p-3 rounded-2xl text-sm whitespace-pre-wrap
                                ${msg.sender === "user"
                                        ? "bg-blue-500 text-white self-end rounded-br-sm"
                                        : "bg-white text-black self-start rounded-bl-sm shadow-sm"
                                    }`}
                            >
                                {msg.text}
                            </div>
                        ))}

                        {/* Indicateur de chargement */}
                        {loading && (
                            <div className="max-w-[75%] p-3 rounded-2xl text-sm bg-white text-gray-400 self-start shadow-sm">
                                <span className="animate-pulse">EpiBot réfléchit...</span>
                            </div>
                        )}

                        <div ref={bottomRef} />
                    </div>

                    {/* Input */}
                    <div className="flex w-full h-[13%] min-h-[52px] border-t bg-white">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => { if (e.key === "Enter") sendMessage(); }}
                            className="flex-1 px-3 outline-none text-sm"
                            placeholder={cooldown ? `Patiente ${countdown}s...` : "Pose ta question..."}
                            disabled={loading || cooldown}
                        />
                        <button
                            onClick={sendMessage}
                            disabled={loading || cooldown || !input.trim()}
                            className="px-4 bg-blue-500 text-white font-semibold text-sm hover:bg-blue-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            {cooldown ? `${countdown}s` : loading ? "..." : "➤"}
                        </button>
                    </div>
                </>
            ) : (
                <span className="text-2xl select-none">💬</span>
            )}
        </div>
    );
}

export default Chatbot;