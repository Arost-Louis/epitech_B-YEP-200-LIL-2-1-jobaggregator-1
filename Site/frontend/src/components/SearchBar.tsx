import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function SearchBar() {
const navigate = useNavigate();
    return (
        <div className="flex flex-row bg-[#282828] h-[50px] w-full rounded-[20px] justify-center items-center">
            <input className="flex-1 h-[90%] w-full rounded-[10px] text-[#FFFFFF] border-none outline-none px-4 placeholder:text-gray-400" type="text" placeholder="Poste" />
            <div className="flex bg-[#000000] w-[2px] rounded-[50px] h-[90%]"></div>
            <input className="flex-1 h-[90%] w-full rounded-[10px] text-[#FFFFFF] border-none outline-none px-4 placeholder:text-gray-400" type="text" placeholder="Lieu" />
            <button className="flex items-center justify-center w-[10%] md:[7%] lg:[1%] h-[90%] mr-2 bg-[#000000] rounded-full cursor-pointer hover:scale-105" onClick={() => navigate("/login")} >🔍</button>
        </div>
    )}

export default SearchBar