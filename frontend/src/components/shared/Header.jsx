import { User } from "lucide-react";
import logo from "../../assets/Logo.png";

export default function Header() {
    
    return (
        <div className="flex bg-bg p-5 items-center justify-between border-b border-secondary">
            <div className="flex gap-2 items-center justify-center">
                <img src={logo} alt="O" className="w-10 h-10"/>
                <h3 className="text-primary sm:text-2xl text-lg ">Tany <span className="font-semibold">MG</span> </h3>
            </div>
            <div>
                <div className="bg-secondary rounded-full p-3">
                    <User className="text-primary"/>
                </div>
            </div>
        </div>
    )
}