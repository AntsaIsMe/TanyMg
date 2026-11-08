import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { Clock3, FolderOpen, LandPlot, Map, PlusCircle, Users } from "lucide-react";
import { useAuth } from "../../auth/authContext";
import { listPendingComptes } from "../../api/authApi";
import { useDossierCounts } from "../dossiers/dossierCountsContext";

const DEFAULT_TABS = [
  { label: "Carte", to: "/carte", icon: Map },
  { label: "Terrains", to: "/parcelles", icon: LandPlot },
  { label: "Vendre", to: "/vendre", icon: PlusCircle, isMiddleAction: true },
  { label: "Dossiers", to: "/dossiers", icon: FolderOpen },
];

function badgeClass(active) {
  return `absolute -top-2 -right-3.5 flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold text-white shadow-xs ring-1 ring-white ${
    active ? "bg-danger animate-pulse" : "bg-primary-strong"
  }`;
}

export default function Footer() {
  const { compte } = useAuth();
  const counts = useDossierCounts();
  const isAdmin = compte?.code_role === "ADMIN";
  const isUser = compte?.code_role === "USER";
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    if (!isAdmin) return;

    let active = true;

    const fetchPending = () => {
      listPendingComptes()
        .then((data) => {
          if (active && Array.isArray(data)) {
            setPendingCount(data.length);
          }
        })
        .catch(() => {});
    };

    fetchPending();

    const onStatusChanged = () => {
      fetchPending();
    };

    window.addEventListener("compte-status-changed", onStatusChanged);
    return () => {
      active = false;
      window.removeEventListener("compte-status-changed", onStatusChanged);
    };
  }, [isAdmin]);

  const dossiersTo =
    isAdmin
      ? "/dossiers?onglet=ventes"
      : isUser && counts.recues > 0
        ? "/dossiers?onglet=recues"
        : "/dossiers";

  const tabs = DEFAULT_TABS.map((tab) => {
    if (tab.isMiddleAction && isAdmin) {
      return {
        label: "Compte",
        to: "/profil",
        icon: Users,
        isCompteTab: true,
      };
    }
    if (tab.to === "/dossiers") {
      return {
        ...tab,
        to: dossiersTo,
        count: counts.total,
        countLabel: "dossier(s) à traiter",
      };
    }
    return tab;
  });

  return (
    <footer className="w-full shrink-0 bg-bg text-primary-strong border-t border-primary/10">
      <nav aria-label="Navigation principale" className="flex">
        {tabs.map(({ label, to, icon: Icon, isCompteTab, count, countLabel }) => {
          const showCount = isCompteTab || (typeof count === "number" && count > 0);
          const badgeValue = isCompteTab ? pendingCount : count;
          const badgeActive = isCompteTab ? pendingCount > 0 : count > 0;

          return (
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
              <div className="relative flex items-center justify-center">
                <Icon className="h-5 w-5 max-sm:w-6" aria-hidden="true" />
                {showCount && (
                  <span
                    className={badgeClass(badgeActive)}
                    title={
                      isCompteTab
                        ? `${pendingCount} compte(s) à approuver`
                        : `${count} ${countLabel}`
                    }
                  >
                    {isCompteTab && <Clock3 className="h-2.5 w-2.5" />}
                    {badgeValue > 99 ? "99+" : badgeValue}
                  </span>
                )}
              </div>
              {label}
            </NavLink>
          );
        })}
      </nav>
    </footer>
  );
}
