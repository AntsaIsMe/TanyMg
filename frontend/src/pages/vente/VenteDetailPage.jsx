import { useEffect, useRef, useState } from 'react';
import { FileText } from 'lucide-react';
import { useParams } from 'react-router-dom';
import {
  assignVenteGeometre,
  getVenteDetail,
  listVenteGeometres,
  updateVenteStatut,
  uploadVenteLeve,
} from '../../api/venteApi';
import { getCompteById } from '../../api/authApi';
import BackButton from '../../components/shared/BackButton';
import FormAlert from '../../components/auth/FormAlert';
import { useAuth } from '../../auth/authContext';
import {
  CARD,
  DANGER_BUTTON,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
} from '../profile/profileStyles';
import StatutVenteBadge from '../../components/vente/StatutVenteBadge';
import DocumentPreview from '../../components/vente/DocumentPreview';
import CinViewerModal from '../../components/vente/CinViewerModal';
import ParcellePolygonMap from '../../components/map/ParcellePolygonMap';
import {
  ACTIONS_HISTORIQUE,
  LIBELLES_METHODE_LEVE,
  LIBELLES_QUALITE_VENDEUR,
  LIBELLES_STATUT_FONCIER,
} from '../../constants/vente';
import { formatDateShort, formatDateTime } from '../../utils/demandeDates';
import { formatPrice, formatSurface } from '../../utils/formatters';

const MAX_LEVE_BYTES = 20 * 1024 * 1024;
const LEVE_STATUSES = new Set(['geometre_affecte', 'leve_recu']);

const fallback = (value, emptyLabel = 'Non renseigné') =>
  value === null || value === undefined || value === '' ? emptyLabel : value;

const formatFileSize = (bytes) => `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;

export default function VenteDetailPage() {
  const { id } = useParams();
  const numeroVente = Number(id);
  const idInvalid = !Number.isInteger(numeroVente) || numeroVente <= 0;
  const { compte } = useAuth();
  const isAdmin = compte?.code_role === 'ADMIN';
  const isGeom = compte?.code_role === 'GEOM';

  const [vente, setVente] = useState(null);
  const [loading, setLoading] = useState(!idInvalid);
  const [error, setError] = useState(
    idInvalid ? 'Identifiant de dossier invalide.' : ''
  );

  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [cinModalOpen, setCinModalOpen] = useState(false);

  const [decisionOpen, setDecisionOpen] = useState(false);
  const [decisionMotif, setDecisionMotif] = useState('');
  const [decisionLoading, setDecisionLoading] = useState(false);
  const [decisionError, setDecisionError] = useState('');

  const [assignOpen, setAssignOpen] = useState(false);
  const [geometres, setGeometres] = useState([]);
  const [selectedGeometre, setSelectedGeometre] = useState('');
  const [assignLoading, setAssignLoading] = useState(false);
  const [assignError, setAssignError] = useState('');

  const [leveFile, setLeveFile] = useState(null);
  const [leveLoading, setLeveLoading] = useState(false);
  const [leveError, setLeveError] = useState('');
  const [leveSuccess, setLeveSuccess] = useState('');
  const [leveRefusal, setLeveRefusal] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (idInvalid) return undefined;

    let active = true;
    const controller = new AbortController();

    const load = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await getVenteDetail(numeroVente, {
          signal: controller.signal,
        });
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
    if (!isAdmin || !vente?.vendeur?.numero_compte) return undefined;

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

  useEffect(() => {
    if (!isAdmin) return undefined;

    let active = true;
    const loadGeometres = async () => {
      try {
        const data = await listVenteGeometres();
        if (active) setGeometres(data);
      } catch {
        if (active) setGeometres([]);
      }
    };

    loadGeometres();
    return () => {
      active = false;
    };
  }, [isAdmin]);

  const refreshVente = async () => {
    const refreshed = await getVenteDetail(numeroVente);
    setVente(refreshed);
  };

  const handleDecision = async (statut) => {
    setDecisionError('');

    if (statut === 'refusee' && !decisionMotif.trim()) {
      setDecisionError('Indiquez le motif du refus.');
      return;
    }

    setDecisionLoading(true);
    try {
      await updateVenteStatut(
        numeroVente,
        statut,
        statut === 'refusee' ? decisionMotif.trim() : null
      );
      setDecisionOpen(false);
      setDecisionMotif('');
      await refreshVente();
    } catch (decisionFailure) {
      setDecisionError(
        decisionFailure.message || "La décision n'a pas pu être enregistrée."
      );
    } finally {
      setDecisionLoading(false);
    }
  };

  const handleAssign = async () => {
    if (!selectedGeometre) {
      setAssignError('Sélectionnez un géomètre.');
      return;
    }

    setAssignLoading(true);
    setAssignError('');
    try {
      const detail = await assignVenteGeometre(
        numeroVente,
        selectedGeometre
      );
      setVente(detail);
      setAssignOpen(false);
      setSelectedGeometre('');
    } catch (assignFailure) {
      setAssignError(
        assignFailure.message || "L'affectation a échoué."
      );
    } finally {
      setAssignLoading(false);
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] ?? null;
    setLeveFile(file);
    setLeveError('');
    setLeveSuccess('');
    setLeveRefusal(null);

    if (file && file.size > MAX_LEVE_BYTES) {
      setLeveError('Le fichier dépasse la limite de 20 Mo.');
    }
  };

  const handleLeveSubmit = async (event) => {
    event.preventDefault();
    setLeveError('');
    setLeveSuccess('');
    setLeveRefusal(null);

    if (!leveFile) {
      setLeveError("Sélectionnez un fichier avant d'envoyer le levé.");
      return;
    }

    if (leveFile.size > MAX_LEVE_BYTES) {
      setLeveError('Le fichier dépasse la limite de 20 Mo.');
      return;
    }

    setLeveLoading(true);
    try {
      const payload = await uploadVenteLeve(numeroVente, leveFile);

      if (payload.data) setVente(payload.data);
      setLeveFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';

      if (payload.refus_automatique) {
        setLeveRefusal(payload.refus_automatique);
        setLeveError(
          "Le levé a été refusé automatiquement : il chevauche des parcelles existantes."
        );
      } else {
        setLeveSuccess(
          "Levée enregistrée. Le dossier attend maintenant la validation de l'administrateur."
        );
      }
    } catch (uploadFailure) {
      setLeveError(
        uploadFailure.message || "L'envoi du levé a échoué."
      );
    } finally {
      setLeveLoading(false);
    }
  };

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
    const statutCode = vente.statut?.code ?? '';
    const canUpload = LEVE_STATUSES.has(statutCode);
    const refused = statutCode === 'refusee';
    const approved = statutCode === 'approuvee';

    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
        <div className="mb-4">
          <BackButton />
        </div>

        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-primary-strong sm:text-3xl">
              Dossier n° {vente.numero_vente}
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              Levé topographique
            </p>
          </div>
          <StatutVenteBadge statut={vente.statut} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <section className={CARD}>
            <h2 className="mb-3 border-b border-primary/10 pb-1 text-base font-semibold text-primary-strong">
              Vendeur
            </h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-3 text-gray-700">
                <dt className="font-medium text-gray-900">Nom</dt>
                <dd className="truncate text-right">
                  {fallback(vente.vendeur.nom_compte)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 text-gray-700">
                <dt className="font-medium text-gray-900">Téléphone</dt>
                <dd className="text-right">
                  {fallback(vente.vendeur.telephone_compte)}
                </dd>
              </div>
            </dl>
          </section>

          <section className={CARD}>
            <h2 className="mb-3 border-b border-primary/10 pb-1 text-base font-semibold text-primary-strong">
              Localisation
            </h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-3 text-gray-700">
                <dt className="font-medium text-gray-900">Région</dt>
                <dd className="text-right">
                  {fallback(vente.localisation.region.nom)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 text-gray-700">
                <dt className="font-medium text-gray-900">Commune</dt>
                <dd className="text-right">
                  {fallback(vente.localisation.commune.nom)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 text-gray-700">
                <dt className="font-medium text-gray-900">Fokontany</dt>
                <dd className="text-right">
                  {fallback(vente.localisation.fokontany.nom)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 text-gray-700">
                <dt className="font-medium text-gray-900">Lieu-dit</dt>
                <dd className="text-right">
                  {fallback(vente.localisation.lieu_dit)}
                </dd>
              </div>
            </dl>
          </section>
        </div>

        <section className={`${CARD} mt-4`}>
          <h2 className="mb-3 border-b border-primary/10 pb-1 text-base font-semibold text-primary-strong">
            Levé topographique
          </h2>

          {refused && (
            <FormAlert>
              Ce dossier a été refusé. Aucun nouvel envoi n&apos;est possible.
            </FormAlert>
          )}

          {approved && (
            <FormAlert tone="success">
              Ce dossier a été approuvé. Aucun nouvel envoi n&apos;est
              possible.
            </FormAlert>
          )}

          {statutCode === 'leve_recu' && (
            <p className="text-sm text-gray-700">
              Le levé a bien été reçu. Vous pouvez encore envoyer un fichier de
              correction tant que l&apos;administrateur n&apos;a pas statué.
            </p>
          )}

          {statutCode === 'geometre_affecte' && (
            <p className="text-sm text-gray-700">
              Déposez le fichier produit par votre relevé. Le polygone sera
              contrôlé automatiquement avant d&apos;être transmis à
              l&apos;administrateur.
            </p>
          )}

          {canUpload && (
            <form onSubmit={handleLeveSubmit} className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="leve-fichier"
                  className="mb-1.5 block text-sm font-medium text-gray-900"
                >
                  Fichier du levé
                </label>
                <input
                  id="leve-fichier"
                  ref={fileInputRef}
                  type="file"
                  accept=".geojson,.json,.zip,.rar"
                  onChange={handleFileChange}
                  className="block w-full cursor-pointer rounded-lg border border-primary/20 bg-bg px-3 py-2 text-sm text-gray-900 file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-primary-strong hover:file:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                />
              </div>

              <p className="text-xs text-gray-600">
                Formats acceptés : GeoJSON, JSON, ZIP ou RAR. Taille maximale :
                20 Mo.
              </p>

              {leveFile && (
                <p className="text-sm text-gray-800">
                  Fichier sélectionné : {leveFile.name} (
                  {formatFileSize(leveFile.size)})
                </p>
              )}

              {leveError && <FormAlert>{leveError}</FormAlert>}

              {leveRefusal?.parcelles?.length > 0 && (
                <div
                  role="alert"
                  className="rounded-lg border border-danger/30 bg-danger-soft p-3 text-sm text-danger"
                >
                  <p className="font-semibold">Parcelles en conflit</p>
                  <ul className="mt-1 list-disc space-y-1 pl-5">
                    {leveRefusal.parcelles.map((parcelle) => (
                      <li key={parcelle.numero_parcelle}>
                        {parcelle.numero_parcelle}
                        {parcelle.superficie_calculee_parcelle != null
                          ? ` (${formatSurface(
                              parcelle.superficie_calculee_parcelle
                            )})`
                          : ''}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {leveSuccess && (
                <FormAlert tone="success">{leveSuccess}</FormAlert>
              )}

              <button
                type="submit"
                disabled={leveLoading || !leveFile}
                className={PRIMARY_BUTTON}
              >
                {leveLoading
                  ? 'Envoi du levé…'
                  : statutCode === 'leve_recu'
                    ? 'Renvoyer le levé'
                    : 'Envoyer le levé'}
              </button>
            </form>
          )}
        </section>
      </div>
    );
  }

  const statutCode = vente.statut?.code ?? '';
  const isPending = statutCode === 'en_attente';
  const isLeveRecu = statutCode === 'leve_recu';

  const refusForm = (
    <div className="mt-4 space-y-3 rounded-lg border border-danger/30 bg-danger-soft p-3">
      <div>
        <label
          htmlFor="motif-refus"
          className="mb-1.5 block text-sm font-medium text-gray-900"
        >
          Motif du refus
        </label>
        <textarea
          id="motif-refus"
          value={decisionMotif}
          onChange={(event) => setDecisionMotif(event.target.value)}
          placeholder="Expliquez pourquoi le dossier est refusé."
          rows={3}
          className="w-full rounded-lg border border-danger/30 bg-white px-3 py-2 text-sm text-gray-900 focus:border-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger"
        />
        <p className="mt-1 text-xs text-gray-700">
          Le motif sera notifié au vendeur.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => handleDecision('refusee')}
          disabled={decisionLoading || !decisionMotif.trim()}
          className={DANGER_BUTTON}
        >
          {decisionLoading ? 'Enregistrement…' : 'Confirmer le refus'}
        </button>
        <button
          type="button"
          onClick={() => {
            setDecisionOpen(false);
            setDecisionMotif('');
            setDecisionError('');
          }}
          className={SECONDARY_BUTTON}
        >
          Annuler
        </button>
      </div>
    </div>
  );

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
        <section className={CARD}>
          <h2 className="mb-3 border-b border-primary/10 pb-1 text-base font-semibold text-primary-strong">
            Vendeur
          </h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-3 text-gray-700">
              <dt className="font-medium text-gray-900">Nom</dt>
              <dd className="truncate text-right">
                {fallback(vente.vendeur.nom_compte)}
              </dd>
            </div>
            <div className="flex justify-between gap-3 text-gray-700">
              <dt className="font-medium text-gray-900">Téléphone</dt>
              <dd className="text-right">
                {fallback(vente.vendeur.telephone_compte)}
              </dd>
            </div>
            <div className="flex justify-between gap-3 text-gray-700">
              <dt className="font-medium text-gray-900">CIN</dt>
              <dd className="text-right">{fallback(vente.vendeur.cin)}</dd>
            </div>
            <div className="flex justify-between gap-3 text-gray-700">
              <dt className="font-medium text-gray-900">Qualité</dt>
              <dd className="text-right">
                {fallback(
                  LIBELLES_QUALITE_VENDEUR[vente.vendeur.qualite] ??
                    vente.vendeur.qualite
                )}
              </dd>
            </div>
            {profile && (
              <>
                <div className="flex justify-between gap-3 text-gray-700">
                  <dt className="font-medium text-gray-900">Adresse</dt>
                  <dd className="truncate text-right">
                    {fallback(profile.adresse)}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 text-gray-700">
                  <dt className="font-medium text-gray-900">Rôle</dt>
                  <dd className="text-right">
                    {fallback(profile.role_compte || profile.code_role)}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 text-gray-700">
                  <dt className="font-medium text-gray-900">
                    Compte vérifié
                  </dt>
                  <dd className="text-right">
                    {profile.verifie ? 'Oui' : 'Non'}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 text-gray-700">
                  <dt className="font-medium text-gray-900">CIN numéro</dt>
                  <dd className="text-right">
                    {fallback(profile.cin_numero)}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 text-gray-700">
                  <dt className="font-medium text-gray-900">Créé le</dt>
                  <dd className="text-right">
                    {profile.created_at_compte
                      ? formatDateTime(profile.created_at_compte)
                      : 'Non renseigné'}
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
                  <FileText className="mr-2 h-4 w-4" aria-hidden="true" /> Voir
                  le CIN uploadé
                </button>
              </div>
            )}
          {profileLoading && (
            <p className="mt-2 text-xs text-gray-600">
              Chargement du profil…
            </p>
          )}
        </section>

        {isAdmin && vente.vendeur.numero_compte && (
          <section className={CARD}>
            <h2 className="mb-3 border-b border-primary/10 pb-1 text-base font-semibold text-primary-strong">
              CIN du vendeur
            </h2>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <span className="font-medium text-gray-900">Numéro CIN</span>
                <span className="truncate font-mono font-semibold text-primary-strong">
                  {fallback(vente.vendeur.cin)}
                </span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <span className="font-medium text-gray-900">
                  CIN du profil
                </span>
                <span className="truncate font-mono text-gray-900">
                  {fallback(profile?.cin_numero)}
                </span>
              </div>
              {profile && (profile.cin_recto || profile.cin_verso) ? (
                <button
                  type="button"
                  onClick={() => setCinModalOpen(true)}
                  className={SECONDARY_BUTTON}
                >
                  <FileText className="mr-2 h-4 w-4" aria-hidden="true" />{' '}
                  Prévisualiser le CIN
                </button>
              ) : (
                <p className="text-xs text-gray-700">
                  Aucun fichier CIN n&apos;a été uploadé pour ce compte.
                </p>
              )}
            </div>
          </section>
        )}

        <section className={CARD}>
          <h2 className="mb-3 border-b border-primary/10 pb-1 text-base font-semibold text-primary-strong">
            Localisation
          </h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-3 text-gray-700">
              <dt className="font-medium text-gray-900">Région</dt>
              <dd className="text-right">
                {fallback(vente.localisation.region.nom)}
              </dd>
            </div>
            <div className="flex justify-between gap-3 text-gray-700">
              <dt className="font-medium text-gray-900">Commune</dt>
              <dd className="text-right">
                {fallback(vente.localisation.commune.nom)}
              </dd>
            </div>
            <div className="flex justify-between gap-3 text-gray-700">
              <dt className="font-medium text-gray-900">Fokontany</dt>
              <dd className="text-right">
                {fallback(vente.localisation.fokontany.nom)}
              </dd>
            </div>
            <div className="flex justify-between gap-3 text-gray-700">
              <dt className="font-medium text-gray-900">Lieu-dit</dt>
              <dd className="text-right">
                {fallback(vente.localisation.lieu_dit)}
              </dd>
            </div>
          </dl>
        </section>

        <section className={CARD}>
          <h2 className="mb-3 border-b border-primary/10 pb-1 text-base font-semibold text-primary-strong">
            Déclaration
          </h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-3 text-gray-700">
              <dt className="font-medium text-gray-900">Prix déclaré</dt>
              <dd className="text-right">
                {vente.declaration.prix != null
                  ? formatPrice(vente.declaration.prix)
                  : 'Non renseigné'}
              </dd>
            </div>
            <div className="flex justify-between gap-3 text-gray-700">
              <dt className="font-medium text-gray-900">Surface déclarée</dt>
              <dd className="text-right">
                {vente.declaration.superficie_declaree != null
                  ? formatSurface(vente.declaration.superficie_declaree)
                  : 'Non renseignée'}
              </dd>
            </div>
            <div className="flex justify-between gap-3 text-gray-700">
              <dt className="font-medium text-gray-900">Litige</dt>
              <dd className="text-right">
                {vente.declaration.litige ? 'Oui' : 'Non'}
              </dd>
            </div>
            <div className="flex justify-between gap-3 text-gray-700">
              <dt className="font-medium text-gray-900">Statut foncier</dt>
              <dd className="text-right">
                {fallback(
                  LIBELLES_STATUT_FONCIER[vente.declaration.statut_foncier] ??
                    vente.declaration.statut_foncier
                )}
              </dd>
            </div>
            <div className="flex justify-between gap-3 text-gray-700">
              <dt className="font-medium text-gray-900">
                Duplicata de titre
              </dt>
              <dd className="text-right">
                {vente.declaration.duplicata_titre ? 'Oui' : 'Non'}
              </dd>
            </div>
          </dl>
        </section>

        <section className={CARD}>
          <h2 className="mb-3 border-b border-primary/10 pb-1 text-base font-semibold text-primary-strong">
            Engagements
          </h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-3 text-gray-700">
              <dt className="font-medium text-gray-900">Sur l&apos;honneur</dt>
              <dd className="text-right">
                {vente.engagements.honneur ? 'Accepté' : 'Non accepté'}
              </dd>
            </div>
            <div className="flex justify-between gap-3 text-gray-700">
              <dt className="font-medium text-gray-900">Vérification</dt>
              <dd className="text-right">
                {vente.engagements.verification ? 'Accepté' : 'Non accepté'}
              </dd>
            </div>
            <div className="flex justify-between gap-3 text-gray-700">
              <dt className="font-medium text-gray-900">
                Présence géomètre
              </dt>
              <dd className="text-right">
                {vente.engagements.presence ? 'Accepté' : 'Non accepté'}
              </dd>
            </div>
          </dl>
        </section>

        <section className={CARD}>
          <h2 className="mb-3 border-b border-primary/10 pb-1 text-base font-semibold text-primary-strong">
            Géomètre
          </h2>
          {vente.geometre ? (
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-3 text-gray-700">
                <dt className="font-medium text-gray-900">Nom</dt>
                <dd className="text-right">
                  {fallback(vente.geometre.nom_compte)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 text-gray-700">
                <dt className="font-medium text-gray-900">Téléphone</dt>
                <dd className="text-right">
                  {fallback(vente.geometre.telephone_compte)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 text-gray-700">
                <dt className="font-medium text-gray-900">
                  Date d&apos;affectation
                </dt>
                <dd className="text-right">
                  {vente.geometre.date_affectation
                    ? formatDateTime(vente.geometre.date_affectation)
                    : 'Non renseignée'}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-gray-700">
              Aucun géomètre affecté.
            </p>
          )}
        </section>
      </div>

      {parcelle && (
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
            {parcelleGeometry ? (
              <ParcellePolygonMap
                geometry={parcelleGeometry}
                numeroParcelle={parcelle.numero_parcelle}
              />
            ) : (
              <p className="text-sm text-gray-700">
                Aucun contour n&apos;est disponible pour cette parcelle.
              </p>
            )}

            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-3 text-gray-700">
                <dt className="font-medium text-gray-900">Numéro</dt>
                <dd className="text-right font-mono text-gray-900">
                  {parcelle.numero_parcelle}
                </dd>
              </div>
              <div className="flex justify-between gap-3 text-gray-700">
                <dt className="font-medium text-gray-900">
                  Surface calculée
                </dt>
                <dd className="text-right">
                  {parcelleSurface != null
                    ? formatSurface(parcelleSurface)
                    : 'Non calculée'}
                </dd>
              </div>
              {parcelle.superficie_declaree_parcelle != null && (
                <div className="flex justify-between gap-3 text-gray-700">
                  <dt className="font-medium text-gray-900">
                    Surface déclarée
                  </dt>
                  <dd className="text-right">
                    {formatSurface(parcelle.superficie_declaree_parcelle)}
                  </dd>
                </div>
              )}
              {parcelle.date_leve_parcelle && (
                <div className="flex justify-between gap-3 text-gray-700">
                  <dt className="font-medium text-gray-900">
                    Date du levé
                  </dt>
                  <dd className="text-right">
                    {formatDateShort(parcelle.date_leve_parcelle)}
                  </dd>
                </div>
              )}
              {parcelle.methode_leve_parcelle && (
                <div className="flex justify-between gap-3 text-gray-700">
                  <dt className="font-medium text-gray-900">
                    Méthode du levé
                  </dt>
                  <dd className="text-right">
                    {LIBELLES_METHODE_LEVE[parcelle.methode_leve_parcelle] ??
                      parcelle.methode_leve_parcelle}
                  </dd>
                </div>
              )}
              {parcelle.prix_parcelle != null && (
                <div className="flex justify-between gap-3 text-gray-700">
                  <dt className="font-medium text-gray-900">Prix</dt>
                  <dd className="text-right">
                    {formatPrice(parcelle.prix_parcelle)}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </section>
      )}

      {isAdmin && isPending && (
        <section className={`${CARD} mt-4`}>
          <h2 className="mb-2 text-base font-semibold text-primary-strong">
            Décision de l&apos;administrateur
          </h2>
          <p className="text-sm text-gray-700">
            Envoyez un géomètre pour lancer la vérification, ou refusez le
            dossier avec un motif.
          </p>

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                setAssignOpen((open) => !open);
                setDecisionOpen(false);
                setDecisionError('');
              }}
              className={PRIMARY_BUTTON}
            >
              Envoyer un géomètre
            </button>
            <button
              type="button"
              onClick={() => {
                setDecisionOpen((open) => !open);
                setAssignOpen(false);
                setDecisionError('');
              }}
              className={DANGER_BUTTON}
            >
              Refuser
            </button>
          </div>

          {assignOpen && (
            <div className="mt-4 space-y-3 rounded-lg border border-primary/15 bg-white p-3">
              <div>
                <label
                  htmlFor="geometre-select"
                  className="mb-1.5 block text-sm font-medium text-gray-900"
                >
                  Géomètre-expert
                </label>
                <select
                  id="geometre-select"
                  value={selectedGeometre}
                  onChange={(event) =>
                    setSelectedGeometre(event.target.value)
                  }
                  className="w-full rounded-lg border border-primary/20 bg-bg px-3 py-2 text-sm text-gray-900 focus:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <option value="">Sélectionner un géomètre</option>
                  {geometres.map((geometre) => (
                    <option
                      key={geometre.numero_compte}
                      value={geometre.numero_compte}
                    >
                      {geometre.nom_compte} ({geometre.telephone_compte})
                    </option>
                  ))}
                </select>
                {geometres.length === 0 && (
                  <p className="mt-1 text-xs text-gray-700">
                    Aucun compte géomètre n&apos;est disponible.
                  </p>
                )}
              </div>

              {assignError && <FormAlert>{assignError}</FormAlert>}

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleAssign}
                  disabled={assignLoading || !selectedGeometre}
                  className={PRIMARY_BUTTON}
                >
                  {assignLoading ? 'Envoi…' : "Confirmer l'envoi"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAssignOpen(false);
                    setSelectedGeometre('');
                    setAssignError('');
                  }}
                  className={SECONDARY_BUTTON}
                >
                  Annuler
                </button>
              </div>
            </div>
          )}

          {decisionOpen && refusForm}

          <FormAlert>{decisionError}</FormAlert>
        </section>
      )}

      {isAdmin && isLeveRecu && (
        <section className={`${CARD} mt-4`}>
          <h2 className="mb-2 text-base font-semibold text-primary-strong">
            Validation du levé
          </h2>
          <p className="text-sm text-gray-700">
            Vérifiez le polygone, la surface et les informations du géomètre,
            puis approuvez le dossier ou refusez-le avec un motif.
          </p>

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => handleDecision('approuvee')}
              disabled={decisionLoading}
              className={PRIMARY_BUTTON}
            >
              {decisionLoading ? 'Approbation…' : 'Approuver le dossier'}
            </button>
            <button
              type="button"
              onClick={() => {
                setDecisionOpen((open) => !open);
                setDecisionError('');
              }}
              disabled={decisionLoading}
              className={DANGER_BUTTON}
            >
              Refuser
            </button>
          </div>

          {decisionOpen && refusForm}

          <FormAlert>{decisionError}</FormAlert>
        </section>
      )}

      {vente.commentaire_admin && (
        <section className={`${CARD} mt-4`}>
          <h2 className="mb-2 text-base font-semibold text-primary-strong">
            {statutCode === 'refusee'
              ? 'Motif du refus'
              : "Commentaire de l'administrateur"}
          </h2>
          <p className="whitespace-pre-wrap text-sm text-gray-700">
            {vente.commentaire_admin}
          </p>
        </section>
      )}

      <section className={`${CARD} mt-6`}>
        <h2 className="mb-3 border-b border-primary/10 pb-1 text-base font-semibold text-primary-strong">
          Pièces jointes
        </h2>
        {vente.documents.length === 0 ? (
          <p className="text-sm text-gray-700">Aucune pièce jointe.</p>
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

      {vente.historique?.length > 0 && (
        <section className={`${CARD} mt-6`}>
          <h2 className="mb-3 border-b border-primary/10 pb-1 text-base font-semibold text-primary-strong">
            Journal du dossier
          </h2>
          <ol className="space-y-4">
            {vente.historique.map((entry) => (
              <li key={entry.numero_historique} className="flex gap-3">
                <span
                  className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                    entry.action === 'refus' ||
                    entry.action === 'refus_auto'
                      ? 'bg-danger'
                      : 'bg-primary'
                  }`}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900">
                    {ACTIONS_HISTORIQUE[entry.action] || entry.action}
                  </p>
                  <p className="text-xs text-gray-600">
                    {formatDateTime(entry.created_at)}
                    {entry.acteur?.nom_compte
                      ? ` · ${entry.acteur.nom_compte}`
                      : ''}
                  </p>
                  {entry.motif && (
                    <p className="mt-1 whitespace-pre-wrap text-sm text-gray-700">
                      {entry.motif}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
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
