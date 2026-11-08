import { useRef, useState } from 'react';
import { uploadVenteLeve } from '../../../api/venteApi';
import FormAlert from '../../auth/FormAlert';
import { PRIMARY_BUTTON } from '../../../pages/profile/profileStyles';
import { formatSurface } from '../../../utils/formatters';
import { MAX_LEVE_BYTES } from './constants';
import { formatFileSize } from './format';

export default function VenteLeveForm({
  numeroVente,
  statutCode,
  onUpdated,
}) {
  const [leveFile, setLeveFile] = useState(null);
  const [leveLoading, setLeveLoading] = useState(false);
  const [leveError, setLeveError] = useState('');
  const [leveSuccess, setLeveSuccess] = useState('');
  const [leveRefusal, setLeveRefusal] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] ?? null;
    setLeveFile(file);
    setLeveError('');
    setLeveSuccess('');
    setLeveRefusal(null);

    if (file && file.size > MAX_LEVE_BYTES) {
      setLeveError('Le fichier dépasse la limite de 20 Mo.');
    }
  };

  const handleLeveSubmit = async (event) => {
    event.preventDefault();
    setLeveError('');
    setLeveSuccess('');
    setLeveRefusal(null);

    if (!leveFile) {
      setLeveError("Sélectionnez un fichier avant d'envoyer le levé.");
      return;
    }

    if (leveFile.size > MAX_LEVE_BYTES) {
      setLeveError('Le fichier dépasse la limite de 20 Mo.');
      return;
    }

    setLeveLoading(true);
    try {
      const payload = await uploadVenteLeve(numeroVente, leveFile);

      if (payload.data) onUpdated(payload.data);
      setLeveFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';

      if (payload.refus_automatique) {
        setLeveRefusal(payload.refus_automatique);
        setLeveError(
          "Le levé a été refusé automatiquement : il chevauche des parcelles existantes."
        );
      } else {
        setLeveSuccess(
          "Levée enregistrée. Le dossier attend maintenant la validation de l'administrateur."
        );
      }
    } catch (uploadFailure) {
      setLeveError(uploadFailure.message || "L'envoi du levé a échoué.");
    } finally {
      setLeveLoading(false);
    }
  };

  return (
    <form onSubmit={handleLeveSubmit} className="mt-4 space-y-3">
      <div>
        <label
          htmlFor="leve-fichier"
          className="mb-1.5 block text-sm font-medium text-gray-900"
        >
          Fichier du levé
        </label>
        <input
          id="leve-fichier"
          ref={fileInputRef}
          type="file"
          accept=".geojson,.json,.zip,.rar"
          onChange={handleFileChange}
          className="block w-full cursor-pointer rounded-lg border border-primary/20 bg-bg px-3 py-2 text-sm text-gray-900 file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-primary-strong hover:file:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        />
      </div>

      <p className="text-xs text-gray-600">
        Formats acceptés : GeoJSON, JSON, ZIP ou RAR. Taille maximale : 20 Mo.
      </p>

      {leveFile && (
        <p className="text-sm text-gray-800">
          Fichier sélectionné : {leveFile.name} ({formatFileSize(leveFile.size)})
        </p>
      )}

      {leveError && <FormAlert>{leveError}</FormAlert>}

      {leveRefusal?.parcelles?.length > 0 && (
        <div
          role="alert"
          className="rounded-lg border border-danger/30 bg-danger-soft p-3 text-sm text-danger"
        >
          <p className="font-semibold">Parcelles en conflit</p>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {leveRefusal.parcelles.map((parcelle) => (
              <li key={parcelle.numero_parcelle}>
                {parcelle.numero_parcelle}
                {parcelle.superficie_calculee_parcelle != null
                  ? ` (${formatSurface(
                      parcelle.superficie_calculee_parcelle
                    )})`
                  : ''}
              </li>
            ))}
          </ul>
        </div>
      )}

      {leveSuccess && <FormAlert tone="success">{leveSuccess}</FormAlert>}

      <button
        type="submit"
        disabled={leveLoading || !leveFile}
        className={PRIMARY_BUTTON}
      >
        {leveLoading
          ? 'Envoi du levé…'
          : statutCode === 'leve_recu'
            ? 'Renvoyer le levé'
            : 'Envoyer le levé'}
      </button>
    </form>
  );
}
