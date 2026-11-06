import { Link } from "react-router-dom";
import { LogOut, User } from "lucide-react";
import { useAuth } from "../../auth/authContext";
import logo from "../../assets/Logo.png";

const ICON_BUTTON =
    "inline-flex cursor-pointer items-center justify-center rounded-full bg-secondary p-3 text-primary-strong transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong";

export default function Header() {
    const { compte, signOut } = useAuth();

    return (
        <header className="relative flex sm:p-5 max-sm:px-3 max-sm:py-1 justify-between items-center z-50 shrink-0 bg-white font-[Inter,sans-serif] shadow-sm">
            <div className="flex gap-2 items-center justify-center">
                <img src={logo} alt="" className="sm:w-10 sm:h-10 w-7 h-7"/>
                <h3 className="text-primary sm:text-2xl text-lg ">Tany <span className="font-semibold">MG</span> </h3>
            </div>
            {compte ? (
                <div className="flex items-center gap-2">
                    <span className="hidden text-sm text-gray-700 sm:inline">
                        {compte.nom_compte}
                    </span>
                    <button
                        type="button"
                        onClick={signOut}
                        aria-label="Se déconnecter"
                        className={ICON_BUTTON}
                    >
                        <LogOut className="h-5 w-5" aria-hidden="true" />
                    </button>
                </div>
            ) : (
                <Link to="/login" aria-label="Se connecter" className={ICON_BUTTON}>
                    <User className="h-5 w-5" aria-hidden="true" />
                </Link>
            )}
        </header>
    )
}
