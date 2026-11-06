import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { LogOut, User, Settings, UserCircle } from "lucide-react";
import { useAuth } from "../../auth/authContext";
import logo from "../../assets/Logo.png";

const ICON_BUTTON =
    "inline-flex cursor-pointer items-center justify-center rounded-full bg-secondary p-3 text-primary-strong transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong";

export default function Header() {
    const { compte, signOut } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef(null);

    useEffect(() => {
        function handleClickOutside(event) {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setMenuOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <header className="relative flex sm:p-5 max-sm:px-3 max-sm:py-1 justify-between items-center z-50 shrink-0 bg-white font-[Inter,sans-serif] shadow-sm">
            <div className="flex gap-2 items-center justify-center">
                <img src={logo} alt="" className="sm:w-10 sm:h-10 w-7 h-7"/>
                <p className="text-primary sm:text-2xl text-lg ">Tany <span className="font-semibold">MG</span> </p>
            </div>
            {compte && (
                <div className="relative" ref={menuRef}>
                    <button
                        type="button"
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label="Menu profil"
                        className={ICON_BUTTON}
                    >
                        <UserCircle className="h-6 w-6" aria-hidden="true" />
                    </button>
                    {menuOpen && (
                        <div className="absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-[100] py-1">
                            <div className="px-4 py-2 text-xs text-gray-500 border-b border-gray-100">
                                {compte.nom_compte}
                            </div>
                            <button
                                onClick={() => {}} // Not in scope
                                className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                            >
                                <User className="h-4 w-4" /> Profil
                            </button>
                            <button
                                onClick={() => {}} // Not in scope
                                className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                            >
                                <Settings className="h-4 w-4" /> Paramètres
                            </button>
                            <div className="border-t border-gray-100"></div>
                            <button
                                onClick={signOut}
                                className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                            >
                                <LogOut className="h-4 w-4" /> Déconnexion
                            </button>
                        </div>
                    )}
                </div>
            )}
        </header>
    )
}
