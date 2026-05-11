import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Logo from "../assets/Logo.png"
import Profile from "../assets/Profile.png"

function Navbar() {
const navigate = useNavigate();

    return (
        <div className="flex flex-row w-full h-[75px] mt-5 justify-between  text-center rounded-[20px] bg-[#383838] px-10">
            <img src={Logo} alt="Logo" className="flex flex-start h-full hover:bg-[#282828] rounded-[20px] duration-500" onClick={() => navigate("/landing")}/>
            <div className="font-roboto font-bold text-[#EAFFE9] text-[48px] mr-[50px]">
                EpiJob
            </div>
            <img src={Profile} alt="Profile" className="flex flex-end h-full hover:bg-[#282828] rounded-[20px] duration-500" onClick={() => navigate("/account")}/>
        </div>

    )
}

export default Navbar