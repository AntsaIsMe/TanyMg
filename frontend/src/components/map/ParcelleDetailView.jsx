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
    <div className="parcelle-detail-view max-w-3xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-green-600 to-green-500 p-8 text-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-green-100 text-sm font-medium uppercase tracking-wider mb-1">Détails de la parcelle</p>
            <h1 className="text-3xl font-extrabold tracking-tight">
              {parcelle.numero_parcelle}
            </h1>
          </div>
          <div className="flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-2 rounded-full border border-white/30 w-fit">
            <span
              className="w-3 h-3 rounded-full animate-pulse"
              style={{ backgroundColor: parcelle.couleur_statut }}
            ></span>
            <span className="text-sm font-bold uppercase tracking-wide">
              {parcelle.libelle_statut}
            </span>
          </div>
        </div>
      </div>

      <div className="p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Main Metrics */}
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 transition-hover hover:bg-gray-100">
                <span className="text-xs text-gray-500 uppercase font-bold block mb-1">Surface</span>
                <span className="text-xl font-bold text-gray-900">{formatSurface(parcelle.superficie_calculee_parcelle)}</span>
              </div>
              <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 transition-hover hover:bg-gray-100">
                <span className="text-xs text-gray-500 uppercase font-bold block mb-1">Prix</span>
                <span className="text-xl font-bold text-green-700">{formatPrice(parcelle.prix_parcelle)}</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
              <span className="text-xs text-gray-500 uppercase font-bold block mb-1">Statut Juridique</span>
              <span className="text-lg font-semibold text-gray-800 capitalize">
                {parcelle.statut_juridique_parcelle || '—'}
              </span>
            </div>
          </div>

          {/* Location Details */}
          <div className="space-y-4">
            <div className="flex items-start gap-4 p-4 rounded-xl bg-blue-50/50 border border-blue-100">
              <div className="mt-1 text-blue-500">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="space-y-2">
                <div className="flex flex-col">
                  <span className="text-xs text-blue-600 font-bold uppercase">Région</span>
                  <span className="text-md font-medium text-gray-900">{parcelle.region || '—'}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs text-blue-600 font-bold uppercase">Commune</span>
                  <span className="text-md font-medium text-gray-900">{parcelle.commune || '—'}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs text-blue-600 font-bold uppercase">Fokontany</span>
                  <span className="text-md font-medium text-gray-900">{parcelle.fokontany || '—'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Environment Section */}
        <div className="mt-10">
          <div className="flex items-center gap-2 mb-4">
            <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider">
              Accès et Environnement
            </h3>
            <div className="flex-1 h-px bg-gray-200"></div>
          </div>

          <div className="flex flex-wrap gap-3">
            {parcelle.environnements && parcelle.environnements.length > 0 ? (
              parcelle.environnements.map((env, idx) => (
                <div key={idx} className="flex items-center gap-3 px-4 py-2 bg-white border border-gray-200 rounded-full shadow-sm hover:shadow-md transition-shadow">
                  <span className="w-2 h-2 rounded-full bg-green-500"></span>
                  <span className="text-sm font-semibold text-gray-700">{env.type_environnement}</span>
                  <span className="text-xs text-gray-400 font-medium">à {env.distance_fournir}m</span>
                </div>
              ))
            ) : (
              <div className="text-sm text-gray-400 italic p-4 bg-gray-50 rounded-lg w-full text-center">
                Aucun accès spécifique renseigné
              </div>
            )}
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-gray-100 text-center">
          <p className="text-xs text-gray-400 italic">
            Les informations affichées sont basées sur les données cadastrales disponibles.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ParcelleDetailView;
