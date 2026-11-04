import { NavLink } from "react-router-dom";
import { FolderOpen, LandPlot, Map, PlusCircle } from "lucide-react";

const TABS = [
  { label: "Carte", to: "/carte", icon: Map },
  { label: "Terrains", to: "/parcelles", icon: LandPlot },
  { label: "Vendre", to: "/vendre", icon: PlusCircle },
  { label: "Dossiers", to: "/dossiers", icon: FolderOpen },
];

export default function Footer() {
  return (
    <footer className="w-full shrink-0 bg-bg text-primary-strong">
      <nav aria-label="Navigation principale" className="flex">
        {TABS.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center gap-1 p-3 text-xs transition-colors max-sm:p-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong ${
                isActive
                  ? "font-semibold text-primary-strong"
                  : "text-gray-500 hover:text-primary-strong"
              }`
            }
          >
            <Icon className="max-sm:w-6" aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>
    </footer>
  );
}