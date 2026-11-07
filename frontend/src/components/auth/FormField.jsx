/**
 * Champ texte avec label visible, aide facultative et message d'erreur relié
 * par `aria-describedby`.
 */
import { INPUT_BASE, inputBorderClass } from './formStyles';

export default function FormField({
  id,
  name,
  label,
  error,
  hint,
  required = false,
  className = '',
  children,
  ...inputProps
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
      {children ? (
        children
      ) : (
        <input
          id={id}
          name={name ?? id}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`${INPUT_BASE} ${inputBorderClass(Boolean(error))} ${className}`}
          {...inputProps}
        />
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
