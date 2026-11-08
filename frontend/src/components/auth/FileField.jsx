/**
 * Champ de fichier pour une pièce d'identité (recto ou verso).
 * Le `<input type="file">` reste natif : il est utilisable au clavier et au
 * lecteur d'écran, et `file:` style uniquement le bouton interne.
 */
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
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-gray-800">
        {label}
        {required && (
          <span className="text-danger" aria-hidden="true">
            {' '}
            *
          </span>
        )}
      </label>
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
        className={`block w-full cursor-pointer rounded-lg border bg-bg text-sm text-gray-700 file:mr-4 file:cursor-pointer file:border-0 file:bg-secondary file:px-4 file:py-3 file:text-sm file:font-medium file:text-primary-strong hover:file:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong ${
          error ? 'border-danger' : 'border-primary/20'
        }`}
      />
      {file && (
        <p className="mt-1.5 text-sm text-gray-600">{file.name}</p>
      )}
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
