import { formatDateTime } from '../../../utils/demandeDates';
import { fallback } from './format';
import VenteInfoRow from './VenteInfoRow';
import VenteSection from './VenteSection';

export default function VenteGeometreCard({ geometre }) {
  return (
    <VenteSection title="Géomètre">
      {geometre ? (
        <dl className="space-y-2 text-sm">
          <VenteInfoRow label="Nom">
            {fallback(geometre.nom_compte)}
          </VenteInfoRow>
          <VenteInfoRow label="Téléphone">
            {fallback(geometre.telephone_compte)}
          </VenteInfoRow>
          <VenteInfoRow label="Date d'affectation">
            {geometre.date_affectation
              ? formatDateTime(geometre.date_affectation)
              : 'Non renseignée'}
          </VenteInfoRow>
        </dl>
      ) : (
        <p className="text-sm text-gray-700">Aucun géomètre affecté.</p>
      )}
    </VenteSection>
  );
}
