import { User } from "lucide-react";
import logo from "../../assets/Logo.png";

export default function Header() {
    
    return (
        <header className="relative flex p-5 justify-between items-center z-50 shrink-0 bg-white font-[Inter,sans-serif] shadow-sm">
            <div className="flex gap-2 items-center justify-center">
                <img src={logo} alt="O" className="w-10 h-10"/>
                <h3 className="text-primary sm:text-2xl text-lg ">Tany <span className="font-semibold">MG</span> </h3>
            </div>
            <div>
                <div className="bg-secondary rounded-full p-3">
                    <User className="text-primary"/>
                </div>
            </div>
        </header>
    )
}