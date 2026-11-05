import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { formatPrice, formatSurface } from '../../utils/formatters';
import { statutJuridiqueLabel } from '../../services/statutJuridique';
import LocationValue from './LocationValue';
import ParcelleStatusBadge from './ParcelleStatusBadge';

/**
 * Vue tabulaire des parcelles, à partir du breakpoint `lg`. En dessous, la
 * liste bascule en cartes pour éviter tout défilement horizontal.
 */
export default function ParcelleListTable({ parcelles }) {
  return (
    <div className="hidden overflow-x-auto rounded-xl border border-gray-200 lg:block">
      <table className="w-full border-collapse text-left text-sm">
        <caption className="sr-only">Liste des parcelles</caption>
        <thead>
          <tr className="bg-secondary text-gray-600">
            <th scope="col" className="px-4 py-3 font-medium">
              Référence
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              Région
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              Commune
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              Fokontany
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              Statut judiciaire
            </th>
            <th scope="col" className="px-4 py-3 text-right font-medium">
              Prix
            </th>
            <th scope="col" className="px-4 py-3 text-right font-medium">
              Surface
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              Statut
            </th>
            <th scope="col" className="px-4 py-3 text-right font-medium">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {parcelles.map((parcelle) => (
            <tr
              key={parcelle.numero_parcelle}
              className="border-t border-gray-100 transition-colors hover:bg-gray-50"
            >
              <th scope="row" className="whitespace-nowrap px-4 py-3 font-normal">
                <Link
                  to={`/parcelle/${parcelle.numero_parcelle}`}
                  className="rounded-sm font-medium text-primary-strong underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong"
                >
                  {parcelle.numero_parcelle}
                </Link>
              </th>
              <td className="px-4 py-3">
                <LocationValue value={parcelle.region} />
              </td>
              <td className="px-4 py-3">
                <LocationValue value={parcelle.commune} />
              </td>
              <td className="px-4 py-3">
                <LocationValue value={parcelle.fokontany} />
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-gray-700">
                {statutJuridiqueLabel(parcelle.statut_juridique_parcelle)}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right font-medium tabular-nums text-gray-900">
                {formatPrice(parcelle.prix_parcelle)}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-gray-700">
                {formatSurface(parcelle.superficie_calculee_parcelle)}
              </td>
              <td className="whitespace-nowrap px-4 py-3">
                <ParcelleStatusBadge
                  code={parcelle.code_statut}
                  libelle={parcelle.libelle_statut}
                  couleur={parcelle.couleur_statut}
                />
              </td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-2 whitespace-nowrap">
                  <Link
                    to={`/carte?parcelle=${encodeURIComponent(parcelle.numero_parcelle)}`}
                    aria-label={`Localiser ${parcelle.numero_parcelle} sur la carte`}
                    title="Localiser sur la carte"
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-gray-200 text-primary-strong transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong"
                  >
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to={`/parcelle/${parcelle.numero_parcelle}`}
                    className="inline-flex min-h-11 items-center rounded-lg border border-gray-200 px-3 text-xs font-medium text-primary-strong transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong"
                  >
                    Voir
                  </Link>
                  {parcelle.code_statut === 'disponible' && (
                    <>
                      {/* TODO: brancher le parcours d'achat quand il existera. */}
                      <button
                        type="button"
                        disabled
                        className="inline-flex min-h-9 cursor-not-allowed items-center rounded-lg bg-gray-100 px-3 text-xs font-medium text-gray-500"
                      >
                        Acheter
                      </button>
                    </>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
