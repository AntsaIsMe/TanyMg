import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listDemandes } from '../../api/demandeApi';
import { useAuth } from '../../auth/authContext';
import DemandePanel from '../../components/demande/DemandePanel';
import FormAlert from '../../components/auth/FormAlert';
import AccessRestreint from '../../components/shared/AccessRestreint';
import { CARD, SECONDARY_BUTTON } from '../profile/profileStyles';

export default function MesDemandesPage() {
  const { compte } = useAuth();
  const [demandes, setDemandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (compte?.code_role !== 'USER') return undefined;

    let active = true;
    const controller = new AbortController();

    const load = async () => {
      try {
        const data = await listDemandes({
          role: 'acheteur',
          signal: controller.signal,
        });
        if (active) setDemandes(data);
      } catch (loadError) {
        if (active && loadError.name !== 'AbortError') {
          setError(loadError.message || 'Chargement impossible.');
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
  }, [compte?.code_role]);

  if (compte?.code_role !== 'USER') {
    return (
      <AccessRestreint message="Cette page est réservée aux comptes utilisateurs." />
    );
  }

  const handleUpdated = (updated) => {
    setDemandes((current) =>
      current.map((demande) =>
        demande.numero_demande === updated.numero_demande ? updated : demande
      )
    );
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-primary-strong sm:text-3xl">
            Mes demandes
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Suivez vos visites et vos demandes d'achat.
          </p>
        </div>
        <Link to="/parcelles" className={SECONDARY_BUTTON}>
          Voir les parcelles
        </Link>
      </div>

      <div className="mt-4">
        <FormAlert>{error}</FormAlert>
      </div>

      {loading && (
        <p className="mt-4 text-sm text-gray-600" aria-live="polite">
          Chargement de vos demandes…
        </p>
      )}

      {!loading && demandes.length === 0 && (
        <section className={`${CARD} mt-5`}>
          <p className="text-sm text-gray-700">
            Vous n'avez encore envoyé aucune demande.
          </p>
          <Link to="/parcelles" className={`${SECONDARY_BUTTON} mt-3`}>
            Parcourir les parcelles
          </Link>
        </section>
      )}

      {!loading && demandes.length > 0 && (
        <div className="mt-5 space-y-5">
          {demandes.map((demande) => (
            <DemandePanel
              key={demande.numero_demande}
              demande={demande}
              onUpdated={handleUpdated}
            />
          ))}
        </div>
      )}
    </div>
  );
}
