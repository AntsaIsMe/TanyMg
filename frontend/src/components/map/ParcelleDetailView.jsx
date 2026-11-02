import React, { useState } from 'react';
import { formatPrice, formatSurface } from '../../utils/formatters';

/**
 * Presentational component to display detailed information of a parcel.
 * Organized as a carousel of data blocks with direct navigation.
 *
 * @param {Object} props
 * @param {Object} props.parcelle - The parcel data object from the restructured API.
 */
const ParcelleDetailView = ({ parcelle }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  if (!parcelle) return null;

  // The data is now structured in blocks from the API
  const blocks = [
    {
      id: 'id',
      title: 'Identification et localisation',
      content: (
        <div className="space-y-3">
          <div className="flex justify-between items-center border-b border-gray-100 pb-2">
            <span className="text-xs text-gray-500">Référence</span>
            <span className="text-sm font-medium text-gray-900">{parcelle.identification?.reference}</span>
          </div>
          <div className="flex justify-between items-center border-b border-gray-100 pb-2">
            <span className="text-xs text-gray-500">Région</span>
            <span className="text-sm font-medium text-gray-900">{parcelle.identification?.region || '—'}</span>
          </div>
          <div className="flex justify-between items-center border-b border-gray-100 pb-2">
            <span className="text-xs text-gray-500">Commune</span>
            <span className="text-sm font-medium text-gray-900">{parcelle.identification?.commune || '—'}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-500">Fokontany</span>
            <span className="text-sm font-medium text-gray-900">{parcelle.identification?.fokontany || '—'}</span>
          </div>
        </div>
      ),
    },
    {
      id: 'data',
      title: 'Données principales',
      content: (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 rounded-lg bg-secondary">
              <span className="text-[10px] text-gray-500 font-bold block mb-1">Surface</span>
              <span className="text-sm font-bold text-gray-900">{formatSurface(parcelle.mainData?.surface)}</span>
            </div>
            <div className="p-3 rounded-lg bg-secondary">
              <span className="text-[10px] text-gray-500 font-bold block mb-1">Prix</span>
              <span className="text-sm font-bold text-primary">{formatPrice(parcelle.mainData?.price)}</span>
            </div>
          </div>
          <div className="flex justify-between items-center p-3 rounded-lg bg-gray-50">
            <span className="text-xs text-gray-500 font-medium">Statut de vente</span>
            <span className="text-sm font-bold text-gray-900">{parcelle.mainData?.status || '—'}</span>
          </div>
        </div>
      ),
    },
    {
      id: 'legal',
      title: 'Statut juridique',
      content: (
        <div className="space-y-3">
          <div className="flex justify-between items-center border-b border-gray-100 pb-2">
            <span className="text-xs text-gray-500">Type</span>
            <span className="text-sm font-medium text-gray-900">{parcelle.legalStatus?.type || '—'}</span>
          </div>
          <div className="flex justify-between items-center border-b border-gray-100 pb-2">
            <span className="text-xs text-gray-500">Litige</span>
            <span className={`text-sm font-medium ${parcelle.legalStatus?.litige ? 'text-red-600' : 'text-green-600'}`}>
              {parcelle.legalStatus?.litige ? 'Oui' : 'Non'}
            </span>
          </div>
          <div className="flex justify-between items-center border-b border-gray-100 pb-2">
            <span className="text-xs text-gray-500">Indivision</span>
            <span className="text-sm font-medium text-gray-900">{parcelle.legalStatus?.indivision ? 'Oui' : 'Non'}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-500">Vérification Géomètre</span>
            <span className={`text-sm font-medium ${parcelle.legalStatus?.geometreVerified ? 'text-green-600' : 'text-gray-400'}`}>
              {parcelle.legalStatus?.geometreVerified ? 'Oui' : 'Non'}
            </span>
          </div>
        </div>
      ),
    },
    {
      id: 'security',
      title: 'Score de sécurité',
      content: (
        <div className="text-center space-y-4">
          <div className="relative inline-flex items-center justify-center">
            <svg className="w-24 h-24">
              <circle className="text-gray-200" strokeWidth="8" stroke="currentColor" fill="transparent" r="40" cx="48" cy="48" />
              <circle className="text-primary" strokeWidth="8" strokeDasharray={251.2} strokeDashoffset={251.2 * (1 - (parcelle.securityScore?.value || 0) / 100)} strokeLinecap="round" stroke="currentColor" fill="transparent" r="40" cx="48" cy="48" />
            </svg>
            <span className="absolute text-xl font-bold text-gray-900">{parcelle.securityScore?.value || 0}/100</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-left text-xs">
            <div className="flex items-center gap-2">
              <span className={parcelle.securityScore?.criteria?.legal ? 'text-green-500' : 'text-red-400'}>●</span>
              <span>Statut juridique</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={parcelle.securityScore?.criteria?.verified ? 'text-green-500' : 'text-red-400'}>●</span>
              <span>Vérification terrain</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={parcelle.securityScore?.criteria?.noLitige ? 'text-green-500' : 'text-red-400'}>●</span>
              <span>Absence litige</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={parcelle.securityScore?.criteria?.noOverlap ? 'text-green-500' : 'text-red-400'}>●</span>
              <span>Absence chevauchement</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'networks',
      title: 'Réseaux (VRD)',
      content: (
        <div className="flex flex-wrap gap-2">
          {parcelle.networks && parcelle.networks.length > 0 ? (
            parcelle.networks.map((net, idx) => (
              <div key={idx} className="flex items-center gap-2 px-3 py-1.5 bg-white rounded-md text-xs shadow-sm border border-gray-100">
                <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                <span className="font-semibold text-gray-700">{net.type}</span>
                <span className="text-gray-400">{net.distance ? `à ${net.distance}m` : 'disponible'}</span>
              </div>
            ))
          ) : (
            <div className="text-xs text-gray-400 italic p-4 bg-gray-50 rounded-lg w-full text-center">Aucun réseau renseigné</div>
          )}
        </div>
      ),
    },
    {
      id: 'equipment',
      title: 'Équipements proches',
      content: (
        <div className="space-y-2">
          {parcelle.equipment && parcelle.equipment.length > 0 ? (
            parcelle.equipment.map((eq, idx) => (
              <div key={idx} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                <span className="text-xs text-gray-700">{eq.type}</span>
                <span className="text-xs text-gray-500">{eq.distance}m</span>
              </div>
            ))
          ) : (
            <div className="text-xs text-gray-400 italic text-center py-4">Aucun équipement proche</div>
          )}
        </div>
      ),
    },
    {
      id: 'risks',
      title: 'Risques',
      content: (
        <div className="space-y-3">
          {parcelle.risks && parcelle.risks.length > 0 ? (
            parcelle.risks.map((risk, idx) => (
              <div key={idx} className="flex justify-between items-center border-b border-gray-100 pb-2">
                <span className="text-xs text-gray-500">{risk.type}</span>
                <span className={`text-xs font-bold ${risk.level === 'eleve' ? 'text-red-600' : risk.level === 'moyen' ? 'text-orange-500' : 'text-green-600'}`}>
                  {risk.level || '—'}
                </span>
              </div>
            ))
          ) : (
            <div className="text-xs text-gray-400 italic text-center py-4">Aucun risque identifié</div>
          )}
          <div className="flex justify-between items-center pt-2">
            <span className="text-xs font-bold text-gray-700">Score de risque global</span>
            <span className="text-sm font-bold text-red-600">{parcelle.risks?.score || '—'}</span>
          </div>
        </div>
      ),
    },
    {
      id: 'costs',
      title: 'Coût total estimé',
      content: (
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-gray-500">
            <span>Prix de vente</span>
            <span>{formatPrice(parcelle.estimatedCosts?.basePrice)}</span>
          </div>
          <div className="flex justify-between text-xs text-gray-500">
            <span>Frais de mutation</span>
            <span>{formatPrice(parcelle.estimatedCosts?.mutationFees)}</span>
          </div>
          <div className="flex justify-between text-xs text-gray-500">
            <span>Frais de bornage</span>
            <span>{formatPrice(parcelle.estimatedCosts?.boundaryFees)}</span>
          </div>
          <div className="flex justify-between items-center pt-3 border-t border-gray-200">
            <span className="text-sm font-bold text-gray-900">Total estimé</span>
            <span className="text-base font-extrabold text-primary">{formatPrice(parcelle.estimatedCosts?.total)}</span>
          </div>
        </div>
      ),
    },
    {
      id: 'actions',
      title: 'Actions',
      content: (
        <div className="grid grid-cols-2 gap-2">
          {parcelle.actions?.map((action, idx) => (
            <button key={idx} className="px-3 py-2 text-xs font-medium bg-white border border-gray-200 rounded-md hover:bg-gray-50 transition-colors">
              {action === 'favorite' ? 'Ajouter aux favoris' :
               action === 'alert' ? 'Créer une alerte' :
               action === 'compare' ? 'Comparer' :
               action === 'visit' ? 'Demander une visite' :
               action === 'reserve' ? 'Réserver' : action}
            </button>
          ))}
        </div>
      ),
    },
  ];

  return (
    <div className="parcelle-detail-view max-w-md mx-auto">
      {/* Header */}
      <div className="bg-primary p-6 text-white rounded-t-2xl">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold tracking-tight">
            Parcelle {parcelle.numero_parcelle}
          </h1>
          <div className="flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full border border-white/20">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: parcelle.couleur_statut }}></span>
            <span className="text-[10px] font-bold uppercase">{parcelle.libelle_statut}</span>
          </div>
        </div>
      </div>

      {/* Carousel Content */}
      <div className="p-6 min-h-[300px] flex flex-col">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-gray-800">{blocks[activeIndex].title}</h2>
            {/* Quick Navigation Chips */}
            <div className="hidden sm:flex gap-1 ml-4">
              {blocks.map((block, idx) => (
                <button
                  key={block.id}
                  onClick={() => setActiveIndex(idx)}
                  className={`w-2 h-2 rounded-full transition-all ${idx === activeIndex ? 'bg-primary w-4' : 'bg-gray-300'}`}
                  title={block.title}
                />
              ))}
            </div>
          </div>
          <span className="text-xs text-gray-400">{activeIndex + 1} / {blocks.length}</span>
        </div>

        <div className="flex-1">
          {blocks[activeIndex].content}
        </div>

        {/* Navigation Controls */}
        <div className="flex justify-between items-center mt-8">
          <button
            onClick={() => setActiveIndex(prev => Math.max(0, prev - 1))}
            disabled={activeIndex === 0}
            className="p-2 rounded-full bg-gray-100 text-gray-600 disabled:opacity-30 hover:bg-gray-200 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </button>
          <div className="flex gap-1">
            {blocks.map((_, idx) => (
              <div key={idx} className={`h-1.5 rounded-full transition-all ${idx === activeIndex ? 'w-4 bg-primary' : 'w-1.5 bg-gray-200'}`} />
            ))}
          </div>
          <button
            onClick={() => setActiveIndex(prev => Math.min(blocks.length - 1, prev + 1))}
            disabled={activeIndex === blocks.length - 1}
            className="p-2 rounded-full bg-gray-100 text-gray-600 disabled:opacity-30 hover:bg-gray-200 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ParcelleDetailView;

  return (
    <div className="parcelle-detail-view max-w-md mx-auto">
      {/* Header */}
      <div className="bg-primary p-6 text-white rounded-t-2xl">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold tracking-tight">
            Parcelle {parcelle.numero_parcelle}
          </h1>
          <div className="flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full border border-white/20">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: parcelle.couleur_statut }}></span>
            <span className="text-[10px] font-bold uppercase">{parcelle.libelle_statut}</span>
          </div>
        </div>
      </div>

      {/* Carousel Content */}
      <div className="p-6 min-h-[300px] flex flex-col">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-sm font-bold text-gray-800">{blocks[activeIndex].title}</h2>
          <span className="text-xs text-gray-400">{activeIndex + 1} / {blocks.length}</span>
        </div>

        <div className="flex-1">
          {blocks[activeIndex].content}
        </div>

        {/* Navigation Controls */}
        <div className="flex justify-between items-center mt-8">
          <button
            onClick={() => setActiveIndex(prev => Math.max(0, prev - 1))}
            disabled={activeIndex === 0}
            className="p-2 rounded-full bg-gray-100 text-gray-600 disabled:opacity-30 hover:bg-gray-200 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </button>
          <div className="flex gap-1">
            {blocks.map((_, idx) => (
              <div key={idx} className={`h-1.5 rounded-full transition-all ${idx === activeIndex ? 'w-4 bg-primary' : 'w-1.5 bg-gray-200'}`} />
            ))}
          </div>
          <button
            onClick={() => setActiveIndex(prev => Math.min(blocks.length - 1, prev + 1))}
            disabled={activeIndex === blocks.length - 1}
            className="p-2 rounded-full bg-gray-100 text-gray-600 disabled:opacity-30 hover:bg-gray-200 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ParcelleDetailView;
