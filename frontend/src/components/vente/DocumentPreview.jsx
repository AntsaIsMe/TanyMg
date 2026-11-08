import { useEffect, useRef, useState } from 'react';
import { FileText } from 'lucide-react';
import { getVenteDocumentBlob } from '../../api/venteApi';

/**
 * Affiche un aperçu inline d'une pièce jointe de vente.
 * Le fichier est récupéré en blob (jeton envoyé automatiquement) puis servi
 * via une URL objet, afin de fonctionner malgré l'authentification requise sur
 * l'endpoint de téléchargement.
 */
export default function DocumentPreview({ numeroVente, document }) {
  const [blobUrl, setBlobUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const urlRef = useRef(null);

  useEffect(() => {
    let active = true;
    const url = urlRef.current;

    const load = async () => {
      try {
        const blob = await getVenteDocumentBlob(numeroVente, document.type_document);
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
  }, [numeroVente, document.type_document]);

  const isImage = document.mime_document?.startsWith('image/');
  const isPdf = document.mime_document === 'application/pdf';

  if (loading) {
    return (
      <div className="flex h-48 flex-col items-center justify-center rounded-lg border border-primary/10 bg-secondary text-sm text-gray-500">
        Chargement…
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-48 flex-col items-center justify-center rounded-lg border border-danger/30 bg-danger-soft p-4 text-sm text-danger">
        {error}
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-primary/15 bg-bg overflow-hidden flex flex-col">
      <div className="px-3 py-2 border-b border-primary/10 bg-secondary/50 flex justify-between items-center">
        <span className="text-sm font-medium text-gray-900 truncate">
          {document.nom_original_document}
        </span>
        <span className="text-xs text-gray-500">
          {document.mime_document || '—'}
        </span>
      </div>
      <div className="flex-1 flex items-center justify-center bg-secondary/30">
        {isImage ? (
          <img
            src={blobUrl}
            alt={document.nom_original_document}
            className="max-h-full max-w-full object-contain"
          />
        ) : isPdf ? (
          <iframe
            src={blobUrl}
            title={document.nom_original_document}
            className="w-full h-full border-none"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-sm text-gray-600">
            <FileText className="h-8 w-8 text-gray-400" />
            <p>Document non prévisualisable</p>
          </div>
        )}
      </div>
      <div className="px-3 py-2 flex justify-end gap-2">
        <button
          type="button"
          onClick={() => {
            const target = urlRef.current || document.url;
            if (target) window.open(target, '_blank');
          }}
          className="text-xs text-primary-strong hover:underline focus-visible:underline"
        >
          Ouvrir
        </button>
      </div>
    </div>
  );
}
