import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listVentes } from '../api/venteApi';
import { useAuth } from '../auth/authContext';
import AccessRestreint from '../components/shared/AccessRestreint';
import FormAlert from '../components/auth/FormAlert';
import StatutVenteBadge from '../components/vente/StatutVenteBadge';
import { CARD, SECONDARY_BUTTON } from './profile/profileStyles';

/**
 * Liste des dossiers affectés au géomètre connecté.
 * Le backend ne renvoie que le nom et le téléphone du vendeur, ainsi que la
 * localisation, pour garder cette vue strictement opérationnelle.
 */
export default function DossierPage() {
  const { compte } = useAuth();
  const isGeom = compte?.code_role === 'GEOM';
  const [dossiers, setDossiers] = useState([]);
  const [loading, setLoading] = useState(isGeom);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isGeom) return undefined;

    let active = true;
    const controller = new AbortController();

    const load = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await listVentes({ signal: controller.signal });
        if (active) setDossiers(data);
      } catch (loadError) {
        if (active && loadError.name !== 'AbortError') {
          setError(loadError.message || 'Chargement des dossiers impossible.');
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
  }, [isGeom]);

  if (!isGeom) {
    return (
      <AccessRestreint message="Cette page est réservée aux géomètres-experts." />
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
      <header>
        <h1 className="text-2xl font-semibold text-primary-strong sm:text-3xl">
          Dossiers affectés
        </h1>
        <p className="mt-1 text-sm text-gray-700">
          Ces dossiers attendent votre levé topographique. Ouvrez un dossier
          pour consulter le vendeur, la localisation et envoyer le fichier.
        </p>
      </header>

      <div className="mt-4">
        <FormAlert>{error}</FormAlert>
      </div>

      {loading && (
        <p className="mt-4 text-sm text-gray-600" aria-live="polite">
          Chargement des dossiers…
        </p>
      )}

      {!loading && !error && dossiers.length === 0 && (
        <section className={`${CARD} mt-5`}>
          <p className="text-sm text-gray-700">
            Aucun dossier ne vous est affecté pour le moment.
          </p>
        </section>
      )}

      {!loading && dossiers.length > 0 && (
        <ul className="mt-5 space-y-3">
          {dossiers.map((dossier) => {
            const { region, commune, fokontany, lieu_dit: lieuDit } =
              dossier.localisation;

            return (
              <li key={dossier.numero_vente}>
                <article className={CARD}>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                        Dossier n° {dossier.numero_vente}
                      </p>
                      <h2 className="mt-1 truncate text-lg font-semibold text-primary-strong">
                        {dossier.vendeur.nom_compte || 'Vendeur non renseigné'}
                      </h2>

                      <dl className="mt-3 space-y-1 text-sm text-gray-700">
                        <div className="flex flex-wrap gap-x-2">
                          <dt className="font-medium text-gray-900">
                            Téléphone
                          </dt>
                          <dd>
                            {dossier.vendeur.telephone_compte ||
                              'Non renseigné'}
                          </dd>
                        </div>
                        <div className="flex flex-wrap gap-x-2">
                          <dt className="font-medium text-gray-900">
                            Localisation
                          </dt>
                          <dd>
                            {[region?.nom, commune?.nom, fokontany?.nom]
                              .filter(Boolean)
                              .join(' · ') || 'Non renseignée'}
                          </dd>
                        </div>
                        {lieuDit && (
                          <div className="flex flex-wrap gap-x-2">
                            <dt className="font-medium text-gray-900">
                              Lieu-dit
                            </dt>
                            <dd>{lieuDit}</dd>
                          </div>
                        )}
                      </dl>
                    </div>

                    <StatutVenteBadge
                      statut={dossier.statut}
                      className="self-start"
                    />
                  </div>

                  <div className="mt-4">
                    <Link
                      to={`/vente/${dossier.numero_vente}`}
                      className={SECONDARY_BUTTON}
                    >
                      Ouvrir le dossier
                    </Link>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
