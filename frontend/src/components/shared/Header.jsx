import { User } from "lucide-react";
import logo from "../../assets/Logo.png";

export default function Header() {
    
    return (
        <header className="relative flex sm:p-5 max-sm:px-3 max-sm:py-1 justify-between items-center z-50 shrink-0 bg-white font-[Inter,sans-serif] shadow-sm">
            <div className="flex gap-2 items-center justify-center">
                <img src={logo} alt="O" className="sm:w-10 sm:h-10 w-7 h-7"/>
                <h3 className="text-primary sm:text-2xl text-lg ">Tany <span className="font-semibold">MG</span> </h3>
            </div>
            <div>
                <div className="bg-secondary rounded-full max-sm:p-2 p-3">
                    <User className="text-primary"/>
                </div>
            </div>
        </header>
    )
}