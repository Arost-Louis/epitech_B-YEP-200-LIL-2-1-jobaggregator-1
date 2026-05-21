import { useState } from "react";

import SearchBar from "./components/SearchBar";
import Header from "./components/header";

function Landing() {
    const [filters, setFilters] = useState({ search: "", location: "", type: "" });

    return (
        <div className="flex h-[calc(100vh-32px)] flex-col items-center justify-start">
            <section className="w-full">
                <div>
                    <Header />
                </div>
            </section>
            <section className="flex w-full py-30 justify-center">
                <div className="flex justify-center w-[80%]">
                    <SearchBar filters={filters} setFilters={setFilters} />
                </div>
            </section>
        </div>
    );
}

export default Landing