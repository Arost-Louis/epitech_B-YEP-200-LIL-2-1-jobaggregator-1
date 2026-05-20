import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import Footer from "./components/Footer";

function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme) {
      document.documentElement.setAttribute("data-theme", savedTheme);
    }
  }, []);

  function handleSubmit(event: { preventDefault: () => void }) {
    event.preventDefault();
    if (loading) return;

    setError("");
    setMessage("");
    setLoading(true);

    axios
      .post(`${import.meta.env.VITE_BACKEND_URL}/forgot-password`, { email })
      .then(() => {
        setMessage("Si cet email est associé à un compte, tu recevras un lien de réinitialisation.");
      })
      .catch(() => {
        setError("Erreur interne, réessaie plus tard.");
      })
      .finally(() => {
        setLoading(false);
      });
  }

  return (
    <div className="w-full flex flex-wrap justify-center gap-10 p-5 rounded-2xl">
      <div className="w-[700px] h-[700px] relative z-0 overflow-hidden p-[3px] rounded-[20px] before:absolute before:inset-[-100%] before:z-[-1] before:bg-[conic-gradient(from_0deg,#0134e2,#0129b0,#0129b0)] before:animate-[spin_4s_linear_infinite]">
        <form
          onSubmit={handleSubmit}
          className="w-full h-full flex flex-col gap-4 bg-[#383838] rounded-[20px]"
        >
          <div className="gap-8 flex flex-col">
            <div className="mx-auto text-[36px] mt-8 text-center">
              Mot de passe oublié
            </div>

            <p className="text-center text-sm w-[70%] mx-auto text-gray-300">
              Saisis ton adresse email et tu recevras un lien pour réinitialiser ton mot de passe.
            </p>

            <div className="flex flex-col w-[70%] mx-auto mt-[5%]">
              E-mail :
              <input
                type="email"
                className="input w-full bg-[#EAFFE9] text-[#000000] rounded-[20px] mx-auto"
                placeholder="Entrer l'adresse email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="flex mx-auto btn w-full sm:w-[50%] h-[55px] bg-[#012ec9] text-[#FFFFFF] rounded-[20px] hover:!shadow-[0px_5px_10px_#012397] hover:scale-110 active:scale-95 transition-all duration-300"
              disabled={loading}
            >
              {loading ? "Envoi en cours..." : "Envoyer le lien"}
            </button>

            {message && (
              <div className="text-green-400 font-semibold text-center w-[70%] mx-auto">
                {message}
              </div>
            )}

            {error && (
              <div className="text-red-500 font-semibold text-center">
                {error}
              </div>
            )}

            <div className="flex flex-col w-[70%] mx-auto text-center">
              <button
                type="button"
                className="flex mx-auto btn btn-soft w-[40%] m-2 bg-[#000000] rounded-[20px] hover:!shadow-[0px_5px_10px_#FFFFFF] transition-all duration-300"
                onClick={() => navigate("/login")}
              >
                Retour
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ForgotPassword;
