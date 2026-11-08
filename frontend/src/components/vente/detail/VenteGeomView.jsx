import BackButton from '../../shared/BackButton';
import FormAlert from '../../auth/FormAlert';
import StatutVenteBadge from '../StatutVenteBadge';
import { LEVE_STATUSES } from './constants';
import { fallback } from './format';
import VenteInfoRow from './VenteInfoRow';
import VenteLeveForm from './VenteLeveForm';
import VenteLocalisationCard from './VenteLocalisationCard';
import VenteSection from './VenteSection';

export default function VenteGeomView({ vente, onUpdated }) {
  const statutCode = vente.statut?.code ?? '';
  const canUpload = LEVE_STATUSES.has(statutCode);
  const refused = statutCode === 'refusee';
  const approved = statutCode === 'approuvee';

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
      <div className="mb-4">
        <BackButton />
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-primary-strong sm:text-3xl">
            Dossier n° {vente.numero_vente}
          </h1>
          <p className="mt-1 text-sm text-gray-600">Levé topographique</p>
        </div>
        <StatutVenteBadge statut={vente.statut} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <VenteSection title="Vendeur">
          <dl className="space-y-2 text-sm">
            <VenteInfoRow label="Nom" truncate>
              {fallback(vente.vendeur.nom_compte)}
            </VenteInfoRow>
            <VenteInfoRow label="Téléphone">
              {fallback(vente.vendeur.telephone_compte)}
            </VenteInfoRow>
          </dl>
        </VenteSection>

        <VenteLocalisationCard localisation={vente.localisation} />
      </div>

      <VenteSection title="Levé topographique" className="mt-4">
        {refused && (
          <FormAlert>
            Ce dossier a été refusé. Aucun nouvel envoi n&apos;est possible.
          </FormAlert>
        )}

        {approved && (
          <FormAlert tone="success">
            Ce dossier a été approuvé. Aucun nouvel envoi n&apos;est possible.
          </FormAlert>
        )}

        {statutCode === 'leve_recu' && (
          <p className="text-sm text-gray-700">
            Le levé a bien été reçu. Vous pouvez encore envoyer un fichier de
            correction tant que l&apos;administrateur n&apos;a pas statué.
          </p>
        )}

        {statutCode === 'geometre_affecte' && (
          <p className="text-sm text-gray-700">
            Déposez le fichier produit par votre relevé. Le polygone sera
            contrôlé automatiquement avant d&apos;être transmis à
            l&apos;administrateur.
          </p>
        )}

        {canUpload && (
          <VenteLeveForm
            numeroVente={vente.numero_vente}
            statutCode={statutCode}
            onUpdated={onUpdated}
          />
        )}
      </VenteSection>
    </div>
  );
}
