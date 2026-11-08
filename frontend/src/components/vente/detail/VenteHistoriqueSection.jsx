import { ACTIONS_HISTORIQUE } from '../../../constants/vente';
import { formatDateTime } from '../../../utils/demandeDates';
import VenteSection from './VenteSection';

export default function VenteHistoriqueSection({ historique }) {
  return (
    <VenteSection title="Journal du dossier" className="mt-6">
      <ol className="space-y-4">
        {historique.map((entry) => (
          <li key={entry.numero_historique} className="flex gap-3">
            <span
              className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                entry.action === 'refus' || entry.action === 'refus_auto'
                  ? 'bg-danger'
                  : 'bg-primary'
              }`}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900">
                {ACTIONS_HISTORIQUE[entry.action] || entry.action}
              </p>
              <p className="text-xs text-gray-600">
                {formatDateTime(entry.created_at)}
                {entry.acteur?.nom_compte
                  ? ` · ${entry.acteur.nom_compte}`
                  : ''}
              </p>
              {entry.motif && (
                <p className="mt-1 whitespace-pre-wrap text-sm text-gray-700">
                  {entry.motif}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </VenteSection>
  );
}
