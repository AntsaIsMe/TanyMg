import { useState } from "react";
import { Clock3, ShieldAlert, ShieldCheck } from "lucide-react";
import { uploadCin } from "../../api/authApi";
import { useAuth } from "../../auth/authContext";
import FileField from "../../components/auth/FileField";
import FormAlert from "../../components/auth/FormAlert";
import { validateCinFile } from "../../services/signupService";
import {
  CARD,
  CARD_TITLE,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
} from "./profileStyles";

const STATUS = {
  verifie: {
    label: "Vérifié",
    Icon: ShieldCheck,
    className: "border-primary/30 bg-secondary text-primary-strong",
  },
  en_attente: {
    label: "En attente de vérification",
    Icon: Clock3,
    className: "border-primary/30 bg-secondary text-primary-strong",
  },
  refuse: {
    label: "Refusé",
    Icon: ShieldAlert,
    className: "border-danger/30 bg-danger-soft text-danger",
  },
  non_verifie: {
    label: "Non vérifié",
    Icon: ShieldAlert,
    className: "border-gray-200 bg-gray-50 text-gray-700",
  },
};

function statusOf(compte) {
  if (compte.statut_validation) {
    if (compte.statut_validation === "valide") return "verifie";
    return compte.statut_validation;
  }
  if (compte.verification_statut) {
    if (compte.verification_statut === "valide") return "verifie";
    return compte.verification_statut;
  }
  if (compte.verifie) return "verifie";
  return compte.cin_soumis ? "en_attente" : "non_verifie";
}

export default function VerificationCard({ compte }) {
  const { setCompte } = useAuth();
  const status = statusOf(compte);
  const [open, setOpen] = useState(status === "non_verifie");
  const [files, setFiles] = useState({ recto: null, verso: null });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const { label, Icon, className } = STATUS[status];

  const setFile = (side, file) => {
    setFiles((current) => ({ ...current, [side]: file }));
    setErrors((current) => {
      if (!current[side]) return current;
      const next = { ...current };
      delete next[side];
      return next;
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const next = {};
    const rectoError = validateCinFile(files.recto, "La face");
    const versoError = validateCinFile(files.verso, "Le dos");
    if (!files.recto) next.recto = "La face recto est requise.";
    else if (rectoError) next.recto = rectoError;
    if (!files.verso) next.verso = "La face verso est requise.";
    else if (versoError) next.verso = versoError;

    setErrors(next);
    setSubmitError("");
    if (Object.keys(next).length > 0) return;

    const formData = new FormData();
    formData.append("cin_recto", files.recto);
    formData.append("cin_verso", files.verso);

    setSubmitting(true);
    try {
      const updated = await uploadCin(formData);
      setCompte(updated);
      setFiles({ recto: null, verso: null });
      setFormKey((current) => current + 1);
      setOpen(false);
      setNotice("Pièces envoyées. Le compte passe en attente de vérification.");
    } catch (error) {
      setSubmitError(error.message || "Envoi impossible.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className={CARD} aria-labelledby="verification-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="verification-title" className={CARD_TITLE}>
          Vérification d'identité
        </h2>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${className}`}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
          {label}
        </span>
      </div>

      <p className="mt-3 text-sm text-gray-600">
        {status === "verifie" &&
          "Votre identité est vérifiée. Aucune action n'est nécessaire."}
        {status === "en_attente" &&
          "Vos pièces ont été reçues. Un administrateur doit les valider."}
        {status === "refuse" &&
          "Votre demande a été refusée. Veuillez renvoyer des pièces conformes."}
        {status === "non_verifie" &&
          "Envoyez les deux faces de votre carte d'identité pour être vérifié."}
      </p>

      {status === "refuse" && compte.commentaire_validation && (
        <div className="mt-3 rounded-lg border border-danger/30 bg-danger-soft p-3 text-sm text-danger">
          <p className="font-semibold">Motif du refus :</p>
          <p className="mt-0.5 text-gray-800">{compte.commentaire_validation}</p>
        </div>
      )}

      <FormAlert tone="success">{notice}</FormAlert>

      {status !== "verifie" && (status === "en_attente" || status === "refuse") && !open && (
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            setNotice("");
          }}
          className={`${SECONDARY_BUTTON} mt-4`}
        >
          {status === "refuse" ? "Renvoyer de nouvelles pièces" : "Remplacer les pièces"}
        </button>
      )}

      {status !== "verifie" && open && (
        <form
          key={formKey}
          onSubmit={handleSubmit}
          noValidate
          className="mt-4 space-y-4 border-t border-primary/10 pt-4"
        >
          <FileField
            id="profil-cin-recto"
            label="Carte d'identité — face"
            file={files.recto}
            onChange={(file) => setFile("recto", file)}
            error={errors.recto}
          />
          <FileField
            id="profil-cin-verso"
            label="Carte d'identité — dos"
            file={files.verso}
            onChange={(file) => setFile("verso", file)}
            error={errors.verso}
            hint="JPEG, PNG, WebP ou PDF. 10 Mo maximum par fichier."
          />

          <FormAlert>{submitError}</FormAlert>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={submitting}
              aria-busy={submitting}
              className={PRIMARY_BUTTON}
            >
              {submitting ? "Envoi…" : "Envoyer les pièces"}
            </button>
            {status === "en_attente" && (
              <button
                type="button"
                onClick={() => setOpen(false)}
                className={SECONDARY_BUTTON}
              >
                Annuler
              </button>
            )}
          </div>
        </form>
      )}
    </section>
  );
}
