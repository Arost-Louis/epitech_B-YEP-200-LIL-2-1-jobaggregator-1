import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import Footer from "./components/Footer";

function Login() {
  const navigate = useNavigate();
  const [canRetry, setCanRetry] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme) {
      document.documentElement.setAttribute("data-theme", savedTheme);
    }
  }, []);

  function handleSubmit(event: { preventDefault: () => void; }) {
    event.preventDefault();

    if (!canRetry) return;

    setError("");

    axios.post(`${import.meta.env.VITE_BACKEND_URL}/login`, { email, password })
      .then(res => {

        if (res.data.token) {
          sessionStorage.setItem("token", res.data.token);
        }

        navigate("/homepage"); 
      })
      .catch(err => {
        if (err.response && err.response.data.error) {
          setError(err.response.data.error);
        } else {
          setError("Erreur interne");
        }

        setCanRetry(false);
        setTimeout(() => {
          setCanRetry(true);
        }, 5000);
      });
  }



  return (
    <div className="w-screen h-[calc(100vh-32px)] overflow-hidden items-center flex justify-center gap-10 p-5 rounded-2xl bg-[#0d1117]">
      <div className="flex w-[80%] md:w-[75%] lg:w-[600px] h-[75%] md:h-[70%] lg:h-[60%] relative z-0 overflow-hidden p-[2px] rounded-[20px] before:absolute before:inset-[-100%] before:z-[-1] before:bg-[conic-gradient(from_0deg,#0134e2,#0129b0,#0129b0)] before:animate-[spin_4s_linear_infinite]">
        <form onSubmit={handleSubmit} className="w-full h-full flex flex-col gap-4 bg-[#383838] rounded-[20px]">


          <div className="gap-8 flex flex-col">
            <div className="mx-auto font-bold text-[#e6ebff] text-[48px]">
              Connexion
            </div>

            <div className="flex flex-col w-[70%] mx-auto mt-[10%]">
              E-mail :
              <input
                name="E-mail:"
                type="text"
                className="input w-full bg-[#e6ebff] text-[#000000] rounded-[20px] mx-auto"
                placeholder="Entrer l'adresse email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="flex flex-col w-[70%] mx-auto mb-[10%]">
              Mot de passe :
              <input
                type="password"
                className="input w-full bg-[#e6ebff] text-[#000000] rounded-[20px] mx-auto"
                placeholder="Entrer le Mot de passe"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button type="submit" className="flex mx-auto btn w-[50%] h-[55px] bg-[#012ec9] rounded-[20px] hover:!shadow-[0px_5px_10px_#012397] hover:scale-110 active:scale-95 transition-all duration-300" type="submit" disabled={!canRetry}>
              {canRetry ? "Connexion" : "Attendez 5 secondes..."}
            </button>

            {
              error && (
                <div className="text-red-500 font-semibold text-center">
                  {error}
                </div>
              )
            }

            <div className="flex flex-col w-[70%] mx-auto text-center gap-2">
              <div>
                Pas encore inscrit ?
                <button
                  type="button" className="flex mx-auto btn btn-soft w-[30%] m-2 bg-[#000000] rounded-[20px] hover:!shadow-[0px_5px_10px_#FFFFFF] transition-all duration-300" onClick={() => navigate("/register")}>
                  Inscription
                </button>
              </div>
              <button
                type="button"
                className="text-sm text-gray-400 hover:text-white underline transition-colors duration-200"
                onClick={() => navigate("/forgot-password")}
              >
                Mot de passe oublié ?
              </button>
            </div>

          </div >
        </form>
      </div>
    </div >
  );
}

export default Login;