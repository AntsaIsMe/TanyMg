/**
 * Champ de fichier pour une pièce d'identité (recto ou verso).
 * Le `<input type="file">` reste natif : il est utilisable au clavier et au
 * lecteur d'écran, et `file:` style uniquement le bouton interne. Le survol
 * d'un glisser-déposer ajoute un état visuel, sans remplacer l'input.
 */
import { useState } from 'react';
import StatusChip from '../shared/StatusChip';
import { CIN_ACCEPT } from '../../services/signupService';

export default function FileField({
  id,
  label,
  file,
  onChange,
  error,
  hint,
  required = false,
}) {
  const [dragging, setDragging] = useState(false);
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    const dropped = event.dataTransfer.files?.[0] ?? null;
    if (dropped) onChange(dropped);
  };

  return (
    <div>
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-gray-800">
          {label}
          {required && (
            <span className="text-danger" aria-hidden="true">
              {' '}
              *
            </span>
          )}
        </label>
        {file ? (
          <StatusChip tone="success">Ajouté</StatusChip>
        ) : required ? (
          <StatusChip tone="neutral">Requis</StatusChip>
        ) : (
          <StatusChip tone="neutral">Facultatif</StatusChip>
        )}
      </div>

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`rounded-lg border border-dashed transition-colors ${
          dragging
            ? 'border-primary bg-secondary'
            : error
              ? 'border-danger'
              : 'border-transparent'
        }`}
      >
        <input
          id={id}
          name={id}
          type="file"
          accept={CIN_ACCEPT}
          required={required}
          aria-required={required || undefined}
          onChange={(event) => onChange(event.target.files?.[0] ?? null)}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className="block w-full cursor-pointer rounded-lg border border-primary/20 bg-bg text-sm text-gray-700 file:mr-4 file:cursor-pointer file:border-0 file:bg-secondary file:px-4 file:py-3 file:text-sm file:font-medium file:text-primary-strong hover:file:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong"
        />
      </div>

      {file && <p className="mt-1.5 truncate text-sm text-gray-600">{file.name}</p>}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-gray-600">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
