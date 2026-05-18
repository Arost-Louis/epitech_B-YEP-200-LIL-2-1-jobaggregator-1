import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import SearchBar from "./components/SearchBar";
import Home from "./components/Home";
import Footer from "./components/Footer";

function Landing() {

    return (
        <div className="flex flex-col items-center justify-center">
            <section className="w-full">
                <div>
                    <Home />
                </div>
            </section>
            <section className="flex w-full py-30 justify-center">
                <div className="flex justify-center w-[80%]">
                    <SearchBar />
                </div>
            </section>
            <section>
                <Footer />
            </section>
        </div>
    )
}

export default Landing