import { useEffect, useRef, useState } from 'react';
import { FileText, X } from 'lucide-react';
import { getCinBlob } from '../../api/authApi';
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from '../../pages/profile/profileStyles';

const SIDES = [
  { key: 'recto', label: 'Face (Recto)' },
  { key: 'verso', label: 'Dos (Verso)' },
];

/**
 * Modal de visualisation du CIN d'un compte (recto / verso).
 * Destiné à l'administrateur qui examine un dossier de vente.
 */
export default function CinViewerModal({ numeroCompte, isOpen, onClose }) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [blobUrl, setBlobUrl] = useState(null);
  const [isPdf, setIsPdf] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const urlRef = useRef(null);
  const side = SIDES[slideIndex].key;

  useEffect(() => {
    if (!isOpen || !numeroCompte) return;

    let active = true;

    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const blob = await getCinBlob(numeroCompte, side);
        if (!active) return;
        const type = blob.type || '';
        setIsPdf(type.includes('pdf'));
        if (urlRef.current) URL.revokeObjectURL(urlRef.current);
        const next = URL.createObjectURL(blob);
        urlRef.current = next;
        setBlobUrl(next);
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Impossible de charger le CIN.');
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
  }, [isOpen, numeroCompte, side]);

  if (!isOpen) return null;

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="cin-modal-title" className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-sm">
      <div className="relative flex flex-col w-full max-w-2xl max-h-[90vh] rounded-2xl bg-white shadow-2xl overflow-hidden border border-primary/20">
        <div className="flex items-center justify-between border-b border-primary/10 px-5 py-4">
          <h2 id="cin-modal-title" className="text-base font-bold text-primary-strong">
            CIN du vendeur
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-primary-strong hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-primary-strong"
            aria-label="Fermer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex gap-2 px-5 py-2 border-b border-primary/10 bg-secondary/50">
          {SIDES.map((s, i) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setSlideIndex(i)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                slideIndex === i
                  ? 'bg-primary-strong text-white'
                  : 'text-primary-strong hover:bg-primary/10'
              }`}
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" /> {s.label}
            </button>
          ))}
        </div>

        <div className="relative flex-1 min-h-[300px] overflow-auto p-4 bg-secondary/50 flex items-center justify-center">
          {loading && (
            <p className="text-sm text-gray-600">Chargement du CIN…</p>
          )}
          {error && <p className="text-sm text-danger">{error}</p>}
          {!loading && !error && blobUrl && (
            isPdf ? (
              <iframe
                src={blobUrl}
                title={`CIN ${side}`}
                className="w-full h-full max-h-[60vh] rounded-lg border border-primary/20"
              />
            ) : (
              <img
                src={blobUrl}
                alt={`CIN ${side}`}
                className="max-h-[60vh] max-w-full object-contain rounded-lg border border-primary/15"
              />
            )
          )}
        </div>

        <div className="border-t border-primary/10 px-5 py-3 flex justify-end gap-2">
          <button
            type="button"
            onClick={() =>
              setSlideIndex((i) => (i === 0 ? 1 : 0))
            }
            disabled={SIDES.length <= 1}
            className={SECONDARY_BUTTON}
          >
            {slideIndex === 0 ? 'Suivant (Verso)' : 'Précédent (Recto)'}
          </button>
          <button type="button" onClick={onClose} className={PRIMARY_BUTTON}>
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}
