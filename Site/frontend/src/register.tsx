import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Footer from "./components/Footer";

function Register() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        real_name: "",
        email: "",
        birthdate: "",
        password: "",
        confirmPassword: "",
    });

    const handleChange = (e: { target: { name: any; value: any; }; }) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleRegister = async (e: { preventDefault: () => void; }) => {
        e.preventDefault();

        if (form.password !== form.confirmPassword) {
            alert("Les mots de passe ne correspondent pas");
            return;
        }

        const { confirmPassword, ...toSend } = form;

        try {
            const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(toSend),
            });

            const data = await res.json();

            if (data.success) {

                alert("Compte créé. Vérifie ton email avant de te connecter.");
                navigate("/login");
            } else {
                alert(data.message || "Erreur serveur");
            }
        } catch (err) {
            alert("Erreur réseau");
        }
    };

    return (
        <div className="w-full min-h-[calc(100vh-32px)] flex flex-wrap justify-center items-center gap-10 py-6 px-4">
            <div className="w-full max-w-[700px] min-h-[80%] relative z-0 overflow-hidden p-[2px] rounded-2xl before:absolute before:inset-[-100%] before:z-[-1] before:bg-[conic-gradient(from_0deg,#0134e2,#0129b0,#0129b0)] before:animate-[spin_4s_linear_infinite]">
                <div className="w-full h-full flex flex-col items-center bg-[#383838] p-5 rounded-2xl">

                    <form className="gap-8 w-full flex flex-col" onSubmit={handleRegister}>
                        <div className="mx-auto font-bold text-[#e6ebff] text-[32px] sm:text-[48px]">
                            Inscription
                        </div>
                        <div className="flex flex-col w-full sm:w-[70%] mx-auto">
                            Nom :
                            <input
                                name="name"
                                type="text"
                                className="input w-full bg-[#e6ebff] text-[#000000] rounded-[20px] mx-auto"
                                placeholder="Entrer le nom"
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="flex flex-col w-full sm:w-[70%] mx-auto">
                            Prénom :
                            <input
                                name="real_name"
                                type="text"
                                className="input w-full bg-[#e6ebff] text-[#000000] rounded-[20px] mx-auto"
                                placeholder="Entrer le prenom"
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="flex flex-col w-full sm:w-[70%] mx-auto">
                            Prénom d'usage (facultatif):
                            <input
                                name="usage_name"
                                type="text"
                                className="input w-full bg-[#e6ebff] text-[#000000] rounded-[20px] mx-auto"
                                placeholder="Entrer le prenom d'usage"
                                onChange={handleChange}
                            />
                        </div>

                        <div className="flex flex-col w-full sm:w-[70%] mx-auto">
                            E-mail :
                            <input
                                name="email"
                                type="email"
                                className="input w-full bg-[#e6ebff] text-[#000000] rounded-[20px] mx-auto"
                                placeholder="Entrer l'adresse mail"
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="flex flex-col w-full sm:w-[70%] mx-auto">
                            Date de naissance :
                            <input
                                name="birthdate"
                                type="date"
                                className="input w-full bg-[#e6ebff] text-[#000000] rounded-[20px] mx-auto"
                                placeholder="jj/mm/aaaa"
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="flex flex-col w-full sm:w-[70%] mx-auto">
                            Mot de passe :
                            <input
                                name="password"
                                type="password"
                                className="input w-full bg-[#e6ebff] text-[#000000] rounded-[20px] mx-auto"
                                placeholder="Entrer le Mot de passe"
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="flex flex-col w-full sm:w-[70%] mx-auto">
                            Confirmer Mot de passe :
                            <input
                                name="confirmPassword"
                                type="password"
                                className="input w-full bg-[#e6ebff] text-[#000000] rounded-[20px]"
                                placeholder="Confirmer le Mot de passe"
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <button className="flex mx-auto btn w-full sm:w-[50%] h-[55px] bg-[#012ec9] text-[#FFFFFF] rounded-[20px] hover:!shadow-[0px_5px_10px_#012397] hover:scale-110 active:scale-95 transition-all duration-300" type="submit">
                            Inscription
                        </button>

                        <div className="flex flex-col mx-auto text-center">
                            Déja inscrit ?
                            <button className="flex mx-auto btn btn-soft w-fit p-2 m-2 bg-[#000000] rounded-[20px] hover:!shadow-[0px_5px_10px_#FFFFFF] transition-all duration-300" type="button" onClick={() => navigate("/login")}>
                                Connexion
                            </button>
                        </div>
                    </form>
                </div >
            </div>
        </div >
    );
}

export default Register;
