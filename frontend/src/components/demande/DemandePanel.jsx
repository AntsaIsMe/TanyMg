import { useState } from 'react';
import { useAuth } from '../../auth/authContext';
import { choisirCreneau } from '../../api/demandeApi';
import { CARD } from '../../pages/profile/profileStyles';
import DemandeDetails from './DemandeDetails';
import DemandeActions from './DemandeActions';
import DemandeAdminActions from './DemandeAdminActions';

export default function DemandePanel({ demande, onUpdated }) {
  const { compte } = useAuth();
  const [choosingId, setChoosingId] = useState(null);
  const [chooseNotice, setChooseNotice] = useState('');
  const [chooseError, setChooseError] = useState('');

  const viewerRole =
    compte?.code_role === 'ADMIN'
      ? 'admin'
      : demande.acheteur.numero_compte === compte?.numero_compte
        ? 'acheteur'
        : 'vendeur';

  const isVenteAConfirmer =
    viewerRole === 'admin' &&
    demande.type_demande === 'achat' &&
    demande.statut?.code === 'creneau_confirme';

  const handleChoose = async (creneau) => {
    setChoosingId(creneau.numero_disponibilite);
    setChooseNotice('');
    setChooseError('');

    try {
      const updated = await choisirCreneau(
        demande.numero_demande,
        creneau.numero_disponibilite
      );
      onUpdated?.(updated);
      setChooseNotice('On vous contactera ultérieurement.');
    } catch (error) {
      setChooseError(error.message || 'Le créneau n\'a pas pu être confirmé.');
    } finally {
      setChoosingId(null);
    }
  };

  return (
    <article className={CARD}>
      <DemandeDetails
        demande={demande}
        viewerRole={viewerRole}
        onChoose={viewerRole === 'vendeur' ? handleChoose : undefined}
        choosingId={choosingId}
        chooseNotice={chooseNotice}
        chooseError={chooseError}
      />
      <DemandeActions
        demande={demande}
        viewerRole={viewerRole}
        onUpdated={onUpdated}
      />
      {isVenteAConfirmer && (
        <DemandeAdminActions demande={demande} onDone={onUpdated} />
      )}
    </article>
  );
}
