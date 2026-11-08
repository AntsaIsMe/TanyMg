import { useState } from "react";
import { Pencil, User } from "lucide-react";
import { updateAdresse, updateTelephone } from "../../api/authApi";
import { useAuth } from "../../auth/authContext";
import FormAlert from "../../components/auth/FormAlert";
import FormField from "../../components/auth/FormField";
import PasswordField from "../../components/auth/PasswordField";
import {
  formatPhone,
  isValidPhone,
  normalizePhone,
} from "../../services/phoneService";
import {
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  TEXT_BUTTON,
} from "./profileStyles";

export default function ProfileIdentityCard({ compte }) {
  const { setCompte } = useAuth();
  const [editingField, setEditingField] = useState(null); // 'telephone' | 'adresse' | null
  const [telephone, setTelephone] = useState(
    formatPhone(compte.telephone_compte)
  );
  const [adresse, setAdresse] = useState(compte.adresse || "");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);

  const openTelephoneEditor = () => {
    setTelephone(formatPhone(compte.telephone_compte));
    setPassword("");
    setErrors({});
    setSubmitError("");
    setNotice("");
    setEditingField("telephone");
  };

  const openAdresseEditor = () => {
    setAdresse(compte.adresse || "");
    setErrors({});
    setSubmitError("");
    setNotice("");
    setEditingField("adresse");
  };

  const closeEditor = () => {
    setEditingField(null);
    setErrors({});
    setSubmitError("");
  };

  const handleTelephoneSubmit = async (event) => {
    event.preventDefault();

    const next = {};
    if (!isValidPhone(normalizePhone(telephone))) {
      next.telephone = "Entrez un numéro valide (ex. 034 12 345 67).";
    }
    if (!password) {
      next.password = "Le mot de passe actuel est requis.";
    }

    setErrors(next);
    setSubmitError("");
    if (Object.keys(next).length > 0) return;

    setSaving(true);
    try {
      const updated = await updateTelephone({
        telephone: normalizePhone(telephone),
        password,
      });
      setCompte(updated);
      setEditingField(null);
      setNotice("Numéro mis à jour.");
    } catch (error) {
      setSubmitError(
        error.status === 401
          ? "Mot de passe incorrect."
          : error.message || "Modification impossible."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleAdresseSubmit = async (event) => {
    event.preventDefault();

    const next = {};
    const trimmed = adresse.trim();
    if (trimmed.length > 255) {
      next.adresse = "L'adresse ne peut pas dépasser 255 caractères.";
    }

    setErrors(next);
    setSubmitError("");
    if (Object.keys(next).length > 0) return;

    setSaving(true);
    try {
      const updated = await updateAdresse({
        adresse: trimmed,
      });
      setCompte(updated);
      setEditingField(null);
      setNotice("Adresse mise à jour.");
    } catch (error) {
      setSubmitError(error.message || "Modification impossible.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section aria-labelledby="identite-title">
      {/* Header */}
      <div className="flex items-center gap-5">
          <div className="bg-secondary text-primary p-5 rounded-full">
            <User className="h-10 w-10"/>
          </div>
          <div className="flex flex-col gap-1">
              <p className="text-3xl max-sm:text-2xl text-black/70">
                {compte.nom_compte}
              </p>
              <div className="flex gap-3">
                  <dt className="text text-primary">Rôle :</dt>
                  <dd className="text font-medium text-gray-700">
                    {compte.role_compte}
                  </dd>
              </div>
          </div>
      </div>


      <dl className="mt-4 lg:mt-10 divide-y divide-primary/10">

        <div className="grid gap-1 py-3 sm:grid-cols-[8rem_1fr] sm:items-baseline">
          <dt className="text-sm text-gray-500">Numéro CIN</dt>
          <dd className="text-sm font-medium text-gray-700">
            {compte.cin_numero || "Non renseigné"}
          </dd>
        </div>
        <div className="grid gap-1 py-3 sm:grid-cols-[8rem_1fr] sm:items-baseline">
          <dt className="text-sm text-gray-500">Téléphone</dt>
          <dd className="flex flex-wrap items-center justify-between gap-2 text-sm font-medium text-gray-700">
            <span> {formatPhone(compte.telephone_compte)}</span>
            {!editingField && (
              <button
                type="button"
                onClick={openTelephoneEditor}
                className={`${TEXT_BUTTON} inline-flex items-center gap-1.5`}
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
                Modifier
              </button>
            )}
          </dd>
        </div>
        <div className="grid gap-1 py-3 sm:grid-cols-[8rem_1fr] sm:items-baseline">
          <dt className="text-sm text-gray-500">Adresse</dt>
          <dd className="flex flex-wrap items-center justify-between gap-2 text-sm font-medium text-gray-700">
            <span className="break-words">{compte.adresse || "Non renseignée"}</span>
            {!editingField && (
              <button
                type="button"
                onClick={openAdresseEditor}
                className={`${TEXT_BUTTON} inline-flex items-center gap-1.5`}
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
                Modifier
              </button>
            )}
          </dd>
        </div>
      </dl>

      <FormAlert tone="success">{notice}</FormAlert>

      {editingField === "telephone" && (
        <form
          onSubmit={handleTelephoneSubmit}
          noValidate
          className="mt-4 space-y-4 border-t border-primary/10 pt-4"
        >
          <FormField
            autoFocus
            id="profil-telephone"
            type="tel"
            inputMode="tel"
            label="Nouveau numéro"
            required
            value={telephone}
            onChange={(event) => setTelephone(formatPhone(event.target.value))}
            error={errors.telephone}
            autoComplete="tel-national"
            spellCheck={false}
            placeholder="034 12 345 67"
          />
          <PasswordField
            id="profil-password"
            label="Mot de passe actuel"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={errors.password}
            autoComplete="current-password"
          />

          <FormAlert>{submitError}</FormAlert>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              aria-busy={saving}
              className={PRIMARY_BUTTON}
            >
              {saving ? "Enregistrement…" : "Enregistrer"}
            </button>
            <button
              type="button"
              onClick={closeEditor}
              className={SECONDARY_BUTTON}
            >
              Annuler
            </button>
          </div>
        </form>
      )}

      {editingField === "adresse" && (
        <form
          onSubmit={handleAdresseSubmit}
          noValidate
          className="mt-4 space-y-4 border-t border-primary/10 pt-4"
        >
          <FormField
            autoFocus
            id="profil-adresse"
            label="Nouvelle adresse"
            value={adresse}
            onChange={(event) => setAdresse(event.target.value)}
            error={errors.adresse}
            autoComplete="street-address"
            placeholder="ex. Lot II M 45 Bis, Antananarivo"
            maxLength={255}
          />

          <FormAlert>{submitError}</FormAlert>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              aria-busy={saving}
              className={PRIMARY_BUTTON}
            >
              {saving ? "Enregistrement…" : "Enregistrer"}
            </button>
            <button
              type="button"
              onClick={closeEditor}
              className={SECONDARY_BUTTON}
            >
              Annuler
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
