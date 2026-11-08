import { useEffect, useRef, useState } from 'react';
import { Eye, FileText } from 'lucide-react';
import { getVenteDocumentBlob } from '../../api/venteApi';
import { LIBELLES_DOCUMENTS_VENTE } from '../../constants/vente';
import { PRIMARY_BUTTON } from '../../pages/profile/profileStyles';
import VenteDocumentModal from './VenteDocumentModal';

/**
 * Affiche une pièce jointe de vente : aperçu inline pour les images,
 * popup de prévisualisation pour les PDF.
 */
export default function DocumentPreview({ numeroVente, document }) {
  const label =
    LIBELLES_DOCUMENTS_VENTE[document.type_document] ??
    document.type_document;
  const isImage = document.mime_document?.startsWith('image/');
  const isPdf = document.mime_document === 'application/pdf';

  const [blobUrl, setBlobUrl] = useState(null);
  const [loading, setLoading] = useState(isImage);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const urlRef = useRef(null);

  useEffect(() => {
    if (!isImage) return undefined;

    let active = true;
    const url = urlRef.current;

    const load = async () => {
      try {
        const blob = await getVenteDocumentBlob(
          numeroVente,
          document.type_document
        );
        if (!active) return;
        if (url) URL.revokeObjectURL(url);
        const next = URL.createObjectURL(blob);
        urlRef.current = next;
        setBlobUrl(next);
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Impossible de charger le document.');
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
      if (urlRef.current) {
        URL.revokeObjectURL(urlRef.current);
        urlRef.current = null;
      }
    };
  }, [numeroVente, document.type_document, isImage]);

  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-primary/15 bg-bg">
      <div className="flex items-center justify-between gap-2 border-b border-primary/10 bg-secondary/50 px-3 py-2">
        <span className="truncate text-sm font-semibold text-gray-900">
          {label}
        </span>
        <span className="shrink-0 text-xs text-gray-600">
          {isPdf ? 'PDF' : isImage ? 'Image' : 'Fichier'}
        </span>
      </div>

      <div className="flex aspect-[4/3] w-full items-center justify-center bg-secondary/30">
        {isImage ? (
          loading ? (
            <p className="text-sm text-gray-600" aria-live="polite">
              Chargement…
            </p>
          ) : error ? (
            <p className="px-4 text-center text-sm text-danger">{error}</p>
          ) : (
            <img
              src={blobUrl}
              alt={label}
              className="h-full w-full object-contain"
            />
          )
        ) : isPdf ? (
          <div className="flex flex-col items-center gap-2 px-4 text-center text-sm text-gray-600">
            <FileText className="h-8 w-8 text-gray-400" aria-hidden="true" />
            <p>Aperçu disponible dans une fenêtre.</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 px-4 text-center text-sm text-gray-600">
            <FileText className="h-8 w-8 text-gray-400" aria-hidden="true" />
            <p>Document non prévisualisable</p>
          </div>
        )}
      </div>

      {isPdf ? (
        <div className="px-3 py-2">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className={`${PRIMARY_BUTTON} w-full`}
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            Prévisualiser
          </button>
        </div>
      ) : isImage && blobUrl ? (
        <div className="flex justify-end px-3 py-2">
          <button
            type="button"
            onClick={() => window.open(blobUrl, '_blank')}
            className="cursor-pointer rounded text-xs font-semibold text-primary-strong underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong"
          >
            Ouvrir
          </button>
        </div>
      ) : null}

      {isPdf && (
        <VenteDocumentModal
          numeroVente={numeroVente}
          document={document}
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  );
}
