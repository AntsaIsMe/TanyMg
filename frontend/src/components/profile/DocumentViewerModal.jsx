import { useEffect, useRef, useState } from "react";
import { Check, FileText, Loader2, X } from "lucide-react";
import { getCinBlob, setCompteVerifie } from "../../api/authApi";
import FormAlert from "../auth/FormAlert";
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from "../../pages/profile/profileStyles";

/**
 * Modal popup pour examiner les pièces justificatives (image ou PDF)
 * et valider le compte directement.
 */
export default function DocumentViewerModal({
  compte,
  isOpen,
  onClose,
  onValidated,
}) {
  const [side, setSide] = useState("recto");
  const [blobUrl, setBlobUrl] = useState(null);
  const [isPdf, setIsPdf] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [validating, setValidating] = useState(false);
  const [successNotice, setSuccessNotice] = useState("");
  const currentUrlRef = useRef(null);

  useEffect(() => {
    if (!isOpen || !compte) return;

    let active = true;

    // Déclenche le chargement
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

  const handleValidate = async () => {
    setValidating(true);
    setError("");
    setSuccessNotice("");

    try {
      await setCompteVerifie(compte.numero_compte, true);
      setSuccessNotice("Compte validé avec succès.");
      window.dispatchEvent(new CustomEvent("compte-status-changed", { detail: { numeroCompte: compte.numero_compte, verifie: true } }));
      if (onValidated) {
        onValidated(compte.numero_compte);
      }
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err) {
      setError(err.message || "Erreur lors de la validation du compte.");
    } finally {
      setValidating(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-examiner-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="relative flex flex-col w-full max-w-4xl max-h-[92vh] rounded-2xl bg-white shadow-2xl overflow-hidden border border-primary/20">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4 bg-gray-50/80">
          <div>
            <h2 id="modal-examiner-title" className="text-base sm:text-lg font-bold text-primary-strong">
              Examiner les pièces justificatives
            </h2>
            <p className="text-xs sm:text-sm text-gray-600">
              {compte.nom_compte} · {compte.role_compte} {compte.cin_numero ? `· CIN : ${compte.cin_numero}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-200 hover:text-gray-800 transition-colors focus-visible:outline-2 focus-visible:outline-primary-strong"
            aria-label="Fermer la fenêtre d'examen"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Tab switch Recto / Verso */}
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-2.5 bg-white">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setSide("recto")}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors ${
                side === "recto"
                  ? "bg-primary-strong text-white shadow-xs"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              Face (Recto)
            </button>
            <button
              type="button"
              onClick={() => setSide("verso")}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors ${
                side === "verso"
                  ? "bg-primary-strong text-white shadow-xs"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              Dos (Verso)
            </button>
          </div>

          <span className="text-xs text-gray-500">
            {isPdf ? "Format PDF" : "Image d'identité"}
          </span>
        </div>

        {/* Alerts */}
        <div className="px-5 pt-2">
          <FormAlert tone="success">{successNotice}</FormAlert>
          <FormAlert>{error}</FormAlert>
        </div>

        {/* Viewer content */}
        <div className="relative flex-1 min-h-[350px] max-h-[60vh] overflow-auto p-4 flex items-center justify-center bg-gray-100">
          {loading && (
            <div className="flex flex-col items-center gap-2 text-gray-500">
              <Loader2 className="h-8 w-8 animate-spin text-primary-strong" />
              <p className="text-sm">Chargement du document…</p>
            </div>
          )}

          {!loading && !error && blobUrl && (
            <>
              {isPdf ? (
                <iframe
                  src={blobUrl}
                  title={`Document ${side}`}
                  className="w-full h-full min-h-[500px] rounded-lg border border-gray-300 bg-white"
                />
              ) : (
                <img
                  src={blobUrl}
                  alt={`CIN ${side} - ${compte.nom_compte}`}
                  className="max-h-[55vh] max-w-full object-contain rounded-lg shadow-sm border border-gray-200 bg-white"
                />
              )}
            </>
          )}

          {!loading && error && (
            <div className="text-center p-6 text-gray-500">
              <FileText className="h-10 w-10 mx-auto text-gray-400 mb-2" />
              <p className="text-sm font-medium">Ce document n'a pas pu être affiché.</p>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 px-5 py-3.5 bg-gray-50">
          <div className="text-xs text-gray-500">
            {compte.verifie ? (
              <span className="font-semibold text-emerald-700">Compte déjà vérifié</span>
            ) : (
              "Vérifiez la concordance du nom et du numéro CIN."
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className={SECONDARY_BUTTON}
            >
              Fermer
            </button>
            {!compte.verifie && (
              <button
                type="button"
                onClick={handleValidate}
                disabled={validating || Boolean(successNotice)}
                aria-busy={validating}
                className={PRIMARY_BUTTON}
              >
                {validating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Validation…
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4" />
                    Valider le compte
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
