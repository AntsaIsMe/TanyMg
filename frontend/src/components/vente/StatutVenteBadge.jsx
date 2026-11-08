import { normalizeStatutColor } from '../../services/statutColor';

export default function StatutVenteBadge({ statut, className = '' }) {
  const color = normalizeStatutColor(statut?.couleur);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-2.5 py-1 text-xs font-semibold text-gray-800 ${className}`}
    >
      <span
        className="h-2 w-2 shrink-0 rounded-full"
        style={{ backgroundColor: color }}
        aria-hidden="true"
      />
      {statut?.libelle || 'Statut inconnu'}
    </span>
  );
}
