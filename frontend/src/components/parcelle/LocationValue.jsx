/**
 * Affiche une valeur administrative, ou un texte explicite quand la parcelle
 * se trouve hors des zones couvertes par les données de localisation.
 */
export default function LocationValue({ value }) {
  if (!value) {
    return <span className="italic text-gray-500">Non renseigné</span>;
  }

  return <span className="text-gray-700">{value}</span>;
}
