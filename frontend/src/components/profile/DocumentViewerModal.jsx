import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  FileText,
  Loader2,
  X,
  XCircle,
} from "lucide-react";
import { getCinBlob, setCompteVerifie } from "../../api/authApi";
import FormAlert from "../auth/FormAlert";
import {
  DANGER_BUTTON,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
} from "../../pages/profile/profileStyles";

const SIDES = [
  { key: "recto", label: "Face (Recto)" },
  { key: "verso", label: "Dos (Verso)" },
];

/**
 * Modal popup pour examiner les pièces justificatives avec un carrousel à 2 slides (Recto / Verso).
 * Permet de valider ou refuser le compte avec un commentaire optionnel.
 */
export default function DocumentViewerModal({
  compte,
  isOpen,
  initialSide = "recto",
  onClose,
  onValidated,
}) {
  const [slideIndex, setSlideIndex] = useState(
    initialSide === "verso" ? 1 : 0
  );
  const [blobUrl, setBlobUrl] = useState(null);
  const [isPdf, setIsPdf] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [successNotice, setSuccessNotice] = useState("");

  // Mode refus avec commentaire
  const [refusalMode, setRefusalMode] = useState(false);
  const [commentaire, setCommentaire] = useState("");

  const currentUrlRef = useRef(null);
  const side = SIDES[slideIndex].key;

  useEffect(() => {
    if (!isOpen || !compte) return;

    let active = true;

    Promise.resolve().then(() => {
      if (active) {
        setLoading(true);
        setError("");
      }
    });

    getCinBlob(compte.numero_compte, side)
      .then((blob) => {
        if (!active) return;
        const type = blob.type || "";
        setIsPdf(type.includes("pdf"));

        if (currentUrlRef.current) {
          URL.revokeObjectURL(currentUrlRef.current);
        }

        const url = URL.createObjectURL(blob);
        currentUrlRef.current = url;
        setBlobUrl(url);
      })
      .catch((loadError) => {
        if (!active) return;
        setError(loadError.message || "Impossible de charger la pièce.");
        setBlobUrl(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (currentUrlRef.current) {
        URL.revokeObjectURL(currentUrlRef.current);
        currentUrlRef.current = null;
      }
    };
  }, [isOpen, compte, side]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !compte) return null;

  const handleDecision = async (statut) => {
    setSubmitting(true);
    setError("");
    setSuccessNotice("");

    try {
      const payload = {
        statut,
        commentaire: statut === "refuse" ? commentaire.trim() : null,
      };

      await setCompteVerifie(compte.numero_compte, payload);

      const message =
        statut === "valide"
          ? "Compte validé avec succès."
          : "Compte refusé.";

      setSuccessNotice(message);

      window.dispatchEvent(
        new CustomEvent("compte-status-changed", {
          detail: {
            numeroCompte: compte.numero_compte,
            statut,
            commentaire: payload.commentaire,
          },
        })
      );

      if (onValidated) {
        onValidated(compte.numero_compte, statut, payload.commentaire);
      }

      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err) {
      setError(err.message || "Erreur lors de la prise de décision.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-examiner-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="relative flex flex-col w-full max-w-4xl max-h-[94vh] rounded-2xl bg-bg shadow-2xl overflow-hidden border border-primary/20">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-primary/10 px-5 py-4 bg-secondary">
          <div>
            <div className="flex items-center gap-2">
              <h2
                id="modal-examiner-title"
                className="text-base sm:text-lg font-bold text-primary-strong"
              >
                Examiner les pièces justificatives
              </h2>
              <span className="rounded-full bg-primary-strong px-2 py-0.5 text-xs font-semibold text-white">
                {slideIndex + 1} / 2
              </span>
            </div>
            <p className="text-xs sm:text-sm text-gray-600 mt-0.5">
              {compte.nom_compte} · {compte.role_compte}{" "}
              {compte.cin_numero ? `· CIN : ${compte.cin_numero}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-primary-strong hover:bg-primary/10 transition-colors focus-visible:outline-2 focus-visible:outline-primary-strong cursor-pointer"
            aria-label="Fermer la fenêtre d'examen"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation du carrousel à 2 slides */}
        <div className="flex items-center justify-between border-b border-primary/10 px-5 py-2.5 bg-bg">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setSlideIndex(0);
                setRefusalMode(false);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                slideIndex === 0
                  ? "bg-primary-strong text-white shadow-xs"
                  : "bg-secondary text-primary-strong hover:bg-primary/10"
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              1. Face (Recto)
            </button>
            <button
              type="button"
              onClick={() => setSlideIndex(1)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                slideIndex === 1
                  ? "bg-primary-strong text-white shadow-xs"
                  : "bg-secondary text-primary-strong hover:bg-primary/10"
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              2. Dos (Verso)
            </button>
          </div>

          <span className="text-xs text-gray-500 font-medium">
            {isPdf ? "Format PDF" : "Image d'identité"}
          </span>
        </div>

        {/* Alertes d'état */}
        <div className="px-5 pt-2">
          <FormAlert tone="success">{successNotice}</FormAlert>
          <FormAlert>{error}</FormAlert>
        </div>

        {/* Visualiseur (Slide 1 ou 2) */}
        <div className="relative flex-1 min-h-[320px] max-h-[55vh] overflow-auto p-4 flex items-center justify-center bg-secondary/50">
          {loading && (
            <div className="flex flex-col items-center gap-2 text-primary-strong">
              <Loader2 className="h-8 w-8 animate-spin" />
              <p className="text-sm">Chargement du document…</p>
            </div>
          )}

          {!loading && !error && blobUrl && (
            <>
              {isPdf ? (
                <iframe
                  src={blobUrl}
                  title={`Document ${side}`}
                  className="w-full h-full min-h-[480px] rounded-lg border border-primary/20 bg-bg"
                />
              ) : (
                <img
                  src={blobUrl}
                  alt={`CIN ${side} - ${compte.nom_compte}`}
                  className="max-h-[50vh] max-w-full object-contain rounded-lg shadow-sm border border-primary/15 bg-bg"
                />
              )}
            </>
          )}

          {!loading && error && (
            <div className="text-center p-6 text-gray-500">
              <FileText className="h-10 w-10 mx-auto text-gray-400 mb-2" />
              <p className="text-sm font-medium">
                Ce document n'a pas pu être affiché.
              </p>
            </div>
          )}
        </div>

        {/* Section Refus avec commentaire */}
        {refusalMode && (
          <div className="border-t border-danger/20 bg-danger-soft p-4 animate-in slide-in-from-bottom-2 duration-150">
            <label
              htmlFor="motif-refus"
              className="block text-sm font-semibold text-danger mb-1"
            >
              Motif du refus (optionnel)
            </label>
            <textarea
              id="motif-refus"
              rows={2}
              value={commentaire}
              onChange={(e) => setCommentaire(e.target.value)}
              placeholder="Ex. Pièce illisible, document non conforme ou nom non concordant…"
              className="w-full rounded-lg border border-danger/30 bg-bg p-2.5 text-sm text-gray-900 focus:outline-2 focus:outline-danger"
            />
            <div className="mt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setRefusalMode(false)}
                className={SECONDARY_BUTTON}
                disabled={submitting}
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => handleDecision("refuse")}
                disabled={submitting}
                aria-busy={submitting}
                className={DANGER_BUTTON}
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Envoi…
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4" />
                    Confirmer le refus
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Actions du bas et navigation carrousel */}
        {!refusalMode && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-primary/10 px-5 py-3.5 bg-bg">
            {/* Navigation précédent / suivant */}
            <div className="flex items-center gap-2">
              {slideIndex > 0 ? (
                <button
                  type="button"
                  onClick={() => setSlideIndex(slideIndex - 1)}
                  className={SECONDARY_BUTTON}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Précédent (Recto)
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className={SECONDARY_BUTTON}
                >
                  Fermer
                </button>
              )}

              {slideIndex === 0 && (
                <button
                  type="button"
                  onClick={() => setSlideIndex(1)}
                  className={PRIMARY_BUTTON}
                >
                  Suivant (Verso)
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* À la fin du carrousel (slide 2) : 2 boutons Valider et Refuser */}
            {slideIndex === 1 && (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setRefusalMode(true)}
                  disabled={submitting || Boolean(successNotice)}
                  className={DANGER_BUTTON}
                >
                  <XCircle className="h-4 w-4" />
                  Refuser
                </button>

                <button
                  type="button"
                  onClick={() => handleDecision("valide")}
                  disabled={submitting || Boolean(successNotice)}
                  aria-busy={submitting}
                  className={PRIMARY_BUTTON}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Validation…
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4" />
                      Valider
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
