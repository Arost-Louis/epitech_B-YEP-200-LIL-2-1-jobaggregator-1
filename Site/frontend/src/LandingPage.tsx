import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import SearchBar from "./components/SearchBar";
import Navbar from "./components/Navbar";
import Header from "./components/header";


function Landing() {

    return (
        <div className="flex h-[calc(100vh-32px)] flex-col items-center justify-center">
            <section className="w-full">
                <div>
                    <Header />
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