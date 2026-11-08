import { useState } from 'react';
import { formatPrice, formatSurface } from '../../utils/formatters';
import {
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
} from '../../pages/profile/profileStyles';
import ParcellePolygonMap from './ParcellePolygonMap';

/**
 * Ligne libellé / valeur sans cadre ni séparateur : l'espacement suffit.
 */
const Row = ({ label, children }) => (
  <div className="flex items-baseline justify-between gap-4 py-1.5">
    <span className="text-xs text-gray-500">{label}</span>
    <span className="text-sm font-medium text-gray-900 text-right">{children}</span>
  </div>
);

const Empty = ({ children }) => <p className="text-xs text-gray-400 italic">{children}</p>;

/**
 * Presentational component to display detailed information of a parcel.
 * Content is split into groups: mobile shows one group per slide,
 * md+ shows every group stacked, each on a 2-column grid.
 *
 * @param {Object} props
 * @param {Object} props.parcelle - The parcel data object from the restructured API.
 * @param {boolean} [props.canReserve] - Whether the current user can act on this parcel.
 * @param {(type: 'visite'|'achat') => void} [props.onAction] - Opens the visit or purchase flow.
 */
const ParcelleDetailView = ({ parcelle, canReserve = false, onAction }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  if (!parcelle) return null;

  const criteria = parcelle.securityScore?.criteria;

  // Chaque groupe = une slide mobile. `span` = largeur de la section sur la grille md+.
  const groups = [
    {
      id: 'terrain',
      label: 'Terrain',
      sections: [
        {
          id: 'hero',
          span: 'md:col-span-12',
          content: (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-16 lg:gap-32">
              <div>
                <span className="block text-xs text-gray-500 mb-2">Surface</span>
                <span className="block text-3xl sm:text-4xl lg:text-6xl font-semibold tracking-tight text-gray-900">
                  {formatSurface(parcelle.mainData?.surface)}
                </span>
              </div>
              <div>
                <span className="block text-xs text-gray-500 mb-2">Prix</span>
                <span className="block text-3xl sm:text-4xl lg:text-6xl font-semibold tracking-tight text-primary">
                  {formatPrice(parcelle.mainData?.price)}
                </span>
              </div>
            </div>
          ),
        },
        {
          id: 'map',
          span: 'md:col-span-12',
          content: parcelle.geometry ? (
            <ParcellePolygonMap
              geometry={parcelle.geometry}
              numeroParcelle={parcelle.numero_parcelle}
            />
          ) : (
            <Empty>Contour indisponible</Empty>
          ),
        },
      ],
    },
    {
      id: 'parcelle',
      label: 'Parcelle',
      sections: [
        {
          id: 'id',
          title: 'Localisation',
          span: 'md:col-span-6',
          content: (
            <div>
              <Row label="Région">{parcelle.identification?.region || '—'}</Row>
              <Row label="Commune">{parcelle.identification?.commune || '—'}</Row>
              <Row label="Fokontany">{parcelle.identification?.fokontany || '—'}</Row>
            </div>
          ),
        },
        {
          id: 'legal',
          title: 'Juridique',
          span: 'md:col-span-6',
          content: (
            <div>
              <Row label="Type">{parcelle.legalStatus?.type || '—'}</Row>
              <Row label="Litige">
                <span className={parcelle.legalStatus?.litige ? 'text-red-600' : 'text-green-600'}>
                  {parcelle.legalStatus?.litige ? 'Oui' : 'Non'}
                </span>
              </Row>
              <Row label="Indivision">{parcelle.legalStatus?.indivision ? 'Oui' : 'Non'}</Row>
              <Row label="Géomètre vérifié">
                <span className={parcelle.legalStatus?.geometreVerified ? 'text-green-600' : 'text-gray-400'}>
                  {parcelle.legalStatus?.geometreVerified ? 'Oui' : 'Non'}
                </span>
              </Row>
            </div>
          ),
        },
      ],
    },
    {
      id: 'securite',
      label: 'Sécurité',
      sections: [
        {
          id: 'security',
          title: 'Sécurité',
          span: 'md:col-span-6',
          content: (
            <div className="flex items-center gap-6">
              <div className="relative inline-flex items-center justify-center shrink-0">
                <svg className="w-24 h-24 -rotate-90">
                  <circle className="text-gray-200" strokeWidth="8" stroke="currentColor" fill="transparent" r="40" cx="48" cy="48" />
                  <circle className="text-primary" strokeWidth="8" strokeDasharray={251.2} strokeDashoffset={251.2 * (1 - (parcelle.securityScore?.value || 0) / 100)} strokeLinecap="round" stroke="currentColor" fill="transparent" r="40" cx="48" cy="48" />
                </svg>
                <span className="absolute text-lg font-bold text-gray-900">{parcelle.securityScore?.value || 0}/100</span>
              </div>
              <div className="grid gap-y-2 text-xs">
                {[
                  ['legal', 'Statut juridique'],
                  ['verified', 'Vérification terrain'],
                  ['noLitige', 'Sans litige'],
                  ['noOverlap', 'Sans chevauchement'],
                ].map(([key, label]) => (
                  <div key={key} className="flex items-center gap-2">
                    <span className={criteria?.[key] ? 'text-green-500' : 'text-red-400'}>●</span>
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            </div>
          ),
        },
        {
          id: 'risks',
          title: 'Risques',
          span: 'md:col-span-6',
          content: (
            <div>
              {parcelle.risks && parcelle.risks.length > 0 ? (
                parcelle.risks.map((risk, idx) => (
                  <Row key={idx} label={risk.type}>
                    <span className={`font-bold ${risk.level === 'eleve' ? 'text-red-600' : risk.level === 'moyen' ? 'text-orange-500' : 'text-green-600'}`}>
                      {risk.level || '—'}
                    </span>
                  </Row>
                ))
              ) : (
                <Empty>Aucun risque</Empty>
              )}
              <div className="pt-3">
                <Row label="Score global">
                  <span className="font-bold text-red-600">{parcelle.risks?.score || '—'}</span>
                </Row>
              </div>
            </div>
          ),
        },
      ],
    },
    {
      id: 'environnement',
      label: 'Environnement',
      sections: [
        {
          id: 'networks',
          title: 'Réseaux',
          span: 'md:col-span-6',
          content: (
            <div className="grid gap-y-2">
              {parcelle.networks && parcelle.networks.length > 0 ? (
                parcelle.networks.map((net, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                    <span className="font-semibold text-gray-700">{net.type}</span>
                    <span className="text-gray-400">{net.distance ? `à ${net.distance}m` : 'disponible'}</span>
                  </div>
                ))
              ) : (
                <Empty>Aucun réseau</Empty>
              )}
            </div>
          ),
        },
        {
          id: 'equipment',
          title: 'À proximité',
          span: 'md:col-span-6',
          content: (
            <div>
              {parcelle.equipment && parcelle.equipment.length > 0 ? (
                parcelle.equipment.map((eq, idx) => (
                  <Row key={idx} label={eq.type}>
                    <span className="text-xs font-normal text-gray-500">{eq.distance}m</span>
                  </Row>
                ))
              ) : (
                <Empty>Aucun équipement</Empty>
              )}
            </div>
          ),
        },
      ],
    },
    {
      id: 'couts',
      label: 'Coûts',
      sections: [
        {
          id: 'costs',
          title: 'Coûts',
          span: canReserve ? 'md:col-span-6' : 'md:col-span-12',
          content: (
            <div>
              <Row label="Prix de vente">{formatPrice(parcelle.estimatedCosts?.basePrice)}</Row>
              <Row label="Frais de mutation">{formatPrice(parcelle.estimatedCosts?.mutationFees)}</Row>
              <Row label="Frais de bornage">{formatPrice(parcelle.estimatedCosts?.boundaryFees)}</Row>
              <div className="flex items-baseline justify-between pt-4">
                <span className="text-sm font-bold text-gray-900">Total</span>
                <span className="text-xl font-bold text-primary">{formatPrice(parcelle.estimatedCosts?.total)}</span>
              </div>
            </div>
          ),
        },
        ...(canReserve
          ? [
              {
                id: 'actions',
                title: 'Actions',
                span: 'md:col-span-6',
                content: (
                  <div className="space-y-4">
                    <p className="text-sm text-gray-600 max-w-prose">
                      Proposez vos créneaux. Le vendeur en choisit un.
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => onAction?.('visite')}
                        className={`${SECONDARY_BUTTON} min-h-11`}
                      >
                        Visiter
                      </button>
                      <button
                        type="button"
                        onClick={() => onAction?.('achat')}
                        className={`${PRIMARY_BUTTON} min-h-11`}
                      >
                        Acheter
                      </button>
                    </div>
                  </div>
                ),
              },
            ]
          : []),
      ],
    },
  ];

  const last = groups.length - 1;

  return (
    <div className="parcelle-detail-view w-full">
      {/* Titre + statut */}
      <div className="flex items-center justify-between gap-4 px-4 pt-6 sm:px-8 lg:px-12 lg:pt-10">
        <h1 className="text-xl lg:text-3xl font-semibold tracking-tight text-primary">
          Parcelle {parcelle.numero_parcelle}
        </h1>
        <span className="text-sm font-semibold shrink-0" style={{ color: parcelle.couleur_statut }}>
          {parcelle.libelle_statut}
        </span>
      </div>

      {/* Mobile : une slide par groupe. md+ : tous les groupes empilés. */}
      <div className="w-full px-4 py-6 sm:px-8 lg:px-12 lg:py-10">
        <div className="md:flex md:flex-col md:gap-16 lg:gap-20">
          {groups.map((group, idx) => (
            <div
              key={group.id}
              className={`${idx === activeIndex ? 'grid' : 'hidden'} md:grid grid-cols-1 gap-x-16 gap-y-10 md:grid-cols-12 md:items-start`}
            >
              {group.sections.map((section) => (
                <section key={section.id} className={`${section.span} min-w-0`}>
                  {section.title && <h2 className="text-sm text-gray-800 mb-3">{section.title}</h2>}
                  {section.content}
                </section>
              ))}
            </div>
          ))}
        </div>

        {/* Navigation : mobile uniquement */}
        <div className="flex items-center justify-between mt-8 md:hidden">
          <button
            type="button"
            aria-label="Précédent"
            onClick={() => setActiveIndex(prev => Math.max(0, prev - 1))}
            disabled={activeIndex === 0}
            className="p-2 rounded-full bg-gray-100 text-gray-600 disabled:opacity-30 hover:bg-gray-200 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </button>

          <div className="flex flex-col items-center gap-2">
            <div className="flex gap-1.5">
              {groups.map((group, idx) => (
                <button
                  type="button"
                  key={group.id}
                  onClick={() => setActiveIndex(idx)}
                  aria-label={group.label}
                  aria-current={idx === activeIndex}
                  className={`h-1.5 rounded-full transition-all ${idx === activeIndex ? 'w-5 bg-primary' : 'w-1.5 bg-gray-300'}`}
                />
              ))}
            </div>
            <span className="text-xs text-gray-400">{groups[activeIndex].label}</span>
          </div>

          <button
            type="button"
            aria-label="Suivant"
            onClick={() => setActiveIndex(prev => Math.min(last, prev + 1))}
            disabled={activeIndex === last}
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