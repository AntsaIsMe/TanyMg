import { Navigate } from 'react-router-dom';

/** Ancienne route : les demandes envoyées vivent désormais dans l'onglet Dossiers. */
export default function MesDemandesPage() {
  return <Navigate to="/dossiers?onglet=mes-demandes" replace />;
}
