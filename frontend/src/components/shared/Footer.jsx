import { NavLink } from "react-router-dom";
import { FolderOpen, LandPlot, Map, PlusCircle } from "lucide-react";

const TABS = [
  { label: "Carte", to: "/carte", icon: Map },
  { label: "Terrains", to: "/acheter", icon: LandPlot },
  { label: "Vendre", to: "/vendre", icon: PlusCircle },
  { label: "Dossiers", to: "/dossiers", icon: FolderOpen },
];

export default function Footer() {
  return (
    <footer className="w-full shrink-0 bg-bg text-primary">
      <nav aria-label="Navigation principale" className="flex">
        {TABS.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center gap-1 p-3 max-sm:p-1.5 text-xs ${
                isActive ? "font-semibold" : "opacity-60"
              }`
            }
          >
            <Icon className="max-sm:w-6"/>
            {label}
          </NavLink>
        ))}
      </nav>
    </footer>
  );
}