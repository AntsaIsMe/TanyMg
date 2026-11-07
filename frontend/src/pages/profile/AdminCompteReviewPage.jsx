import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Clock3,
  Eye,
  FileCheck2,
  FileText,
  MapPin,
  MessageSquare,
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
  const [initialSide, setInitialSide] = useState("recto");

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

  const handleValidated = (validatedId, statut, commentaire) => {
    setCompte((current) =>
      current
        ? {
            ...current,
            verifie: statut === "valide",
            statut_validation: statut,
            verification_statut: statut,
            commentaire_validation: commentaire,
          }
        : current
    );
  };

  const openExaminer = (side) => {
    setInitialSide(side);
    setModalOpen(true);
  };

  const currentStatut = compte?.statut_validation || (compte?.verifie ? "valide" : "en_attente");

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
            {currentStatut === "valide" && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-secondary px-3 py-1 text-xs font-semibold text-primary-strong">
                <ShieldCheck className="h-4 w-4" />
                Compte validé
              </span>
            )}
            {currentStatut === "refuse" && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-danger/30 bg-danger-soft px-3 py-1 text-xs font-semibold text-danger">
                <ShieldAlert className="h-4 w-4" />
                Compte refusé
              </span>
            )}
            {currentStatut === "en_attente" && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-secondary px-3 py-1 text-xs font-semibold text-primary-strong">
                <Clock3 className="h-4 w-4" />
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
        <div className="mt-8 rounded-xl border border-primary/10 bg-bg p-8 text-center text-sm text-gray-600">
          Chargement des informations du compte…
        </div>
      )}

      {!loading && compte && (
        <div className="mt-6 space-y-6">
          {/* Motif du refus si présent */}
          {currentStatut === "refuse" && compte.commentaire_validation && (
            <div className="rounded-xl border border-danger/30 bg-danger-soft p-4 text-sm text-danger">
              <div className="flex items-center gap-2 font-semibold">
                <MessageSquare className="h-4 w-4" />
                Motif du refus :
              </div>
              <p className="mt-1 text-gray-800">{compte.commentaire_validation}</p>
            </div>
          )}

          {/* Informations du titulaire */}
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
                    <span className="font-mono bg-secondary px-2 py-0.5 rounded text-primary-strong border border-primary/20">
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

          {/* Pièces justificatives avec bouton Examiner sur chaque image */}
          <section className={CARD} aria-labelledby="pieces-title">
            <div>
              <h2 id="pieces-title" className={CARD_TITLE}>
                Pièces justificatives d'identité
              </h2>
              <p className="mt-1 text-sm text-gray-600">
                Examinez chaque pièce soumise (Face Recto et Dos Verso) pour vérifier la conformité.
              </p>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {/* Carte Face Recto avec son bouton Examiner */}
              <div className="flex flex-col justify-between rounded-xl border border-primary/15 bg-bg p-4 shadow-xs">
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-secondary p-2.5 text-primary-strong">
                    <FileCheck2 className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">Face (Recto)</p>
                    <p className="text-xs text-gray-500">Pièce d'identité (image ou PDF)</p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-primary/10 flex justify-end">
                  <button
                    type="button"
                    onClick={() => openExaminer("recto")}
                    className={PRIMARY_BUTTON}
                  >
                    <Eye className="h-4 w-4" aria-hidden="true" />
                    Examiner le Recto
                  </button>
                </div>
              </div>

              {/* Carte Face Verso avec son bouton Examiner */}
              <div className="flex flex-col justify-between rounded-xl border border-primary/15 bg-bg p-4 shadow-xs">
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-secondary p-2.5 text-primary-strong">
                    <FileCheck2 className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">Dos (Verso)</p>
                    <p className="text-xs text-gray-500">Pièce d'identité (image ou PDF)</p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-primary/10 flex justify-end">
                  <button
                    type="button"
                    onClick={() => openExaminer("verso")}
                    className={PRIMARY_BUTTON}
                  >
                    <Eye className="h-4 w-4" aria-hidden="true" />
                    Examiner le Verso
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Modal carrousel à 2 slides avec validation/refus */}
      <DocumentViewerModal
        compte={compte}
        isOpen={modalOpen}
        initialSide={initialSide}
        onClose={() => setModalOpen(false)}
        onValidated={handleValidated}
      />
    </div>
  );
}
