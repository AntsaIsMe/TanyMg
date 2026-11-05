import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { formatPrice, formatSurface } from '../../utils/formatters';
import { statutJuridiqueLabel } from '../../services/statutJuridique';
import LocationValue from './LocationValue';
import ParcelleStatusBadge from './ParcelleStatusBadge';

/**
 * Vue carte pour les écrans étroits. Les actions restent des contrôles
 * distincts de la référence, pour éviter les éléments interactifs imbriqués.
 */
export default function ParcelleListCards({ parcelles }) {
  return (
    <ul className="space-y-3 lg:hidden">
      {parcelles.map((parcelle) => (
        <li
          key={parcelle.numero_parcelle}
          className="rounded-xl border border-gray-200 bg-white p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <Link
              to={`/parcelle/${parcelle.numero_parcelle}`}
              aria-label={`Voir la parcelle ${parcelle.numero_parcelle}`}
              className="rounded-sm font-medium text-primary-strong underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong"
            >
              {parcelle.numero_parcelle}
            </Link>
            <ParcelleStatusBadge
              code={parcelle.code_statut}
              libelle={parcelle.libelle_statut}
              couleur={parcelle.couleur_statut}
            />
          </div>

          <p className="mt-3 text-lg font-semibold tabular-nums text-gray-900">
            {formatPrice(parcelle.prix_parcelle)}
          </p>
          <p className="mt-1 text-sm tabular-nums text-gray-600">
            {formatSurface(parcelle.superficie_calculee_parcelle)}
          </p>

          <dl className="mt-3 space-y-1 text-sm">
            <div className="flex gap-2">
              <dt className="w-28 shrink-0 text-gray-500">Région</dt>
              <dd className="min-w-0">
                <LocationValue value={parcelle.region} />
              </dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-28 shrink-0 text-gray-500">Commune</dt>
              <dd className="min-w-0">
                <LocationValue value={parcelle.commune} />
              </dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-28 shrink-0 text-gray-500">Fokontany</dt>
              <dd className="min-w-0">
                <LocationValue value={parcelle.fokontany} />
              </dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-28 shrink-0 text-gray-500">
                Statut judiciaire
              </dt>
              <dd className="min-w-0 text-gray-700">
                {statutJuridiqueLabel(parcelle.statut_juridique_parcelle)}
              </dd>
            </div>
          </dl>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <div className="flex flex-1 gap-2">
              <Link
                to={`/parcelle/${parcelle.numero_parcelle}`}
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-lg border border-gray-200 px-3 text-sm font-medium text-primary-strong transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong"
              >
                Voir
              </Link>
              <Link
                to={`/carte?parcelle=${encodeURIComponent(parcelle.numero_parcelle)}`}
                aria-label={`Localiser ${parcelle.numero_parcelle} sur la carte`}
                title="Localiser sur la carte"
                className="inline-flex min-h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-gray-200 text-primary-strong transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong"
              >
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </Link>
            </div>
            {parcelle.code_statut === 'disponible' && (
              <>
                {/* TODO: brancher le parcours d'achat quand il existera. */}
                <button
                  type="button"
                  disabled
                  className="inline-flex min-h-11 flex-1 cursor-not-allowed items-center justify-center rounded-lg bg-gray-100 px-3 text-sm font-medium text-gray-500"
                >
                  Acheter
                </button>
              </>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
