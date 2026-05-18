import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Offer_Big from "./components/Offer_Big";
import Header from "./components/header";
import Footer from "./components/Footer";

function OfferPage() {

    return (
        <div className="flex flex-col items-center justify-center">
            <section className="w-full">
                <div>
                    <Header />
                </div>
            </section>
            <section className="flex w-full py-30 justify-center">
                <div className="flex justify-center w-[80%]">
                    <Offer_Big />
                </div>
            </section>
            <section>
                <Footer />
            </section>
        </div>
    )
}

export default OfferPage