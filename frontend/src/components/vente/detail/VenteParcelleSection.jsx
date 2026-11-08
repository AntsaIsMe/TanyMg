import ParcellePolygonMap from '../../map/ParcellePolygonMap';
import { LIBELLES_METHODE_LEVE } from '../../../constants/vente';
import { CARD } from '../../../pages/profile/profileStyles';
import { formatDateShort } from '../../../utils/demandeDates';
import { formatPrice, formatSurface } from '../../../utils/formatters';
import VenteInfoRow from './VenteInfoRow';

export default function VenteParcelleSection({
  parcelle,
  geometry,
  surface,
}) {
  return (
    <section className={`${CARD} mt-4`}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-base font-semibold text-primary-strong">
          Parcelle issue du levé
        </h2>
        {parcelle.libelle_statut && (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-800">
            <span
              className="h-2 w-2 rounded-full"
              style={{
                backgroundColor: parcelle.couleur_statut || '#179D75',
              }}
              aria-hidden="true"
            />
            {parcelle.libelle_statut}
          </span>
        )}
      </div>

      <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        {geometry ? (
          <ParcellePolygonMap
            geometry={geometry}
            numeroParcelle={parcelle.numero_parcelle}
          />
        ) : (
          <p className="text-sm text-gray-700">
            Aucun contour n&apos;est disponible pour cette parcelle.
          </p>
        )}

        <dl className="space-y-2 text-sm">
          <VenteInfoRow label="Numéro" mono>
            {parcelle.numero_parcelle}
          </VenteInfoRow>
          <VenteInfoRow label="Surface calculée">
            {surface != null ? formatSurface(surface) : 'Non calculée'}
          </VenteInfoRow>
          {parcelle.superficie_declaree_parcelle != null && (
            <VenteInfoRow label="Surface déclarée">
              {formatSurface(parcelle.superficie_declaree_parcelle)}
            </VenteInfoRow>
          )}
          {parcelle.date_leve_parcelle && (
            <VenteInfoRow label="Date du levé">
              {formatDateShort(parcelle.date_leve_parcelle)}
            </VenteInfoRow>
          )}
          {parcelle.methode_leve_parcelle && (
            <VenteInfoRow label="Méthode du levé">
              {LIBELLES_METHODE_LEVE[parcelle.methode_leve_parcelle] ??
                parcelle.methode_leve_parcelle}
            </VenteInfoRow>
          )}
          {parcelle.prix_parcelle != null && (
            <VenteInfoRow label="Prix">
              {formatPrice(parcelle.prix_parcelle)}
            </VenteInfoRow>
          )}
        </dl>
      </div>
    </section>
  );
}
