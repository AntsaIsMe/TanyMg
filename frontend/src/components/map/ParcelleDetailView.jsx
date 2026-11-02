import React from 'react';
import { formatPrice, formatSurface } from '../../utils/formatters';

/**
 * Presentational component to display detailed information of a parcel.
 *
 * @param {Object} props
 * @param {Object} props.parcelle - The parcel data object.
 */
const ParcelleDetailView = ({ parcelle }) => {
  if (!parcelle) return null;

  return (
    <div className="parcelle-detail-view p-6 max-w-2xl mx-auto bg-white rounded-lg shadow-md">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
          Parcelle {parcelle.numero_parcelle}
        </h1>
        <span
          className="px-3 py-1 rounded-full text-white text-sm font-medium"
          style={{ backgroundColor: parcelle.couleur_statut }}
        >
          {parcelle.libelle_statut}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="flex flex-col">
            <span className="text-sm text-gray-500">Surface</span>
            <span className="text-lg font-semibold text-gray-900">
              {formatSurface(parcelle.superficie_calculee_parcelle)}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm text-gray-500">Prix</span>
            <span className="text-lg font-semibold text-gray-900">
              {formatPrice(parcelle.prix_parcelle)}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm text-gray-500">Statut Juridique</span>
            <span className="text-lg font-semibold text-gray-900">
              {parcelle.statut_juridique_parcelle || '—'}
            </span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex flex-col">
            <span className="text-sm text-gray-500">Région</span>
            <span className="text-lg font-semibold text-gray-900">
              {parcelle.region || '—'}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm text-gray-500">Commune</span>
            <span className="text-lg font-semibold text-gray-900">
              {formatSurface(parcelle.commune || '—')}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm text-gray-500">Fokontany</span>
            <span className="text-lg font-semibold text-gray-900">
              {parcelle.fokontany || '—'}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h3 className="text-sm font-bold text-gray-700 mb-3 uppercase tracking-wider">
          Accès et Environnement
        </h3>
        <div className="flex flex-wrap gap-3">
          {parcelle.environnements && parcelle.environnements.length > 0 ? (
            parcelle.environnements.map((env, idx) => (
              <div key={idx} className="flex items-center gap-2 px-3 py-1 bg-white border border-gray-200 rounded-full text-sm text-gray-600">
                <span className="w-2 h-2 rounded-full bg-green-500"></span>
                <span className="font-medium">{env.type_environnement}</span>
                <span className="text-gray-400">({env.distance_fournir}m)</span>
              </div>
            ))
          ) : (
            <span className="text-sm text-gray-400 italic">Aucun accès spécifique renseigné</span>
          )}
        </div>
      </div>

      <div className="mt-8 pt-6 border-t border-gray-100">
        <p className="text-sm text-gray-500 italic">
          Les informations affichées sont basées sur les données cadastrales disponibles.
        </p>
      </div>
    </div>
  );
};

export default ParcelleDetailView;
