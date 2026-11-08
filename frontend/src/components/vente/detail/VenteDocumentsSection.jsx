import DocumentPreview from '../DocumentPreview';
import VenteSection from './VenteSection';

export default function VenteDocumentsSection({ numeroVente, documents }) {
  return (
    <VenteSection title="Pièces jointes" className="mt-6">
      {documents.length === 0 ? (
        <p className="text-sm text-gray-700">Aucune pièce jointe.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {documents.map((document) => (
            <li key={`${numeroVente}-${document.type_document}`}>
              <DocumentPreview
                numeroVente={numeroVente}
                document={document}
              />
            </li>
          ))}
        </ul>
      )}
    </VenteSection>
  );
}
