import { useEffect, useState } from 'react';
import { FileText } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { getVenteDetail } from '../../api/venteApi';
import { getCompteById } from '../../api/authApi';
import BackButton from '../../components/shared/BackButton';
import FormAlert from '../../components/auth/FormAlert';
import { useAuth } from '../../auth/authContext';
import { CARD, SECONDARY_BUTTON } from '../profile/profileStyles';
import StatutVenteBadge from '../../components/vente/StatutVenteBadge';
import DocumentPreview from '../../components/vente/DocumentPreview';
import CinViewerModal from '../../components/vente/CinViewerModal';
import { formatDateTime } from '../../utils/demandeDates';

export default function VenteDetailPage() {
  const { id } = useParams();
  const numeroVente = Number(id);
  const idInvalid = !Number.isInteger(numeroVente) || numeroVente <= 0;
  const { compte } = useAuth();
  const isAdmin = compte?.code_role === 'ADMIN';

  const [vente, setVente] = useState(null);
  const [loading, setLoading] = useState(!idInvalid);
  const [error, setError] = useState(idInvalid ? 'Identifiant de dossier invalide.' : '');

  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [cinModalOpen, setCinModalOpen] = useState(false);

  useEffect(() => {
    if (idInvalid) return undefined;

    let active = true;
    const controller = new AbortController();

    const load = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await getVenteDetail(numeroVente);
        if (active) setVente(data);
      } catch (loadError) {
        if (active && loadError.name !== 'AbortError') {
          setError(loadError.message || 'Dossier introuvable.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
      controller.abort();
    };
  }, [numeroVente, idInvalid]);

  useEffect(() => {
    if (!isAdmin || !vente?.vendeur?.numero_compte) return;

    let active = true;

    const loadProfile = async () => {
      setProfileLoading(true);
      try {
        const data = await getCompteById(vente.vendeur.numero_compte);
        if (active) setProfile(data);
      } catch {
        if (active) setProfile(null);
      } finally {
        if (active) setProfileLoading(false);
      }
    };

    loadProfile();
    return () => {
      active = false;
    };
  }, [isAdmin, vente]);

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
            Le dossier est introuvable ou vous n'avez pas accès à son contenu.
          </p>
        </section>
      </div>
    );
  }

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
        <section className={CARD}>
          <h2 className="text-base font-semibold text-primary-strong mb-3 border-b border-primary/10 pb-1">
            Vendeur
          </h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <dt className="text-gray-800 font-medium">Nom</dt>
              <dd className="truncate">{vente.vendeur.nom_compte || '—'}</dd>
            </div>
            <div className="flex justify-between text-gray-600">
              <dt className="text-gray-800 font-medium">Téléphone</dt>
              <dd>{vente.vendeur.telephone_compte || '—'}</dd>
            </div>
            <div className="flex justify-between text-gray-600">
              <dt className="text-gray-800 font-medium">CIN</dt>
              <dd>{vente.vendeur.cin || '—'}</dd>
            </div>
            <div className="flex justify-between text-gray-600">
              <dt className="text-gray-800 font-medium">Qualité</dt>
              <dd>{vente.vendeur.qualite || '—'}</dd>
            </div>
            {profile && (
              <>
                <div className="flex justify-between text-gray-600">
                  <dt className="text-gray-800 font-medium">Adresse</dt>
                  <dd className="truncate">{profile.adresse || '—'}</dd>
                </div>
                <div className="flex justify-between text-gray-600">
                  <dt className="text-gray-800 font-medium">Rôle</dt>
                  <dd>{profile.role_compte || profile.code_role || '—'}</dd>
                </div>
                <div className="flex justify-between text-gray-600">
                  <dt className="text-gray-800 font-medium">Compte vérifié</dt>
                  <dd>{profile.verifie ? 'Oui' : 'Non'}</dd>
                </div>
                <div className="flex justify-between text-gray-600">
                  <dt className="text-gray-800 font-medium">CIN numéro</dt>
                  <dd>{profile.cin_numero || '—'}</dd>
                </div>
                <div className="flex justify-between text-gray-600">
                  <dt className="text-gray-800 font-medium">Créé le</dt>
                  <dd>
                    {profile.created_at_compte
                      ? formatDateTime(profile.created_at_compte)
                      : '—'}
                  </dd>
                </div>
              </>
            )}
          </dl>
          {isAdmin &&
            vente.vendeur.numero_compte &&
            profile &&
            (profile.cin_recto || profile.cin_verso) && (
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setCinModalOpen(true)}
                  className={SECONDARY_BUTTON}
                >
                  <FileText className="mr-2 h-4 w-4" /> Voir le CIN uploadé
                </button>
              </div>
            )}
          {profileLoading && <p className="mt-2 text-xs text-gray-500">Chargement du profil…</p>}
        </section>

        {isAdmin && vente.vendeur.numero_compte && (
          <section className={CARD}>
            <h2 className="text-base font-semibold text-primary-strong mb-3 border-b border-primary/10 pb-1">
              CIN du vendeur
            </h2>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <span className="text-gray-800 font-medium">Numéro CIN</span>
                <span className="font-mono font-semibold text-primary-strong truncate">
                  {vente.vendeur.cin || '—'}
                </span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <span className="text-gray-800 font-medium">CIN du profil</span>
                <span className="font-mono text-gray-900 truncate">
                  {profile?.cin_numero || '—'}
                </span>
              </div>
              {profile && (profile.cin_recto || profile.cin_verso) && (
                <button
                  type="button"
                  onClick={() => setCinModalOpen(true)}
                  className={SECONDARY_BUTTON}
                >
                  <FileText className="mr-2 h-4 w-4" /> Prévisualiser le CIN
                </button>
              )}
              {!profile || !(profile.cin_recto || profile.cin_verso) && (
                <p className="text-xs text-gray-500">
                  Aucun fichier CIN n'a été uploadé pour ce compte.
                </p>
              )}
            </div>
          </section>
        )}

        <section className={CARD}>
          <h2 className="text-base font-semibold text-primary-strong mb-3 border-b border-primary/10 pb-1">
            Localisation
          </h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <dt className="text-gray-800 font-medium">Région</dt>
              <dd>{vente.localisation.region.nom || '—'}</dd>
            </div>
            <div className="flex justify-between text-gray-600">
              <dt className="text-gray-800 font-medium">Commune</dt>
              <dd>{vente.localisation.commune.nom || '—'}</dd>
            </div>
            <div className="flex justify-between text-gray-600">
              <dt className="text-gray-800 font-medium">Fokontany</dt>
              <dd>{vente.localisation.fokontany.nom || '—'}</dd>
            </div>
            <div className="flex justify-between text-gray-600">
              <dt className="text-gray-800 font-medium">Lieu-dit</dt>
              <dd>{vente.localisation.lieu_dit || '—'}</dd>
            </div>
          </dl>
        </section>

        <section className={CARD}>
          <h2 className="text-base font-semibold text-primary-strong mb-3 border-b border-primary/10 pb-1">
            Déclaration
          </h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <dt className="text-gray-800 font-medium">Prix déclaré</dt>
              <dd>{vente.declaration.prix != null ? vente.declaration.prix : '—'}</dd>
            </div>
            <div className="flex justify-between text-gray-600">
              <dt className="text-gray-800 font-medium">Surface déclarée</dt>
              <dd>
                {vente.declaration.superficie_declaree != null
                  ? `${vente.declaration.superficie_declaree} m²`
                  : '—'}
              </dd>
            </div>
            <div className="flex justify-between text-gray-600">
              <dt className="text-gray-800 font-medium">Litige</dt>
              <dd>{vente.declaration.litige ? 'Oui' : 'Non'}</dd>
            </div>
            <div className="flex justify-between text-gray-600">
              <dt className="text-gray-800 font-medium">Statut foncier</dt>
              <dd>{vente.declaration.statut_foncier || '—'}</dd>
            </div>
            <div className="flex justify-between text-gray-600">
              <dt className="text-gray-800 font-medium">Duplicata de titre</dt>
              <dd>{vente.declaration.duplicata_titre ? 'Oui' : 'Non'}</dd>
            </div>
          </dl>
        </section>

        <section className={CARD}>
          <h2 className="text-base font-semibold text-primary-strong mb-3 border-b border-primary/10 pb-1">
            Engagements
          </h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <dt className="text-gray-800 font-medium">Sur l'honneur</dt>
              <dd>{vente.engagements.honneur ? 'Accepté' : 'Non accepté'}</dd>
            </div>
            <div className="flex justify-between text-gray-600">
              <dt className="text-gray-800 font-medium">Vérification</dt>
              <dd>{vente.engagements.verification ? 'Accepté' : 'Non accepté'}</dd>
            </div>
            <div className="flex justify-between text-gray-600">
              <dt className="text-gray-800 font-medium">Présence géomètre</dt>
              <dd>{vente.engagements.presence ? 'Accepté' : 'Non accepté'}</dd>
            </div>
          </dl>
        </section>

        <section className={CARD}>
          <h2 className="text-base font-semibold text-primary-strong mb-3 border-b border-primary/10 pb-1">
            Géomètre
          </h2>
          {vente.geometre ? (
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <dt className="text-gray-800 font-medium">Nom</dt>
                <dd>{vente.geometre.nom_compte || '—'}</dd>
              </div>
              <div className="flex justify-between text-gray-600">
                <dt className="text-gray-800 font-medium">Téléphone</dt>
                <dd>{vente.geometre.telephone_compte || '—'}</dd>
              </div>
              <div className="flex justify-between text-gray-600">
                <dt className="text-gray-800 font-medium">Date d'affectation</dt>
                <dd>
                  {vente.geometre.date_affectation
                    ? formatDateTime(vente.geometre.date_affectation)
                    : '—'}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-gray-600">Aucun géomètre affecté.</p>
          )}
        </section>

        {vente.commentaire_admin && (
          <section className={CARD} colSpan={2}>
            <h2 className="text-base font-semibold text-primary-strong mb-3 border-b border-primary/10 pb-1">
              Commentaire de l'administrateur
            </h2>
            <p className="text-sm text-gray-700 whitespace-pre-wrap">
              {vente.commentaire_admin}
            </p>
          </section>
        )}
      </div>

      <section className={`${CARD} mt-6`}>
        <h2 className="text-base font-semibold text-primary-strong mb-3 border-b border-primary/10 pb-1">
          Pièces jointes
        </h2>
        {vente.documents.length === 0 ? (
          <p className="text-sm text-gray-600">Aucune pièce jointe.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            {vente.documents.map((document) => (
              <li key={`${vente.numero_vente}-${document.type_document}`}>
                <DocumentPreview
                  numeroVente={vente.numero_vente}
                  document={document}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      {vente.parcelle && (
        <section className={`${CARD} mt-6`}>
          <h2 className="text-base font-semibold text-primary-strong mb-3 border-b border-primary/10 pb-1">
            Parcelle rattachée
          </h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <dt className="text-gray-800 font-medium">Numéro</dt>
              <dd>{vente.parcelle.numero_parcelle}</dd>
            </div>
            {vente.parcelle.superficie_calculee_parcelle != null && (
              <div className="flex justify-between text-gray-600">
                <dt className="text-gray-800 font-medium">Surface calculée</dt>
                <dd>{vente.parcelle.superficie_calculee_parcelle} m²</dd>
              </div>
            )}
            {vente.parcelle.libelle_statut && (
              <div className="flex justify-between text-gray-600">
                <dt className="text-gray-800 font-medium">Statut</dt>
                <dd>{vente.parcelle.libelle_statut}</dd>
              </div>
            )}
          </dl>
        </section>
      )}

      <CinViewerModal
        numeroCompte={isAdmin ? vente.vendeur.numero_compte : null}
        isOpen={cinModalOpen}
        onClose={() => setCinModalOpen(false)}
      />
    </div>
  );
}
