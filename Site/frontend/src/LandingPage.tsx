import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Navbar from "./components/Navbar";
import SearchBar from "./components/SearchBar";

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
        </div>
    )
}

export default Landing