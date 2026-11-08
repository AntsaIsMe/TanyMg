import { Navigate } from 'react-router-dom';

/** Ancienne route : les demandes reçues vivent désormais dans l'onglet Dossiers. */
export default function DemandesRecuesPage() {
  return <Navigate to="/dossiers?onglet=recues" replace />;
}
