import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getDemande } from '../../api/demandeApi';
import BackButton from '../../components/shared/BackButton';
import DemandePanel from '../../components/demande/DemandePanel';
import FormAlert from '../../components/auth/FormAlert';
import { CARD } from '../profile/profileStyles';

export default function DemandeDetailPage() {
  const { id } = useParams();
  const [demande, setDemande] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    const load = async () => {
      setLoading(true);
      setError('');

      try {
        const data = await getDemande(id, controller.signal);
        if (active) setDemande(data);
      } catch (loadError) {
        if (active && loadError.name !== 'AbortError') {
          setError(loadError.message || 'Demande introuvable.');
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
  }, [id]);

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
      <div className="mb-4">
        <BackButton />
      </div>

      {loading && (
        <p className="text-sm text-gray-600" aria-live="polite">
          Chargement de la demande…
        </p>
      )}

      {!loading && error && (
        <section className={`${CARD} space-y-3`}>
          <FormAlert>{error}</FormAlert>
          <p className="text-sm text-gray-700">
            La demande est introuvable ou vous n'avez pas accès à son contenu.
          </p>
        </section>
      )}

      {!loading && !error && demande && (
        <DemandePanel demande={demande} onUpdated={setDemande} />
      )}
    </div>
  );
}
