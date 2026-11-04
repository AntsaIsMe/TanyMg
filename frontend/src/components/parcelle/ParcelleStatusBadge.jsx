import { normalizeStatutColor } from '../../services/statutColor';

/**
 * Statut de vente d'une parcelle. La pastille porte la couleur, le libellé
 * porte l'information : l'état reste lisible sans distinguer les couleurs.
 */
export default function ParcelleStatusBadge({ code, libelle, couleur }) {
  const color = normalizeStatutColor(couleur);

  return (
    <span className="inline-flex items-center gap-2 text-sm text-gray-700">
      <span
        className="h-2.5 w-2.5 shrink-0 rounded-full border border-white shadow-sm"
        style={{ backgroundColor: color }}
        aria-hidden="true"
      />
      {libelle || code || 'Statut inconnu'}
    </span>
  );
}
