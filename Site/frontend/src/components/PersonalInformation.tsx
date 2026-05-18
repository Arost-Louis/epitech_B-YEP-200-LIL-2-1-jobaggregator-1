function PInfo() {
    return (
        <div className="flex flex-col bg-[#FFFFFF] h-[60%] w-[50%] gap-10">
            <div className="flex flex-row bg-[#242424]">
                Name | Firstname
            </div>
            <div className="flex flex-row bg-[#642424]">
                E-mail
            </div>
            <div className="flex flex-row bg-[#542424]">
                Phone
            </div>
            <div className="flex flex-row bg-[#442424]">
                Adresse
            </div>
            <button className="flex flex-row bg-[#342424]">
                Change Password
            </button>
        </div>
    )
}

export default PInfo