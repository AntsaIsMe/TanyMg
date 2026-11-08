import { FileText } from 'lucide-react';
import { LIBELLES_QUALITE_VENDEUR } from '../../../constants/vente';
import { SECONDARY_BUTTON } from '../../../pages/profile/profileStyles';
import { formatDateTime } from '../../../utils/demandeDates';
import { fallback } from './format';
import VenteInfoRow from './VenteInfoRow';
import VenteSection from './VenteSection';

export default function VenteVendeurCard({
  vendeur,
  profile,
  profileLoading,
  isAdmin,
  onOpenCin,
}) {
  const canViewCin =
    isAdmin &&
    vendeur.numero_compte &&
    profile &&
    (profile.cin_recto || profile.cin_verso);

  return (
    <VenteSection title="Vendeur">
      <dl className="space-y-2 text-sm">
        <VenteInfoRow label="Nom" truncate>
          {fallback(vendeur.nom_compte)}
        </VenteInfoRow>
        <VenteInfoRow label="Téléphone">
          {fallback(vendeur.telephone_compte)}
        </VenteInfoRow>
        <VenteInfoRow label="CIN">{fallback(vendeur.cin)}</VenteInfoRow>
        <VenteInfoRow label="Qualité">
          {fallback(
            LIBELLES_QUALITE_VENDEUR[vendeur.qualite] ?? vendeur.qualite
          )}
        </VenteInfoRow>
        {profile && (
          <>
            <VenteInfoRow label="Adresse" truncate>
              {fallback(profile.adresse)}
            </VenteInfoRow>
            <VenteInfoRow label="Rôle">
              {fallback(profile.role_compte || profile.code_role)}
            </VenteInfoRow>
            <VenteInfoRow label="Compte vérifié">
              {profile.verifie ? 'Oui' : 'Non'}
            </VenteInfoRow>
            <VenteInfoRow label="CIN numéro">
              {fallback(profile.cin_numero)}
            </VenteInfoRow>
            <VenteInfoRow label="Créé le">
              {profile.created_at_compte
                ? formatDateTime(profile.created_at_compte)
                : 'Non renseigné'}
            </VenteInfoRow>
          </>
        )}
      </dl>

      {canViewCin && (
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={onOpenCin} className={SECONDARY_BUTTON}>
            <FileText className="mr-2 h-4 w-4" aria-hidden="true" /> Voir le
            CIN uploadé
          </button>
        </div>
      )}

      {profileLoading && (
        <p className="mt-2 text-xs text-gray-600">Chargement du profil…</p>
      )}
    </VenteSection>
  );
}
