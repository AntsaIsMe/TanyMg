import VenteInfoRow from './VenteInfoRow';
import VenteSection from './VenteSection';

const engagementLabel = (accepted) => (accepted ? 'Accepté' : 'Non accepté');

export default function VenteEngagementsCard({ engagements }) {
  return (
    <VenteSection title="Engagements">
      <dl className="space-y-2 text-sm">
        <VenteInfoRow label="Sur l'honneur">
          {engagementLabel(engagements.honneur)}
        </VenteInfoRow>
        <VenteInfoRow label="Vérification">
          {engagementLabel(engagements.verification)}
        </VenteInfoRow>
        <VenteInfoRow label="Présence géomètre">
          {engagementLabel(engagements.presence)}
        </VenteInfoRow>
      </dl>
    </VenteSection>
  );
}
