import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Eye, User } from "lucide-react";
import { listPendingComptes } from "../../api/authApi";
import FormAlert from "../../components/auth/FormAlert";
import DocumentViewerModal from "../../components/profile/DocumentViewerModal";
import { formatPhone } from "../../services/phoneService";
import {
  CARD,
  CARD_TITLE,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
} from "./profileStyles";

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "medium",
});

export default function AdminVerificationList() {
  const [comptes, setComptes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [examiningCompte, setExaminingCompte] = useState(null);

  useEffect(() => {
    let active = true;

    listPendingComptes()
      .then((data) => {
        if (active) setComptes(data);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Chargement impossible.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleValidated = (validatedId) => {
    setComptes((current) =>
      current.filter((compte) => compte.numero_compte !== validatedId)
    );
    setNotice("Compte validé avec succès.");
  };

  return (
    <section className={`${CARD} mt-5`} aria-labelledby="verifications-title">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="verifications-title" className={CARD_TITLE}>
            Comptes en attente de vérification
          </h2>
          <p className="text-xs text-gray-500">
            Cliquez sur un compte pour consulter son profil ou sur Examiner pour ouvrir les pièces.
          </p>
        </div>
        <span className="inline-flex items-center rounded-full bg-secondary border border-primary/20 px-2.5 py-0.5 text-xs font-semibold text-primary-strong self-start sm:self-auto">
          {comptes.length} en attente
        </span>
      </div>

      <div className="mt-3">
        <FormAlert tone="success">{notice}</FormAlert>
        <FormAlert>{error}</FormAlert>
      </div>

      {loading && (
        <p className="mt-4 text-sm text-gray-600" aria-live="polite">
          Chargement des comptes en attente…
        </p>
      )}

      {!loading && comptes.length === 0 && (
        <p className="mt-4 text-sm text-gray-600">Aucun compte en attente de vérification.</p>
      )}

      {!loading && comptes.length > 0 && (
        <ul className="mt-3 divide-y divide-primary/10">
          {comptes.map((compte) => (
            <li
              key={compte.numero_compte}
              className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between transition-colors hover:bg-primary/5 px-2 rounded-lg"
            >
              <Link
                to={`/admin/approbations/${compte.numero_compte}`}
                className="group flex flex-1 items-center gap-3 min-w-0"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-primary-strong">
                  <User className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold text-gray-900 group-hover:text-primary-strong transition-colors">
                      {compte.nom_compte}
                    </p>
                    {compte.cin_numero && (
                      <span className="hidden sm:inline-block rounded bg-gray-100 px-1.5 py-0.5 font-mono text-[11px] text-gray-700">
                        CIN {compte.cin_numero}
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-gray-600">
                    {formatPhone(compte.telephone_compte)} · {compte.role_compte} · {dateFormatter.format(new Date(compte.created_at_compte))}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 text-gray-400 group-hover:text-primary-strong transition-colors sm:hidden" />
              </Link>

              <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                <Link
                  to={`/admin/approbations/${compte.numero_compte}`}
                  className={SECONDARY_BUTTON}
                >
                  Profil
                </Link>

                <button
                  type="button"
                  onClick={() => setExaminingCompte(compte)}
                  className={PRIMARY_BUTTON}
                >
                  <Eye className="h-4 w-4" aria-hidden="true" />
                  Examiner
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Popup modal d'examen image / PDF */}
      <DocumentViewerModal
        compte={examiningCompte}
        isOpen={Boolean(examiningCompte)}
        onClose={() => setExaminingCompte(null)}
        onValidated={handleValidated}
      />
    </section>
  );
}
