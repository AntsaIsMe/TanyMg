import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getVenteDetail } from '../../api/venteApi';
import BackButton from '../../components/shared/BackButton';
import FormAlert from '../../components/auth/FormAlert';
import { CARD } from '../profile/profileStyles';
import StatutVenteBadge from '../../components/vente/StatutVenteBadge';
import { formatDateTime } from '../../utils/demandeDates';

export default function VenteDetailPage() {
  const { id } = useParams();
  const numeroVente = Number(id);
  const idInvalid = !Number.isInteger(numeroVente) || numeroVente <= 0;
  const [vente, setVente] = useState(null);
  const [loading, setLoading] = useState(!idInvalid);
  const [error, setError] = useState(idInvalid ? 'Identifiant de dossier invalide.' : '');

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
              <dd>{vente.vendeur.nom_compte || '—'}</dd>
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
          </dl>
        </section>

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

      <section className={CARD} mt-6>
        <h2 className="text-base font-semibold text-primary-strong mb-3 border-b border-primary/10 pb-1">
          Pièces jointes
        </h2>
        {vente.documents.length === 0 ? (
          <p className="text-sm text-gray-600">Aucune pièce jointe.</p>
        ) : (
          <ul className="divide-y divide-primary/10">
            {vente.documents.map((document) => (
              <li key={`${vente.numero_vente}-${document.type_document}`}>
                <a
                  href={`/api/vente/${vente.numero_vente}/documents/${encodeURIComponent(document.type_document)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block px-4 py-3 text-sm text-primary-strong hover:bg-primary/5 transition-colors flex justify-between items-center"
                >
                  <span className="truncate">
                    {document.nom_original_document}
                  </span>
                  <span className="text-xs text-gray-500 ml-2">
                    {document.mime_document || '—'}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>

      {vente.parcelle && (
        <section className={CARD} mt-6>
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
    </div>
  );
}
