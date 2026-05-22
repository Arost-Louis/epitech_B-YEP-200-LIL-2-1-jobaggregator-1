import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";

import Footer from "./components/Footer";

function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme) {
      document.documentElement.setAttribute("data-theme", savedTheme);
    }
    if (!token) {
      setError("Lien invalide ou manquant.");
    }
  }, [token]);

  function handleSubmit(event: { preventDefault: () => void }) {
    event.preventDefault();
    if (loading || !token) return;

    setError("");
    setMessage("");

    if (password !== confirm) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);

    axios
      .post(`${import.meta.env.VITE_BACKEND_URL}/reset-password`, { token, password })
      .then(() => {
        setMessage("Mot de passe modifié avec succès ! Tu vas être redirigé...");
        setTimeout(() => navigate("/login"), 2500);
      })
      .catch((err) => {
        if (err.response?.data?.message) {
          setError(err.response.data.message);
        } else {
          setError("Erreur interne, réessaie plus tard.");
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }

  return (
    <div className="w-full h-[calc(100vh-32px)] flex flex-wrap justify-center gap-10 p-5 rounded-2xl">
      <div className="w-[700px] h-[700px] relative z-0 overflow-hidden p-[3px] rounded-[20px] before:absolute before:inset-[-100%] before:z-[-1] before:bg-[conic-gradient(from_0deg,#0134e2,#0129b0,#0129b0)] before:animate-[spin_4s_linear_infinite]">
        <form
          onSubmit={handleSubmit}
          className="w-full h-full flex flex-col gap-4 bg-[#383838] rounded-[20px]"
        >
          <div className="gap-6 flex flex-col">
            <div className="mx-auto text-[36px] mt-8 text-center">
              Nouveau mot de passe
            </div>

            <p className="text-center text-sm w-[70%] mx-auto text-gray-300">
              Choisis un nouveau mot de passe (8 caractères min., 1 majuscule, 1 chiffre, 1 caractère spécial).
            </p>

            <div className="flex flex-col w-[70%] mx-auto">
              Nouveau mot de passe :
              <input
                type="password"
                className="input w-full bg-[#EAFFE9] text-[#000000] rounded-[20px] mx-auto"
                placeholder="Nouveau mot de passe"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="flex flex-col w-[70%] mx-auto">
              Confirmer le mot de passe :
              <input
                type="password"
                className="input w-full bg-[#EAFFE9] text-[#000000] rounded-[20px] mx-auto"
                placeholder="Confirmer le mot de passe"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="flex mx-auto btn w-full sm:w-[50%] h-[55px] bg-[#012ec9] text-[#FFFFFF] rounded-[20px] hover:!shadow-[0px_5px_10px_#012397] hover:scale-110 active:scale-95 transition-all duration-300"
              disabled={loading || !token}
            >
              {loading ? "Modification..." : "Modifier le mot de passe"}
            </button>

            {message && (
              <div className="text-green-400 font-semibold text-center w-[70%] mx-auto">
                {message}
              </div>
            )}

            {error && (
              <div className="text-red-500 font-semibold text-center w-[70%] mx-auto">
                {error}
              </div>
            )}
            <section>
              <Footer />
            </section>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ResetPassword;
