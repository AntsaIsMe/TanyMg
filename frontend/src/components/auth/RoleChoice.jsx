/**
 * Choix du profil d'inscription.
 *
 * Radios natifs, donc navigables aux flèches et annoncés correctement. La
 * sélection est signalée par une bordure et un fond, pas seulement par la
 * pastille du radio.
 */
import { SIGNUP_ROLES } from '../../services/signupService';

export default function RoleChoice({ value, onChange, error, legend = 'Vous êtes' }) {
  return (
    <fieldset aria-describedby={error ? 'role-error' : undefined}>
      <legend className="mb-1.5 block text-sm font-medium text-gray-800">
        {legend}
        <span className="text-danger" aria-hidden="true">
          {' '}
          *
        </span>
      </legend>

      <div className="grid gap-2 sm:grid-cols-2">
        {SIGNUP_ROLES.map((role) => (
          <label
            key={role.value}
            className="flex cursor-pointer items-center gap-3 rounded-lg border border-primary/20 bg-bg px-4 py-3 transition-colors has-[:checked]:border-primary-strong has-[:checked]:bg-secondary hover:border-primary"
          >
            <input
              type="radio"
              name="role"
              value={role.value}
              checked={value === role.value}
              onChange={() => onChange(role.value)}
              className="h-4 w-4 cursor-pointer accent-primary-strong"
            />
            <span className="text-sm font-semibold text-gray-900">{role.label}</span>
          </label>
        ))}
      </div>

      {error && (
        <p id="role-error" className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}
