import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function SearchBar() {
const navigate = useNavigate();
    return (
        <div className="flex flex-row bg-[#282828] h-[50px] w-[50%] rounded-[20px] justify-center items-center">
            <input className="flex-1 h-[90%] rounded-[10px] text-black border-none outline-none px-4 placeholder:text-gray-400" type="text" placeholder="Poste" />
            <div className="flex bg-[#000000] w-[3px] rounded-[50px] h-[90%]"></div>
            <input className="flex-1 h-[90%] rounded-[10px] text-black border-none outline-none px-4 placeholder:text-gray-400" type="text" placeholder="Lieu" />
            <button className="flex items-center justify-center w-[5%] h-[90%] mr-2 bg-[#000000] rounded-full cursor-pointer" onClick={() => navigate("/login")} >🔍</button>
        </div>
    )}

export default SearchBar