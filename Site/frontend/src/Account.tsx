import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Footer from "./components/Footer";

import Header from "./components/header";
import PInfo from "./components/PInfo";
import Chatbot from "./components/Chatbot";

function Account() {

    return (
        <div className="flex flex-col w-screen h-screen gap-30 items-center">
            <section className="w-full">
                <div>
                    <Header />
                </div>
            </section>
            <section className="flex w-full justify-center items-center">
                <PInfo />
            </section>
            <section>
            <Chatbot />
            </section>
        </div>
    )
}

export default Account;