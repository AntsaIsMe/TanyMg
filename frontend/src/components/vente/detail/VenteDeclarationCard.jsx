import { LIBELLES_STATUT_FONCIER } from '../../../constants/vente';
import { formatPrice, formatSurface } from '../../../utils/formatters';
import { fallback } from './format';
import VenteInfoRow from './VenteInfoRow';
import VenteSection from './VenteSection';

export default function VenteDeclarationCard({ declaration }) {
  return (
    <VenteSection title="Déclaration">
      <dl className="space-y-2 text-sm">
        <VenteInfoRow label="Prix déclaré">
          {declaration.prix != null
            ? formatPrice(declaration.prix)
            : 'Non renseigné'}
        </VenteInfoRow>
        <VenteInfoRow label="Surface déclarée">
          {declaration.superficie_declaree != null
            ? formatSurface(declaration.superficie_declaree)
            : 'Non renseignée'}
        </VenteInfoRow>
        <VenteInfoRow label="Litige">
          {declaration.litige ? 'Oui' : 'Non'}
        </VenteInfoRow>
        <VenteInfoRow label="Statut foncier">
          {fallback(
            LIBELLES_STATUT_FONCIER[declaration.statut_foncier] ??
              declaration.statut_foncier
          )}
        </VenteInfoRow>
        <VenteInfoRow label="Duplicata de titre">
          {declaration.duplicata_titre ? 'Oui' : 'Non'}
        </VenteInfoRow>
      </dl>
    </VenteSection>
  );
}
