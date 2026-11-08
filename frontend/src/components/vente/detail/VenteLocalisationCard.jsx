import { fallback } from './format';
import VenteInfoRow from './VenteInfoRow';
import VenteSection from './VenteSection';

export default function VenteLocalisationCard({ localisation }) {
  return (
    <VenteSection title="Localisation">
      <dl className="space-y-2 text-sm">
        <VenteInfoRow label="Région">
          {fallback(localisation.region.nom)}
        </VenteInfoRow>
        <VenteInfoRow label="Commune">
          {fallback(localisation.commune.nom)}
        </VenteInfoRow>
        <VenteInfoRow label="Fokontany">
          {fallback(localisation.fokontany.nom)}
        </VenteInfoRow>
        <VenteInfoRow label="Lieu-dit">
          {fallback(localisation.lieu_dit)}
        </VenteInfoRow>
      </dl>
    </VenteSection>
  );
}
