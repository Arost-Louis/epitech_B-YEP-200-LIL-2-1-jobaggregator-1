import { useEffect, useState } from "react";

type Filters = {
    search: string;
    location: string;
    type: string;
};

type Props = {
    filters: Filters;
    setFilters: (f: Filters) => void;
};

function SearchBar({ filters, setFilters }: Props) {
    const [search, setSearch] = useState(filters.search);
    const [location, setLocation] = useState(filters.location);

    useEffect(() => {
        const timer = setTimeout(() => {
            setFilters({ ...filters, search, location });
        }, 400);
        return () => clearTimeout(timer);
    }, [search, location]);

    return (
        <div className="flex flex-row bg-[#282828] h-[50px] w-full rounded-[20px] justify-center items-center">
            <input
                className="flex-1 h-[90%] w-full rounded-[10px] text-white border-none outline-none px-4 placeholder:text-gray-400 bg-transparent"
                type="text"
                placeholder="Poste"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />
            <div className="flex bg-black w-[2px] rounded-[50px] h-[90%]" />
            <input
                className="flex-1 h-[90%] w-full rounded-[10px] text-white border-none outline-none px-4 placeholder:text-gray-400 bg-transparent"
                type="text"
                placeholder="Lieu"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
            />
        </div>
    );
}

export default SearchBar;