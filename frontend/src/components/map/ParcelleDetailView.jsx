import React from 'react';
import { formatPrice, formatSurface } from '../../utils/formatters';

/**
 * Presentational component to display detailed information of a parcel.
 * strictly uses brand colors from index.css.
 *
 * @param {Object} props
 * @param {Object} props.parcelle - The parcel data object.
 */
const ParcelleDetailView = ({ parcelle }) => {
  if (!parcelle) return null;

  return (
    <div className="parcelle-detail-view max-w-3xl mx-auto bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Header Section: Uses brand primary color */}
      <div className="bg-primary p-4 sm:p-6 text-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
            Parcelle {parcelle.numero_parcelle}
          </h1>
          <div className="flex items-center gap-2 bg-white/20 px-3 py-1.5 rounded-full border border-white/20 w-fit">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: parcelle.couleur_statut }}
            ></span>
            <span className="text-xs font-bold tracking-wider">
              {parcelle.libelle_statut}
            </span>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {/* Primary Data */}
          <div className="space-y-4 sm:space-y-6">
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div className="p-3 sm:p-4 rounded-lg bg-secondary border border-gray-100">
                <span className="text-[10px] text-gray-500 font-bold block mb-1">Surface</span>
                <span className="text-base sm:text-lg font-bold text-gray-900">{formatSurface(parcelle.superficie_calculee_parcelle)}</span>
              </div>
              <div className="p-3 sm:p-4 rounded-lg bg-secondary border border-gray-100">
                <span className="text-[10px] text-gray-500 font-bold block mb-1">Prix</span>
                <span className="text-base sm:text-lg font-bold text-primary">{formatPrice(parcelle.prix_parcelle)}</span>
              </div>
            </div>

            <div className="p-3 sm:p-4 rounded-lg bg-secondary border border-gray-100">
              <span className="text-[10px] text-gray-500 font-bold block mb-1">Statut juridique</span>
              <span className="text-sm sm:text-md font-semibold text-gray-800 capitalize">
                {parcelle.statut_juridique_parcelle || '—'}
              </span>
            </div>
          </div>

          {/* Location */}
          <div className="space-y-4 p-4 rounded-lg bg-gray-50 border border-gray-100">
            <div className="flex items-center gap-2 mb-3 text-primary">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
              </svg>
              <span className="text-xs font-bold">Localisation</span>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                <span className="text-xs text-gray-500">Région</span>
                <span className="text-sm font-medium text-gray-900">{parcelle.region || '—'}</span>
              </div>
              <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                <span className="text-xs text-gray-500">Commune</span>
                <span className="text-sm font-medium text-gray-900">{parcelle.commune || '—'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-500">Fokontany</span>
                <span className="text-sm font-medium text-gray-900">{parcelle.fokontany || '—'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Environments */}
        <div className="mt-8 sm:mt-10">
          <div className="flex items-center gap-2 mb-4">
            <h3 className="text-xs font-bold text-gray-700 tracking-widest">
              Accès et environnement
            </h3>
            <div className="flex-1 h-px bg-gray-200"></div>
          </div>

          <div className="flex flex-wrap gap-2">
            {parcelle.environnements && parcelle.environnements.length > 0 ? (
              parcelle.environnements.map((env, idx) => (
                <div key={idx} className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-md text-xs text-gray-600 shadow-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                  <span className="font-semibold text-gray-700">{env.type_environnement}</span>
                  <span className="text-gray-400">({env.distance_fournir}m)</span>
                </div>
              ))
            ) : (
              <div className="text-xs text-gray-400 italic p-4 bg-gray-50 rounded-lg w-full text-center border border-dashed border-gray-200">
                Aucun accès spécifique renseigné
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 sm:mt-10 pt-6 border-t border-gray-100 text-center">
          <p className="text-[10px] text-gray-400 italic">
            Les informations affichées sont basées sur les données cadastrales disponibles.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ParcelleDetailView;
