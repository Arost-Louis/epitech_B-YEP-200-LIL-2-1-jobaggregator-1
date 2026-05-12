import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Navbar from "./components/Navbar";
import SearchBar from "./components/SearchBar";
import Offer from "./components/Offer";
import Offer_Big from "./components/Offer_Big";
import Chatbot from "./components/Chatbot";

function Landing() {

    return (
        <div className="flex flex-col items-center justify-center">
            <section className="w-full">
                <div>
                    <Navbar />
                </div>
            </section>
            <section className="flex w-full py-30 justify-center">
                <div className="flex justify-center w-[80%]">
                    <SearchBar />
                </div>
            </section>
            <section className="flex flex-row flex-1 bg-[#383838] w-full min-h-screen p-10 gap-6 mx-auto">
                <Chatbot />
                <div className="grid grid-cols-1 p-30 gap-6 w-[60%] mx-auto">
                    <Offer />
                    <Offer />
                    <Offer />
                    <Offer />
                    <Offer />
                </div>
                <div className="flex flex-col w-full">
                    <Offer_Big />
                </div>
            </section>
        </div>
    )
}

export default Landing