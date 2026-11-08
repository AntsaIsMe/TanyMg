import { FileText } from 'lucide-react';
import { SECONDARY_BUTTON } from '../../../pages/profile/profileStyles';
import { fallback } from './format';
import VenteSection from './VenteSection';

export default function VenteCinCard({ cin, profile, onOpenCin }) {
  const hasCinFile = profile && (profile.cin_recto || profile.cin_verso);

  return (
    <VenteSection title="CIN du vendeur">
      <div className="space-y-3">
        <div className="flex items-center gap-3 text-sm">
          <span className="font-medium text-gray-900">Numéro CIN</span>
          <span className="truncate font-mono font-semibold text-primary-strong">
            {fallback(cin)}
          </span>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="font-medium text-gray-900">CIN du profil</span>
          <span className="truncate font-mono text-gray-900">
            {fallback(profile?.cin_numero)}
          </span>
        </div>
        {hasCinFile ? (
          <button type="button" onClick={onOpenCin} className={SECONDARY_BUTTON}>
            <FileText className="mr-2 h-4 w-4" aria-hidden="true" />{' '}
            Prévisualiser le CIN
          </button>
        ) : (
          <p className="text-xs text-gray-700">
            Aucun fichier CIN n&apos;a été uploadé pour ce compte.
          </p>
        )}
      </div>
    </VenteSection>
  );
}
