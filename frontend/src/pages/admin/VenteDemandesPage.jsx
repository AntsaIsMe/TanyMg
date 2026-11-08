import { Navigate } from 'react-router-dom';

/** Ancienne route : les dossiers de vente vivent désormais dans l'onglet Dossiers. */
export default function VenteDemandesPage() {
  return <Navigate to="/dossiers?onglet=ventes" replace />;
}
