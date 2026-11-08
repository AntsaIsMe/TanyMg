import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { FolderOpen, LogOut, UserCircle } from "lucide-react";
import { useAuth } from "../../auth/authContext";
import { useDossierCounts } from "../dossiers/dossierCountsContext";
import NotificationBell from "./NotificationBell";
import logo from "../../assets/Logo.png";

const ICON_BUTTON =
    "relative inline-flex cursor-pointer items-center justify-center rounded-full bg-secondary p-3 text-primary-strong transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong";

export default function Header() {
    const { compte, signOut } = useAuth();
    const counts = useDossierCounts();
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

    const role = compte?.code_role;
    const totalDossiers = counts.total;
    const dossiersTo =
        role === "ADMIN"
            ? "/dossiers?onglet=ventes"
            : role === "USER" && counts.recues > 0
                ? "/dossiers?onglet=recues"
                : "/dossiers";

    const menuLinks = [];
    if (role === "USER" || role === "ADMIN" || role === "GEOM") {
        menuLinks.push({ to: dossiersTo, label: "Dossiers", icon: FolderOpen });
    }

    return (
        <header className="relative flex sm:p-5 max-sm:px-3 max-sm:py-2.5 justify-between items-center z-50 shrink-0 bg-white font-[Inter,sans-serif] shadow-sm">
            <div className="flex gap-2 items-center justify-center">
                <img src={logo} alt="" className="sm:w-10 sm:h-10 w-7 h-7"/>
                <p className="text-primary sm:text-2xl text-lg ">Tany<span className="font-semibold">.mg</span> </p>
            </div>
            {compte && (
                <div className="flex items-center gap-2">
                    <Link
                        to={dossiersTo}
                        aria-label={
                            totalDossiers > 0
                                ? `Dossiers, ${totalDossiers} à traiter`
                                : "Dossiers"
                        }
                        className={ICON_BUTTON}
                    >
                        <FolderOpen className="h-5 w-5" aria-hidden="true" />
                        {totalDossiers > 0 && (
                            <span
                                className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white"
                                aria-hidden="true"
                            >
                                {totalDossiers > 99 ? "99+" : totalDossiers}
                            </span>
                        )}
                    </Link>
                    <NotificationBell />
                    <div className="relative" ref={menuRef}>
                        <button
                            type="button"
                            onClick={() => setMenuOpen(!menuOpen)}
                            aria-label="Menu profil"
                            aria-expanded={menuOpen}
                            className={ICON_BUTTON}
                        >
                            <UserCircle className="h-6 w-6" aria-hidden="true" />
                        </button>
                        {menuOpen && (
                            <div className="absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-[100] py-1">
                                <div className="px-4 py-2 text-xs text-gray-500 border-b border-gray-100">
                                    {compte.nom_compte}
                                </div>
                                {menuLinks.map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <Link
                                            key={item.to}
                                            to={item.to}
                                            onClick={() => setMenuOpen(false)}
                                            className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary-strong"
                                        >
                                            <Icon className="h-4 w-4" aria-hidden="true" /> {item.label}
                                        </Link>
                                    );
                                })}
                                {menuLinks.length > 0 && <div className="border-t border-gray-100"></div>}
                                <Link
                                    to="/profil"
                                    onClick={() => setMenuOpen(false)}
                                    className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary-strong"
                                >
                                    <UserCircle className="h-4 w-4" aria-hidden="true" /> Profil
                                </Link>
                                <div className="border-t border-gray-100"></div>
                                <button
                                    type="button"
                                    onClick={signOut}
                                    className="flex w-full cursor-pointer items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-red-600"
                                >
                                    <LogOut className="h-4 w-4" aria-hidden="true" /> Déconnexion
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </header>
    )
}
