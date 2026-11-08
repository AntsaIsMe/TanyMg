import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../../auth/authContext';
import FormAlert from '../../components/auth/FormAlert';
import BackButton from '../../components/shared/BackButton';
import CinViewerModal from '../../components/vente/CinViewerModal';
import StatutVenteBadge from '../../components/vente/StatutVenteBadge';
import VenteCinCard from '../../components/vente/detail/VenteCinCard';
import VenteDeclarationCard from '../../components/vente/detail/VenteDeclarationCard';
import VenteDecisionSection from '../../components/vente/detail/VenteDecisionSection';
import VenteDocumentsSection from '../../components/vente/detail/VenteDocumentsSection';
import VenteEngagementsCard from '../../components/vente/detail/VenteEngagementsCard';
import VenteGeomView from '../../components/vente/detail/VenteGeomView';
import VenteGeometreCard from '../../components/vente/detail/VenteGeometreCard';
import VenteHistoriqueSection from '../../components/vente/detail/VenteHistoriqueSection';
import VenteLocalisationCard from '../../components/vente/detail/VenteLocalisationCard';
import VenteParcelleSection from '../../components/vente/detail/VenteParcelleSection';
import VenteSection from '../../components/vente/detail/VenteSection';
import VenteVendeurCard from '../../components/vente/detail/VenteVendeurCard';
import { useVenteComplements } from '../../hooks/useVenteComplements';
import { useVenteDetail } from '../../hooks/useVenteDetail';
import { CARD } from '../profile/profileStyles';
import { formatDateTime } from '../../utils/demandeDates';

export default function VenteDetailPage() {
  const { id } = useParams();
  const numeroVente = Number(id);
  const idInvalid = !Number.isInteger(numeroVente) || numeroVente <= 0;
  const { compte } = useAuth();
  const isAdmin = compte?.code_role === 'ADMIN';
  const isGeom = compte?.code_role === 'GEOM';

  const { vente, setVente, loading, error } = useVenteDetail(
    numeroVente,
    idInvalid
  );
  const { profile, profileLoading, geometres } = useVenteComplements({
    vente,
    isAdmin,
  });
  const [cinModalOpen, setCinModalOpen] = useState(false);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
        <p className="text-sm text-gray-600" aria-live="polite">
          Chargement du dossier…
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
        <section className={`${CARD} space-y-3`}>
          <FormAlert>{error}</FormAlert>
          <p className="text-sm text-gray-700">
            Le dossier est introuvable ou vous n&apos;avez pas accès à son
            contenu.
          </p>
        </section>
      </div>
    );
  }

  if (isGeom) {
    return <VenteGeomView vente={vente} onUpdated={setVente} />;
  }

  const statutCode = vente.statut?.code ?? '';
  const parcelle = vente.parcelle;
  const parcelleGeometry = parcelle?.geom_parcelle ?? null;
  const parcelleSurface =
    parcelle?.superficie_geodesique ??
    parcelle?.superficie_calculee_parcelle ??
    null;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
      <div className="mb-4">
        <BackButton />
      </div>

      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-primary-strong sm:text-3xl">
            Dossier de vente n° {vente.numero_vente}
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Déposé le {formatDateTime(vente.created_at_vente)}
          </p>
        </div>
        <StatutVenteBadge statut={vente.statut} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <VenteVendeurCard
          vendeur={vente.vendeur}
          profile={profile}
          profileLoading={profileLoading}
          isAdmin={isAdmin}
          onOpenCin={() => setCinModalOpen(true)}
        />

        {isAdmin && vente.vendeur.numero_compte && (
          <VenteCinCard
            cin={vente.vendeur.cin}
            profile={profile}
            onOpenCin={() => setCinModalOpen(true)}
          />
        )}

        <VenteLocalisationCard localisation={vente.localisation} />
        <VenteDeclarationCard declaration={vente.declaration} />
        <VenteEngagementsCard engagements={vente.engagements} />
        <VenteGeometreCard geometre={vente.geometre} />
      </div>

      {parcelle && (
        <VenteParcelleSection
          parcelle={parcelle}
          geometry={parcelleGeometry}
          surface={parcelleSurface}
        />
      )}

      {vente.commentaire_admin && (
        <VenteSection
          title={
            statutCode === 'refusee'
              ? 'Motif du refus'
              : "Commentaire de l'administrateur"
          }
          className="mt-4"
          borderedTitle={false}
        >
          <p className="whitespace-pre-wrap text-sm text-gray-700">
            {vente.commentaire_admin}
          </p>
        </VenteSection>
      )}

      <VenteDocumentsSection
        numeroVente={vente.numero_vente}
        documents={vente.documents}
      />

      {vente.historique?.length > 0 && (
        <VenteHistoriqueSection historique={vente.historique} />
      )}

      {isAdmin && (
        <VenteDecisionSection
          vente={vente}
          geometres={geometres}
          onUpdated={setVente}
        />
      )}

      <CinViewerModal
        numeroCompte={isAdmin ? vente.vendeur.numero_compte : null}
        isOpen={cinModalOpen}
        onClose={() => setCinModalOpen(false)}
      />
    </div>
  );
}
