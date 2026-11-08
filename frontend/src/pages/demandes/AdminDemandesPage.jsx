import { Navigate } from 'react-router-dom';

/** Ancienne route : les demandes admin vivent désormais dans l'onglet Dossiers. */
export default function AdminDemandesPage() {
  return <Navigate to="/dossiers?onglet=demandes" replace />;
}
