import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Navbar from "./components/Navbar";
import SearchBar from "./components/SearchBar";
import Offer from "./components/Offer";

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
            <section className="flex flex-col flex-1 bg-[#383838] w-[70%] min-h-screen p-10 mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-3 md:grid-cols-2 gap-6 w-full mx-auto">
                    <Offer />
                    <Offer />
                    <Offer />
                    <Offer />
                    <Offer />
                </div>
            </section>
        </div>
    )
}

export default Landing