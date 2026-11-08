import { useEffect, useRef, useState } from 'react';
import { FileText, X } from 'lucide-react';
import { getVenteDocumentBlob } from '../../api/venteApi';
import { LIBELLES_DOCUMENTS_VENTE } from '../../constants/vente';
import {
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
} from '../../pages/profile/profileStyles';
import { formatFileSize } from './detail/format';

/**
 * Popup de prévisualisation d'une pièce jointe PDF de vente.
 * Le blob est chargé à l'ouverture puis révoqué à la fermeture.
 */
export default function VenteDocumentModal({
  numeroVente,
  document: piece,
  isOpen,
  onClose,
}) {
  const [blobUrl, setBlobUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const urlRef = useRef(null);
  const closeButtonRef = useRef(null);

  const type = piece?.type_document;
  const label = piece
    ? LIBELLES_DOCUMENTS_VENTE[type] ?? type
    : 'Pièce jointe';
  const fileSize = formatFileSize(piece?.taille_document);

  useEffect(() => {
    if (!isOpen || !numeroVente || !type) return undefined;

    let active = true;

    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const blob = await getVenteDocumentBlob(numeroVente, type);
        if (!active) return;
        if (urlRef.current) URL.revokeObjectURL(urlRef.current);
        const url = URL.createObjectURL(blob);
        urlRef.current = url;
        setBlobUrl(url);
      } catch (loadError) {
        if (!active) return;
        setError(loadError.message || 'Impossible de charger le document.');
        setBlobUrl(null);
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
      setBlobUrl(null);
    };
  }, [isOpen, numeroVente, type]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleKeyDown);
    closeButtonRef.current?.focus();

    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !piece) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="vente-document-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-5"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-primary/20 bg-bg shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-primary/10 bg-secondary px-5 py-4">
          <div className="min-w-0">
            <h2
              id="vente-document-title"
              className="text-base font-semibold text-primary-strong sm:text-lg"
            >
              {label}
            </h2>
            <p className="mt-0.5 truncate text-xs text-gray-600 sm:text-sm">
              {piece.nom_original_document}
              {fileSize ? ` · ${fileSize}` : ''}
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="shrink-0 cursor-pointer rounded-lg p-2 text-primary-strong transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong"
            aria-label="Fermer la prévisualisation"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex min-h-[320px] flex-1 items-center justify-center overflow-auto bg-secondary/50 p-4">
          {loading && (
            <p className="text-sm text-gray-600" aria-live="polite">
              Chargement du document…
            </p>
          )}
          {!loading && error && (
            <div className="flex flex-col items-center gap-2 text-center text-sm text-danger">
              <FileText className="h-8 w-8" aria-hidden="true" />
              <p>{error}</p>
            </div>
          )}
          {!loading && !error && blobUrl && (
            <iframe
              src={blobUrl}
              title={label}
              className="h-[70vh] w-full rounded-lg border border-primary/20 bg-white"
            />
          )}
        </div>

        <div className="flex flex-wrap justify-end gap-2 border-t border-primary/10 px-5 py-3">
          {blobUrl && (
            <button
              type="button"
              onClick={() => window.open(blobUrl, '_blank')}
              className={SECONDARY_BUTTON}
            >
              Ouvrir dans un onglet
            </button>
          )}
          <button type="button" onClick={onClose} className={PRIMARY_BUTTON}>
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}
