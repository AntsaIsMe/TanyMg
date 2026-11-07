import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Eye,
  FileCheck2,
  FileText,
  MapPin,
  Phone,
  ShieldAlert,
  ShieldCheck,
  User,
} from "lucide-react";
import { getCompteById } from "../../api/authApi";
import { formatPhone } from "../../services/phoneService";
import DocumentViewerModal from "../../components/profile/DocumentViewerModal";
import FormAlert from "../../components/auth/FormAlert";
import { CARD, CARD_TITLE, PRIMARY_BUTTON } from "./profileStyles";

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "long",
});

export default function AdminCompteReviewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [compte, setCompte] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    let active = true;

    getCompteById(id)
      .then((data) => {
        if (active) {
          setCompte(data);
          setError("");
        }
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Impossible de charger ce compte.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleValidated = () => {
    setCompte((current) => (current ? { ...current, verifie: true, verification_statut: "verifie" } : current));
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
      <div className="mb-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-primary-strong transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour
        </button>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primary-strong sm:text-3xl">
            Examen du profil
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Vérification des informations d'identité et des justificatifs d'état civil.
          </p>
        </div>

        {compte && (
          <div className="flex items-center">
            {compte.verifie ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-secondary px-3 py-1 text-xs font-semibold text-primary-strong">
                <ShieldCheck className="h-4 w-4" />
                Compte vérifié
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                <ShieldAlert className="h-4 w-4" />
                En attente d'approbation
              </span>
            )}
          </div>
        )}
      </div>

      <div className="mt-4">
        <FormAlert>{error}</FormAlert>
      </div>

      {loading && (
        <div className="mt-8 rounded-xl border border-primary/10 bg-white p-8 text-center text-sm text-gray-600">
          Chargement des informations du compte…
        </div>
      )}

      {!loading && compte && (
        <div className="mt-6 space-y-6">
          {/* Identity card */}
          <section className={CARD} aria-labelledby="detail-identite-title">
            <h2 id="detail-identite-title" className={CARD_TITLE}>
              Informations du titulaire
            </h2>

            <dl className="mt-4 divide-y divide-primary/10">
              <div className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr] sm:items-baseline">
                <dt className="flex items-center gap-2 text-sm text-gray-500">
                  <User className="h-4 w-4 text-gray-400" />
                  Nom complet
                </dt>
                <dd className="text-sm font-semibold text-gray-900">
                  {compte.nom_compte}
                </dd>
              </div>

              <div className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr] sm:items-baseline">
                <dt className="text-sm text-gray-500">Rôle attribué</dt>
                <dd className="text-sm font-medium text-gray-900">
                  {compte.role_compte} ({compte.code_role})
                </dd>
              </div>

              <div className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr] sm:items-baseline">
                <dt className="flex items-center gap-2 text-sm text-gray-500">
                  <FileText className="h-4 w-4 text-gray-400" />
                  Numéro CIN
                </dt>
                <dd className="text-sm font-semibold tracking-wide text-gray-900">
                  {compte.cin_numero ? (
                    <span className="font-mono bg-gray-100 px-2 py-0.5 rounded text-gray-800">
                      {compte.cin_numero}
                    </span>
                  ) : (
                    <span className="italic text-gray-500">Non renseigné</span>
                  )}
                </dd>
              </div>

              <div className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr] sm:items-baseline">
                <dt className="flex items-center gap-2 text-sm text-gray-500">
                  <Phone className="h-4 w-4 text-gray-400" />
                  Téléphone
                </dt>
                <dd className="text-sm font-medium text-gray-900">
                  {formatPhone(compte.telephone_compte)}
                </dd>
              </div>

              <div className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr] sm:items-baseline">
                <dt className="flex items-center gap-2 text-sm text-gray-500">
                  <MapPin className="h-4 w-4 text-gray-400" />
                  Adresse
                </dt>
                <dd className="text-sm font-medium text-gray-900">
                  {compte.adresse || <span className="italic text-gray-500">Non renseignée</span>}
                </dd>
              </div>

              <div className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr] sm:items-baseline">
                <dt className="flex items-center gap-2 text-sm text-gray-500">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  Date d'inscription
                </dt>
                <dd className="text-sm font-medium text-gray-900">
                  {dateFormatter.format(new Date(compte.created_at_compte))}
                </dd>
              </div>
            </dl>
          </section>

          {/* Verification documents card */}
          <section className={CARD} aria-labelledby="pieces-title">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 id="pieces-title" className={CARD_TITLE}>
                  Pièces justificatives d'identité
                </h2>
                <p className="mt-1 text-sm text-gray-600">
                  Consultez les faces recto et verso soumises par l'utilisateur pour vérifier la conformité.
                </p>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className={PRIMARY_BUTTON}
                >
                  <Eye className="h-4 w-4" aria-hidden="true" />
                  Examiner
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-lg border border-primary/10 bg-white p-3.5">
                <FileCheck2 className="h-6 w-6 text-primary-strong" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Face Recto</p>
                  <p className="text-xs text-gray-500">Pièce d'identité (image ou PDF)</p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-lg border border-primary/10 bg-white p-3.5">
                <FileCheck2 className="h-6 w-6 text-primary-strong" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Face Verso</p>
                  <p className="text-xs text-gray-500">Pièce d'identité (image ou PDF)</p>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Modal popup pour examiner */}
      <DocumentViewerModal
        compte={compte}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onValidated={handleValidated}
      />
    </div>
  );
}
